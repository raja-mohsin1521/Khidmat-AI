# Task Checklist

- [x] Create `custom_addons/student` addon folder structure for Odoo 19
    - [x] Clean up previous `student` directory created at root
    - [x] Create `__init__.py` and `__manifest__.py`
    - [x] Create `models/` directory and files
    - [x] Create `controllers/` directory and files
    - [x] Create `views/` directory and files
    - [x] Create `security/` directory and files
    - [x] Create `demo/` directory and files

- [x] **Student Profile Auto-creation:**
    - [x] Add extended fields to `student.student` matching `student.application`
    - [x] Update `student` addon dependencies to include `odoo19_academy`
    - [x] Hook into `action_send_offer_letter_email` in `merit_selection_register.py` to auto-create profiles
    - [x] Update student views to render the new extended fields

- [x] **Student Profile Enhancements:**
    - [x] Add `first_name` and `last_name` fields to student profile
    - [x] Create computed/stored unique `student_id` (TermCode + CareerCode + DeptCode + Seq)
    - [x] Implement sequence generation logic for the custom unique format

- [x] **Bug Fixes:**
    - [x] Fix XML parsing error for `application_id` on module upgrade

- [x] **Bug Fixes:**
    - [x] Fix XML parsing error for `application_id` on module upgrade

- [x] **Automation Fixes:**
    - [x] Auto-send pending offer letters on `action_close_admission`

- [x] **UI & Display Enhancements:**
    - [x] Generate and set module `icon.png` in `student/static/description/`
    - [x] Generate and set module `icon.png` in `odoo19_academy/static/description/`
