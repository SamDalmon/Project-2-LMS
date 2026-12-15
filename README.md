# Fathom LMS

## Purpose
To provide a secure system
* For Students to look at courses and enroll
* For Teachers to manage courses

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
* **Database**: SQLite  

# Contents
* [Frontend](#frontend)
   * [Wireframes](#wireframes)
* [Backend](#backend)
   * [Api Endpoints](#api-endpoints)
* [Future Improvements](#future-improvements)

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

## Validation

## Validation
Checks the HTML the app renders with the W3C Nu validator, and the stylesheets in ```src``` with the W3C CSS validator (Jigsaw).

One-time setup, run in ```/frontend/fathom-lms```:
1. Install Java and check it with ```java -version```
2. ```npx playwright install chromium```
3. Download ```css-validator.jar``` from the [W3C CSS validator releases](https://github.com/w3c/css-validator/releases) into ```frontend/fathom-lms/validation/```

Each run, in ```/frontend/fathom-lms```:
1. Start the backend locally with seeded users (see [Database seeding](#database-seeding))
2. ```npm run build``` then ```npm run preview```
3. ```npm run validate:capture``` saves each page's rendered HTML to ```validation/pages/```
4. ```npm run validate:html``` checks those pages
5. ```npm run validate:css``` checks every ```.css``` file in ```src```

Add new routes to ```scripts/capture-pages.js``` so they get checked too.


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
      uuid id PK
      string title
      string description
    }

    course_enrollments {
      **Type** **Name**
      uuid id PK
      uuid course_id FK
      uuid user_id FK
    }
    
    users["users (dj-rest-auth)"] {
      **Type** **Name**
      uuid id PK
      string username
      string password1
      string password1
      string email
      string first_name
      string last_name
      string status
    }

```

## API Endpoints

All endpoints are served from the backend at [`http://localhost:8000`](http://localhost:8000) (the frontend reads this from `VITE_API_BASE_URL`).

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
| DELETE | `/api/users/<pk>/` | Delete a user. | Active + *Manage users* | - |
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
| PUT | `/api/courses/<pk>` | Replace a course. | Active + *Course create* | `coursesApi.editCourse` |
| PATCH | `/api/courses/<pk>` | Update part of a course. Only checks **Active**, with no course permission. | Active | - |
| DELETE | `/api/courses/<pk>` | Delete a course. | Active + *Course delete* | - |
| POST | `/api/courses/<pk>/enroll/` | Enroll the signed-in user in a course. Returns `400` if already enrolled. | Active + *Course enroll* | `coursesApi.enrollInCourse` |
| DELETE | `/api/courses/<pk>/unenroll/` | Unenroll the signed-in user from a course. Returns `404` if not enrolled. | Active + *Course unenroll* | `coursesApi.unEnrollInCourse` |
| GET | `/api/me/courses` | List the courses the signed-in user is enrolled in. | Active | - |

Note: `/api/courses/<pk>` has no trailing slash, but the router-generated routes (`/api/courses/`, `.../enroll/`, `.../unenroll/`) need one.

---
---

# Future Improvements 

## TODOs
* consilidate ui constants and index.css stylings

## Maintenance
* Make some of the terminology more consistent
* Make semi colons use more consistent
* Remove repeated or unused constants
* Use am API endpoint to send constants to the front end to use, instead of more hardcoded strings

## Features
* Allow teachers to assign them selves to courses, and only allow them to edit their courses
* Allow admins to change the roles of users

## Security
* Add rate limiting for login api end point
