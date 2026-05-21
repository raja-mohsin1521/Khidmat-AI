# Implementation Plan - Pagination in History Table

Add pagination to the scan history table to improve performance and user experience when dealing with many scans.

## User Review Required

> [!IMPORTANT]
> The pagination will be server-side. This means the search functionality in the History page will only search the current page unless we also move the search logic to the server. I will implement a basic server-side search as well to keep the search consistent.

## Proposed Changes

### Backend

#### [MODIFY] [storage-mongo.ts](file:///e:/FYPDEFENCEIM%20(5)/FYPDEFENCEIM%20(4)/FYPDEFENCEIM%20(3)/CyberNest%20(1)IM/CyberNest/server/storage-mongo.ts)
- Update `IStorage` interface to include `getPaginatedScansByUserId`.
- Implement `getPaginatedScansByUserId(userId, page, limit, search)` in `MongoStorage`.

#### [MODIFY] [routes.ts](file:///e:/FYPDEFENCEIM%20(5)/FYPDEFENCEIM%20(4)/FYPDEFENCEIM%20(3)/CyberNest%20(1)IM/CyberNest/server/routes.ts)
- Update `/api/user/scans` route to accept `page`, `limit`, and `search` query parameters.
- Call the new paginated storage method and return the data along with total count and total pages.

### Frontend

#### [MODIFY] [History.tsx](file:///e:/FYPDEFENCEIM%20(5)/FYPDEFENCEIM%20(4)/FYPDEFENCEIM%20(3)/CyberNest%20(1)IM/CyberNest/client/src/pages/History.tsx)
- Add `page` state.
- Update `useQuery` to fetch from the updated API with pagination parameters.
- Add "Next" and "Previous" pagination buttons.
- Update the display to show the current page information.

## Verification Plan

### Automated Tests
- Test the API endpoint directly using `curl` or a scratch script to ensure it returns the correct number of items and the total count.
- Verify that the `search` parameter correctly filters results on the server.

### Manual Verification
- Navigate to the History page.
- Verify that only a limited number of scans are shown (e.g., 10 per page).
- Test pagination buttons.
- Test the search input and ensure it works correctly with pagination.
