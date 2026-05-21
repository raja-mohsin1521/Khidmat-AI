# Implementation Plan - Emptying Database Data

The user wants to clear all data from the database, leaving only the administrator user. This is a highly destructive operation and will result in the loss of all records in custom modules (students, parents, attendance, exams, etc.) and all non-admin users.

## User Review Required

> [!CAUTION]
> **This action is permanent and irreversible.** All student records, attendance logs, exam results, and user accounts (except admin) will be deleted.

## Proposed Changes

### Data Clearing Script
I will create a Python script to be executed within the Odoo environment (using `odoo-bin shell` or XML-RPC) that will:

1. **Clear Transactional Data**:
   - `sis.attendance`
   - `examination.gradebook.line`
   - `examination.gradebook`
   - `examination.date.sheet.line`
   - `examination.date.sheet`
   - `registration.subject.registration`
   - `registration.class.offering`
   - `academic.survey.response`
   - `timetable.timetable`
   - `timetable.slot`

2. **Clear Master Data**:
   - `student.student`
   - `sis.parent`
   - `academy.program`
   - `academy.academic.session`
   - `academy.term.scheme`
   - `student.quota`

3. **Clear Users & Partners**:
   - `res.users` (Delete all except UID 1 and UID 2)
   - `res.partner` (Delete all that are not associated with remaining users or the main company)

## Verification Plan

### Manual Verification
- After execution, I will verify the count of records in key models (e.g., `student.student`, `res.users`) to ensure they are empty or contain only the admin user.
