# Eyadty React

React interface for the Eyadty clinic API, using Redux Toolkit Query and role-protected routes.

## Run locally

Start the Eyadty_API backend, then run these commands inside `eyadty-react`:

```sh
npm install
npm run dev
```

The default API address is `https://localhost:7160/api`. To change it, set `VITE_API_BASE_URL` in a local `.env.local` file and restart Vite. This value is an API URL, never a database password or Gmail credential. Configure backend CORS for the frontend origin.

## Workflows

- Public: departments, doctor directory, doctor details, weekly hours, and date-specific available slots.
- Patient: sign in, profile/password settings, create and cancel bookings, appointment filters, visit history, and prescription details.
- Doctor (`/doctor`): appointments, start and complete visits, correct completed visits, manage prescription medication items, view authorized patient records, and edit personal profile details.
- Administrator (`/admin/departments`): departments, doctor accounts and booking switches, working periods, account activation, and administrative appointment details/cancellation. Clinical records remain restricted to their authorized patients and doctors.
- Email confirmation and password recovery use the backend email-code endpoints. A newly created doctor must confirm their email before signing in.

API responses determine booking eligibility and allowed clinical actions. Times are displayed in `Asia/Amman`; appointments are submitted with an explicit clinic time-zone offset. Conflicts are shown without reporting a booking or edit as successful.

Sessions are stored in `sessionStorage` for the current tab. Logout clears the session and private API cache and calls the backend logout-all endpoint. Successful password changes require signing in again. Expiry or authenticated 401 responses clear the matching session; 403 permissions errors do not sign out an otherwise valid account.

## Verify changes

```sh
npm test
npm run lint
npm run build
```

Tests use an isolated fake HTTP transport for frontend session, API-contract, role-routing, and clinic-time checks. They do not send emails or modify a live database. End-to-end tests must use a disposable database with synthetic clinical records.

The current backend must include `GET /api/doctors/{id}/working-hours`. No new migration is required for that read endpoint. Database migrations and all database/Gmail secrets belong to the backend.

## Local account setup

An account with the Doctor role also needs a record in `Doctors`. For an existing account in a local development database, `scripts/Initialize-DoctorProfile.ps1` creates the missing profile and its department in a transaction. It requires an active Doctor account with a confirmed email. It does not change roles, passwords, or existing profiles, and booking stays disabled until working hours are configured.

Pass the database connection string from your local environment, never put it in this repository:

```powershell
./scripts/Initialize-DoctorProfile.ps1 -ConnectionString $env:EYADTY_DATABASE_CONNECTION -DoctorEmail 'doctor@example.test'
```

The department, specialty, appointment duration, and bio can be supplied as script parameters. Normal account creation and ongoing administration should use the authorized administrator API.

`scripts/Set-DoctorWorkingHours.ps1` configures the existing doctor's weekly periods in clinic time. By default it uses Sundayâ€“Thursday, 09:00â€“17:00. `-EnableBooking` also enables booking for the doctor and department. It uses the same doctor booking lock as the API, leaves identical schedules unchanged, and refuses to replace hours when future appointments exist.

```powershell
./scripts/Set-DoctorWorkingHours.ps1 -ConnectionString $env:EYADTY_DATABASE_CONNECTION -DoctorId 1 -EnableBooking
```

## Clinic map and directions

`/location` loads the destination from `GET /api/clinic/location`. The destination is displayed as Eyadty / عيادتي with a Queen Rania Street, Amman address. Its demonstration coordinates remain at the approximate Jordan University Hospital site (32.00690, 35.87449); the hospital name is not shown in the user interface. This is not a verified entrance or hospital affiliation. The page is linked from navigation, appointment cards, and the home visit section, in Arabic and English.

Location is requested only by pressing the locate button. It stays in component memory and is never posted to Eyadty or saved in an account. OSRM/FOSSGIS receives coordinates to calculate road routes and may log requests under its policy; OpenStreetMap receives map-image requests. After permission, the map shows actual road geometry, distance and estimated duration for car or walking. The fastest returned candidate is selected; alternatives can be compared when available. Estimates exclude live traffic and do not guarantee an optimal route. Clearing or leaving removes local route data and aborts pending requests. Google Maps remains available for navigation or choosing an origin without permission.

The public FOSSGIS routing service is free of API keys, best effort, and intended for light educational use. Requests are spaced at least 1.1 seconds apart per page runtime with a 20-second timeout. Use a dedicated provider for higher traffic. `VITE_ROUTING_BASE_URL` can replace the trusted HTTPS base with a compatible service exposing `/routed-car` and `/routed-foot`. See the [provider policy](https://routing.openstreetmap.de/about.html). Attribution stays visible; failures offer retry and Google Maps rather than a fabricated road route.

Leaflet 1.9.4 and OpenStreetMap tiles require no API key. The public tile service is best effort and subject to its [usage policy](https://operations.osmfoundation.org/policies/tiles/); map-image failures leave external directions available. Do not prefetch/download tiles. Attribution remains visible. Optional build variables `VITE_MAP_TILE_URL` and `VITE_MAP_ATTRIBUTION` allow an alternative provider (set both according to that provider's terms). These values are trusted deployment configuration.

On Render, serve the frontend over HTTPS, allow same-origin geolocation if adding a Permissions-Policy, retain normal browser referrers for map tiles, and keep the existing SPA rewrite to `/index.html`. Geolocation also works on localhost. No map key, paid routing API, new database table, or migration is needed. Backend destination settings can be changed with `ClinicLocation__NameEn`, `ClinicLocation__NameAr`, `ClinicLocation__AddressEn`, `ClinicLocation__AddressAr`, `ClinicLocation__Latitude`, `ClinicLocation__Longitude`, and `ClinicLocation__IsDemonstration` environment variables.

Mapping helper and API-contract checks are included in `npm test`. Manual browser checks: map and attribution load; locate grant/deny/timeout; clear during a pending request; choose walking/car; open directions without permission; navigate away and back; check Arabic RTL, dark theme, and narrow screens.
