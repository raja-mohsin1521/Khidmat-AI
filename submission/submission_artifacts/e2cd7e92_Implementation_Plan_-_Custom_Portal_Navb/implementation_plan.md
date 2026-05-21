# Implementation Plan - Custom Portal Navbar

The goal is to streamline the portal experience by removing generic website links and "My Account" from the navbar, replacing them with role-specific dashboard links and a direct "Change Password" option.

## User Review Required

> [!IMPORTANT]
> **Navbar Cleanup**: The default Odoo website menu will be hidden for logged-in users to maintain focus on the academic portals.
> **Role Identification**: Dashboard links will be displayed dynamically based on user groups:
> - **Faculty**: Faculty Dashboard (`/my/faculty/dashboard`)
> - **Student**: Student Portal (`/my/student/profile`)
> - **Parent**: Parent Portal (`/my/children`)
> - **Admission**: Applications Dashboard (`/my/applications`)

## Proposed Changes

### [Component] Website UI Customization

#### [NEW] [website_navbar_overrides.xml](file:///d:/New%20folder%20%282%29/custom_addons/odoo19_academy/views/website_navbar_overrides.xml)
- Inherit `portal.user_dropdown`:
    - Hide the default "My Account" link.
    - Add "Change Password" link pointing to `/my/security`.
- Inherit `website.navbar_nav`:
    - Remove the standard `top_menu` links for authenticated users.
    - Inject dynamic navigation links based on user groups:
        - **Admission**: `Admission Dashboard`
        - **Student**: `Student Portal`
        - **Faculty**: `Faculty Portal`
        - **Parent**: `Parent Portal`

## Verification Plan

### Automated Tests
- I will verify the visibility of these links using the browser tool for different test users (`abc` for student, `aabbcc` for parent, and a faculty user).

### Manual Verification
- Log in as different user types and confirm that only the logo, role-specific link, "Change Password", and "Logout" are visible in the navbar.
