# Implementation Plan - Resolving Examination Reporting Errors

This plan addresses the `ValueError`, `KeyError`, and `Missing Record` errors in the Examination and SIS modules by adding pre-emptive validation, correcting field paths, and properly registering shared resources.

## User Review Required

> [!IMPORTANT]
> I will implement `ValidationError` checks in the Wizards to ensure that if a report is requested for a session or department with no data, a user-friendly message is shown instead of a traceback.
> I will also fix the underlying field paths and missing record references.

## Proposed Changes

### Core Academic Module (`odoo19_academy`)

#### [MODIFY] [__manifest__.py](file:///d:/New%20folder%20(2)/custom_addons/odoo19_academy/__manifest__.py)
- Register `report/academic_report_templates.xml` in the `data` section.

---

### Registration Module (`registration`)

#### [MODIFY] [registration_report_wizard.py](file:///d:/New%20folder%20(2)/custom_addons/registration/wizard/registration_report_wizard.py)
- **Pre-emptive Validation**: Done.
- **Model Name Alignment**: Ensure all search calls use `registration.subject.registration` and `registration.class.offering`.

#### [MODIFY] Registration Wizards & Security
- **Wizards**: Update `section_assignment_wizard.py` and `bulk_enrollment_wizard.py` to use fully qualified model names.
- **Security**: Align `ir.model.access.csv` with the updated model names.
- **Report Actions**: Audit `registration_reporting.xml` to ensure every `ir.actions.report` uses `registration.` prefixes for models.

---

### Global Alignment (Cross-Module)

#### [MODIFY] [SIS Module](file:///d:/New%20folder%20(2)/custom_addons/sis)
- **Model References**: Replace `subject.registration` with `registration.subject.registration` in wizards (`class_promotion_wizard.py`) and controllers (`portal_student.py`, `portal_parent.py`).

#### [MODIFY] [Examination Module](file:///d:/New%20folder%20(2)/custom_addons/examination)
- **Model Names**: Fix legacy references in `gradebook.py` and `section_assignment_wizard_inherit.py`.

---

### SIS Module (`sis`)

#### [MODIFY] [sis_report_wizard.py](file:///d:/New%20folder%20(2)/custom_addons/sis/wizard/sis_report_wizard.py)
- **Pre-emptive Validation**: Add `ValidationError` checks to ensure:
    - Data exists for the selected `session_id` and `department_id` before attempting search.
    - Specific student exists if `student_id` is required for a report type.
- **Relational Path Fixes**: Correct invalid field paths in report generation domains.
    - `department_id` -> `program_id.dept_id` for Student models.
    - `student_id.department_id` -> `student_id.program_id.dept_id` for Attendance models.

---

### Examination Module (`examination`)

#### [MODIFY] [examination_report_wizard.py](file:///d:/New%20folder%20(2)/custom_addons/examination/wizard/examination_report_wizard.py)
- **Pre-emptive Validation**: Add checks for existing results/date sheets before printing.
- **Action ID Alignment**: Align report action XML IDs with the actual definitions.

#### [MODIFY] [examination_reports.xml](file:///d:/New%20folder%20(2)/custom_addons/examination/reports/examination_reports.xml)
- Define `action_report_master_gazette` for `examination.result.sheet`.
- Define `action_report_subject_award` for `examination.gradebook`.
- Define `action_report_student_dmc` for `examination.result.sheet.line`.
- Add templates for these new reports, ensuring they use Odoo 19 `t-out` syntax and premium aesthetics.

#### [MODIFY] [examination_reporting_v2.xml](file:///d:/New%20folder%20(2)/custom_addons/examination/reports/examination_reporting_v2.xml)
- Minimal changes if any, mostly ensuring consistency with `v1` reports.

## Open Questions
- Should the "Master Gazette" show all subjects for each student in a horizontal format (Broadsheet) or a vertical list? (I will implement a standard Broadsheet layout).

## Verification Plan

### Automated Tests
- Perform a module upgrade of `odoo19_academy` and `examination`.
- Use the `examination.report.wizard` through the UI to trigger each report type.

### Manual Verification
- Verify that `Master Result Gazette` correctly pulls data from `examination.result.sheet`.
- Verify that `Subject Award List` correctly pulls data from `examination.gradebook`.
- Verify that the layout loads correctly without the "Template not found" error.
