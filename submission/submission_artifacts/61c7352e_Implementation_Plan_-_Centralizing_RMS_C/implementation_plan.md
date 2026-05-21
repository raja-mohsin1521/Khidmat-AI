# Implementation Plan - Centralizing RMS Colors

This plan outlines the steps to extract all core colors of the Restro Management System (RMS), store them in environment variables, and ensure they are used consistently across the online ordering platform.

## User Review Required

> [!IMPORTANT]
> I will centralize the following 4 core color categories in your `.env` file:
> 1. **Primary Color**: Used for buttons, highlights, and brand identity.
> 2. **Secondary Color**: Used for surfaces, cards, and secondary elements.
> 3. **Text Color**: Pulling both primary and secondary text variants.
> 4. **Other (Accent/Tertiary)**: Used for special badges and micro-interactions.

I will use the following default values extracted from your current design:
- **Primary**: `#E31B23`
- **Secondary**: `#141414`
- **Text**: `#FFFFFF` (Primary) / `#6C757D` (Secondary)
- **Other**: `#FF6B00` (Accent)
- **Background**: `#050505` (Dark) / `#F8F9FA` (Light)

## Proposed Changes

### Configuration

#### [MODIFY] [.env](file:///d:/RMS/online-ordering/.env)
Update `.env` with the following variables:

**Dark Theme Variables:**
- `VITE_PRIMARY_COLOR_DARK`
- `VITE_SECONDARY_COLOR_DARK`
- `VITE_TERTIARY_COLOR_DARK`
- `VITE_BG_DARK`
- `VITE_TEXT_PRIMARY_DARK`
- `VITE_TEXT_SECONDARY_DARK`

**Light Theme Variables:**
- `VITE_PRIMARY_COLOR_LIGHT`
- `VITE_SECONDARY_COLOR_LIGHT`
- `VITE_TERTIARY_COLOR_LIGHT`
- `VITE_BG_LIGHT`
- `VITE_TEXT_PRIMARY_LIGHT`
- `VITE_TEXT_SECONDARY_LIGHT`

### Core Logic

#### [MODIFY] [App.jsx](file:///d:/RMS/online-ordering/src/App.jsx)
- Update the `useEffect` responsible for theme application to use the new environment variables.
- Ensure `--accent` (Tertiary) and other new variables are set as CSS properties.

#### [MODIFY] [index.css](file:///d:/RMS/online-ordering/src/index.css)
- Update `:root` and `[data-theme="light"]` blocks to use the CSS variables where hardcoded values might still exist.
- Ensure `--accent` is consistently used for tertiary highlights.

### Component Styling
- Audit components like `Navigation`, `ProductCard`, and `Hero` to ensure they rely on the centralized CSS variables rather than hardcoded hex values.

## Verification Plan

### Manual Verification
- Toggle between Light and Dark modes to ensure all colors are applied correctly from the environment variables.
- Verify that the "Tertiary" (Accent) color appears in expected places (e.g., hover states, badges).
- Inspect the DOM elements to confirm CSS variables (e.g., `--primary`, `--text-muted`) are updated dynamically.
