# Odoo 19 Security & Structural Overhaul Plan

This plan addresses the critical circular dependency issue between the Admission and Student modules and implements a granular security hierarchy tailored for the **new Odoo 19 Privilege-based security model**.

## User Review Required

> [!IMPORTANT]
> **Odoo 19 Security Change**: Odoo 19 has replaced the old `category_id` field in groups with a new **Privilege** system. I have adapted our 3-tier role strategy to fit this new professional standard.

> [!CAUTION]
> **Role Reassignment**: After these changes, you will see a much cleaner User settings page where you can pick "User", "Coordinator", or "Manager" for each academic area (Admission, SIS, etc.). You will need to re-select these for your users.

---

## Phase 1: Structural Repair (Circular Dependency)

### [MODIFY] [odoo19_academy](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy)
#### [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/__manifest__.py) [MODIFY]
- Revert `depends` to exclude `student`.
#### [models/merit_selection_register.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/merit_selection_register.py) [MODIFY]
- Remove Student creation logic (moved to `student` module).
#### [models/certificate_management.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/certificate_management.py) [DELETE]
- Relocated to `student`.

### [MODIFY] [student](file:///d:/New%20folder%20(2)/custom_addons/student)
#### [models/merit_inherit.py] [NEW] & [models/academy_certificate.py] [NEW]
- House the relocated logic and models here to resolve the boot crash.

---

## Phase 2: Odoo 19 Security Implementation

### [MODIFY] [odoo19_academy](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy)
#### [security/security_v19.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/security.xml) [MODIFY]
- Define `ir.module.category` for **Academy Management**.
- Define `res.groups.privilege` for **Admission**.
- Define `res.groups` for Admission: **User**, **Coordinator**, **Manager**.

### [MODIFY] [sis](file:///d:/New%20folder%20(2)/custom_addons/sis), [registration](file:///d:/New%20folder%20(2)/custom_addons/registration), etc.
#### [security/security.xml] [CREATE]
- Define module-specific Privileges (e.g., "SIS Access") under the Academy Category.
- Define 3-tier groups (User, Coordinator, Manager) linked to these Privileges.

#### [ir.model.access.csv] [MODIFY]
- Update all Access Control Lists to point to these new module-specific groups.

---

## Verification Plan

### Automated Tests
1. **Startup Check**: Confirm Odoo loads the registry without `ValueError: Invalid field 'category_id'`.
2. **Upgrade Check**: Perform a full upgrade of all modified modules.
3. **UI Check**: Verify the User form displays the new "Academy" category with its functional privileges.

### Manual Verification
- Assign a test user to "Admission: Coordinator" and "SIS: User".
- Verify that they can edit Admission records but only view SIS records.
