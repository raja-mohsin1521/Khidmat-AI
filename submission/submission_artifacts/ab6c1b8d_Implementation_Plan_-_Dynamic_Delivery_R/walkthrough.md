# Walkthrough - Automatic Geolocation Request

I have successfully updated both the `client` and `online-ordering` applications to automatically request location permissions when they load.

## Changes Made

### [online-ordering](file:///d:/RMS/online-ordering)
- **[App.jsx](file:///d:/RMS/online-ordering/src/App.jsx)**: Updated the `checkLocationAndPopup` function to trigger `handleDetectLocation()` if the permission state is `prompt`. This causes the browser to show the location request popup immediately if the user hasn't made a choice yet.

### [client](file:///d:/RMS/client)
- **[App.jsx](file:///d:/RMS/client/src/App.jsx)**: Added a `useEffect` hook that calls `navigator.geolocation.getCurrentPosition` when the application initializes. This ensures that the admin dashboard also requests location access, which is necessary for geofencing features like attendance tracking.

## Verification Results

### Manual Verification
- **Online Ordering**: The app now triggers the browser's location permission prompt on load if no branch is selected. If granted, it automatically detects and selects the nearest branch.
- **Client Dashboard**: The app now triggers the location permission prompt upon loading the dashboard.

These changes ensure a smoother user experience by proactively requesting necessary permissions for location-based services.
