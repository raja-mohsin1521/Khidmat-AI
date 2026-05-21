# Implementation Plan - Rich Student Portal Profile Enhancement

The goal is to transform the Student Profile portal from a simple attendance view into a comprehensive academic dashboard including Enrollment, Exams, and Finance details.

## User Review Required

> [!IMPORTANT]
> **Data Scope**: I will be integrating data from `examination` (date sheets and grades) and `sis` (fees plans). I'll assume that students should only see "Published" date sheets and "Published" gradebooks.

## Proposed Changes

### 1. Controller Logic Update
#### [MODIFY] [sis/controllers/portal_student.py](file:///d:/New%20folder%20(2)/custom_addons/sis/controllers/portal_student.py)
- Fetch **Enrolled Subjects** from current registration.
- Fetch **Exams Date Sheet** (published) for the student's study scheme.
- Fetch **Student Grades** (published) from gradebook lines.
- Fetch **Fees Plan** and outstanding balance.

### 2. Template Redesign
#### [MODIFY] [sis/views/portal_templates.xml](file:///d:/New%20folder%20(2)/custom_addons/sis/views/portal_templates.xml)
- Implement a **Tabbed Interface** for the Student Profile:
    - **Dashboard**: Summary tiles (GPA, Attendance %, Outstanding Fees, Next Exam).
    - **Academic**: List of current subjects with detailed attendance.
    - **Examinations**: Combined view of Date Sheet (upcoming) and Results (past/current).
    - **Finance**: Fee installments, paid vs remaining amounts with challan references.

## Verification Plan

### Automated Tests
- Restart Odoo server.
- Log in as the student `umariftikhar9919@gmail.com`.
- Verify the `/my/student/profile` page loads all tabs without 500 errors.

### Manual Verification
- Check if the Outstanding Fees amount matches the `Remaining Amount` in the database.
- Check if the Exam Date Sheet matches the `published` date sheet for the student's program.
