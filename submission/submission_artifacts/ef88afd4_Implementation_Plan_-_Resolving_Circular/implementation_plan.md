# Implementation Plan - Resolving Circular Dependency

The server error you are seeing is caused by a circular dependency between the `sis` and `timetable_management` modules. This prevented the database from upgrading correctly, leaving the new column `manual_obtained` missing.

## Proposed Changes

### 1. Relocate Campus Infrastructure to `odoo19_academy`
I will move the Building, Floor, and Classroom models (and their views) from the `sis` module to the base `odoo19_academy` module. Since all other modules already depend on `odoo19_academy`, this centralizes the data and breaks the circular link.

#### [NEW] [campus_management.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/campus_management.py)
#### [MODIFY] [__init__.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/models/__init__.py)
- Import the new models.

#### [NEW] [campus_management_views.xml](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/views/campus_management_views.xml)
- Relocate UI elements.

#### [MODIFY] [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/__manifest__.py)
- Register the new view file.

#### [MODIFY] [ir.model.access.csv](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/security/ir.model.access.csv)
- Move security rules for these models.

### 2. Clean up `sis` Module
- Remove the stale model and view files.
- Ensure the manifest correctly depends on `timetable_management`.

### 3. Final Upgrade
- Run a full stack upgrade on the `wshop` database to initialize all fields and resolve the `UndefinedColumn` error.

## Verification Plan

### Automated Tests
- Run the Odoo upgrade command:
  `python "D:\New folder (2)\server\odoo-bin" -c "D:\New folder (2)\server\odoo.conf" -d wshop -u odoo19_academy,student,faculty,sis,registration,timetable_management,examination --stop-after-init`

### Manual Verification
- Verify that "Buildings" and "Classrooms" are still accessible in the backend.
- Verify that Timetable Slots and Attendance portals are functioning correctly.
