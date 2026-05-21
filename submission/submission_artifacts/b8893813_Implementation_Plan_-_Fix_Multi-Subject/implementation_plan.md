# Implementation Plan - Fix Multi-Subject Enrollment Visibility

The system currently fails to enroll students in all 4 classes because `registration.subject.registration` records are linked to exactly one `registration.class.offering` via a `Many2one` field. This results in the student only appearing in the list of the first matching class offering.

## Proposed Changes

### [Registration Module](file:///d:/new%20folder%20(2)/custom_addons/registration)

#### [MODIFY] [class_offering.py](file:///d:/new%20folder%20(2)/custom_addons/registration/models/class_offering.py)
- Change `student_registration_ids` from `One2many` to `Many2many`.
- Implement a `_compute_student_registrations` method to dynamically find all `registration.subject.registration` records that contain the offering's subject.
- Update `_compute_student_count` to use the new field.
- Update `action_view_students` to return an action with a domain that matches the dynamic logic.

#### [MODIFY] [subject_registration.py](file:///d:/new%20folder%20(2)/custom_addons/registration/models/subject_registration.py)
- Update `_compute_class_offering` logic. Since a registration can now belong to multiple offerings, this field becomes less relevant for "enrollment" but remains useful as a "Primary Class" indicator. I will ensure it doesn't limit the student's visibility in other classes.

## Verification Plan

### Automated Tests
- No automated test suite available, will rely on manual verification in the Odoo UI.

### Manual Verification
1. Create a `Subject Registration` with multiple subjects.
2. Approve the registration.
3. Navigate to each of the 4 `Primary Classes` (Offerings).
4. Verify that the student appears in the "Students" tab of **all** 4 offerings, not just the first one.
5. Verify that the "Students Count" stat on each offering is correct.
6. Verify that "Attendance" and "Gradebook" in the Faculty Portal show the student for all relevant offerings.
