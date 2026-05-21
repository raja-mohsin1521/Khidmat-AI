# Structural Fix & Security Overhaul Plan

This plan addresses a critical circular dependency issue between the Admission (`odoo19_academy`) and Student modules that is preventing the Odoo server from starting. Simultaneously, it implements the requested granular security hierarchy across all academic modules.

## User Review Required

> [!CAUTION]
> **CROSS-MODULE REFACTORING**: To fix the server crash, I will move certain models (Certificates) and logic (creating students from merit) from the Admission module into the Student module. This resolves the circular dependency.

> [!IMPORTANT]
> **Security Migration**: All users will need to be re-assigned to the new specific groups (e.g., "Admission: Manager" instead of "Academy Manager") once these changes are applied.

---

## Phase 1: Dependency Correction (Server Crash Fix)

### [MODIFY] [odoo19_academy](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy)
#### [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/__manifest__.py) [MODIFY]
- **Remove** `student` from `depends` to break the circularity.
#### [models/merit_selection_register.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/merit_selection_register.py) [MODIFY]
- **Remove** the `action_send_offer_letter_email` method (logic will move to `student` module).
#### [models/certificate_management.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/certificate_management.py) [DELETE]
- This file will be moved to the `student` module as it is tightly coupled with student profiles.

### [MODIFY] [student](file:///d:/New%20folder%20(2)/custom_addons/student)
#### [models/merit_inherit.py] [NEW]
- Inject student creation logic into `merit.selection.line` using `_inherit`.
#### [models/certificate_management.py] [NEW]
- Relocate the certificate model here.

---

## Phase 2: Security Overhaul (Requested Feature)

### [MODIFY] [odoo19_academy](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy)
#### [security.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/security.xml) [MODIFY]
- Define specific categories for Admission, SIS, Registration, etc.
- Define 3-tier groups (User, Coordinator, Manager) for **Admission**.

### [MODIFY] [sis](file:///d:/New%20folder%20(2)/custom_addons/sis), [registration](file:///d:/New%20folder%20(2)/custom_addons/registration), [examination](file:///d:/New%20folder%20(2)/custom_addons/examination)
#### [security.xml] [CREATE/MODIFY]
- Create/Update module-specific 3-tier groups.
#### [ir.model.access.csv] [MODIFY]
- Re-map all models to the new granular groups.

---

## Verification Plan

### Automated Tests
1. **Registry Test**: Run Odoo server and verify it loads without `TypeError`.
2. **Module Upgrade**: Run `-u odoo19_academy,student,sis,registration,examination`.
3. **Browser Audit**: Log in as admin and verify all new roles appear in Settings.

### Manual Verification
- Verify that "Merit Selection" can still generate students successfully.
- Verify that a user with "SIS: User" rights cannot access the Admission menu.
