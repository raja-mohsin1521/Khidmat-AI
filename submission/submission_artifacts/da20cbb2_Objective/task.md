# Academic Portal Overhaul

## Phase 1: Dynamic Grading & Pakistan Academic Tiers
- [x] Remove `theory_obtained`, `objective_obtained`, `practical_obtained` from `examination.gradebook.line`
- [x] Remove BISE static fields from `examination/views/gradebook_views.xml`
- [x] Update `_compute_total` to sum only dynamic `score_ids` + `grace_marks`
- [x] Update `registration.course` and allied models with Pakistan `career` tiers (Matric, Inter, etc.)

## Phase 2: Portal Primary Class Integration
- [x] Update Faculty Dashboard Controller to list `registration.class.offering` instead of `activities`
- [x] Update Faculty attendance matrix logic to map back up to `class_offering_id`
- [x] Restructure routes to use `<model("registration.class.offering"):offering>`
- [x] Update `portal_templates.xml` to dynamically render Primary Class cards instead of Activity slots

## Phase 3: Parent & Faculty Kanban UI
- [x] Design and implement enhanced `sis.parent` kanban view.
- [x] Redesign `faculty.faculty` kanban view.
- [x] Resolve Odoo 19 `GEOIP` crash & icon/label warnings.
- [/] Verify final system stability & UI rendering.
