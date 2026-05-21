# Walkthrough - Fixing Faculty Access

I have resolved the access error that prevented teachers from viewing their assigned classes.

## Changes Made

### 1. Faculty Security Permissions
Previously, only users in the Registration groups (Coordinator/Manager) could view "Primary Class" records. This caused an error when a teacher (Faculty User) tried to access their dashboard or class list.
- **Fixed**: I have granted **Read Access** to the Faculty group for the following core models:
  - **Primary Classes** (registration.class.offering)
  - **Class Components** (registration.class.component)
  - **Courses** (registration.course)
  - **Sections** (registration.class.section)
  - **Student Registrations** (registration.subject.registration) - allowing teachers to see their student lists.

### 2. Implementation Detail
Added these permissions to the security CSV in the `registration` module, ensuring that any user with the "Faculty / User" group can now successfully view (but not modify) the academic records they are assigned to.

## Verification
Faculty members should now be able to:
1. Log in to their portal.
2. View the list of classes they are teaching.
3. Access student lists and timetable slots without encountering the "Access Denied" message.
