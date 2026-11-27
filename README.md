# EventSphere Management

A responsive React frontend for an expo and event management eProject. It includes public event discovery pages and portals for organizers, exhibitors and attendees. Every collection is loaded from the EventSphere backend API, with a browser LocalStorage cache and an offline demo fallback so the interface still works during a presentation.

## Run the project

Use Node.js 20 or newer. Start the backend first, then the frontend.

Backend:

```bash
cd eventsphere-backend
npm install
npm run seed   # first run only: adds a polished demo dataset
npm run dev
```

Frontend:

```bash
cd eventsphere-management
npm install
npm run dev
```

Vite prints a local address (usually `http://localhost:5173`). Open that address in a browser. To create a production build, run `npm run build`.

## Backend connection

The API runs from `eventsphere-backend` (`npm run dev`, default `http://localhost:5000`). Create a `.env` file in this folder with:

```bash
VITE_API_URL=http://localhost:5000/api
```

If `VITE_API_URL` is not set, the app defaults to `http://localhost:5000/api`. The backend `.env` should point `FRONTEND_URL` at `http://localhost:5173`, which is already the default in the included example.

If the API server is unreachable, authentication and data changes automatically fall back to a browser-only demo mode. As soon as the API is available, real emails and database records are used again.

## Accounts and authentication

1. The home page is open to everyone for browsing.
2. Any other public page (Events, Exhibitors, Schedule, About, Contact, Floor Plan, Feedback, event/exhibitor details) redirects a signed-out visitor to **Register**, then returns them to the page they clicked after login.
3. Registration offers two roles only: **Attendee** and **Exhibitor**. After a successful registration the visitor is taken to the login page.
4. Login checks the email and password with the backend, then a **6-digit OTP page** opens. The code is emailed by the backend, expires in 10 minutes, allows 5 attempts and can be resent after a 60-second cooldown.
5. After the OTP is verified, the visitor lands on the page they originally asked for, or on their role dashboard (`/admin/dashboard`, `/exhibitor/dashboard` or `/attendee/dashboard`).
6. Both auth pages also offer **Continue with Google** / **Sign up with Google**. Google verifies the account, the backend validates the ID token again, and a verified email goes straight to the dashboard — no password or OTP needed. A first-time Google user is created with the role selected on the Register page (Attendee by default).

### Enable Google sign-in

Google sign-in is a real OAuth flow, so it needs a free Google Cloud credential. Until it is configured, the button is visible and explains what is missing when clicked.

1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**.
2. Choose **Web application**. Under **Authorized JavaScript origins**, add `http://localhost:5173` (and your deployed frontend URL). You do not need a client secret for this flow.
3. Copy the **Client ID** into both env files:
   - `eventsphere-management/.env` → `VITE_GOOGLE_CLIENT_ID=...`
   - `eventsphere-backend/.env` → `GOOGLE_CLIENT_ID=...`
4. Restart both servers. The official Google button now appears on Login and Register. If you use the owner email from `OWNER_EMAIL`, the account still receives the Admin role.

Exhibitor registration saves the company details on the account. The exhibitor can then apply for an event from **Expo Applications**. Sign out clears the session, token and any pending OTP.

`npm run seed` creates demo exhibitor accounts for the six sample companies. Their password is `EventSphere@123`. Use your owner admin account (the email in `OWNER_EMAIL`) to sign in to the organizer portal.

## Pages

### Public website

1. Home
2. About Us
3. Contact Us
4. Events Listing
5. Event Details
6. Exhibitors Directory
7. Exhibitor Details
8. Event Schedule
9. Exhibition Floor Plan
10. Feedback & Support

### Authentication

11. Login
12. Register (Attendee or Exhibitor)
13. Verify OTP
14. Forgot Password
15. Reset Password

### Organizer dashboard

16. Organizer Overview
17. Manage Events
18. Create / Edit Event
19. Exhibitor Applications
20. Booth Management
21. Schedule Management
22. Analytics & Reports

### Exhibitor dashboard

23. Exhibitor Overview
24. Company Profile
25. Expo Applications
26. Booth & Communication

### Attendee dashboard

27. Attendee Overview
28. My Schedule
29. Notifications

## What works

- Search and category/status filters for events, exhibitors and organizer tables.
- Event create, edit and delete saved to MongoDB, including banner uploads to Cloudinary and automatic booth creation.
- Application review with automatic booth assignment and exhibitor notifications.
- Booth status and exhibitor assignment, saved to the API.
- Session create, edit and delete, reflected on the public schedule.
- Attendee event registration and session bookmarks.
- Company profile, email and logo updates saved to the backend.
- Notification read/delete actions and exhibitor-to-organizer messages.
- Contact, registration and feedback forms with server submission.
- CSV event report export.
- Responsive navigation, dashboard sidebars and layouts.
- Persistent light/dark theme selection across public pages, authentication pages and dashboards.
- Backend register/login with a 6-digit OTP step, resend cooldown, attempt limits and automatic offline demo fallback.
- Google sign-up/sign-in with server-side ID token verification, automatic account creation and direct dashboard redirect.
- Auth gate on every public destination except the home page, with return-to-page after verification.
- Protected dashboard routes and logout.

## Folder guide

```text
src/
  api.js               API client, adapters and upload helpers
  components.jsx       Shared navigation, cards, filters and layout components
  context.jsx          API-backed application state, mutations and offline fallback
  data.js              Offline sample events, exhibitors, sessions and booths
  authApi.js           Fetch wrapper for the backend /api/auth endpoints
  authPaths.js         Role -> dashboard-path helpers
  GoogleAuthButton.jsx Google Identity Services button + sign-in callback
  pages/
    PublicPages.jsx    Ten public-facing page components
    AuthPages.jsx      Login, registration, OTP and password pages
    AdminPages.jsx     Organizer tools, tables, charts and CRUD forms
    PortalPages.jsx    Exhibitor and attendee portal pages
  App.jsx              React Router routes, auth gate and protected dashboards
  index.css            Summer palette, responsive layouts and motion styles
```

The summer visual theme uses warm cream, leafy green, coral and sunshine yellow. Motion is kept light, and browser reduced-motion preferences are respected.

## Clear the saved demo cache

The app caches API responses under keys beginning with `eventsphere:summer-2027:`. Removing those keys from browser LocalStorage forces a fresh load from the backend.
