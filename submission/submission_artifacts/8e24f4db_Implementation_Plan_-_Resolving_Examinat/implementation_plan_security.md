# Academic ERP Security Overhaul Plan

The goal is to implement a robust, granular security system across the entire academic ecosystem. Each module will have its own independent "User", "Coordinator", and "Manager" roles, allowing for precise permissions (e.g., an admission officer who cannot modify examination data).

## User Review Required

> [!IMPORTANT]
> **Role Hierarchy**: 
> - **Manager**: Full access (CRUD) to all module records and configurations.
> - **Coordinator**: Operational access (Read, Create, Write). No deletion rights.
> - **User**: Read-only access to dashboards and basic records.

> [!CAUTION]
> **Permission Reset**: After this change, users must be re-assigned to these new specific groups in the Odoo User Settings to regain access to their respective modules.

## Proposed Changes

### [MODIFY] [odoo19_academy] (Core & Admission)
#### [security.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/security.xml) [MODIFY]
- Define new Categories: `Academy: Admission`, `Academy: SIS`, `Academy: Registration`, `Academy: Examination`.
- Define 3-tier groups for **Admission**.

#### [ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/ir.model.access.csv) [MODIFY]
- Re-map all Admission-related models (Applicants, Registers, Applications) to the new Admission groups.

---

### [MODIFY] [sis] (Student Information System)
#### [sis_security.xml](file:///d:/New%20folder%20(2)/custom_addons/sis/security/sis_security.xml) [MODIFY]
- Define 3-tier groups for **SIS** under the "Academy: SIS" category.
- Map models (Attendance, Parents, etc.) in `ir.model.access.csv` to these new groups.

---

### [MODIFY] [registration] (Course Registration)
#### [registration_security.xml] [NEW]
- Define 3-tier groups for **Registration** under the "Academy: Registration" category.
- Update `ir.model.access.csv` to use these specific groups instead of generic academy groups.

---

### [MODIFY] [examination] (Exams & Grading)
#### [examination_security.xml] [NEW]
- Define 3-tier groups for **Examination** under the "Academy: Examination" category.
- Update `ir.model.access.csv` to ensure graders cannot modify exam configurations without "Manager" rights.

---

## Verification Plan

### Automated Tests
- Perform a fresh module upgrade (`-u odoo19_academy,sis,registration,examination`).
- Verify through the browser that the new categories and groups appear in **Settings > Users**.

### Manual Verification
- Create a test user assigned only to "Admission: User" and verify they cannot see SIS or Examination menus.
- Verify that "Coordinator" roles can create records but cannot delete them.
