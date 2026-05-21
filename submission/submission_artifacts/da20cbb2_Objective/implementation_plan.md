# Objective
Consolidate attendance and grading to the Primary Class (`registration.class.offering`), remove hardcoded grading fields in favor of dynamic teacher rubrics, adapt the academic schemas for the Pakistan Education System, and enhance the UI Kanban views for Faculty and Parents.

## 1. Primary Class Workflow Shift
Currently, grading and attendance hit the fragmentation point of timetable `activities`.
- **Action:** Update `sis/controllers/portal_faculty.py` and QWeb templates to anchor all teacher actions strictly on `registration.class.offering` (Primary Class). The dashboard will loop over the teacher's active Classes. Gradebook and Attendance endpoints will be securely linked to the `class_offering_id`.

## 2. Dynamic Gradebook Configuration (No Hardcoded Columns)
Presently, `examination.gradebook.line` contains fields like `theory_obtained`, `objective_obtained`, and `practical_obtained` based on BISE formats.
- **Action Python:** Remove these static columns from `examination.gradebook.line`. 
- **Action Logic:** Ensure `_compute_total` calculates the final score strictly by summing the dynamic `score_ids` (Rubrics). 
- **Action XML:** Remove these columns from `examination/views/gradebook_views.xml`. This fully transitions the control to the teacher via the "Rubrics" model.

## 3. Pakistan Academic System Enhancements
The underlying models currently use generic Western terminology for Careers (Undergraduate, Graduate).
- **Action:** Update the `career` selection in `registration.course` and allied models to include standard Pakistan tiers: 
  - `primary` (Primary/Middle)
  - `matric` (Matriculation - 9th/10th)
  - `intermediate` (Intermediate/FSc/FA - 11th/12th)
  - `undergraduate` (Bachelors)
  - `postgraduate` (Masters/PhD)
- **Action:** Add specific Board/University tracking headers or fields (like "BISE Registration Number") to the Student Profile if needed. 

## 4. Enhanced Kanban Views
- **Parent View (`sis/views/parent_views.xml`):**
  - Create a new robust `<kanban>` view for Parents showing their avatar, contact details, total associated children, and KPI badges (like unpaid fees or attendance warnings).
- **Faculty View (`faculty/views/faculty_views.xml`):**
  - Enhance the existing Kanban view to show dynamic badges for their department, load capacity visually, and clean up the grid layout using Odoo 19 Flexbox utility classes.

## User Review Required
> [!IMPORTANT]
> 1. Removing `theory_obtained`, `objective_obtained`, etc., will delete any data currently stored in those specific columns in the database. Are you okay with this underlying schema change? 
> 2. For the Pakistan academic tiers, do you need custom grading scales strictly capped at 33% (Matric/Inter pass marks) instead of the generic GPA scales?

Please approve this expanded plan, and I will begin the refactoring process!
