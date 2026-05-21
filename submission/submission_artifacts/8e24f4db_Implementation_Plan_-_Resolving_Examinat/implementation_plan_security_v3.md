# Security Overhaul & Button Access Cleanup

This plan addresses the current system crash and completes the requested security updates across all academic modules, including the removal of group-based button restrictions.

## User Review Required

> [!IMPORTANT]
> **Button Access**: You mentioned "remove security checks from buttons". I will interpret this as **deleting the `groups="..."` attribute** from all buttons in XML views. This means any user with access to the model will be able to see and click those buttons, regardless of their specific role (User/Coordinator/Manager). 
> **Please confirm if you prefer this or if you want them updated to the new module-specific manager groups.**

> [!WARNING]
> **Academic Survey**: I will implement the standard 3-tier isolated privilege model for the `academic_survey` module to fix the current "External ID not found" crash.

## Proposed Changes

### 1. [Fix & Update] Academic Survey Module
#### [NEW] [survey_security.xml](file:///d:/New%20folder%20(2)/custom_addons/academic_survey/security/survey_security.xml)
- Define `privilege_survey`.
- Define `group_survey_user`, `group_survey_coordinator`, `group_survey_manager`.
#### [MODIFY] [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/academic_survey/__manifest__.py)
- Include `security/survey_security.xml`.
#### [MODIFY] [ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/academic_survey/security/ir.model.access.csv)
- Map models to the new local groups.

### 2. [Cleanup] Global Button Access
#### [MODIFY] All XML Views
- Search for and remove `groups="..."` attributes from `<button>` tags across:
    - `odoo19_academy`
    - `student`
    - `sis`
    - `registration`
    - `examination`
    - `faculty`
    - `timetable_management`
    - `academic_survey`

### 3. [Audit] Odoo 19 Privilege Alignment
- Ensure all modules follow the `res.groups.privilege` pattern.
- Verify `base.user_admin` and `base.user_root` are assigned to all manager groups to ensure administrative access.

## Open Questions

- Should I remove `groups` from **all** buttons or only those previously restricted to `group_academy_manager`?
- For `academic_survey`, did you intend for students to have a specific role, or should they remain in `base.group_portal`?

## Verification Plan

### Automated Tests
- Run `odoo-bin -u all` to ensure the registry loads and models are accessible.
- Use the subagent to verify buttons are visible for different user roles in a browser session.

### Manual Verification
- Verify the **Settings > Users** page shows all module-specific privilege categories.
