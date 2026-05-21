# Security Enhancement Implementation Plan

This plan outlines a standardized security framework across all custom modules to enforce defined roles for Managers, Coordinators, and standard Users.

## User Review Required

> [!IMPORTANT]
> I will centralize the security group definitions in the `odoo19_academy` module. All other modules will inherit these groups for their access rights and UI visibility.

- **Manager**: full rights (CRUD).
- **Coordinator**: Can create/edit records but **cannot delete (Unlink)** and **cannot access configuration** models/menus. Critical workflow buttons (Confirm, Publish, Cancel) will be restricted to Managers.
- **User**: Read-only access to specific dashboards/list views. No ability to create or edit records.

## Proposed Changes

### 1. Core Security Definitions (`odoo19_academy`)
#### [MODIFY] [security.xml](file:///d:/New%20folder%20%282%29/custom_addons/odoo19_academy/security/security.xml)
- Update/Add groups:
    - `group_academy_manager`: Academy Manager
    - `group_academy_coordinator`: Academy Coordinator (implied by User)
    - `group_academy_user`: Academy Dashboard User (implied by Portal/base.group_user)

### 2. Access Rights (`ir.model.access.csv`)
I will update the CSV files in **EVERY** custom module:
- `registration`, `sis`, `student`, `faculty`, `examination`, `timetable_management`, `academic_survey`.

**Permissions Matrix:**
| Role | Read | Write | Create | Unlink |
| --- | --- | --- | --- | --- |
| **Manager** | 1 | 1 | 1 | 1 |
| **Coordinator (Functional)** | 1 | 1 | 1 | 0 |
| **Coordinator (Config)** | 1 | 0 | 0 | 0 |
| **User** | 1 | 0 | 0 | 0 |

### 3. UI Level Restrictions (Menus & Buttons)
I will perform a global update across all XML views:

#### Configuration Menus
All menus under "Configuration" or "Settings" headings will be restricted:
```xml
<menuitem id="..." name="Configuration" parent="..." groups="odoo19_academy.group_academy_manager"/>
```

#### Critical Buttons
Buttons that trigger irreversible or state-changing actions will be restricted to Managers:
- `action_confirm`, `action_cancel`, `action_approve`, `action_publish`, `action_generate`.
```xml
<button name="action_confirm" type="object" groups="odoo19_academy.group_academy_manager"/>
```

## Open Questions

- **Dashboard Definition**: For the "Academy User" role, should they be restricted to *only* see the Dashboard, or can they view standard list views of all modules in read-only mode? I will assume read-only access to all list views unless instructed otherwise.

## Verification Plan

### Automated Verification
- Run Odoo upgrade and verify no "id not found" errors in `ir.model.access.csv`.

### Manual Verification
1. Login as **Coordinator**:
    - Verify "Configuration" menus are hidden.
    - Open a student/class record and verify the "Delete" action is absent.
    - Verify buttons like "Confirm Admission" or "Publish Result" are hidden.
2. Login as **User**:
    - Verify all forms are read-only.
    - Verify only the Dashboard and basic list views are visible.
