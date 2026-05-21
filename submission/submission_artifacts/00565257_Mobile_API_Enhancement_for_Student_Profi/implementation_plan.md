# Mobile API Enhancement for Student Profile

The goal is to replicate all data available in the Student Portal web controller (`/my/student/profile`) into the Mobile API.

## User Review Required

> [!IMPORTANT]
> The data structure for attendance and exam results will be more detailed to match the web portal. I will implement separate endpoints for these sections to keep the mobile app responsive, matching the existing structure in the mobile controller.

## Proposed Changes

### Academy Mobile API Component

#### [MODIFY] [main.py](file:///d:/New%20folder%20%282%29/custom_addons/academy_mobile_api/controllers/main.py)
- **Update `student_profile`**: Add any missing fields from `student.student` that are used in the portal.
- **Update `student_attendance`**: Change from aggregate attendance to subject-wise attendance with history, exactly as in `portal_student.py`.
- **NEW Endpoint `/api/mobile/student/enrolled_subjects`**: Return list of subjects for the current term.
- **NEW Endpoint `/api/mobile/student/date_sheets`**: Return published exam schedules.
- **NEW Endpoint `/api/mobile/student/exam_results`**: Return session-wise exam results, grades, and subject-wise marks.
- **Update `student_fees`**: Ensure it returns all necessary data from `fees_plan`.

## Verification Plan

### Automated Tests
- I will use JSON-RPC calls to verify each endpoint.
- Comparison with `portal_student.py` logic to ensure data parity.

### Manual Verification
- Verify JSON responses for a student account.
