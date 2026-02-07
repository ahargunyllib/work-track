# WorkTrack Implementation Plan

## Overview

This document outlines the implementation plan for WorkTrack, a multi-tenant employee attendance management system built on **TanStack Start** and **Cloudflare Workers**. The plan is organized into phases with specific deliverables and technical requirements.

---

## Technology Stack

### Current Stack (Already Implemented)
- **Runtime**: Cloudflare Workers (edge runtime)
- **Framework**: TanStack Start + TanStack Router
- **Build Tool**: Vite 7.1.7
- **Database**: SQLite via Cloudflare D1
- **ORM**: Drizzle ORM 0.45.1
- **API Framework**: tRPC 11.9.0
- **Authentication**: Better Auth 1.4.18 (session-based)
- **UI Library**: React 19.2.0
- **State Management**: React Query 5.90.20 (TanStack Query)
- **Forms**: TanStack Form 1.28.0
- **Validation**: Zod 4.3.6
- **Styling**: Tailwind CSS 4.0.6 + shadcn/ui
- **Code Quality**: Biome + Ultracite
- **Serialization**: SuperJSON 2.2.6

### Infrastructure
- **Deployment**: Cloudflare Workers (global edge network)
- **Database Hosting**: Cloudflare D1 (SQLite at the edge)
- **File Storage**: Cloudflare R2 for exports (PDF/Excel)
- **Caching**: Cloudflare KV for session caching and rate limiting
- **Domain**: work-track.ahargunyllib.dev

### Code Quality
- **Linting & Formatting**: Ultracite (Biome 2.3.13)
- **Git Hooks**: Lefthook 2.1.0
- **Type Safety**: Strict TypeScript 5.7.2
- **Optimization**: React Compiler 1.0.0

---

## Database Schema Design

### SQLite Schema Considerations

**Important**: Cloudflare D1 uses SQLite, which has different constraints than PostgreSQL:
- No native UUID type (use TEXT)
- No ENUM types (use TEXT with CHECK constraints)
- No native timezone support (use INTEGER for millisecond timestamps)
- Simpler data types: TEXT, INTEGER, REAL, BLOB

### Extended Auth Schema (Building on Existing)

The current schema already includes:
- `users` - Basic user information
- `sessions` - Session management
- `accounts` - OAuth and credential storage
- `verifications` - Email verification tokens

We need to extend the `users` table and add WorkTrack-specific tables.

#### 1. Extend Users Table

**Migration**: Add columns to existing `users` table

```sql
-- Add WorkTrack-specific columns to existing users table
ALTER TABLE users ADD COLUMN company_id TEXT REFERENCES companies(id);
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'employee' CHECK(role IN ('manager', 'employee'));
ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive'));
ALTER TABLE users ADD COLUMN job_title TEXT;
ALTER TABLE users ADD COLUMN join_date INTEGER; -- milliseconds timestamp
ALTER TABLE users ADD COLUMN created_by_user_id TEXT REFERENCES users(id);

-- Create indexes
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE UNIQUE INDEX idx_users_company_email ON users(company_id, email);
```

#### 2. Companies Table

```sql
CREATE TABLE companies (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  country TEXT NOT NULL, -- ISO 3166-1 alpha-2 code
  timezone TEXT NOT NULL, -- IANA timezone identifier
  work_start_time TEXT NOT NULL DEFAULT '09:00', -- HH:MM format
  grace_period_minutes INTEGER NOT NULL DEFAULT 15,
  late_penalty_rate REAL NOT NULL DEFAULT 1.0, -- % per 10 minutes
  end_of_day_cutoff TEXT NOT NULL DEFAULT '23:59', -- HH:MM format
  sick_leave_retroactive_days INTEGER NOT NULL DEFAULT 3,
  created_at INTEGER NOT NULL, -- milliseconds timestamp
  updated_at INTEGER NOT NULL -- milliseconds timestamp
);

CREATE INDEX idx_companies_created_at ON companies(created_at);
```

#### 3. Company Invites Table

```sql
CREATE TABLE company_invites (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  invite_code TEXT NOT NULL UNIQUE,
  created_by_user_id TEXT NOT NULL REFERENCES users(id),
  expires_at INTEGER NOT NULL, -- milliseconds timestamp
  created_at INTEGER NOT NULL -- milliseconds timestamp
);

CREATE INDEX idx_company_invites_company_id ON company_invites(company_id);
CREATE INDEX idx_company_invites_code ON company_invites(invite_code);
CREATE INDEX idx_company_invites_expires_at ON company_invites(expires_at);
```

#### 4. Attendance Records Table

```sql
CREATE TABLE attendance_records (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  date TEXT NOT NULL, -- YYYY-MM-DD format
  check_in_time INTEGER, -- milliseconds timestamp
  check_in_location TEXT, -- JSON: {lat: number, lng: number}
  check_in_ip TEXT, -- IPv4 or IPv6 address
  check_in_device TEXT, -- JSON: {browser, os, device}
  check_out_time INTEGER, -- milliseconds timestamp
  check_out_location TEXT, -- JSON
  check_out_ip TEXT,
  check_out_device TEXT, -- JSON
  status TEXT NOT NULL DEFAULT 'absent' CHECK(status IN ('on_time', 'late', 'absent')),
  late_minutes INTEGER NOT NULL DEFAULT 0,
  penalty_percentage REAL NOT NULL DEFAULT 0.0,
  manager_annotation TEXT,
  is_immutable INTEGER NOT NULL DEFAULT 0, -- 0 = false, 1 = true
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(employee_id, date)
);

CREATE INDEX idx_attendance_employee_id ON attendance_records(employee_id);
CREATE INDEX idx_attendance_company_id ON attendance_records(company_id);
CREATE INDEX idx_attendance_date ON attendance_records(date);
CREATE INDEX idx_attendance_status ON attendance_records(status);
CREATE INDEX idx_attendance_employee_date ON attendance_records(employee_id, date);
```

#### 5. Non-Working Days Table

```sql
CREATE TABLE non_working_days (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_id TEXT REFERENCES users(id) ON DELETE CASCADE, -- NULL for company-wide
  type TEXT NOT NULL CHECK(type IN ('public_holiday', 'approved_leave', 'sick_leave', 'custom')),
  start_date TEXT NOT NULL, -- YYYY-MM-DD format
  end_date TEXT NOT NULL, -- YYYY-MM-DD format
  reason TEXT NOT NULL,
  status TEXT CHECK(status IN ('pending', 'approved', 'rejected')), -- NULL for holidays/custom
  requested_by_user_id TEXT REFERENCES users(id),
  approved_by_user_id TEXT REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (end_date >= start_date)
);

CREATE INDEX idx_non_working_days_company_id ON non_working_days(company_id);
CREATE INDEX idx_non_working_days_employee_id ON non_working_days(employee_id);
CREATE INDEX idx_non_working_days_dates ON non_working_days(start_date, end_date);
CREATE INDEX idx_non_working_days_type ON non_working_days(type);
CREATE INDEX idx_non_working_days_status ON non_working_days(status);
```

#### 6. Audit Logs Table

```sql
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- e.g., 'attendance.check_in', 'leave.approve'
  entity_type TEXT NOT NULL, -- e.g., 'attendance', 'employee'
  entity_id TEXT NOT NULL,
  metadata TEXT, -- JSON with additional context
  ip_address TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_audit_logs_company_id ON audit_logs(company_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

### Drizzle Schema Files

Create schema files in `src/server/db/schema/`:

- `src/server/db/schema/auth.ts` - **Already exists** (users, sessions, accounts, verifications)
- `src/server/db/schema/companies.ts` - New (companies, company_invites)
- `src/server/db/schema/attendance.ts` - New (attendance_records)
- `src/server/db/schema/non-working-days.ts` - New (non_working_days)
- `src/server/db/schema/audit-logs.ts` - New (audit_logs)

---

## Development Phases

### Phase 0: Schema Extension (Week 1)

**Goal**: Extend database schema for WorkTrack features

**Status**: ✅ Auth tables exist, need to add WorkTrack tables

#### Tasks
1. **Extend Users Schema**
   - [ ] Add WorkTrack columns to existing users table (migration)
   - [ ] Update Drizzle schema in `src/server/db/schema/auth.ts`
   - [ ] Add role and company_id fields

2. **Create New Schemas**
   - [ ] Create `companies.ts` schema file
   - [ ] Create `attendance.ts` schema file
   - [ ] Create `non-working-days.ts` schema file
   - [ ] Create `audit-logs.ts` schema file

3. **Generate & Apply Migrations**
   - [ ] Run `pnpm db:generate` to create migrations
   - [ ] Apply migrations locally: `pnpm db:migrate:local`
   - [ ] Verify schema with D1 console

4. **Update TRPC Context**
   - [ ] Add database client to TRPC context
   - [ ] Ensure session includes user with role and company_id

**Deliverables**:
- Complete database schema in D1
- Migration files generated
- Schema types available via Drizzle

---

### Phase 1: Company Management (Week 2-3)

**Goal**: Enable managers to create and manage companies

**Note**: Auth already works via Better Auth. Focus on company-specific features.

#### Tasks
1. **Drizzle Queries - Companies**
   - [ ] Create `src/server/db/queries/companies.ts`
   - [ ] `createCompany()` - Insert new company
   - [ ] `getCompanyById()` - Fetch company details
   - [ ] `updateCompany()` - Update settings
   - [ ] `getUserCompany()` - Get user's company

2. **API Routes - Companies**
   - [ ] Create `src/server/trpc/routers/company.ts`
   - [ ] `company.create` - Create new company (protected, manager only)
   - [ ] `company.get` - Get company details (protected)
   - [ ] `company.update` - Update company settings (protected, manager only)
   - [ ] `company.generateInvite` - Generate invite code (protected, manager)
   - [ ] `company.joinByInvite` - Join via invite code (protected)
   - [ ] `company.listManagers` - Get all managers (protected)

3. **DTOs (Zod Schemas)**
   - [ ] Create `src/server/trpc/dtos/company.ts`
   - [ ] Company creation input schema
   - [ ] Company update input schema
   - [ ] Invite code validation schema

4. **Business Logic**
   - [ ] Generate unique invite codes (nanoid or similar)
   - [ ] Validate timezone immutability
   - [ ] Validate country immutability
   - [ ] Handle invite expiration (7 days default)
   - [ ] Prevent manager from joining multiple companies
   - [ ] Update user's company_id and role on company join

5. **UI Components - Company**
   - [ ] Create `src/routes/company/create.tsx` - Company creation wizard
   - [ ] Create `src/routes/company/settings.tsx` - Company settings page
   - [ ] Create invite code generation modal
   - [ ] Create join company flow
   - [ ] Update registration to include company creation option

6. **Middleware Enhancement**
   - [ ] Create role-based middleware (requireManager, requireEmployee)
   - [ ] Add company ownership validation

**Deliverables**:
- Managers can create companies
- Invite system functional
- Company settings management
- Registration flow includes company setup

---

### Phase 2: Employee Management (Week 4)

**Goal**: Enable managers to add and manage employees

#### Tasks
1. **Drizzle Queries - Employees**
   - [ ] Create `src/server/db/queries/employees.ts`
   - [ ] `createEmployee()` - Insert employee
   - [ ] `getEmployeesByCompany()` - List employees
   - [ ] `getEmployeeById()` - Fetch employee details
   - [ ] `updateEmployee()` - Update employee info
   - [ ] `deactivateEmployee()` - Soft delete
   - [ ] `reactivateEmployee()` - Restore employee

2. **API Routes - Employees**
   - [ ] Create `src/server/trpc/routers/employee.ts`
   - [ ] `employee.create` - Create employee (manager only)
   - [ ] `employee.list` - List company employees (manager only)
   - [ ] `employee.get` - Get employee details
   - [ ] `employee.update` - Update employee (manager only)
   - [ ] `employee.deactivate` - Deactivate employee (manager only)
   - [ ] `employee.reactivate` - Reactivate employee (manager only)

3. **DTOs**
   - [ ] Create `src/server/trpc/dtos/employee.ts`
   - [ ] Employee creation input schema
   - [ ] Employee update input schema

4. **Business Logic**
   - [ ] Validate email uniqueness within company
   - [ ] Prevent inactive employees from checking in
   - [ ] Preserve historical data on deactivation
   - [ ] Create initial credentials for employees (temp password)

5. **UI Components - Employees**
   - [ ] Create `src/routes/employees/index.tsx` - Employee list (table)
   - [ ] Create employee add form/dialog
   - [ ] Create employee edit form/dialog
   - [ ] Create employee details page
   - [ ] Add status badges and filters

**Deliverables**:
- Full employee CRUD operations
- Employee list with filtering/sorting
- Employee status management

---

### Phase 3: Attendance Tracking - Core (Week 5-6)

**Goal**: Implement self-service check-in/check-out system

#### Tasks
1. **Drizzle Queries - Attendance**
   - [ ] Create `src/server/db/queries/attendance.ts`
   - [ ] `createAttendanceRecord()` - Insert attendance
   - [ ] `updateCheckOut()` - Update with check-out data
   - [ ] `getTodayAttendance()` - Get today's record
   - [ ] `getAttendanceByDateRange()` - Fetch history
   - [ ] `addManagerAnnotation()` - Add notes
   - [ ] `markAsImmutable()` - Lock record

2. **API Routes - Attendance**
   - [ ] Create `src/server/trpc/routers/attendance.ts`
   - [ ] `attendance.checkIn` - Record check-in (employee)
   - [ ] `attendance.checkOut` - Record check-out (employee)
   - [ ] `attendance.getTodayStatus` - Get today's status
   - [ ] `attendance.getHistory` - Get attendance history
   - [ ] `attendance.addAnnotation` - Manager adds notes (manager only)

3. **DTOs**
   - [ ] Create `src/server/trpc/dtos/attendance.ts`
   - [ ] Check-in input schema (with geolocation)
   - [ ] Check-out input schema

4. **Business Logic - Check-in**
   - [ ] Validate employee is active
   - [ ] Check if today is a working day (query non_working_days)
   - [ ] Prevent duplicate check-ins
   - [ ] Calculate late status based on company settings
   - [ ] Calculate late minutes
   - [ ] Calculate penalty percentage
   - [ ] Extract IP from request headers
   - [ ] Parse User-Agent for device info

5. **Business Logic - Check-out**
   - [ ] Validate check-in exists for today
   - [ ] Ensure check-out time > check-in time
   - [ ] Update attendance record

6. **Utilities**
   - [ ] Create `src/shared/lib/time-utils.ts` - Timezone conversions
   - [ ] Create `src/shared/lib/device-utils.ts` - Device detection
   - [ ] Create `src/shared/lib/attendance-calc.ts` - Late calculations

7. **UI Components - Attendance**
   - [ ] Update `src/routes/dashboard/index.tsx` - Add check-in/out widget
   - [ ] Create check-in confirmation dialog
   - [ ] Create geolocation permission handler
   - [ ] Create today's status display
   - [ ] Add success/error notifications (toast)

8. **Scheduled Jobs (Cloudflare Cron Triggers)**
   - [ ] Configure cron trigger in `wrangler.jsonc`
   - [ ] Create `src/server/jobs/mark-absences.ts` - End-of-day absence marker
   - [ ] Create `src/server/jobs/lock-records.ts` - Make records immutable

**Deliverables**:
- Working check-in/out system
- Metadata capture functional
- Late detection working
- Cron jobs configured

---

### Phase 4: Non-Working Days Management (Week 7)

**Goal**: Implement holidays, leave, and sick leave management

#### Tasks
1. **Drizzle Queries - Non-Working Days**
   - [ ] Create `src/server/db/queries/non-working-days.ts`
   - [ ] `createHoliday()` - Add public holiday
   - [ ] `deleteHoliday()` - Remove holiday
   - [ ] `getHolidaysByCompany()` - List holidays
   - [ ] `createLeaveRequest()` - Submit leave request
   - [ ] `updateLeaveStatus()` - Approve/reject leave
   - [ ] `getLeaveRequests()` - List pending requests
   - [ ] `getEmployeeLeave()` - Get employee's approved leave
   - [ ] `checkIsWorkingDay()` - Validate if date is working day

2. **API Routes - Non-Working Days**
   - [ ] Create `src/server/trpc/routers/non-working-day.ts`
   - [ ] `nonWorkingDay.createHoliday` - Add holiday (manager)
   - [ ] `nonWorkingDay.deleteHoliday` - Remove holiday (manager)
   - [ ] `nonWorkingDay.listHolidays` - List holidays
   - [ ] `nonWorkingDay.requestLeave` - Employee requests leave
   - [ ] `nonWorkingDay.approveLeave` - Manager approves
   - [ ] `nonWorkingDay.rejectLeave` - Manager rejects
   - [ ] `nonWorkingDay.listLeaveRequests` - Pending requests (manager)
   - [ ] `nonWorkingDay.getMyLeave` - Employee's leave

3. **DTOs**
   - [ ] Create `src/server/trpc/dtos/non-working-day.ts`
   - [ ] Holiday creation schema
   - [ ] Leave request schema
   - [ ] Leave approval schema

4. **Business Logic**
   - [ ] Block check-in on non-working days
   - [ ] Validate retroactive sick leave window
   - [ ] Prevent overlapping leave requests
   - [ ] Prevent leave request if already checked in
   - [ ] Auto-reject expired pending leave requests

5. **UI Components - Non-Working Days**
   - [ ] Create `src/routes/holidays/index.tsx` - Holidays management (manager)
   - [ ] Create `src/routes/leave/request.tsx` - Leave request form
   - [ ] Create `src/routes/leave/pending.tsx` - Pending approvals (manager)
   - [ ] Create leave calendar view component
   - [ ] Add leave status badges

**Deliverables**:
- Holiday management system
- Leave request/approval workflow
- Check-in blocking on non-working days

---

### Phase 5: Reporting & Analytics (Week 8-9)

**Goal**: Generate monthly reports and employee analytics

#### Tasks
1. **Calculation Utilities**
   - [ ] Create `src/shared/lib/report-calc.ts`
   - [ ] `calculateWorkingDays()` - Exclude non-working days
   - [ ] `calculateAttendancePercentage()` - Present vs total
   - [ ] `calculateTotalLatePenalty()` - Sum all penalties
   - [ ] `calculateAttendanceScore()` - Final score
   - [ ] `getScoreRating()` - Excellent/Good/Fair/Poor

2. **Drizzle Queries - Reports**
   - [ ] Create `src/server/db/queries/reports.ts`
   - [ ] `getMonthlyAttendance()` - Fetch month data
   - [ ] `getCompanyMonthlyAttendance()` - All employees
   - [ ] `getCalendarData()` - Month calendar view
   - [ ] `getNonWorkingDaysForMonth()` - Holidays + leave

3. **API Routes - Reports**
   - [ ] Create `src/server/trpc/routers/report.ts`
   - [ ] `report.generateMonthly` - Generate employee report
   - [ ] `report.generateCompanyMonthly` - Company-wide report (manager)
   - [ ] `report.getCalendar` - Calendar data for month
   - [ ] `report.exportPDF` - Generate PDF export
   - [ ] `report.exportExcel` - Generate Excel export

4. **Export Functionality**
   - [ ] Install PDF generation library (jsPDF or Puppeteer)
   - [ ] Install Excel library (xlsx)
   - [ ] Create PDF template with company branding
   - [ ] Create Excel template with audit trail
   - [ ] Store exports in Cloudflare R2
   - [ ] Return download URLs

5. **UI Components - Reports**
   - [ ] Create `src/routes/reports/index.tsx` - Report viewer
   - [ ] Create summary card component
   - [ ] Create attendance breakdown component
   - [ ] Create calendar view component
   - [ ] Create daily log table component
   - [ ] Create late analysis component
   - [ ] Add month/year selector
   - [ ] Add employee selector (manager view)
   - [ ] Add export buttons

**Deliverables**:
- Monthly report generation
- PDF/Excel export functionality
- Visual report displays
- Calculation logic tested

---

### Phase 6: Employee Analytics Dashboard (Week 10)

**Goal**: Provide employees with real-time analytics

#### Tasks
1. **Drizzle Queries - Analytics**
   - [ ] Create `src/server/db/queries/analytics.ts`
   - [ ] `getCurrentMonthSummary()` - Running totals
   - [ ] `getRecentDays()` - Last 7 days
   - [ ] `getSixMonthTrends()` - Historical data
   - [ ] `getPunctualityStats()` - On-time vs late breakdown

2. **API Routes - Analytics**
   - [ ] Create `src/server/trpc/routers/analytics.ts`
   - [ ] `analytics.getCurrentMonth` - Current month summary
   - [ ] `analytics.getRecentDays` - Recent 7 days log
   - [ ] `analytics.getTrends` - 6-month trends
   - [ ] `analytics.getPunctualityStats` - Stats breakdown

3. **Chart Library**
   - [ ] Install Recharts or Chart.js
   - [ ] Create reusable chart components

4. **UI Components - Analytics**
   - [ ] Update `src/routes/dashboard/index.tsx` - Add analytics widgets
   - [ ] Create today widget component
   - [ ] Create current month summary card
   - [ ] Create attendance calendar component
   - [ ] Create recent days log table
   - [ ] Create trends line chart
   - [ ] Create punctuality pie chart
   - [ ] Create average check-in bar chart

**Deliverables**:
- Employee analytics dashboard
- Interactive charts and visualizations
- Real-time attendance status

---

### Phase 7: Security & Optimization (Week 11)

**Goal**: Implement security measures and optimize performance

#### Tasks
1. **Security - Rate Limiting**
   - [ ] Set up Cloudflare KV for rate limit tracking
   - [ ] Create rate limiting middleware
   - [ ] Apply to sensitive endpoints (login, check-in)

2. **Security - Data Protection**
   - [ ] Encrypt sensitive metadata (geolocation) at rest
   - [ ] Add input sanitization to all DTOs
   - [ ] Implement CSRF protection (Better Auth handles this)
   - [ ] Add security headers via Cloudflare Workers

3. **Performance Optimization**
   - [ ] Optimize database queries with proper indexes
   - [ ] Implement query result caching in Cloudflare KV
   - [ ] Add pagination to employee list and attendance history
   - [ ] Optimize TRPC batching configuration
   - [ ] Use React Query cache effectively

4. **Data Validation**
   - [ ] Review all Zod schemas for completeness
   - [ ] Add server-side validation to all mutations
   - [ ] Add client-side validation for better UX

5. **Audit Logging Implementation**
   - [ ] Create audit log helper functions
   - [ ] Log all attendance operations
   - [ ] Log all leave approvals/rejections
   - [ ] Log employee modifications
   - [ ] Log company settings changes

**Deliverables**:
- Secure API endpoints with rate limiting
- Optimized database queries
- Comprehensive audit logging
- Performance benchmarks met

---

### Phase 8: Testing & Quality Assurance (Week 12)

**Goal**: Ensure code quality and reliability

#### Tasks
1. **Unit Tests (Vitest)**
   - [ ] Test attendance calculation functions
   - [ ] Test late penalty calculations
   - [ ] Test working days calculations
   - [ ] Test validation schemas
   - [ ] Test utility functions

2. **Integration Tests**
   - [ ] Test TRPC procedures with mock database
   - [ ] Test database queries
   - [ ] Test cron job logic
   - [ ] Test export functionality

3. **E2E Tests (Playwright)**
   - [ ] Test manager registration and company creation
   - [ ] Test employee addition flow
   - [ ] Test check-in/out flow
   - [ ] Test leave request/approval workflow
   - [ ] Test report generation

4. **Accessibility Testing**
   - [ ] Run axe-core accessibility tests
   - [ ] Screen reader testing (VoiceOver/NVDA)
   - [ ] Keyboard navigation testing
   - [ ] Color contrast validation

5. **Performance Testing**
   - [ ] Load test with 1000+ employees
   - [ ] Measure API response times
   - [ ] Test report generation performance
   - [ ] Test edge latency across regions

**Deliverables**:
- Test suite with >80% coverage
- E2E tests for critical flows
- Accessibility compliance verified
- Performance benchmarks documented

---

### Phase 9: UI/UX Polish & Documentation (Week 13)

**Goal**: Finalize user experience and documentation

#### Tasks
1. **UI/UX Enhancements**
   - [ ] Implement dark mode (already supported by shadcn/ui)
   - [ ] Polish responsive design for mobile/tablet
   - [ ] Add loading skeletons for data fetching
   - [ ] Implement error boundaries
   - [ ] Add toast notifications for actions
   - [ ] Ensure consistent typography and spacing
   - [ ] Add empty states for lists

2. **Accessibility**
   - [ ] Add ARIA labels to all interactive elements
   - [ ] Implement focus management
   - [ ] Add keyboard shortcuts for common actions
   - [ ] Test with screen readers

3. **Documentation**
   - [ ] Update README with setup instructions
   - [ ] Document environment variables
   - [ ] Create user guide for managers
   - [ ] Create user guide for employees
   - [ ] Document deployment process
   - [ ] Document database migration process
   - [ ] Add inline code comments for complex logic

4. **Developer Experience**
   - [ ] Create contributing guidelines
   - [ ] Add PR template
   - [ ] Document common issues and solutions

**Deliverables**:
- Polished, accessible UI
- Comprehensive documentation
- Developer setup guide
- User guides

---

## Deployment Strategy

### Development Environment
- **Database**: Local D1 database (`local-work-track`)
- **Server**: Vite dev server on `localhost:3000`
- **Cron Jobs**: Test with manual triggers
- **Storage**: Local file system for exports

**Commands**:
```bash
pnpm dev              # Start dev server
pnpm db:migrate:local # Apply migrations
```

### Staging/Preview Environment
- **Platform**: Cloudflare Workers (preview)
- **Database**: Staging D1 database (`staging-work-track`)
- **Domain**: Auto-generated preview URL
- **Cron Jobs**: Disabled or test schedule

**Commands**:
```bash
pnpm build
wrangler deploy --env staging
```

### Production Environment
- **Platform**: Cloudflare Workers
- **Database**: Production D1 database (`prod-work-track`)
- **Domain**: `work-track.ahargunyllib.dev`
- **Storage**: Cloudflare R2 bucket for exports
- **Caching**: Cloudflare KV for sessions and rate limits
- **Monitoring**: Cloudflare Workers Analytics + Logpush

**Commands**:
```bash
pnpm build
pnpm deploy              # Deploy to production
pnpm db:migrate:prod     # Apply migrations
```

### CI/CD Pipeline (GitHub Actions)

**On Pull Request**:
1. Run `pnpm check` (Ultracite linting)
2. Run `pnpm typecheck` (TypeScript)
3. Run `pnpm test` (unit tests)
4. Build application
5. Deploy to preview environment

**On Merge to Main**:
1. Run full test suite
2. Build production bundle
3. Deploy to production
4. Run database migrations
5. Send deployment notification

### Cloudflare Configuration

**`wrangler.jsonc` additions**:

```jsonc
{
  "name": "work-track",
  "main": "@tanstack/react-start/server-entry",
  "compatibility_date": "2024-01-01",

  // Add cron triggers for scheduled jobs
  "triggers": {
    "crons": [
      "0 0 * * *"  // Daily at midnight UTC - mark absences and lock records
    ]
  },

  // Add KV namespace for caching
  "kv_namespaces": [
    {
      "binding": "CACHE",
      "id": "your-kv-namespace-id"
    }
  ],

  // Add R2 bucket for exports
  "r2_buckets": [
    {
      "binding": "EXPORTS",
      "bucket_name": "work-track-exports"
    }
  ]
}
```

---

## Risk Mitigation

### Technical Risks

1. **D1 Database Limitations**
   - **Risk**: SQLite has performance limits at scale
   - **Mitigation**: Proper indexing, query optimization, connection pooling
   - **Fallback**: Consider D1 sharding or migration to Neon if needed

2. **Timezone Handling**
   - **Risk**: Complex timezone conversions can cause bugs
   - **Mitigation**: Use `date-fns-tz`, store all times in milliseconds, convert on display
   - **Testing**: Test with multiple timezones

3. **Cron Job Reliability**
   - **Risk**: Cloudflare cron triggers might miss executions
   - **Mitigation**: Idempotent job design, logging, manual fallback trigger
   - **Monitoring**: Set up alerts for job failures

4. **Data Integrity**
   - **Risk**: Concurrent updates could corrupt data
   - **Mitigation**: Use transactions, unique constraints, immutability rules
   - **Audit**: Comprehensive audit logging

5. **Edge Runtime Constraints**
   - **Risk**: CPU time limits, memory limits on Cloudflare Workers
   - **Mitigation**: Optimize heavy operations, use Durable Objects for state
   - **Testing**: Performance testing with realistic data volumes

### Business Risks

1. **User Adoption**
   - **Risk**: Users find system too complex
   - **Mitigation**: Simple, intuitive UI, comprehensive onboarding
   - **Feedback**: Early user testing, iterative improvements

2. **Data Accuracy**
   - **Risk**: Attendance data could be gamed or inaccurate
   - **Mitigation**: Audit logs, immutability, manager annotations
   - **Monitoring**: Flag suspicious patterns

3. **Scalability**
   - **Risk**: System can't handle growth
   - **Mitigation**: Multi-tenant design, edge deployment, caching
   - **Planning**: Monitor metrics, plan for horizontal scaling

---

## Success Criteria

### Technical Metrics
- [ ] All API endpoints respond in < 2 seconds (edge latency < 100ms)
- [ ] Monthly reports generate in < 5 seconds
- [ ] Database queries use proper indexes
- [ ] Test coverage > 80%
- [ ] Zero critical security vulnerabilities
- [ ] Lighthouse score > 90

### Functional Metrics
- [ ] Managers can set up company in < 10 minutes
- [ ] Employees can check in with < 3 clicks
- [ ] Reports accurately calculate attendance scores
- [ ] Zero data integrity issues in audit logs
- [ ] 99.9% uptime SLA

### User Experience
- [ ] WCAG 2.1 AA compliance
- [ ] Mobile-responsive on all pages
- [ ] Clear error messages with resolution steps
- [ ] Consistent UI across all pages
- [ ] Dark mode available

---

## Post-Launch Plan

### Monitoring

**Cloudflare Analytics**:
- Request volume and latency
- Error rates by endpoint
- Geographic distribution

**Custom Logging**:
- Audit log analysis
- Failed check-in attempts
- Leave request patterns

**Alerting**:
- Set up alerts for error spikes
- Monitor cron job failures
- Track database query performance

### Maintenance

**Weekly**:
- Review error logs
- Check cron job execution
- Monitor database size

**Monthly**:
- Security updates
- Dependency updates
- Performance optimization review

**Quarterly**:
- User feedback review
- Feature prioritization
- Database backup verification

### Future Enhancements (Phase 2)

1. **Shift Management**: Support for multiple shifts and rotating schedules
2. **Team Hierarchy**: Hierarchical teams with manager delegation
3. **Notifications**: Email/SMS alerts for approvals and late check-ins
4. **Mobile App**: Native iOS and Android apps
5. **Biometric Integration**: Face recognition for check-in
6. **Payroll Integration**: Export to payroll systems
7. **Advanced Analytics**: Predictive analytics for absenteeism
8. **Multi-timezone**: Companies operating across multiple timezones

---

## Appendix

### Naming Conventions

**Database** (snake_case):
- Tables: `attendance_records`, `non_working_days`
- Columns: `check_in_time`, `late_minutes`

**TypeScript/JavaScript**:
- Files: `kebab-case` (`attendance-service.ts`)
- Components: `PascalCase` (`CheckInButton.tsx`)
- Functions: `camelCase` (`calculateAttendanceScore`)
- Constants: `UPPER_SNAKE_CASE` (`MAX_LATE_MINUTES`)
- Routes: `kebab-case` (`src/routes/employees/index.tsx`)

**TRPC**:
- Routers: `camelCase` (`attendanceRouter`)
- Procedures: `camelCase` (`checkIn`, `getMonthlyReport`)

### Key File Locations

| Purpose | File Path |
|---------|-----------|
| Main router | `src/router.tsx` |
| TRPC router | `src/server/trpc/routers/index.ts` |
| Auth router | `src/server/trpc/routers/auth.ts` |
| Database schemas | `src/server/db/schema/*` |
| Database queries | `src/server/db/queries/*` |
| Better Auth config | `src/shared/lib/auth/index.ts` |
| TRPC client | `src/shared/lib/trpc.ts` |
| Routes | `src/routes/*` |
| UI components | `src/shared/components/ui/*` |
| Cron jobs | `src/server/jobs/*` |

### Cloudflare Resources

**D1 Databases**:
- Local: `local-work-track`
- Production: `prod-work-track` (ID: `3465f2b3-f882-4f42-85f8-b4f6cad7d42a`)

**Commands**:
```bash
# Local database inspection
wrangler d1 execute local-work-track --env local --command "SELECT * FROM users LIMIT 5"

# Production database inspection
wrangler d1 execute prod-work-track --env prod --command "SELECT * FROM companies" --remote

# View live logs
wrangler tail work-track --env prod

# Generate types
pnpm cf-typegen
```

---

## Team Structure (Recommended)

For efficient execution, suggested team:
- **1 Full-stack Developer**: Company management, employee management, reports
- **1 Backend Developer**: Attendance logic, calculations, cron jobs, exports
- **1 Frontend Developer**: UI components, dashboards, analytics, mobile polish
- **1 QA Engineer**: Testing, accessibility, performance validation

**Timeline**: 13 weeks with 2-4 developers working in parallel

---

**Document Version**: 2.0 (Updated for TanStack Start + Cloudflare)
**Last Updated**: 2026-02-08
**Next Review**: After Phase 0 completion
**Previous Version**: 1.0 (Next.js + PostgreSQL - deprecated)
