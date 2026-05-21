# Strict Portal Role Separation & Admission Link Isolation

This plan aims to isolate the portal experience for Faculty, Students, and Parents by ensuring they only see relevant links and cannot access each other's dashboards. It also hides admission-related content for these authenticated academic roles.

## User Review Required

> [!IMPORTANT]
> **Inter-role Access**: If a user belongs to multiple groups (e.g., an Administrator who is also a Faculty member), they will currently see all dashboards they have access to. Should we force a single view even for Admins?
> 
> **Admission Links**: We will globally hide "My Applications" for any user identified as Faculty or Student. This assumes these users should no longer be interacting with the admission system once enrolled/employed.

## Proposed Changes

---

### [Component] SIS Portal (`sis`)

#### [MODIFY] [portal_templates.xml](file:///d:/New%20folder%20%282%29/custom_addons/sis/views/portal_templates.xml)
- Refine `t-if` conditions for "Faculty Dashboard", "Student Profile", and "My Children" to be strictly role-based.
- Implement a global `xpath` to hide standard portal entries (like Admission/Applications) when the user is in a Faculty or Student group.

#### [MODIFY] [portal_faculty.py](file:///d:/New%20folder%20%282%29/custom_addons/sis/controllers/portal_faculty.py)
- Add a security check at the start of `/my/faculty/dashboard` to verify the user has the `faculty.group_faculty_user` group. Return 404 for unauthorized access.

#### [MODIFY] [portal_student.py](file:///d:/New%20folder%20%282%29/custom_addons/sis/controllers/portal_student.py)
- Add a security check at the start of student profile routes to verify the user has the `student.group_student_user` group. Return 404 for unauthorized access.

---

### [Component] Examination & Survey (`examination`, `academic_survey`)

#### [MODIFY] [examination_portal_templates.xml](file:///d:/New%20folder%20%282%29/custom_addons/examination/views/examination_portal_templates.xml)
- Update visibility of "Award Lists" to be strictly for Faculty/Managers.

#### [MODIFY] [portal_templates.xml](file:///d:/New%20folder%20%282%29/custom_addons/academic_survey/views/portal_templates.xml)
- Update visibility of "Academic Surveys" to be role-specific (Students for participating, Faculty for viewing results).

---

### [Component] Academy Core (`odoo19_academy`)

#### [MODIFY] [portal.py](file:///d:/New%20folder%20%282%29/custom_addons/odoo19_academy/controllers/portal.py)
- Modify `_prepare_home_portal_values` to suppress admission counts for authenticated academic roles, preventing them from seeing "My Applications" even if the template is not found.

## Verification Plan

### Manual Verification
1. **Faculty Access**: Login as a Faculty user. Confirm only the Faculty Dashboard is visible. Try accessing `/my/student/profile` and verify it fails.
2. **Student Access**: Login as a Student. Confirm only the Student Profile is visible. Try accessing `/my/faculty/dashboard` and verify it fails.
3. **Admission Isolation**: Confirm "My Applications" is completely hidden for both Faculty and Students.
4. **Admin Access**: Login as Administrator. Confirm all academic dashboards remain accessible (if linked).
