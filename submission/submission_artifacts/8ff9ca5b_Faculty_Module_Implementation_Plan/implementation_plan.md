# Faculty Module Implementation Plan

The `faculty` module will provide comprehensive faculty management, integrated with Odoo's Human Resources (`hr`) module. This will allow for common employee features (leave, attendance, payroll) while adding educational-specific functionality.

## Proposed Changes

### [New Module] faculty

Summary: Create a new module in `custom_addons/faculty`.

#### [NEW] [__init__.py](file:///d:/New%20folder%20(2)/custom_addons/faculty/__init__.py)
Initialize the module and its sub-directories.

#### [NEW] [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/faculty/__manifest__.py)
Define module metadata and dependencies (`base`, `hr`, `odoo19_academy`).

#### [NEW] [models/faculty.py](file:///d:/New%20folder%20(2)/custom_addons/faculty/models/faculty.py)
Define the `faculty.faculty` model. Key features:
- Link to `hr.employee` (via `employee_id` field or inheritance).
- Academic Rank (e.g., Professor, Associate Professor, Lecturer).
- Department and Specialization.
- Research Interests and Publication record.
- Academic Qualifications.
- Course handling (linked to `odoo19_academy` models).

#### [NEW] [views/faculty_views.xml](file:///d:/New%20folder%20(2)/custom_addons/faculty/views/faculty_views.xml)
Implement views:
- **List View**: Display faculty name, rank, and department.
- **Form View**: Comprehensive layout with notebook pages for personal info, academic credentials, and work history.
- **Kanban View**: Employee-style cards for quick recognition.
- **Search View**: Filtering by rank, department, and tenure.

#### [NEW] [security/ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/faculty/security/ir.model.access.csv)
Define access rights for faculty management.

## Verification Plan

### Automated Tests
- Module installation and upgrade.
- Access rights verification for Coordinator and Manager roles.

### Manual Verification
- Create a new faculty member and link to an existing employee.
- Verify that academic-specific fields appear correctly in the form view.
- Test filtering and grouping in the list view.
- Check menu navigation.
