import { TRPCError } from "@trpc/server";
import { and, eq, gte, lte } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../../db";
import {
  checkInInput,
  checkOutInput,
  getAnalyticsInput,
  getAttendanceInput,
  getCompanyOverviewInput,
  getEmployeeAnalyticsInput,
  getEmployeeAttendanceInput,
} from "../dtos/attendance";
import { createTRPCRouter, protectedProcedure } from "../init";

// --- Helpers ---

/**
 * Get current date string (YYYY-MM-DD) in the given timezone.
 */
function getCurrentDateInTimezone(timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Get current time as { hours, minutes } in the given timezone.
 */
function getCurrentTimeInTimezone(timezone: string): {
  hours: number;
  minutes: number;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());

  const hours = Number.parseInt(
    parts.find((p) => p.type === "hour")?.value ?? "0",
    10
  );
  const minutes = Number.parseInt(
    parts.find((p) => p.type === "minute")?.value ?? "0",
    10
  );

  return { hours, minutes };
}

/**
 * Parse HH:MM time string into { hours, minutes }.
 */
function parseTime(time: string): { hours: number; minutes: number } {
  const [h, m] = time.split(":").map(Number);
  return { hours: h ?? 0, minutes: m ?? 0 };
}

/**
 * Convert time to total minutes from midnight.
 */
function toMinutes(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

/**
 * Check if a given date (YYYY-MM-DD) is a weekend.
 */
function isWeekend(date: string): boolean {
  const d = new Date(`${date}T12:00:00Z`);
  const day = d.getUTCDay();
  return day === 0 || day === 6;
}

/**
 * Get the day-of-week label for a date.
 */
function getDayOfWeek(date: string): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const d = new Date(`${date}T12:00:00Z`);
  return days[d.getUTCDay()] ?? "?";
}

/**
 * Get all YYYY-MM-DD dates in a given month (YYYY-MM).
 */
function getDatesInMonth(month: string): string[] {
  const [year, m] = month.split("-").map(Number);
  const y = year ?? 2024;
  const mo = m ?? 1;
  const daysInMonth = new Date(y, mo, 0).getDate();
  const dates: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(
      `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    );
  }
  return dates;
}

/**
 * Get manager profile with company, throw if not found or no company.
 */
async function getManagerWithCompany(userId: string) {
  const [managerProfile] = await db
    .select()
    .from(schema.managerProfileTable)
    .where(eq(schema.managerProfileTable.userId, userId))
    .limit(1);

  if (!managerProfile?.companyId) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "You must belong to a company to perform this action.",
    });
  }

  const [company] = await db
    .select()
    .from(schema.companyTable)
    .where(eq(schema.companyTable.id, managerProfile.companyId))
    .limit(1);

  if (!company) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Company not found.",
    });
  }

  return { managerProfile, company };
}

/**
 * Get employee profile with company, throw if not found.
 */
async function getEmployeeWithCompany(userId: string) {
  const [employeeProfile] = await db
    .select()
    .from(schema.employeeProfileTable)
    .where(eq(schema.employeeProfileTable.userId, userId))
    .limit(1);

  if (!employeeProfile) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Employee profile not found.",
    });
  }

  const [company] = await db
    .select()
    .from(schema.companyTable)
    .where(eq(schema.companyTable.id, employeeProfile.companyId))
    .limit(1);

  if (!company) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Company not found.",
    });
  }

  return { employeeProfile, company };
}

/**
 * Check if a date is a non-working day for an employee in a company.
 * Returns the reason if it is non-working, null otherwise.
 */
async function getNonWorkingDayReason(
  companyId: string,
  employeeProfileId: string,
  date: string
): Promise<string | null> {
  // Check company-wide public holidays
  const [holiday] = await db
    .select()
    .from(schema.nonWorkingDayTable)
    .where(
      and(
        eq(schema.nonWorkingDayTable.companyId, companyId),
        eq(schema.nonWorkingDayTable.type, "public_holiday"),
        lte(schema.nonWorkingDayTable.startDate, date),
        gte(schema.nonWorkingDayTable.endDate, date)
      )
    )
    .limit(1);

  if (holiday) {
    return `Public holiday: ${holiday.reason}`;
  }

  // Check employee-specific approved/sick leave
  const [leave] = await db
    .select()
    .from(schema.nonWorkingDayTable)
    .where(
      and(
        eq(schema.nonWorkingDayTable.companyId, companyId),
        eq(schema.nonWorkingDayTable.employeeProfileId, employeeProfileId),
        eq(schema.nonWorkingDayTable.status, "approved"),
        lte(schema.nonWorkingDayTable.startDate, date),
        gte(schema.nonWorkingDayTable.endDate, date)
      )
    )
    .limit(1);

  if (leave) {
    const typeLabel =
      leave.type === "sick_leave" ? "Sick leave" : "Approved leave";
    return `${typeLabel}: ${leave.reason}`;
  }

  return null;
}

/**
 * Calculate late minutes and penalty for a check-in time.
 * Returns { status, lateMinutes, penaltyPercentageBasisPoints }
 * penaltyPercentageBasisPoints: stored as basis points (×100), e.g. 250 = 2.5%
 */
function calculateLateStatus(
  checkInHours: number,
  checkInMinutes: number,
  workStartTime: string,
  gracePeriodMinutes: number,
  latePenaltyRate: number
): {
  status: "on_time" | "late";
  lateMinutes: number;
  penaltyPercentageBasisPoints: number;
} {
  const { hours: startH, minutes: startM } = parseTime(workStartTime);
  const thresholdMinutes = toMinutes(startH, startM) + gracePeriodMinutes;
  const checkInTotalMinutes = toMinutes(checkInHours, checkInMinutes);

  if (checkInTotalMinutes <= thresholdMinutes) {
    return {
      status: "on_time",
      lateMinutes: 0,
      penaltyPercentageBasisPoints: 0,
    };
  }

  const lateMinutes = checkInTotalMinutes - thresholdMinutes;
  // Penalty % = (lateMinutes / 10) × latePenaltyRate
  // Stored as basis points: × 100
  const penaltyPercentageBasisPoints = Math.floor(
    (lateMinutes / 10) * latePenaltyRate * 100
  );

  return { status: "late", lateMinutes, penaltyPercentageBasisPoints };
}

/**
 * Build attendance summary from records and working days.
 */
function buildMonthlySummary(
  attendanceRecords: Array<{
    date: string;
    status: string;
    lateMinutes: number;
    penaltyPercentage: number;
  }>,
  workingDays: number
) {
  const presentRecords = attendanceRecords.filter(
    (r) => r.status === "on_time" || r.status === "late"
  );
  const onTimeDays = presentRecords.filter(
    (r) => r.status === "on_time"
  ).length;
  const lateDays = presentRecords.filter((r) => r.status === "late").length;
  const presentDays = presentRecords.length;
  const absentDays = workingDays - presentDays;

  const totalLateMinutes = presentRecords.reduce(
    (sum, r) => sum + r.lateMinutes,
    0
  );
  // penaltyPercentage is stored as basis points
  const totalLatePenaltyBasisPoints = presentRecords.reduce(
    (sum, r) => sum + r.penaltyPercentage,
    0
  );
  // Convert to percentage with 2 decimal places
  const totalLatePenalty = totalLatePenaltyBasisPoints / 100;

  const attendancePercentage =
    workingDays > 0 ? (presentDays / workingDays) * 100 : 0;
  const attendanceScore = Math.max(0, attendancePercentage - totalLatePenalty);

  return {
    workingDays,
    presentDays,
    onTimeDays,
    lateDays,
    absentDays,
    totalLateMinutes,
    totalLatePenalty,
    attendancePercentage: Math.round(attendancePercentage * 10) / 10,
    attendanceScore: Math.round(attendanceScore * 10) / 10,
  };
}

/**
 * Count working days in a month for a specific employee/company.
 * Excludes weekends, public holidays, and approved leave.
 */
async function countWorkingDays(
  companyId: string,
  employeeProfileId: string,
  month: string,
  joinDate: Date | null
): Promise<{
  totalWeekdays: number;
  publicHolidays: number;
  approvedLeave: number;
  sickLeave: number;
  workingDays: number;
}> {
  const dates = getDatesInMonth(month);
  const monthStart = `${month}-01`;
  const [year, m] = month.split("-").map(Number);
  const lastDay = new Date(year ?? 2024, m ?? 1, 0).getDate();
  const monthEnd = `${month}-${String(lastDay).padStart(2, "0")}`;

  // Fetch all non-working days in this month for company/employee
  const nonWorkingDays = await db
    .select()
    .from(schema.nonWorkingDayTable)
    .where(
      and(
        eq(schema.nonWorkingDayTable.companyId, companyId),
        lte(schema.nonWorkingDayTable.startDate, monthEnd),
        gte(schema.nonWorkingDayTable.endDate, monthStart)
      )
    );

  const holidays = nonWorkingDays.filter((d) => d.type === "public_holiday");
  const leaves = nonWorkingDays.filter(
    (d) =>
      d.employeeProfileId === employeeProfileId &&
      d.status === "approved" &&
      (d.type === "approved_leave" || d.type === "sick_leave")
  );

  let totalWeekdays = 0;
  let publicHolidayCount = 0;
  let approvedLeaveCount = 0;
  let sickLeaveCount = 0;

  for (const date of dates) {
    // Skip dates before employee's join date
    if (joinDate && date < joinDate.toISOString().slice(0, 10)) {
      continue;
    }

    if (isWeekend(date)) {
      continue;
    }

    totalWeekdays++;

    const isHoliday = holidays.some(
      (h) => h.startDate <= date && h.endDate >= date
    );
    if (isHoliday) {
      publicHolidayCount++;
      continue;
    }

    const leave = leaves.find((l) => l.startDate <= date && l.endDate >= date);
    if (leave) {
      if (leave.type === "sick_leave") {
        sickLeaveCount++;
      } else {
        approvedLeaveCount++;
      }
    }
  }

  const workingDays =
    totalWeekdays - publicHolidayCount - approvedLeaveCount - sickLeaveCount;

  return {
    totalWeekdays,
    publicHolidays: publicHolidayCount,
    approvedLeave: approvedLeaveCount,
    sickLeave: sickLeaveCount,
    workingDays,
  };
}

/**
 * Build analytics data for a given employee profile over N months.
 */
async function buildAnalytics(
  employeeProfileId: string,
  companyId: string,
  joinDate: Date,
  months: number
) {
  const now = new Date();
  const monthlyTrend: {
    month: string;
    presentDays: number;
    lateDays: number;
    absentDays: number;
    attendanceScore: number;
  }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const monthStart = `${monthStr}-01`;
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const monthEnd = `${monthStr}-${String(lastDay).padStart(2, "0")}`;

    const records = await db
      .select()
      .from(schema.attendanceTable)
      .where(
        and(
          eq(schema.attendanceTable.employeeProfileId, employeeProfileId),
          gte(schema.attendanceTable.date, monthStart),
          lte(schema.attendanceTable.date, monthEnd)
        )
      );

    const { workingDays } = await countWorkingDays(
      companyId,
      employeeProfileId,
      monthStr,
      joinDate
    );

    const summary = buildMonthlySummary(records, workingDays);
    monthlyTrend.push({
      month: monthStr,
      presentDays: summary.presentDays,
      lateDays: summary.lateDays,
      absentDays: summary.absentDays,
      attendanceScore: summary.attendanceScore,
    });
  }

  // Current month punctuality + check-in times
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const currentMonthStart = `${currentMonth}-01`;
  const lastDayOfMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const currentMonthEnd = `${currentMonth}-${String(lastDayOfMonth).padStart(2, "0")}`;

  const currentRecords = await db
    .select()
    .from(schema.attendanceTable)
    .where(
      and(
        eq(schema.attendanceTable.employeeProfileId, employeeProfileId),
        gte(schema.attendanceTable.date, currentMonthStart),
        lte(schema.attendanceTable.date, currentMonthEnd)
      )
    );

  const { workingDays: currentWorkingDays } = await countWorkingDays(
    companyId,
    employeeProfileId,
    currentMonth,
    joinDate
  );

  const currentSummary = buildMonthlySummary(
    currentRecords,
    currentWorkingDays
  );

  // Average check-in by day of week (from all available records)
  const allRecords = await db
    .select()
    .from(schema.attendanceTable)
    .where(
      and(
        eq(schema.attendanceTable.employeeProfileId, employeeProfileId),
        eq(schema.attendanceTable.status, "on_time")
      )
    );

  const lateRecords = await db
    .select()
    .from(schema.attendanceTable)
    .where(
      and(
        eq(schema.attendanceTable.employeeProfileId, employeeProfileId),
        eq(schema.attendanceTable.status, "late")
      )
    );

  const presentWithCheckIn = [...allRecords, ...lateRecords];

  const dayMap: Record<string, number[]> = {
    Mon: [],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [],
  };

  for (const record of presentWithCheckIn) {
    const day = getDayOfWeek(record.date);
    if (day in dayMap) {
      const timeStr = record.checkInTime;
      // checkInTime is stored as ISO timestamp string, extract HH:MM
      const d = new Date(timeStr);
      const minutesFromMidnight = d.getUTCHours() * 60 + d.getUTCMinutes();
      dayMap[day]?.push(minutesFromMidnight);
    }
  }

  const avgCheckInByDay = Object.entries(dayMap).map(([day, times]) => {
    if (times.length === 0) {
      return { dayOfWeek: day, avgTime: null };
    }
    const avg = Math.round(times.reduce((s, t) => s + t, 0) / times.length);
    const h = Math.floor(avg / 60);
    const m = avg % 60;
    return {
      dayOfWeek: day,
      avgTime: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    };
  });

  // Overall check-in time average for current month
  const checkInTimes = currentRecords
    .filter((r) => r.checkInTime)
    .map((r) => {
      const d = new Date(r.checkInTime);
      return d.getUTCHours() * 60 + d.getUTCMinutes();
    });

  let avgCheckInTime: string | null = null;
  if (checkInTimes.length > 0) {
    const avg = Math.round(
      checkInTimes.reduce((s, t) => s + t, 0) / checkInTimes.length
    );
    const h = Math.floor(avg / 60);
    const mn = avg % 60;
    avgCheckInTime = `${String(h).padStart(2, "0")}:${String(mn).padStart(2, "0")}`;
  }

  const onTimeCount = currentRecords.filter(
    (r) => r.status === "on_time"
  ).length;
  const onTimeRate =
    currentRecords.length > 0
      ? Math.round((onTimeCount / currentRecords.length) * 100)
      : 0;

  return {
    currentMonthSummary: {
      ...currentSummary,
      averageCheckInTime: avgCheckInTime,
      onTimeRate,
    },
    monthlyTrend,
    punctuality: {
      onTime: currentSummary.onTimeDays,
      late: currentSummary.lateDays,
      absent: currentSummary.absentDays,
    },
    avgCheckInByDay,
  };
}

// --- Router ---

export const attendanceRouter = createTRPCRouter({
  // Employee: Check in for today
  checkIn: protectedProcedure
    .input(checkInInput)
    .mutation(async ({ ctx, input }) => {
      const { employeeProfile, company } = await getEmployeeWithCompany(
        ctx.user.id
      );

      const today = getCurrentDateInTimezone(company.timezone);

      if (isWeekend(today)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Weekends are non-working days.",
        });
      }

      const nonWorkingReason = await getNonWorkingDayReason(
        company.id,
        employeeProfile.id,
        today
      );
      if (nonWorkingReason) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Check-in blocked: ${nonWorkingReason}`,
        });
      }

      const [existing] = await db
        .select({ id: schema.attendanceTable.id })
        .from(schema.attendanceTable)
        .where(
          and(
            eq(schema.attendanceTable.employeeProfileId, employeeProfile.id),
            eq(schema.attendanceTable.date, today)
          )
        )
        .limit(1);

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already checked in today.",
        });
      }

      const { hours, minutes } = getCurrentTimeInTimezone(company.timezone);
      const { status, lateMinutes, penaltyPercentageBasisPoints } =
        calculateLateStatus(
          hours,
          minutes,
          company.workStartTime,
          company.gracePeriodMinutes,
          company.latePenaltyRate
        );

      const now = new Date();
      const locationStr = input.location
        ? JSON.stringify(input.location)
        : "{}";

      const id = randomUUID();
      await db.insert(schema.attendanceTable).values({
        id,
        employeeProfileId: employeeProfile.id,
        companyId: company.id,
        date: today,
        checkInTime: now.toISOString(),
        checkInLocation: locationStr,
        checkInIpAddress: ctx.session.ipAddress ?? "unknown",
        checkInDeviceInfo: input.deviceInfo,
        status,
        lateMinutes,
        penaltyPercentage: penaltyPercentageBasisPoints,
      });

      return {
        id,
        date: today,
        checkInTime: now.toISOString(),
        status,
        lateMinutes,
        penaltyPercentage: penaltyPercentageBasisPoints / 100,
      };
    }),

  // Employee: Check out for today
  checkOut: protectedProcedure
    .input(checkOutInput)
    .mutation(async ({ ctx, input }) => {
      const { employeeProfile, company } = await getEmployeeWithCompany(
        ctx.user.id
      );

      const today = getCurrentDateInTimezone(company.timezone);

      const [attendance] = await db
        .select()
        .from(schema.attendanceTable)
        .where(
          and(
            eq(schema.attendanceTable.employeeProfileId, employeeProfile.id),
            eq(schema.attendanceTable.date, today)
          )
        )
        .limit(1);

      if (!attendance) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You must check in before checking out.",
        });
      }

      if (attendance.checkOutTime) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already checked out today.",
        });
      }

      const now = new Date();
      const locationStr = input.location
        ? JSON.stringify(input.location)
        : "{}";

      await db
        .update(schema.attendanceTable)
        .set({
          checkOutTime: now.toISOString(),
          checkOutLocation: locationStr,
          checkOutIpAddress: ctx.session.ipAddress ?? "unknown",
          checkOutDeviceInfo: input.deviceInfo,
        })
        .where(eq(schema.attendanceTable.id, attendance.id));

      return {
        id: attendance.id,
        date: today,
        checkOutTime: now.toISOString(),
      };
    }),

  // Employee: Get today's attendance
  getToday: protectedProcedure.query(async ({ ctx }) => {
    const { employeeProfile, company } = await getEmployeeWithCompany(
      ctx.user.id
    );

    const today = getCurrentDateInTimezone(company.timezone);

    const [attendance] = await db
      .select()
      .from(schema.attendanceTable)
      .where(
        and(
          eq(schema.attendanceTable.employeeProfileId, employeeProfile.id),
          eq(schema.attendanceTable.date, today)
        )
      )
      .limit(1);

    return {
      today,
      workStartTime: company.workStartTime,
      gracePeriodMinutes: company.gracePeriodMinutes,
      attendance: attendance
        ? {
            ...attendance,
            penaltyPercentage: attendance.penaltyPercentage / 100,
          }
        : null,
    };
  }),

  // Employee: Get my attendance history for a month
  getMyHistory: protectedProcedure
    .input(getAttendanceInput)
    .query(async ({ ctx, input }) => {
      const { employeeProfile, company } = await getEmployeeWithCompany(
        ctx.user.id
      );

      const monthStart = `${input.month}-01`;
      const [year, m] = input.month.split("-").map(Number);
      const lastDay = new Date(year ?? 2024, m ?? 1, 0).getDate();
      const monthEnd = `${input.month}-${String(lastDay).padStart(2, "0")}`;

      const records = await db
        .select()
        .from(schema.attendanceTable)
        .where(
          and(
            eq(schema.attendanceTable.employeeProfileId, employeeProfile.id),
            gte(schema.attendanceTable.date, monthStart),
            lte(schema.attendanceTable.date, monthEnd)
          )
        );

      const { workingDays } = await countWorkingDays(
        company.id,
        employeeProfile.id,
        input.month,
        employeeProfile.joinDate
      );

      const summary = buildMonthlySummary(records, workingDays);

      return {
        records: records.map((r) => ({
          ...r,
          penaltyPercentage: r.penaltyPercentage / 100,
        })),
        summary,
      };
    }),

  // Employee: Get my analytics
  getMyAnalytics: protectedProcedure
    .input(getAnalyticsInput)
    .query(async ({ ctx, input }) => {
      const { employeeProfile, company } = await getEmployeeWithCompany(
        ctx.user.id
      );

      return buildAnalytics(
        employeeProfile.id,
        company.id,
        employeeProfile.joinDate,
        input.months
      );
    }),

  // Manager: Get specific employee's attendance history
  getEmployeeHistory: protectedProcedure
    .input(getEmployeeAttendanceInput)
    .query(async ({ ctx, input }) => {
      const { company } = await getManagerWithCompany(ctx.user.id);

      const [employeeProfile] = await db
        .select()
        .from(schema.employeeProfileTable)
        .where(
          and(
            eq(schema.employeeProfileTable.id, input.employeeProfileId),
            eq(schema.employeeProfileTable.companyId, company.id)
          )
        )
        .limit(1);

      if (!employeeProfile) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Employee not found in your company.",
        });
      }

      const monthStart = `${input.month}-01`;
      const [year, m] = input.month.split("-").map(Number);
      const lastDay = new Date(year ?? 2024, m ?? 1, 0).getDate();
      const monthEnd = `${input.month}-${String(lastDay).padStart(2, "0")}`;

      const records = await db
        .select()
        .from(schema.attendanceTable)
        .where(
          and(
            eq(
              schema.attendanceTable.employeeProfileId,
              input.employeeProfileId
            ),
            gte(schema.attendanceTable.date, monthStart),
            lte(schema.attendanceTable.date, monthEnd)
          )
        );

      const { workingDays } = await countWorkingDays(
        company.id,
        input.employeeProfileId,
        input.month,
        employeeProfile.joinDate
      );

      const summary = buildMonthlySummary(records, workingDays);

      return {
        records: records.map((r) => ({
          ...r,
          penaltyPercentage: r.penaltyPercentage / 100,
        })),
        summary,
      };
    }),

  // Manager: Get company-wide attendance overview for a date
  getCompanyOverview: protectedProcedure
    .input(getCompanyOverviewInput)
    .query(async ({ ctx, input }) => {
      const { company } = await getManagerWithCompany(ctx.user.id);

      const employees = await db
        .select({
          id: schema.employeeProfileTable.id,
          userId: schema.employeeProfileTable.userId,
          name: schema.userTable.name,
          email: schema.userTable.email,
          jobTitle: schema.employeeProfileTable.jobTitle,
        })
        .from(schema.employeeProfileTable)
        .innerJoin(
          schema.userTable,
          eq(schema.employeeProfileTable.userId, schema.userTable.id)
        )
        .where(eq(schema.employeeProfileTable.companyId, company.id));

      const attendanceRecords = await db
        .select()
        .from(schema.attendanceTable)
        .where(
          and(
            eq(schema.attendanceTable.companyId, company.id),
            eq(schema.attendanceTable.date, input.date)
          )
        );

      const attendanceMap = new Map(
        attendanceRecords.map((r) => [r.employeeProfileId, r])
      );

      return employees.map((emp) => {
        const att = attendanceMap.get(emp.id);
        return {
          employeeProfileId: emp.id,
          name: emp.name,
          email: emp.email,
          jobTitle: emp.jobTitle,
          status: att?.status ?? "absent",
          checkInTime: att?.checkInTime ?? null,
          checkOutTime: att?.checkOutTime ?? null,
          lateMinutes: att?.lateMinutes ?? 0,
        };
      });
    }),

  // Manager: Get analytics for a specific employee
  getEmployeeAnalytics: protectedProcedure
    .input(getEmployeeAnalyticsInput)
    .query(async ({ ctx, input }) => {
      const { company } = await getManagerWithCompany(ctx.user.id);

      const [employeeProfile] = await db
        .select()
        .from(schema.employeeProfileTable)
        .where(
          and(
            eq(schema.employeeProfileTable.id, input.employeeProfileId),
            eq(schema.employeeProfileTable.companyId, company.id)
          )
        )
        .limit(1);

      if (!employeeProfile) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Employee not found in your company.",
        });
      }

      return buildAnalytics(
        employeeProfile.id,
        company.id,
        employeeProfile.joinDate,
        input.months
      );
    }),

  // Shared: Get full monthly report (employee for self, manager for any employee)
  getMonthlyReport: protectedProcedure
    .input(getEmployeeAttendanceInput)
    .query(async ({ ctx, input }) => {
      // Resolve company and validate access
      let companyId: string;
      let employeeProfile: {
        id: string;
        joinDate: Date;
        userId: string;
        companyId: string;
        jobTitle: string;
        createdByManagerId: string;
        createdAt: Date;
        updatedAt: Date;
      };

      if (ctx.user.role === "manager") {
        const { company } = await getManagerWithCompany(ctx.user.id);
        companyId = company.id;

        const [ep] = await db
          .select()
          .from(schema.employeeProfileTable)
          .where(
            and(
              eq(schema.employeeProfileTable.id, input.employeeProfileId),
              eq(schema.employeeProfileTable.companyId, companyId)
            )
          )
          .limit(1);

        if (!ep) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Employee not found in your company.",
          });
        }
        employeeProfile = ep;
      } else {
        // Employee can only see their own report
        const { employeeProfile: ep, company } = await getEmployeeWithCompany(
          ctx.user.id
        );

        if (ep.id !== input.employeeProfileId) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view your own report.",
          });
        }

        companyId = company.id;
        employeeProfile = ep;
      }

      const [company] = await db
        .select()
        .from(schema.companyTable)
        .where(eq(schema.companyTable.id, companyId))
        .limit(1);

      if (!company) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Company not found.",
        });
      }

      const [user] = await db
        .select({ name: schema.userTable.name, email: schema.userTable.email })
        .from(schema.userTable)
        .where(eq(schema.userTable.id, employeeProfile.userId))
        .limit(1);

      const monthStart = `${input.month}-01`;
      const [year, m] = input.month.split("-").map(Number);
      const lastDay = new Date(year ?? 2024, m ?? 1, 0).getDate();
      const monthEnd = `${input.month}-${String(lastDay).padStart(2, "0")}`;

      const records = await db
        .select()
        .from(schema.attendanceTable)
        .where(
          and(
            eq(
              schema.attendanceTable.employeeProfileId,
              input.employeeProfileId
            ),
            gte(schema.attendanceTable.date, monthStart),
            lte(schema.attendanceTable.date, monthEnd)
          )
        );

      const workingDaysInfo = await countWorkingDays(
        companyId,
        input.employeeProfileId,
        input.month,
        employeeProfile.joinDate
      );

      const summary = buildMonthlySummary(records, workingDaysInfo.workingDays);

      // Build daily log for all dates in month
      const dates = getDatesInMonth(input.month);
      const recordMap = new Map(records.map((r) => [r.date, r]));

      // Fetch non-working days for annotation
      const nonWorkingDays = await db
        .select()
        .from(schema.nonWorkingDayTable)
        .where(
          and(
            eq(schema.nonWorkingDayTable.companyId, companyId),
            lte(schema.nonWorkingDayTable.startDate, monthEnd),
            gte(schema.nonWorkingDayTable.endDate, monthStart)
          )
        );

      const dailyLog = dates.map((date) => {
        const dayOfWeek = getDayOfWeek(date);
        const record = recordMap.get(date);

        if (isWeekend(date)) {
          return { date, dayOfWeek, type: "weekend" as const };
        }

        // Check if before join date
        const joinDateStr = employeeProfile.joinDate.toISOString().slice(0, 10);
        if (date < joinDateStr) {
          return { date, dayOfWeek, type: "pre_employment" as const };
        }

        // Check holidays
        const holiday = nonWorkingDays.find(
          (d) =>
            d.type === "public_holiday" &&
            d.startDate <= date &&
            d.endDate >= date
        );
        if (holiday) {
          return {
            date,
            dayOfWeek,
            type: "holiday" as const,
            note: holiday.reason,
          };
        }

        // Check leave
        const leave = nonWorkingDays.find(
          (d) =>
            d.employeeProfileId === input.employeeProfileId &&
            d.status === "approved" &&
            d.startDate <= date &&
            d.endDate >= date
        );
        if (leave) {
          return {
            date,
            dayOfWeek,
            type: "leave" as const,
            leaveType: leave.type,
            note: leave.reason,
          };
        }

        if (record) {
          return {
            date,
            dayOfWeek,
            type: "present" as const,
            status: record.status,
            checkInTime: record.checkInTime,
            checkOutTime: record.checkOutTime,
            lateMinutes: record.lateMinutes,
            penaltyPercentage: record.penaltyPercentage / 100,
          };
        }

        return { date, dayOfWeek, type: "absent" as const };
      });

      return {
        employee: {
          id: input.employeeProfileId,
          name: user?.name ?? "Unknown",
          email: user?.email ?? "",
          jobTitle: employeeProfile.jobTitle,
        },
        period: input.month,
        workingDaysInfo,
        summary,
        dailyLog,
      };
    }),
});
