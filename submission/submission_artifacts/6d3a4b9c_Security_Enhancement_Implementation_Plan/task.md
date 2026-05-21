# Task: Reporting Fixes & Academic Survey Module

## 1. Critical Fixes (Reporting & Timetable)
- [ ] Fix `odoo19_academy` manifest load order and missing report files.
- [ ] Remove `context` attribute from all `menuitem` tags (schema compliance).
- [ ] Fix `timetable.setup.wizard` column mismatch error.
- [ ] Run full upgrade to verify system stability.

## 2. Academic Survey Module Development
- [ ] Initialize `academic_survey` module structure.
- [ ] Implement models (`academic.survey`, `question`, `response`).
- [ ] Create Backend Views (Wizards, Management UI).
- [ ] Implement Portal Controller (Routes for listing and taking surveys).
- [ ] Develop Portal Views (Surveys tab in profile + Survey Form template).
- [ ] Add 15 core features logic (Anonymous toggle, Mandatory blocks, etc.).

## 3. SIS Module Expansion
- [ ] Add 10 new menus to `sis_menus.xml`.

## 4. Final Verification
- [ ] Verify each survey type (Faculty, Subject, School).
- [ ] Verify portal submission process.
- [ ] Verify analytics aggregation in backend.
- [ ] Verify all reports open correctly after manifest fixes.
