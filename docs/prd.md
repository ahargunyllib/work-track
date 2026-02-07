# Product Requirements Document (PRD)

## Product Name

**WorkTrack** - Multi-Tenant Employee Attendance Management System

## 1. Overview

WorkTrack is a **Multi-Tenant Employee Attendance Management System** designed for companies to track employee attendance across hybrid work environments. The system supports multiple managers per company, self-service check-in/out, comprehensive attendance analytics, and intelligent late tracking with configurable penalties.

### Primary Features

* Multi-tenant workspace (company) management
* Role-based access control (Manager & Employee)
* Self-service attendance tracking with metadata capture
* Intelligent late check-in detection with continuous penalty system
* Non-working days management (holidays, leave, sick days)
* Monthly attendance reports with attendance score calculation
* Employee analytics dashboard with visualizations

---

## 2. Goals & Objectives

### Goals

* Provide a scalable multi-tenant attendance system for hybrid workforces
* Generate accurate attendance reports with smart late tracking
* Enable managers to collaborate on attendance management
* Give employees visibility into their attendance performance

### Objectives

* Managers can create or join companies and manage all employees
* Employees can check in/out from office or remote locations
* System automatically detects and penalizes late check-ins
* Generate monthly reports with attendance scores and detailed breakdowns
* Handle various non-working days (holidays, approved leave, sick leave)

---

## 3. Scope

### In Scope

* Multi-tenant company/workspace management
* Manager and Employee role system
* Self-service attendance with geolocation and metadata
* Late check-in detection with configurable penalties
* Public holidays, approved leave, and sick leave management
* Monthly attendance reports with score calculation
* Employee analytics dashboard
* Attendance data export (PDF/Excel)

### Out of Scope

* Payroll and salary calculation
* Complex shift scheduling and rotating schedules
* Multi-level approval workflows beyond manager approval
* Biometric integration (fingerprint/face recognition)
* Real-time GPS tracking during work hours
* Project time tracking or task management
* Performance reviews and KPI management

---

## 4. User Roles & Hierarchy

### Company/Workspace

* Central entity representing an organization
* Has title, country, and timezone (immutable after creation)
* Multiple managers can belong to one company
* All company data (employees, attendance) is isolated per company

### Manager

**Access & Capabilities:**
* Register via signup → create new company OR join existing company
* Can only belong to ONE company at a time
* View and manage ALL employees in the company (flat structure)
* Configure company-wide settings (work hours, late penalties, holidays)
* Add employees manually or via employee registration
* Approve/reject leave requests
* View all attendance reports and export data
* Invite other managers via invite code/link
* All managers have equal permissions (no owner role)

**Cannot:**
* Join multiple companies simultaneously
* Edit company timezone/country after creation
* Modify historical attendance records (can add annotations)

### Employee

**Access & Capabilities:**
* Added by manager (no self-registration for employee role)
* Belong to ONE company
* Perform self-service check-in and check-out
* View personal attendance history and analytics
* Submit leave requests (approved leave, sick leave)
* View own attendance score and late penalties
* Access personal analytics dashboard

**Cannot:**
* View other employees' attendance data
* Modify company settings
* Approve own leave requests
* Retroactively check in (must request leave instead)

---

## 5. Functional Requirements

### 5.1 Company/Workspace Management

**Features:**
* Create new company (during manager registration)
* Join existing company via invite code/link OR manual addition
* Generate shareable invite code/link for managers
* View company information and settings
* Configure company-wide attendance rules

**Company Fields:**
* Company ID (auto-generated)
* Title (e.g., "Acme Corporation")
* Country (for public holiday detection)
* Timezone (all timestamps use this timezone)
* Work Start Time (e.g., "09:00")
* Grace Period Minutes (e.g., 15 minutes)
* Late Penalty Rate (e.g., 1% per 10 minutes late)
* Created At / Updated At

**Business Rules:**
* Manager can only join/create ONE company
* Company country and timezone are IMMUTABLE after creation
* All managers in company have equal permissions
* Invite codes expire after configurable period (e.g., 7 days)
* Company settings can be changed by any manager

### 5.2 Employee Master Data

**Features:**
* Create employee (by any manager in company)
* View employee list (all managers see all employees)
* Update employee data
* Deactivate employee (soft delete - preserves historical data)

**Employee Fields:**
* Employee ID (auto-generated)
* Company ID (foreign key)
* Full Name
* Email (unique within company)
* Job Title
* Join Date
* Status (Active / Inactive)
* Created By (manager ID)
* Created At / Updated At

**Business Rules:**
* Email must be unique within the company
* Deactivating employee preserves all attendance history
* Inactive employees cannot check in
* Employees can only belong to one company

### 5.3 Attendance Module

**Features:**
* Daily self-service check-in
* Daily self-service check-out
* Automatic late detection based on company settings
* Metadata capture (timestamp, location, IP address, device info)
* Block check-in on configured non-working days
* One attendance record per employee per day

**Attendance Tracking Flow:**
1. Employee opens app/web interface
2. System validates:
   - Employee is active
   - Current day is a working day (not weekend/holiday/leave)
   - No existing check-in for today
3. Employee clicks "Check In"
4. System captures:
   - Exact timestamp (in company timezone)
   - Geolocation coordinates (with permission)
   - IP address
   - Device and browser information
5. System determines status:
   - **On-time**: Check-in within grace period
   - **Late**: Check-in after grace period, calculates late minutes
6. Check-out follows similar flow (validates check-in exists first)

**Attendance Fields:**
* Attendance ID (auto-generated)
* Employee ID (foreign key)
* Company ID (foreign key)
* Date (in company timezone)
* Check-in Time (timestamp with timezone)
* Check-in Geolocation (lat, long)
* Check-in IP Address
* Check-in Device Info
* Check-out Time (timestamp with timezone, nullable)
* Check-out Geolocation (lat, long, nullable)
* Check-out IP Address (nullable)
* Check-out Device Info (nullable)
* Status (enum: on_time, late, absent)
* Late Minutes (integer, 0 for on-time)
* Penalty Percentage (calculated based on late minutes)
* Manager Annotation (text, nullable)
* Is Immutable (boolean, true after day ends)
* Created At / Updated At

**Rules:**
* Attendance can only be recorded on working days (Monday-Friday)
* One attendance record per employee per day
* Check-in is blocked on weekends and configured non-working days
* Check-out can only be performed after check-in
* Check-in time must be earlier than check-out time
* Records become immutable at end-of-day (configurable cutoff time)
* Late minutes = minutes between (check-in time) and (work start + grace period)
* Penalty percentage = (late minutes / 10) × company late penalty rate

**Status Determination:**
* **On-time**: Check-in ≤ (Work Start Time + Grace Period)
* **Late**: Check-in > (Work Start Time + Grace Period), calculates late minutes
* **Absent**: No check-in recorded by end of working day

### 5.4 Non-Working Days Management

**Types of Non-Working Days:**

1. **Public Holidays (Company-wide)**
   - Auto-detected based on company country
   - Managers can manually add/remove holidays
   - Apply to all employees in the company
   - Excluded from working days calculation

2. **Approved Leave (Per Employee)**
   - Employee submits leave request with date range and reason
   - Manager approves or rejects
   - Approved dates excluded from working days calculation
   - Types: vacation, personal days, etc.

3. **Sick Leave (Per Employee)**
   - Employee can submit retroactively (up to X days, configurable)
   - Requires manager approval
   - May require documentation (configurable)
   - Approved dates excluded from working days calculation

4. **Custom Non-Working Days (Per Employee)**
   - Manager can mark specific dates as non-working for individual employees
   - Use cases: business trips, training, special assignments
   - Excluded from working days calculation

**Non-Working Day Fields:**
* ID (auto-generated)
* Company ID (foreign key)
* Employee ID (nullable - null means company-wide)
* Type (enum: public_holiday, approved_leave, sick_leave, custom)
* Start Date
* End Date
* Reason/Description
* Status (enum: pending, approved, rejected) - only for leave requests
* Requested By (employee ID, nullable)
* Approved By (manager ID, nullable)
* Created At / Updated At

**Business Rules:**
* Check-in is BLOCKED on non-working days with appropriate message
* Public holidays apply to all employees automatically
* Leave requests must be submitted before/during the period (except sick leave)
* Sick leave can be submitted retroactively up to X days (configurable, default: 3 days)
* Managers can approve/reject leave requests
* Approved non-working days are excluded from total working days calculation
* Only unauthorized absences count against attendance percentage

### 5.5 Late Check-in System

**Configuration (Per Company):**
* Work Start Time: e.g., "09:00 AM"
* Grace Period: e.g., 15 minutes
* Late Penalty Rate: e.g., 1% per 10 minutes late
* Formula: configurable per company

**Late Detection:**
```
Threshold = Work Start Time + Grace Period
Example: 09:00 + 15 min = 09:15

If check-in at 09:14 → On-time (status: on_time, late_minutes: 0)
If check-in at 09:25 → Late (status: late, late_minutes: 10)
If check-in at 09:45 → Late (status: late, late_minutes: 30)
```

**Penalty Calculation (Continuous Time-Based):**
```
Late Minutes = Check-in Time - Threshold Time
Penalty Percentage = (Late Minutes / 10) × Late Penalty Rate

Example with Late Penalty Rate = 1% per 10 minutes:
- 10 minutes late = 1% penalty
- 20 minutes late = 2% penalty
- 35 minutes late = 3.5% penalty
- 60 minutes late = 6% penalty
```

**Impact on Attendance:**
* Late check-ins count as **Present** (not Absent)
* Late days are flagged separately in reports
* Attendance percentage includes late days as present
* Attendance score is reduced by cumulative late penalties

**Business Rules:**
* Late penalties are calculated automatically on check-in
* Penalties are stored per attendance record
* Company can configure penalty formula
* Late check-ins after end-of-day cutoff may be blocked (configurable)
* Managers can add annotations to late check-ins but cannot modify penalty

### 5.6 Monthly Report

**Features:**
* Select month and year
* View report per employee or entire company
* Detailed breakdown of attendance metrics
* Visual indicators for performance
* Export to PDF/Excel with full audit trail

**Report Components:**

**1. Summary Card**
```
Employee: John Doe
Period: January 2024
Attendance Score: 88.7% ⚠️

Visual Indicator:
✓ Excellent: 95-100%
⚠️ Good: 85-94%
⚠️ Fair: 75-84%
✗ Poor: Below 75%
```

**2. Attendance Breakdown**
```
CALENDAR DAYS
├─ Total Days: 31
├─ Weekdays (Mon-Fri): 23
└─ Weekends (Sat-Sun): 8

WORKING DAYS CALCULATION
├─ Total Weekdays: 23
├─ Public Holidays: -1 (New Year's Day)
├─ Approved Leave: -2 (Jan 15-16)
├─ Sick Leave: 0
└─ Total Working Days: 20

ATTENDANCE SUMMARY
├─ Days Present: 19
│   ├─ On-time: 16 ✓
│   └─ Late: 3 ⚠️
├─ Days Absent (Unauthorized): 1 ✗
└─ Attendance %: 95.0% (19/20)

LATE ANALYSIS
├─ Total Late Days: 3
├─ Total Late Minutes: 60 min
│   ├─ Jan 10: 15 min late (-1.5%)
│   ├─ Jan 18: 25 min late (-2.5%)
│   └─ Jan 25: 20 min late (-2.0%)
└─ Total Late Penalty: -6.0%

FINAL SCORE
├─ Base Attendance: 95.0%
├─ Late Penalty: -6.0%
└─ Attendance Score: 89.0%
```

**3. Calendar View**
```
Visual calendar with color-coded days:
🟢 Green: On-time check-in
🟡 Yellow: Late check-in (with late minutes)
🔴 Red: Absent (unauthorized)
⚪ Gray: Non-working day (weekend/holiday/leave)
```

**4. Daily Log Table**
```
Date       | Day | Status   | Check-in | Check-out | Late | Hours | Notes
-----------|-----|----------|----------|-----------|------|-------|-------
Jan 2, 2024| Mon | On-time  | 08:55 AM | 05:30 PM  | -    | 8.5h  | -
Jan 3, 2024| Tue | Late     | 09:25 AM | 05:15 PM  | 10m  | 7.8h  | Traffic
Jan 4, 2024| Wed | On-time  | 09:00 AM | 06:00 PM  | -    | 9.0h  | -
Jan 5, 2024| Thu | Absent   | -        | -         | -    | 0h    | No call
Jan 6, 2024| Fri | Leave    | -        | -         | -    | -     | Approved
...
```

**Export Options:**
* PDF: Formatted report with company branding
* Excel: Raw data with all columns for further analysis
* Includes full audit trail: metadata, IP addresses, annotations

### 5.7 Employee Analytics Dashboard

**Features:**
* Real-time attendance status
* Quick check-in/out buttons
* Current month summary
* Historical trends and patterns
* Visualizations and charts

**Dashboard Components:**

**1. Today Widget**
```
Today: Monday, February 5, 2024
Status: Not Checked In

[Check In Now] button

Work Start: 9:00 AM (15 min grace period)
Current Time: 8:45 AM
```

**2. This Month Summary**
```
February 2024 - Current Score: 92.5% ⚠️

Days Present: 8/10 (80%)
On-time: 7 ✓ | Late: 1 ⚠️ | Absent: 2 ✗
Late Penalty: -2.5%
Total Hours: 68.5 hours
```

**3. Attendance Calendar**
```
Visual monthly calendar with color-coded days
Shows status for each day with hover tooltips
```

**4. Daily Log (Recent 7 Days)**
```
List of recent check-ins with details:
- Date and day
- Check-in/out times
- Late minutes (if any)
- Total hours worked
- Status icon
```

**5. Trends & Analytics**
```
Charts/Graphs:
- Monthly attendance score trend (last 6 months)
- Punctuality chart (on-time vs late vs absent)
- Average check-in time
- Average working hours per day
- Late frequency analysis
```

**6. Leave Balance & Requests**
```
- Remaining leave days (if applicable)
- Pending leave requests
- Approved upcoming leave
- Quick "Request Leave" button
```

---

## 6. Attendance Calculation Logic

### 6.1 Working Days Calculation

```
Total Working Days = Weekdays in Month - Exclusions

Where Exclusions include:
- Public Holidays (company-wide)
- Approved Leave (per employee)
- Sick Leave (per employee)
- Custom Non-Working Days (per employee)

Example for January 2024:
Weekdays (Mon-Fri): 23 days
Public Holidays: 1 day (New Year's Day)
Approved Leave: 2 days (employee requested vacation)
Sick Leave: 0 days
Custom Days: 0 days

Total Working Days = 23 - 1 - 2 - 0 - 0 = 20 days
```

### 6.2 Attendance Percentage Calculation

```
Days Present = Count of attendance records with status (on_time OR late)
Days Absent = Total Working Days - Days Present

Attendance % = (Days Present / Total Working Days) × 100%

Example:
Days Present: 19 (16 on-time + 3 late)
Total Working Days: 20

Attendance % = (19 / 20) × 100% = 95.0%
```

### 6.3 Late Penalty Calculation

```
For each late check-in:
Late Minutes = Check-in Time - (Work Start + Grace Period)
Penalty % = (Late Minutes / 10) × Company Late Penalty Rate

Total Late Penalty = Sum of all late penalties in the period

Example with Company Late Penalty Rate = 1% per 10 minutes:
Day 1: 10 minutes late → 1.0% penalty
Day 2: 25 minutes late → 2.5% penalty
Day 3: 20 minutes late → 2.0% penalty

Total Late Penalty = 1.0% + 2.5% + 2.0% = 5.5%
```

### 6.4 Final Attendance Score

```
Attendance Score = Attendance % - Total Late Penalty

Example:
Attendance %: 95.0%
Total Late Penalty: 5.5%

Attendance Score = 95.0% - 5.5% = 89.5%
```

### 6.5 Score Interpretation

```
95-100%  → Excellent ✓ (Green)
85-94%   → Good ⚠️ (Yellow)
75-84%   → Fair ⚠️ (Orange)
Below 75% → Poor ✗ (Red)
```

---

## 7. Edge Cases & Business Rules

### 7.1 Company Management

**Edge Case: Manager tries to join second company**
* **Validation**: System checks if manager already belongs to a company
* **Action**: Block join request with error message
* **Resolution**: Manager must leave current company first (requires confirmation)

**Edge Case: Expired invite code**
* **Validation**: Check invite code expiration timestamp
* **Action**: Show "Invite code expired" message
* **Resolution**: Current managers generate new invite code

**Edge Case: Manager tries to change company timezone after creation**
* **Validation**: Timezone field is immutable after company creation
* **Action**: Block edit with explanation
* **Resolution**: No workaround - timezone cannot be changed

### 7.2 Attendance Recording

**Edge Case: Employee tries to check in on weekend**
* **Validation**: Check if current date is Saturday or Sunday
* **Action**: Block check-in with message "Weekends are non-working days"
* **Resolution**: Employee cannot check in on weekends

**Edge Case: Employee tries to check in on public holiday**
* **Validation**: Check if current date is marked as public holiday
* **Action**: Block check-in with message "Today is a public holiday (Holiday Name)"
* **Resolution**: Employee cannot check in on configured holidays

**Edge Case: Employee tries to check in on approved leave day**
* **Validation**: Check if current date is in approved leave range
* **Action**: Block check-in with message "You have approved leave today"
* **Resolution**: Employee must cancel leave request first (requires manager approval)

**Edge Case: Employee forgets to check in**
* **Validation**: End-of-day job runs and marks missing check-ins as absent
* **Action**: Attendance record created with status: absent
* **Resolution**: Employee must request retroactive sick leave or accept absence

**Edge Case: Employee forgets to check out**
* **Validation**: No automatic check-out
* **Action**: Attendance record remains with null check-out time
* **Resolution**: Does not affect attendance %, only hours calculation is incomplete

**Edge Case: Duplicate check-in attempt**
* **Validation**: Check if attendance record exists for employee + date
* **Action**: Block check-in with message "You already checked in today at [time]"
* **Resolution**: Show current day status instead

**Edge Case: Check-out before check-in**
* **Validation**: Check if check-in exists before allowing check-out
* **Action**: Block check-out with message "You must check in first"
* **Resolution**: Employee must check in before checking out

**Edge Case: Very late check-in (e.g., 4 hours late)**
* **Validation**: Calculate penalty (240 minutes late = 24% penalty)
* **Action**: Allow check-in but show warning about high penalty
* **Resolution**: Counts as present with significant penalty, employee may prefer requesting leave

**Edge Case: Check-in after end-of-day cutoff**
* **Validation**: Check if current time > end-of-day cutoff (e.g., 11:59 PM)
* **Action**: Block check-in with message "Check-in window closed"
* **Resolution**: Mark as absent, employee must request retroactive leave

### 7.3 Leave Management

**Edge Case: Employee requests retroactive sick leave beyond allowed window**
* **Validation**: Check if date range is within allowed retroactive period (e.g., 3 days)
* **Action**: Block request with message "Sick leave must be submitted within [X] days"
* **Resolution**: Employee must accept absence or provide documentation to manager

**Edge Case: Overlapping leave requests**
* **Validation**: Check for existing approved leave in requested date range
* **Action**: Block request with message "You have existing leave for these dates"
* **Resolution**: Employee must cancel existing leave first

**Edge Case: Leave request for past dates (non-sick leave)**
* **Validation**: Check if start date is in the past
* **Action**: Block request with message "Regular leave cannot be requested retroactively"
* **Resolution**: Use sick leave if within window, otherwise accept absence

**Edge Case: Employee checks in then requests leave for same day**
* **Validation**: Check if check-in exists for leave date
* **Action**: Block leave request with message "You already checked in today"
* **Resolution**: Employee must decide: keep check-in or cancel check-in for leave

### 7.4 Data Integrity

**Edge Case: Manager tries to edit historical attendance**
* **Validation**: Check if attendance record is immutable (after day ends)
* **Action**: Block edit, allow annotation only
* **Resolution**: Manager can add notes/comments but cannot modify timestamps or status

**Edge Case: Employee deactivated mid-month**
* **Validation**: Deactivation sets status to inactive, preserves historical data
* **Action**: Block future check-ins, keep past attendance intact
* **Resolution**: Monthly report includes data up to deactivation date

**Edge Case: Company settings changed mid-month**
* **Validation**: Settings changes apply to future attendance only
* **Action**: Historical attendance uses settings from original check-in date
* **Resolution**: Past penalties are not recalculated with new settings

### 7.5 Timezone & Time Handling

**Edge Case: Employee travels to different timezone**
* **Validation**: All timestamps stored with company timezone
* **Action**: Check-in recorded in company timezone regardless of employee location
* **Resolution**: Employee sees times in company timezone, may appear early/late due to travel

**Edge Case: Daylight Saving Time transition**
* **Validation**: Use timezone-aware timestamps
* **Action**: System handles DST transitions automatically
* **Resolution**: No impact on attendance calculations

### 7.6 Report Generation

**Edge Case: Generate report for employee's first partial month**
* **Validation**: Only count working days after employee join date
* **Action**: Exclude dates before join date from total working days
* **Resolution**: Fair calculation based on actual expected working days

**Edge Case: Employee has 100% attendance but low score due to lateness**
* **Validation**: This is expected behavior
* **Action**: Report clearly shows 100% attendance (20/20) with late penalty breakdown
* **Resolution**: Educate users on difference between attendance % and attendance score

**Edge Case: No attendance data for selected month**
* **Validation**: Check if any attendance records exist
* **Action**: Show empty report with message "No attendance data for this period"
* **Resolution**: Normal for future months or new employees

---

## 8. Non-Functional Requirements

### 8.1 Performance

* API response time < 2 seconds for all operations
* Report generation < 5 seconds for monthly reports
* Real-time check-in/out processing (< 1 second)
* Dashboard loads in < 3 seconds
* Support up to 1000 employees per company without performance degradation
* Optimize database queries with proper indexing

### 8.2 Security

* Authentication: JWT-based authentication for all API calls
* Authorization: Role-based access control (manager vs employee)
* Password: Minimum 8 characters, must include uppercase, lowercase, number
* Data isolation: Complete tenant isolation, no cross-company data access
* Audit trail: Log all attendance modifications with timestamp, user, and metadata
* HTTPS only for all communications
* Input validation and sanitization on all user inputs
* Rate limiting to prevent abuse
* Geolocation and metadata encryption at rest

### 8.3 Usability

* Simple and intuitive UI following modern design principles
* Responsive design (desktop, tablet, mobile)
* Maximum 3 clicks to perform any major action
* Clear error messages with actionable resolution steps
* Consistent visual language and terminology
* Accessibility: WCAG 2.1 AA compliance
* Support for multiple languages (i18n ready)
* Dark mode support

### 8.4 Reliability

* 99.9% uptime SLA
* Automated backups every 24 hours with point-in-time recovery
* Graceful error handling with user-friendly messages
* Transaction management for data integrity
* Immutable attendance records to prevent data corruption

### 8.5 Scalability

* Support multiple companies (multi-tenant architecture)
* Horizontal scaling capability for API servers
* Database sharding strategy for large-scale deployments
* Efficient caching strategy (Redis) for frequently accessed data
* Asynchronous processing for report generation and exports

### 8.6 Compliance

* GDPR compliance for personal data handling
* Data retention policies (configurable per company)
* Right to be forgotten (employee data deletion)
* Audit logs retained for minimum 2 years
* Export capabilities for compliance reporting

---

## 9. Data Model Summary

### Core Entities

**Company**
* `id`, `title`, `country`, `timezone`, `work_start_time`, `grace_period_minutes`, `late_penalty_rate`, `created_at`, `updated_at`

**Manager**
* `id`, `company_id` (FK), `full_name`, `email`, `password_hash`, `created_at`, `updated_at`

**Employee**
* `id`, `company_id` (FK), `full_name`, `email`, `job_title`, `join_date`, `status`, `created_by_manager_id` (FK), `created_at`, `updated_at`

**Attendance**
* `id`, `employee_id` (FK), `company_id` (FK), `date`, `check_in_time`, `check_in_location`, `check_in_ip`, `check_in_device`, `check_out_time`, `check_out_location`, `check_out_ip`, `check_out_device`, `status`, `late_minutes`, `penalty_percentage`, `manager_annotation`, `is_immutable`, `created_at`, `updated_at`

**NonWorkingDay**
* `id`, `company_id` (FK), `employee_id` (FK, nullable), `type`, `start_date`, `end_date`, `reason`, `status`, `requested_by_employee_id` (FK, nullable), `approved_by_manager_id` (FK, nullable), `created_at`, `updated_at`

**CompanyInvite**
* `id`, `company_id` (FK), `invite_code`, `created_by_manager_id` (FK), `expires_at`, `created_at`

---

## 10. Success Metrics

### Primary KPIs

* **Adoption Rate**: % of employees actively using the system weekly
* **Accuracy**: 99%+ accurate attendance records without duplicates or errors
* **Engagement**: Average monthly report views per manager
* **Compliance**: Zero data integrity issues in audit logs

### User Satisfaction

* Positive user feedback on ease of use (target: 4.5/5 stars)
* Low support ticket volume for attendance recording
* Quick onboarding time (managers can set up company in < 10 minutes)

### Technical Metrics

* API response times within SLAs
* Zero critical bugs in production
* 99.9% uptime achievement
* Database query performance within limits

---

## 11. Assumptions & Constraints

### Assumptions

* All employees work Monday-Friday (no shift work or rotating schedules)
* Company operates in a single timezone (no multi-timezone support per company)
* No flexible working hours or staggered schedules
* Geolocation permissions granted by employees for metadata capture
* Employees have access to smartphone or computer for check-in/out
* Internet connectivity available during check-in/out times

### Constraints

* Company timezone and country cannot be changed after creation (data integrity)
* Manager can only belong to one company at a time
* Attendance records become immutable after end-of-day cutoff
* Late penalty formula is continuous (minutes-based, not tiered)
* No real-time GPS tracking during work hours (only at check-in/out)
* Public holiday data depends on external sources or manual entry

---

## 12. Future Enhancements (Out of Current Scope)

### Phase 2 Features

* **Shift Management**: Support for multiple shifts and rotating schedules
* **Team Structure**: Hierarchical teams where managers see only their assigned employees
* **Advanced Analytics**: Predictive analytics for absenteeism patterns
* **Notifications**: Email/SMS alerts for late check-ins, pending approvals, etc.
* **Mobile App**: Native iOS and Android apps (currently web-responsive only)
* **Biometric Integration**: Optional fingerprint/face recognition for higher security

### Phase 3 Features

* **Payroll Integration**: Export attendance data to payroll systems
* **Performance Reviews**: Link attendance scores to performance evaluations
* **Multi-timezone Support**: Companies operating across multiple timezones
* **Automated Public Holidays**: Real-time API integration for holiday calendars
* **Overtime Tracking**: Calculate and approve overtime hours
* **Project Time Tracking**: Link attendance to specific projects or clients

---

## 13. Glossary

* **Attendance %**: Percentage of working days with check-in (on-time or late)
* **Attendance Score**: Final score after subtracting late penalties from attendance %
* **Company/Workspace**: Multi-tenant entity representing an organization
* **Grace Period**: Minutes after work start time before check-in is considered late
* **Late Minutes**: Minutes between check-in and (work start + grace period)
* **Late Penalty**: Percentage deducted from attendance score based on late minutes
* **Non-Working Day**: Any day excluded from working days calculation (holiday, leave, etc.)
* **Total Working Days**: Weekdays minus all exclusions (holidays, approved leave, etc.)
* **Unauthorized Absence**: Missing check-in on a working day without approved leave
