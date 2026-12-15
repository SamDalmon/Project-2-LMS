# Fathom LMS

## Purpose
To provide a secure system
* For Students to look at courses and enroll
* For Teachers to manage courses
* For Admins to approve and manage users

## Deployment
**Host Site:** Render.  \
**Frontend URL:** `https://project-2-lms-q502.onrender.com`  \
**Backend URL:** `https://project-2-lms-backend.onrender.com`

### Render setup
The frontend calls the API on its own host (`/api/...`), and the static site forwards those calls to the backend. That keeps the login cookies first-party, so they survive a page refresh and work in browsers that block third-party cookies.

**Frontend static site → Redirects/Rewrites** (first match wins, so keep this order):

| # | Source | Destination | Action |
|---|---|---|---|
| 1 | `/api/*` | `https://project-2-lms-backend.onrender.com/api/*` | Rewrite |
| 2 | `/*` | `/index.html` | Rewrite |

**Frontend static site → Environment:** `VITE_BACKEND_API_BASE_URL=/`. Vite builds this into the JS, so a change needs a new deploy.


# Technologies used

**Frontend** 
* **Framework**: ReactJS
* **Build Tool**: Vite
* **API Client**: Axios 
* **Linting**: ESLint
* **Formatting**: Prettier
* **UI Libraries**:
  * **Material UI** - Input boxes, Buttons, Options Menu
  * **Sonner** - Toast

**Backend** 
* **Framework**: Django
* **API Framework**: Django REST Freamework
* **Authentication**: dj-rest-auth
* **User Roles**: django-role-permissions
* **Linting and Formatting**: Ruff 
* **Database**:
  * **Local**: SQLite
  * **Deployed (Render)**: PostgreSQL 

# Contents
* [How it works](#how-it-works)
* [Frontend](#frontend)
   * [Wireframes](#wireframes)
* [Backend](#backend)
   * [Api Endpoints](#api-endpoints)
* [Future Improvements](#future-improvements)

---
---

# How it works

## Architecture
A React single-page app (SPA) talks to a Django REST API. The backend has two Django apps:
* **`users`** - accounts, roles, sign-in and sign-up
* **`api`** - courses and enrollments

```mermaid
flowchart LR
  B["Browser (React SPA)"] -->|"/api/* + cookies"| S["Render static site"]
  S -->|rewrite| D["Django + DRF"]
  D --> DB[("Database")]
```

* **Deployed:** the browser only talks to the frontend's own host, and Render forwards `/api/*` to the backend (see [Render setup](#render-setup)).
* **Locally:** the frontend calls `http://localhost:8000` directly, and `django-cors-headers` allows those cross-origin requests with cookies.
* **Database:** SQLite by default, or whatever `DATABASE_URL` points to if it's set.

## A request, start to finish
Example: a teacher adds a course.

1. [Courses.jsx](frontend/fathom-lms/src/pages/Courses/Courses.jsx) `handleAdd` calls `coursesApi.addCourse`, wrapped in `runApiAction`.
2. `apiClient` (Axios) sends `POST /api/courses/` with `withCredentials: true`, so the browser attaches the auth cookies.
3. Deployed, Render rewrites the call to the backend.
4. DRF's `JWTCookieAuthentication` reads the access token from the `my-app-auth` cookie and sets `request.user`.
5. `CourseListCreateView.get_permissions` picks permission classes by HTTP method: `IsAuthenticated` for everything, plus `CanCreateCourses` and `IsActive` for `POST`. Any failure stops the request with `401` or `403`.
6. `CourseSerializer` validates the body (unique title, max lengths) and saves a `Course`.
7. The API returns `201` with the new course. `runApiAction` shows a success toast and adds the course to the page's state, so it appears without a reload.

## Authentication
Sign-in uses JWTs stored in **HttpOnly** cookies. The browser sends them automatically, and JavaScript (including any injected script) can't read them.

| Cookie | HttpOnly | Holds |
| --- | --- | --- |
| `my-app-auth` | Yes | Access token |
| `my-refresh-token` | Yes | Refresh token |
| `my-app-logged-in` | No | `1` - a "signed in" hint, no token |

**Session hint:** the frontend can't read the real tokens, so it can't tell whether anyone is signed in. [SessionHintCookieMiddleware](backend/users/middleware.py) sets the readable hint cookie whenever the refresh cookie is set (same expiry), and deletes it on sign-out. The frontend uses it to:
* skip the `/auth/user/` call on page load when nobody is signed in
* skip trying a refresh when a request gets `401` and there's no session

**Restoring a session:** on page load, `AuthProvider` checks for the hint. If it's there, it calls `/auth/user/` to get the user's role, permissions and status.

**Expired access token:**
```mermaid
sequenceDiagram
  participant UI as React (apiClient)
  participant API as Django
  UI->>API: GET /api/courses/ (cookies)
  API-->>UI: 401 access token expired
  UI->>API: POST /auth/token/refresh (refresh cookie)
  API-->>UI: 200 + new access cookie
  UI->>API: retry GET /api/courses/
  API-->>UI: 200
```
* If several requests get `401` at once, only one refresh runs. The others wait for it, then retry.
* If the refresh fails, the hint cookie is cleared and the user is sent to `/sign-in`.

## Authorisation
The backend checks two things on every protected request:

1. **Permission.** Does the user's [role](#roles) have the [permission key](#permissions) this action needs?
2. **Status.** Is the account `Active`? See [Account status](#account-status).

How it's enforced:
* Each class in [permissions.py](backend/users/permissions.py) checks one thing: either one permission key (using django-role-permissions' `has_permission`) or `IsActive`.
* Each view maps HTTP methods to the classes they need (`action_permissions`, read by `get_permissions`). For example, `PUT` on a course needs `IsActive` + `CanEditCourses`. A failed check returns `403` with that class's message.
* The frontend reads the same permission keys from `/auth/user/`, but only to hide buttons and redirect routes (see *Frontend use* in [Permissions](#permissions)). That's for usability, not security: the backend checks every request regardless.

## Roles and permissions

### Roles
Each user has exactly one role. It's assigned when the user is created, in the same database transaction.

| Role | How it's created | Starting status |
| --- | --- | --- |
| Student | Sign up at `/student-sign-up` | `Active` |
| Teacher | Sign up at `/teacher-sign-up` | `Pending` |
| Admin | `seed_users` command only (no sign-up page) | `Active` |

A user's role can't be changed in the app yet (see [Future Improvements](#future-improvements)).

**django-role-permissions:** roles are handled by the [django-role-permissions](https://django-role-permissions.readthedocs.io/) library, on top of Django's built-in auth:
* Each role is a class in [roles.py](backend/users/roles.py) that extends `AbstractUserRole`. `ROLEPERMISSIONS_MODULE = "users.roles"` in `settings.py` tells the library where to find them.
* A role is stored as a Django `Group`, and its permissions as Django `Permission` rows on the user.

| Function | Where it's used | What it does |
| --- | --- | --- |
| `assign_role(user, Role)` | Registration serializer, seed commands, tests | Adds the user to the role's group and gives them that role's permissions |
| `has_permission(user, key)` | Each class in [permissions.py](backend/users/permissions.py) | Checks whether the user holds a permission key |
| `get_user_roles(user)` | `UserSerializer`, `/api/users/permissions` | Gets the user's roles (from their groups) |
| `available_perm_status(user)` | `UserSerializer` | Maps every key in the user's roles to `true`/`false`. `/auth/user/` returns the `true` ones as `permissions`. |

**Changing roles.py:** `assign_role` copies the permissions onto the user when it runs, so editing a role's matrix doesn't change existing users. Run this in `/backend` to re-sync them:
* ```python manage.py sync_roles --reset_user_permissions```

Superusers (`createsuperuser`) pass every `has_permission` check, but they have no role. Assign them one, otherwise `/auth/user/` fails (see `get_role` in `UserSerializer`).

### Permissions
[roles.py](backend/users/roles.py) gives each role a permission matrix (model → allowed actions). Its `createAvailablePermissions` helper turns the matrix into keys named `<model>_<action>`, which become the role's `available_permissions` in the library.

| Permission key | Student | Teacher | Admin | Backend check |
| --- | :---: | :---: | :---: | --- |
| `course_create` | - | ✅ | ✅ | `CanCreateCourses` |
| `course_update` | - | ✅ | ✅ | `CanEditCourses` |
| `course_delete` | - | ✅ | ✅ | `CanDeleteCourses` |
| `course_enroll` | ✅ | - | - | `CanSelfEnroll` |
| `course_un-enroll` | ✅ | - | - | `CanSelfUnEnroll` |
| `user_manage` | - | - | ✅ | `CanManageUsers` (all `/api/users/` routes) |

**Frontend use:**
* `course_create` + `course_update` + `Active` status: shows the **Add course**, **Edit** and **Delete** buttons. The UI doesn't check `course_delete` separately.
* `course_enroll` + `course_un-enroll`: shows the enrolled-courses switch and the **Enroll** / **Unenroll** buttons.
* `user_manage`: shows **User Management** in the user menu and allows the `/user-management` route.

The matrix also defines `course_read`, the `user_*` CRUD keys and the `course_enrollment_*` keys, but no view checks them yet. Listing courses only needs a signed-in user.

Admins have no enroll keys, so they manage courses like a teacher but can't enroll in them.

### Account status
`status` is a field on `CustomUser`, separate from the role.

```mermaid
stateDiagram-v2
  [*] --> Active: student signs up
  [*] --> Pending: teacher signs up
  Pending --> Active: admin approves
  Pending --> Rejected: admin rejects
```

| Status | What the user can do |
| --- | --- |
| `Active` | Everything their role's permissions allow |
| `Pending` | Sign in and view the course list. Everything else is blocked by `IsActive`. |
| `Rejected` | Nothing. Sign-in is refused by `GatedLoginSerializer`. |

## Frontend structure
Code lives in [frontend/fathom-lms/src/](frontend/fathom-lms/src/).

| Folder | What it does |
| --- | --- |
| `api/` | `apiClient` (Axios instance + refresh interceptor) and one module per resource: `authApi`, `coursesApi`, `usersAPI`. Components never call Axios directly. |
| `context/` | `AuthContext` holds the signed-in user and the sign-in, sign-out and sign-up functions. It ignores out-of-date responses, so an old request can't overwrite a newer one. |
| `pages/` | One component per route. |
| `layouts/` | `AuthLayout` (sign-in and sign-up pages) and `MainLayout` (signed-in pages). |
| `components/` | Reusable UI, plus the route guards. |
| `utils/`, `hooks/` | `runApiAction` runs an API call and shows a success or error toast. `usePendingAction` ignores repeat clicks while a request is running. |

**Routing** ([App.jsx](frontend/fathom-lms/src/App.jsx)):
* `PublicRoute` sends signed-in users to `/courses`.
* `ProtectedRoute` sends signed-out users to `/sign-in`. With `requiredPermissions`, it also sends users without that permission to `/courses`.

**Errors:** `RouteError` handles routing errors. `react-error-boundary` with `ErrorFallBack` catches render crashes, so a broken component doesn't blank the whole app.

## Backend structure
Code lives in [backend/](backend/).

| Part | What it does |
| --- | --- |
| `config/` | Settings and root URLs |
| `users/` | `CustomUser` (Django's user + `status`), roles, permission classes, registration views, user admin endpoints, session hint middleware |
| `api/` | `Course` and `CourseEnrollment` models, views and serializers |
| `*/management/commands/` | Seed commands |

* **Registration:** `StudentRegisterView` and `TeacherRegisterView` share `RoleRegisterView` and differ only in role. One database transaction creates the user, assigns the role and sets the status, so a user is never saved without a role. The response sets the JWT cookies, so new users are signed in straight away.
* **Enrollments:** `CourseEnrollment` links users to courses. A unique constraint on (user, course) means the database itself blocks double enrollment.
* **`is_enrolled`:** the course list query uses an `Exists` subquery to add `is_enrolled` for the current user, so it's one query, not one per course.

---
---

# Frontend

## Initial Setup
run in ```/frontend/fathom-lms```
1. ```npm install```

## How to start

run in ```/frontend/fathom-lms```
* Run Build: ```npm run build```
* Run server
  * Dev: ```npm run dev```
  * Preview: ```npm run preview```
* Local Host: [```http://localhost:5173/```](http://localhost:5173/)

## Testing
run in ```/frontend/fathom-lms```
* ```npx vitest``` to run all tests
* ```npx vitest path/to/file.test.jsx``` to test singular file

## Wireframes
**UI Design Tool:** Figma
| Screen | Route | Access | Roles |
| --- | --- | --- | --- | 
| Sign In | /sign-in | Public | All |
| Student Sign Up | /student-sign-up | Public | All |
| Teacher Sign Up | /teacher-sign-up | Public | All |
| Courses | /courses | Signed in | All |
| User Management | /user-management | Signed in | Admin


### Sign In ( /sign-in )
* Users can Sign in using their username and password
* Users can navigate to the Teacher/Student Sign up pages 

![Sign In Page](./assets/frontend-wireframes/sign-in-page.png)

### Sign Up Screens
* Users can Sign up using their username, password, email, first name, and last name
* Users can navigate back to the sign in screen or the other sign up screen

#### Student ( /student-sign-up )
![Student Sign Up Page](./assets/frontend-wireframes/student-signup.png)

#### Teacher ( /teacher-sign-up )
![Teacher Sign Up Page](./assets/frontend-wireframes/teacher-signup.png)

### Courses ( /courses )
* Users can sign out in the user options menu
* Users can see avaliable courses

#### Student
* Students can **enroll** and **unenroll** from the avaliable courses
* Students can see courses they are enrolled in

![Courses Dashboard - Student](./assets/frontend-wireframes/course-dashboard-student.png)

#### Teacher/Admin
* Teachers and Admins can **add** and **edit** courses
* Admins can access the **User Management** from the user option menu

![Courses Dashboard - Teacher/Admin](./assets/frontend-wireframes/course-dashboard-admin.png)

### User Management ( /user-management )
* Admins can **Approve** or **Reject** pending teachers memberships
* Admins can **Edit** user information
* Admins can easily navigate back to the courses page
* Users status is color coded as follows
  * **Green:** Active
  * **Yellow:** Pending
  * **Red:** Rejected
  
![User Management Dashboard](./assets/frontend-wireframes/user-management.png)

---
---

# Backend

## Initial Setup
Requires **Python 3.13+**. Run in ```/backend```
1. Create the venv
    * macOS: ```python3 -m venv main-venv```
    * Windows: ```py -3.13 -m venv main-venv```
2. Activate the venv
    * macOS: ```source main-venv/bin/activate```
    * Windows (PowerShell): ```main-venv\Scripts\Activate.ps1```
    * Windows (cmd): ```main-venv\Scripts\activate.bat```
    * If PowerShell blocks the script, run this once: ```Set-ExecutionPolicy -Scope CurrentUser RemoteSigned```
3. Install dependencies: ```python -m pip install -e ".[dev]"```
4. Set up the database: ```python manage.py migrate```
5. (VS Code) Run **Python: Select Interpreter** from the Command Palette and choose ```backend/main-venv```. VS Code remembers this per workspace and activates the venv in new terminals.

## How to start

run in ```/backend```, after completing [Initial setup](#initial-setup-1)
* Activate the venv (skip if VS Code already did): see Project Setup step 2
* Run Local: ```python manage.py runserver```
* Local Host:[```http://127.0.0.1:8000/```](http://127.0.0.1:8000/)

## Usefull Commands

### Database migrations 
run in ```/backend``` with main-venv activated
1. ```python manage.py makemigrations```
2. ```python manage.py migrate```

### Database seeding
run in ```/backend``` with main-venv activated

Use template: ```python manage.py {command_name}```

* **seed_users** - seeds the data base with a user from each role and status
* **seed_pending_teachers {num}** - Seeds a specified number of pending teachers
* **seed_courses** - seeds a list of demo courses

## Testing
run in ```/backend``` with main-venv activated
* ```python manage.py test``` to run all tests
* ```python manage.py test {appName}``` to test a specific app

## Data Structure
```mermaid
  erDiagram
    courses ||--o{ course_enrollments : has
    users ||--o{ course_enrollments : has

    courses {
      **Type** **Name**
      int id PK
      string title
      string description
    }

    course_enrollments {
      **Type** **Name**
      int id PK
      int course_id FK
      int user_id FK
    }
    
    users["users (dj-rest-auth)"] {
      **Type** **Name**
      int id PK
      string username
      string password (hashed)
      string email
      string first_name
      string last_name
      string status
    }

```

## API Endpoints

All endpoints are served from the backend at [`http://localhost:8000`](http://localhost:8000) (the frontend reads this from `VITE_BACKEND_API_BASE_URL`).

**How authentication works**
* Signing in or registering sets two HttpOnly JWT cookies: `my-app-auth` (access token) and `my-refresh-token` (refresh token).
* The frontend sends these cookies on every request (`withCredentials: true` in [apiClient.js](frontend/fathom-lms/src/api/apiClient.js)).
* If a request returns `401`, the frontend calls `token/refresh` once and retries the original request. If the refresh fails, the user is sent to `/sign-in`.

**Access levels used in the tables**
* **Public** - no sign-in needed.
* **Signed in** - a valid access token is needed.
* **Active** - signed in, and the account's `status` is `Active`. Teacher accounts start as `Pending` until an admin approves them.
* **Permission names** (e.g. *Course create*) come from the role permission matrix in [roles.py](backend/users/roles.py):
  * **Admin** - full access, including *Manage users*.
  * **Teacher** - create, read, update and delete courses.
  * **Student** - read courses, enroll and unenroll.

The **Frontend** column names the function in [frontend/fathom-lms/src/api/](frontend/fathom-lms/src/api/) that calls the endpoint. A dash means the frontend doesn't use it yet.

### Authentication (dj-rest-auth)
These routes come from `dj_rest_auth.urls`, mounted at `/api/users/auth/`. Their paths work with or without a trailing slash.

| Method | Endpoint | Description | Access | Frontend |
| --- | --- | --- | --- | --- |
| POST | `/api/users/auth/login/` | Sign in with `username` and `password`. Sets the JWT cookies. Uses the custom `GatedLoginSerializer`, which blocks rejected accounts. | Public | `authApi.signIn` |
| POST | `/api/users/auth/logout/` | Sign out and clear the JWT cookies. | Public | `authApi.signOut` |
| GET | `/api/users/auth/user/` | Get the signed-in user's details (`pk`, `username`, `email`, `first_name`, `last_name`, `role`, `permissions`, `status`), using the custom `UserSerializer`. | Signed in | `authApi.getCurrentUser` |
| PUT / PATCH | `/api/users/auth/user/` | Update the signed-in user's details. | Signed in | - |
| POST | `/api/users/auth/token/refresh/` | Get a new access token from the refresh cookie. | Public (needs refresh cookie) | `apiClient` 401 interceptor |
| POST | `/api/users/auth/token/verify/` | Check that a token is valid. | Public | - |
| POST | `/api/users/auth/password/change/` | Change the signed-in user's password. | Signed in | - |
| POST | `/api/users/auth/password/reset/` | Send a password reset email. No email backend is configured in `settings.py` yet, so this isn't usable as-is. | Public | - |
| POST | `/api/users/auth/password/reset/confirm/` | Set a new password using the uid and token from the reset email. | Public | - |

### Registration (custom, built on dj-rest-auth)
These are project views (`users.views`) that extend dj-rest-auth's `RegisterView`. They are not part of `dj_rest_auth.urls`. Both take `username`, `email`, `password1`, `password2`, `first_name` and `last_name`, create the user, assign the role and set the JWT cookies.

| Method | Endpoint | Description | Access | Frontend |
| --- | --- | --- | --- | --- |
| POST | `/api/users/auth/registration/student` | Register a Student. The account is `Active` straight away. | Public | `authApi.studentSignUp` |
| POST | `/api/users/auth/registration/teacher` | Register a Teacher. The account starts as `Pending` until an admin approves it. | Public | `authApi.teacherSignUp` |

### Users
Defined in [backend/users/urls.py](backend/users/urls.py). The `/api/users/` routes come from `UserViewSet`, which needs **Active** and the *Manage users* permission (Admin only).

| Method | Endpoint | Description | Access | Frontend |
| --- | --- | --- | --- | --- |
| GET | `/api/users/` | List all users. | Active + *Manage users* | `usersApi.getAllUsers` |
| POST | `/api/users/` | Create a user. | Active + *Manage users* | - |
| GET | `/api/users/<pk>/` | Get one user. | Active + *Manage users* | - |
| PUT | `/api/users/<pk>/` | Replace a user's details. | Active + *Manage users* | `usersApi.updateUser` |
| PATCH | `/api/users/<pk>/` | Update part of a user's details. | Active + *Manage users* | - |
| DELETE | `/api/users/<pk>/` | Delete a user. | Active + *Manage users* | `usersApi.deleteUser` |
| POST | `/api/users/<pk>/approve/` | Approve a pending user (`Pending` → `Active`). Returns `400` if the user isn't pending. | Active + *Manage users* | `usersApi.approveUser` |
| POST | `/api/users/<pk>/reject/` | Reject a pending user (`Pending` → `Rejected`). Returns `400` if the user isn't pending. | Active + *Manage users* | `usersApi.rejectUser` |
| GET | `/api/users/permissions` | Get the signed-in user's `username`, `roles` and `permissions`. | Active | - |
| GET | `/api/users/constants` | Get the shared constants (`MODEL_ACTIONS`, `CRUD_ACTIONS`, `ROLES`, `MODELS`). | Active | - |

### Courses and enrollments
Defined in [backend/api/urls.py](backend/api/urls.py).

| Method | Endpoint | Description | Access | Frontend |
| --- | --- | --- | --- | --- |
| GET | `/api/courses/` | List all courses. Each course includes `is_enrolled` for the signed-in user. | Signed in | `coursesApi.getAllCourses` |
| POST | `/api/courses/` | Create a course (`title`, `description`). | Active + *Course create* | `coursesApi.addCourse` |
| GET | `/api/courses/<pk>` | Get one course. | Active | - |
| PUT | `/api/courses/<pk>` | Replace a course. | Active + *Course update* | `coursesApi.editCourse` |
| PATCH | `/api/courses/<pk>` | Update part of a course. | Active + *Course update* | - |
| DELETE | `/api/courses/<pk>` | Delete a course. | Active + *Course delete* | `coursesApi.deleteCourse` |
| POST | `/api/courses/<pk>/enroll/` | Enroll the signed-in user in a course. Returns `400` if already enrolled. | Active + *Course enroll* | `coursesApi.enrollInCourse` |
| DELETE | `/api/courses/<pk>/unenroll/` | Unenroll the signed-in user from a course. Returns `404` if not enrolled. | Active + *Course unenroll* | `coursesApi.unEnrollInCourse` |
| GET | `/api/me/courses` | List the courses the signed-in user is enrolled in. | Active | - |

Note: `/api/courses/<pk>` has no trailing slash, but the router-generated routes (`/api/courses/`, `.../enroll/`, `.../unenroll/`) need one.

---
---

# Future Improvements 

## TODOs

## Maintenance
* Make some of the terminology more consistent
* Use am API endpoint to send constants to the front end to use, instead of more hardcoded strings

## Features
* Allow teachers to assign them selves to courses, and only allow them to edit their courses
* Allow admins to change the roles of users
* Add character count indicators to all input fields, and indicate when the character count is over

## Security
* Add rate limiting for login api end point
