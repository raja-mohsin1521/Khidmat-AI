# Security, Multi-Company, and Chatter Integration Plan

This plan details the steps to introduce specific roles (Manager & Coordinator), multi-company data isolation, and chatter (logging) across the Academy and Student modules.

## Proposed Changes

### 1. `student` Module (custom_addons/student/)

#### [MODIFY] [models/student_profile.py](file:///d:/New%20folder%20(2)/custom_addons/student/models/student_profile.py)
* Add `_inherit = ['mail.thread', 'mail.activity.mixin']` to the `student.student` model.
* Add `company_id = fields.Many2one('res.company', string='Company', required=True, default=lambda self: self.env.company)` to link the student profile to a specific company.

#### [MODIFY] [views/student_profile_views.xml](file:///d:/New%20folder%20(2)/custom_addons/student/views/student_profile_views.xml)
* Add the chatter widget block at the end of the form view `<sheet>`: 
  ```xml
  <div class="oe_chatter">
      <field name="message_follower_ids" widget="mail_followers"/>
      <field name="activity_ids" widget="mail_activity"/>
      <field name="message_ids" widget="mail_thread"/>
  </div>
  ```
* Add the `<field name="company_id" groups="base.group_multi_company"/>` inside the `student.student` form view to allow assigning the company if the user has multi-company rights.

#### [NEW] [security/security.xml](file:///d:/New%20folder%20(2)/custom_addons/student/security/security.xml)
* Create Record Rules to enforce multi-company data isolation on `student.student`:
  `['|', ('company_id', '=', False), ('company_id', 'in', company_ids)]`
* Remember to add this file to `__manifest__.py` data list.

#### [MODIFY] [security/ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/student/security/ir.model.access.csv)
* Replace the generic `base.group_user` with the specific `odoo19_academy.group_academy_coordinator` and `odoo19_academy.group_academy_manager` to give appropriate access rights to the student profile. Coordinator gets CRUD, Manager gets CRUD.

---

### 2. `odoo19_academy` Module (custom_addons/odoo19_academy/)

#### [MODIFY] [security/security.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/security.xml)
* **Groups**: Create two new security groups:
  1. `group_academy_coordinator`: Basic operational access (CRUD on applications, registers, merit lists, students).
  2. `group_academy_manager`: Full administrative access. Inherits from Coordinator but also has configuration access (CRUD on programs, terms, careers, campuses, etc.).
* **Multi-Company Rules**: Add standard multi-company domain rules `['|', ('company_id', '=', False), ('company_id', 'in', company_ids)]` for all core operational models (`student.applicant`, `student.application`, `academy.program`, `academy.term.scheme`, `merit.selection.register`, etc.).

#### [MODIFY] [security/ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/ir.model.access.csv)
* Re-map all `base.group_user` permissions.
* **Coordinators**: Read/Write/Create/Unlink on operational models (`merit.selection.register`, `student.applicant`, `student.application`, `academy.test.score`). Read-Only on configuration models (`academy.program`, `academy.career`, `academy.campus`, `academy.term.scheme`, etc.).
* **Managers**: Read/Write/Create/Unlink on ALL models.

#### [MODIFY] [models/*.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/)
* Inject the `company_id` field across the following models:
  * `student_application.py` (`student.applicant`, `student.application`)
  * `academy_program.py` (`academy.program`)
  * `term_scheme.py` (`academy.term.scheme`)
  * `admission_register.py` (`admission.register`)
  * `merit_selection_register.py` (`merit.selection.register`)

#### [MODIFY] [views/*.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/views/)
* Add `<field name="company_id" groups="base.group_multi_company"/>` to the form views of the models listed above so the assigned company is visible and editable.

## Verification Plan

### Manual Verification
1. Upgrade the `odoo19_academy` and `student` modules (`odoo-bin -u odoo19_academy,student`).
2. **Access Rights**: Create a test "Coordinator" user and a "Manager" user. Verify the Coordinator cannot edit/create an `academy.program` or `career` but can create `student.application`.
3. **Multi-Company**: Ensure "Multi-Company" is active in general settings. Create a second company. Create an academy program in Company A, log in as a user restricted to Company B, and verify the program from Company A is not visible.
4. **Chatter**: Open a student profile and scroll to the bottom to verify the mail thread and activity mixin (log note, schedule activity, send message) appear correctly.
