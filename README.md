# MediBook — HTML, CSS & JavaScript

A responsive, single-page front-end prototype based on the MediBook Figma application.

## Run it

1. Extract the project folder.
2. Open `index.html` in a browser, or use VS Code Live Server.
3. On the login screen, focus either login field to auto-fill the demo account, then press **Login**. You can also enter any valid email and password.

## Included

- Login and sign-up screens
- Signed-in profile name from sign-up, or from the login email when no full name is stored
- Password-reset dialog
- Home dashboard and specialty browsing
- Doctor search, specialty/availability filters and sorting
- Six Figma-reference specialists with matching specialties, experience, and fees
- Inline validation messages for patient name, email, and phone fields
- Doctor profiles
- Appointment date/time selection and confirmation
- Appointment list, cancellation and rescheduling
- Profile and logout
- Browser `localStorage` for demo account and appointments
- Responsive desktop, tablet and mobile layouts

## Notes

- This is a front-end demo. It does not include a real authentication provider, database, email delivery or payment service.
- Doctor data is sample content for demonstrating the flows.
- The Figma MCP asset URLs were available only as temporary links and could not be downloaded in this runtime. Doctor portrait areas therefore use initials as local fallbacks; replace the `.doctor-avatar` content with the exported Figma portraits when available.
