# Student Management Application

This is a full-stack web application where students can register, log in and manage their own profile. I built it with React, Node.js, Express and PostgreSQL. I plan to deploy it on AWS.

![Student profile page](docs/screenshots/view-profile-desktop.png)

## Current status

| Part | Status |
|---|---|
| Database with stored procedures and functions | Completed |
| Backend API with login | Completed |
| React frontend | Completed |
| Tests | Completed |
| AWS deployment | **Planned, not done yet** |

Right now the project runs only on a local computer. I have not created anything on AWS yet. Section 13 explains my deployment plan.

## Contents

1. [About the project](#1-about-the-project)
2. [Features](#2-features)
3. [Technologies I used](#3-technologies-i-used)
4. [How the application works](#4-how-the-application-works)
5. [Database](#5-database)
6. [OOP concepts](#6-oop-concepts)
7. [Login and security](#7-login-and-security)
8. [Folder structure](#8-folder-structure)
9. [How to run it on Windows](#9-how-to-run-it-on-windows)
10. [Environment variables](#10-environment-variables)
11. [Testing](#11-testing)
12. [Screenshots](#12-screenshots)
13. [AWS deployment plan](#13-aws-deployment-plan)

## 1. About the project

Every student has one account and one profile. The profile stores their school, grade, GPA and career interest. A student can see and change only their own profile.

My goals for this project were to:

- Build a complete application with a frontend, a backend and a database.
- Use stored procedures to save data and functions to read data.
- Use the four OOP concepts in places where they are actually needed.
- Add a secure login and keep each student's data private.
- Get the application ready to deploy on AWS.

## 2. Features

- **Register:** a student signs up with their name, email and password. The same email cannot be used twice.
- **Log in and log out:** a login lasts for one hour. Refreshing the page does not log the student out.
- **Create profile:** the student enters their school, grade (9 to 12) and GPA (0.00 to 4.00), and picks a career interest. The career options come from the database.
- **View profile:** the page shows the GPA as a chart, along with the academic details and career interest.
- **Edit profile:** the form opens with the saved details already filled in.
- **Form checks:** if something is wrong, a message appears next to that field. The browser checks the form first, and the server checks it again.
- **Works on all screen sizes:** I made layouts for desktop, tablet and mobile.
- **Reduced motion:** the animations turn off if the user has asked for less motion in their device settings.

## 3. Technologies I used

| Technology | What it does here | Why I used it |
|---|---|---|
| **React 19** | Builds the web pages | I can make small components and reuse them on different pages |
| **React Router 8** | Moves between pages | Pages change without a full reload, and I can block pages that need a login |
| **Vite 8** | Runs and builds the frontend | It starts quickly and creates the final build |
| **Plain CSS** | Styles the pages | The project did not need a UI library |
| **Node.js** | Runs the backend | I can use JavaScript for both the frontend and the backend |
| **Express 5** | Handles API requests | It makes routes and middleware simple to write |
| **PostgreSQL 17** | Stores the data | The data is related, and PostgreSQL supports constraints, procedures and functions |
| **pg** | Connects Node.js to PostgreSQL | It keeps a pool of connections open and reuses them |
| **bcrypt** | Hashes passwords | It is slow on purpose, so stolen hashes are hard to crack |
| **jsonwebtoken** | Creates and checks login tokens | The server can tell if a token is genuine |
| **cookie-parser** | Reads cookies | The login token is stored in a cookie |
| **express-rate-limit** | Limits failed attempts | It makes password guessing much harder |

## 4. How the application works

The project has three main parts: the React frontend, the Express backend and the PostgreSQL database. The frontend never talks to the database directly. It always goes through the backend.

```mermaid
flowchart LR
    Browser["Browser<br/>React app"] -->|"/api requests"| Vite["Vite dev server<br/>localhost:5173"]
    Vite --> Express["Express API<br/>127.0.0.1:5000"]
    Express -->|"procedures and functions"| DB[("PostgreSQL 17")]
```

During development, Vite serves the pages and passes every `/api` request to Express. The browser sees only one address, so I did not need to set up CORS.

### Backend layers

I split the backend into layers so that each part does one job.

| Layer | Folder | What it does |
|---|---|---|
| Routes | `backend/src/routes` | Decides which code runs for each URL |
| Middleware | `backend/src/middleware` | Checks the login, the request's origin and the number of failed attempts. It also handles errors |
| Controllers | `backend/src/controllers` | Reads the request and sends the response |
| Services | `backend/src/services` | Contains the main rules, such as how login works |
| Models | `backend/src/models` | Holds the data and checks that it is valid |
| Repositories | `backend/src/repositories` | Calls the database |

### API list

| Method | URL | Needs login? | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | No | Creates an account |
| POST | `/api/auth/login` | No | Logs in and sets the cookie |
| POST | `/api/auth/logout` | No | Clears the cookie |
| GET | `/api/career-interests` | Yes | Gets the dropdown options |
| POST | `/api/profile` | Yes | Creates your profile |
| GET | `/api/profile` | Yes | Gets your profile |
| PUT | `/api/profile` | Yes | Updates your profile |

### Example: what happens when a student edits their profile

```mermaid
sequenceDiagram
    actor S as Student
    participant R as React
    participant E as Express
    participant P as ProfileService
    participant D as PostgreSQL
    S->>R: Changes details and clicks Save
    R->>R: Checks the form
    R->>E: PUT /api/profile with login cookie
    E->>E: Checks the origin, then the token
    E->>P: Student ID from the token, and new details
    P->>D: CALL sp_update_profile
    D->>D: Checks constraints and saves
    P->>D: SELECT from fn_get_profile
    D-->>R: Updated profile
    R-->>S: Shows the updated profile
```

## 5. Database

There are three tables:

- `users` stores the account details.
- `student_profiles` stores the profile of each student.
- `career_interests` stores the dropdown options.

```mermaid
erDiagram
    users ||--o| student_profiles : "has"
    career_interests ||--o{ student_profiles : "chosen in"
    users {
        int user_id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        timestamptz created_at
    }
    student_profiles {
        int profile_id PK
        int user_id FK, UK
        varchar school
        smallint grade
        numeric gpa
        int career_interest_id FK
        timestamptz created_at
    }
    career_interests {
        int career_interest_id PK
        varchar name UK
    }
```

Some points about the design:

- One user can have only one profile. The `user_id` column in `student_profiles` is unique, so the database does not allow a second one.
- Many students can choose the same career interest.
- `CHECK` constraints allow only grades 9 to 12 and a GPA from 0.00 to 4.00. They also reject blank text.
- The GPA column is `NUMERIC(3,2)` and not `FLOAT`, because `FLOAT` can cause small rounding errors.
- `password_hash` must be exactly 60 characters, because bcrypt hashes always have that length. This helps catch a plain password being saved by mistake.

### Stored procedures

These save data. They are run with `CALL`.

| Procedure | What it does | What it returns |
|---|---|---|
| `sp_register_user` | Adds a new user | The new `user_id` |
| `sp_create_profile` | Adds a student's profile | The new `profile_id` |
| `sp_update_profile` | Updates the profile of the given user | The `profile_id`, or `NULL` if the user has no profile |

### Functions

These only read data. They are run with `SELECT`.

| Function | What it does |
|---|---|
| `fn_get_user_by_email` | Finds a user when they log in |
| `fn_get_profile` | Gets one student's profile, with their name, email and career interest |
| `fn_get_career_interests` | Gets the dropdown options |

I used functions for reading because a PostgreSQL procedure does not directly return a table of results, but a function can. The backend code reads and saves data only through these procedures and functions. All the SQL is in the [`database`](database) folder.

## 6. OOP concepts

I used classes in the backend. The four concepts are explained below with the files where I used them.

### Abstraction

**Meaning:** show what something does, and hide how it does it.

**In this project:** [`BaseModel`](backend/src/models/BaseModel.js) and [`BaseRepository`](backend/src/repositories/BaseRepository.js) are abstract classes. `BaseModel` says that every model must have `getErrors()` and `toProcedureParams()`, but it does not write them itself. When a service wants to save something, it just calls `create(model)`. It does not need to know any SQL.

JavaScript has no `abstract` keyword. So I made these classes throw an error if someone tries to create an object from them directly. They also throw an error if a child class forgets a required method.

### Inheritance

**Meaning:** a child class gets the code of its parent class, so the same code is not written again.

**In this project:**

- [`User`](backend/src/models/User.js) and [`StudentProfile`](backend/src/models/StudentProfile.js) extend `BaseModel`. Both get the `validate()` method from it.
- [`UserRepository`](backend/src/repositories/UserRepository.js) and [`ProfileRepository`](backend/src/repositories/ProfileRepository.js) extend `BaseRepository`. Both get the code that calls the database.
- `ValidationError`, `ConflictError` and the other errors in [`errors.js`](backend/src/errors/errors.js) extend `AppError`.

### Encapsulation

**Meaning:** keep data private inside a class, and allow access only through its methods.

**In this project:** `#passwordHash` is a private field in [`User`](backend/src/models/User.js). In JavaScript, `#` makes a field private, so code outside the class cannot read it. To check a password, other code calls `verifyPassword()`. When a user is sent as JSON, `toJSON()` leaves the hash out, so it does not reach the browser by mistake.

[`BaseRepository`](backend/src/repositories/BaseRepository.js) keeps its database connection private in the same way. [`AuthService`](backend/src/services/AuthService.js) does this with the JWT secret.

### Polymorphism

**Meaning:** the same method call gives different behaviour for different objects.

**In this project:** `callProcedure()` in [`BaseRepository`](backend/src/repositories/BaseRepository.js) calls `model.validate()` and `model.toProcedureParams()`. If the model is a `User`, it checks the name and email. If it is a `StudentProfile`, it checks the school, grade, GPA and career interest. The repository does not need an `if` statement to find out which one it has.

Errors work the same way. The [error handler](backend/src/middleware/errorHandler.js) calls `toResponse()` on any `AppError`. `ValidationError` has its own version, which adds a message for each wrong field.

### Class diagram

```mermaid
classDiagram
    class BaseModel {
        <<abstract>>
        +validate()
        +getErrors()*
        +toProcedureParams()*
    }
    class User {
        -passwordHash
        +verifyPassword(password)
        +toJSON()
    }
    class StudentProfile
    class BaseRepository {
        <<abstract>>
        -pool
        +create(model)
        +callProcedure(name, model)
        +callFunction(name, params)
        +translateError(error)
    }
    class UserRepository {
        +findByEmail(email)
    }
    class ProfileRepository {
        +update(profile)
        +findByUserId(userId)
        +findCareerInterests()
    }
    BaseModel <|-- User
    BaseModel <|-- StudentProfile
    BaseRepository <|-- UserRepository
    BaseRepository <|-- ProfileRepository
```

## 7. Login and security

This is how login works:

1. The student enters their email and password.
2. The server finds the user and compares the password with the saved bcrypt hash.
3. If they match, the server creates a signed token (JWT) and puts it in a cookie.
4. The browser sends this cookie with every API request.
5. The server checks the token and gets the student's ID from it.

These are the security steps I added:

| Risk | What I did |
|---|---|
| Stolen passwords | Passwords are hashed with bcrypt (cost 12). The plain password is never saved. |
| Stolen login token | The cookie is `HttpOnly`, so JavaScript on the page cannot read it. The `Secure` flag is also on, unless `COOKIE_SECURE=false` is set for local use. |
| Opening another student's profile | The student ID comes only from the token. If someone sends a different ID in the request, the server ignores it. |
| Requests from other websites (CSRF) | The cookie is `SameSite=Strict`. Requests that change data must also come from the address in `APP_ORIGIN`. |
| SQL injection | User input is sent to PostgreSQL as parameters. It is never joined into the SQL text. |
| Password guessing | After 20 failed attempts in 15 minutes, that IP address is blocked for a while. Login and registration are counted separately. |
| Finding out who has an account from the login page | A wrong password and an unknown email show the same message and take about the same time. |
| Wrong data | Data is checked in the browser, on the server and by the database. |
| Error details leaking | Unexpected errors show only a general message in the browser. |
| Secrets on GitHub | Passwords and keys are in `backend/.env`, which Git ignores. |

### Limitations

- Logging out removes the cookie from the browser. But if someone had already copied the token, it would still work until it expires. That is at most one hour after login.
- The registration page tells you if an email is already registered.
- There is no email verification or password reset.

## 8. Folder structure

```
student-management-aws/
├── backend/
│   ├── src/
│   │   ├── config/          # Settings and database connection
│   │   ├── controllers/     # Read requests and send responses
│   │   ├── errors/          # AppError and its child classes
│   │   ├── middleware/      # Login, origin, failed attempts, errors
│   │   ├── models/          # BaseModel, User, StudentProfile
│   │   ├── repositories/    # BaseRepository and its child classes
│   │   ├── routes/          # API URLs
│   │   ├── services/        # Login and profile rules
│   │   ├── app.js           # Connects all the parts
│   │   └── server.js        # Starts the API
│   ├── tests/
│   └── .env.example         # Sample settings without passwords
├── database/
│   ├── 01_tables.sql
│   ├── 02_procedures.sql    # Procedures and functions
│   ├── 03_seed.sql          # Career interests
│   └── 04_tests.sql
├── docs/screenshots/
└── frontend/
    ├── public/              # App icon
    ├── src/
    │   ├── components/      # Form fields, cards, icons, messages
    │   ├── context/         # Login state used by all pages
    │   ├── hooks/           # Shared form and loading code
    │   ├── layouts/         # Login screen and dashboard layout
    │   ├── pages/           # Register, Login, Create, View, Edit
    │   ├── services/        # All API calls
    │   ├── utils/           # Form checks
    │   └── App.jsx          # Page routes
    ├── tests/
    └── vite.config.js
```

## 9. How to run it on Windows

### What you need

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org) 22.22 or newer (npm comes with it)
- [PostgreSQL 17](https://www.postgresql.org/download/windows/), and the password you set for the `postgres` user

Run all the commands in PowerShell.

### Step 1: Get the code

```powershell
git clone https://github.com/yuktha1909/student-management-aws.git
cd student-management-aws
```

This repository is private, so your GitHub account needs access to it.

### Step 2: Create the database

First, make the `psql` command available in this window:

```powershell
$env:Path += ";C:\Program Files\PostgreSQL\17\bin"
```

Now create the database and run the scripts in this order. Each command will ask for your `postgres` password.

```powershell
psql -U postgres -c "CREATE DATABASE student_management;"
psql -U postgres -d student_management -v ON_ERROR_STOP=1 -f database/01_tables.sql
psql -U postgres -d student_management -v ON_ERROR_STOP=1 -f database/02_procedures.sql
psql -U postgres -d student_management -v ON_ERROR_STOP=1 -f database/03_seed.sql
```

### Step 3: Start the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
notepad .env
```

Fill in `DB_PASSWORD` and `JWT_SECRET`. [Section 10](#10-environment-variables) explains how. Save the file and run:

```powershell
npm start
```

You should see `API running at http://127.0.0.1:5000`. Keep this window open.

### Step 4: Start the frontend

Open a second PowerShell window in the project folder and run:

```powershell
cd frontend
npm install
npm run dev
```

Now open **http://localhost:5173** in your browser. Use `localhost` and not `127.0.0.1`. The backend accepts changes only from the address in `APP_ORIGIN`.

### If something goes wrong

| Problem | What to do |
|---|---|
| `Missing setting: DB_PASSWORD` | Add your password to `backend/.env`. |
| `database "student_management" does not exist` | Do step 2 again. |
| `password authentication failed` | Check `DB_PASSWORD` in `backend/.env`. |
| The browser says "The server is unavailable" | Start the backend, then click **Try again**. |
| `Request blocked: unexpected origin` | Open the site at `http://localhost:5173`. |

## 10. Environment variables

The settings are in a file called `backend/.env`. This file has real passwords, so **it must never be committed or shared**. The repository only has [`backend/.env.example`](backend/.env.example), which shows the setting names without any passwords.

| Variable | Example | What it is for |
|---|---|---|
| `DB_HOST` | `localhost` | Where the database is running |
| `DB_PORT` | `5432` | Database port |
| `DB_NAME` | `student_management` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | *(your password)* | Database password. Put it in single quotes if it has `#` or spaces. |
| `PORT` | `5000` | Port used by the API |
| `JWT_SECRET` | *(random text)* | Used to sign login tokens. It must have at least 32 characters. |
| `APP_ORIGIN` | `http://localhost:5173` | The website address that is allowed to change data |
| `COOKIE_SECURE` | `false` | Use `false` only for local HTTP. Use `true` with HTTPS. |

Run this command to create a random `JWT_SECRET`, then copy the result into `.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 11. Testing

| Tests | How to run | What they check |
|---|---|---|
| Backend (24 tests) | `npm test` in `backend` | Models, repositories, all API URLs, access to profiles, CSRF and the failed attempt limit |
| Frontend (4 tests) | `npm test` in `frontend` | The form checks |
| Database (23 checks) | `psql -U postgres -d student_management -f database/04_tests.sql` in the project folder | The procedures, functions and constraints |

- The backend tests need the database and the `.env` file. They delete the test accounts they create.
- The database checks print some `ERROR` lines on purpose. This shows that PostgreSQL rejects wrong data. Each check says what result to expect, and all changes are undone at the end.

To create the final build of the frontend, run `npm run build` in `frontend`.

## 12. Screenshots

The student in these screenshots is test data.

### Login and registration

| Login | Registration |
|---|---|
| ![Login page](docs/screenshots/login-desktop.png) | ![Registration page](docs/screenshots/register-desktop.png) |

### Dashboard

| Before creating a profile | View profile |
|---|---|
| ![Dashboard without a profile](docs/screenshots/empty-state-desktop.png) | ![Profile page](docs/screenshots/view-profile-desktop.png) |

### Create and edit profile

| Create profile | Edit profile |
|---|---|
| ![Create profile form](docs/screenshots/create-profile-desktop.png) | ![Edit profile form](docs/screenshots/edit-profile-desktop.png) |

### Error messages and mobile view

| Error messages in the form | Mobile view |
|---|---|
| ![Form with error messages](docs/screenshots/create-profile-errors-desktop.png) | <img src="docs/screenshots/view-profile-mobile.png" alt="Profile page on a phone" width="220"> |

There are more screenshots, including tablet views, in [`docs/screenshots`](docs/screenshots).

## 13. AWS deployment plan

> **This part is not done yet.** I have not created any AWS resources. This is only my plan.

```mermaid
flowchart LR
    User["Browser"] -->|"HTTPS (method to be decided)"| Nginx
    subgraph AWS["AWS (planned)"]
        subgraph EC2["EC2 instance"]
            Nginx["Nginx<br/>serves the React build"] -->|"/api"| Node["Express API"]
        end
        Node -->|"port 5432, private"| RDS[("RDS<br/>PostgreSQL 17")]
    end
```

| AWS service | What I plan to use it for | Why |
|---|---|---|
| **EC2** | One small server to run Nginx and Express | It is simple to understand and costs less than a bigger setup |
| **RDS for PostgreSQL 17** | The database, which will not be open to the public | AWS can handle the backups, and the data stays separate from the web server |
| **Security groups** | Allow web traffic to EC2, SSH only from my IP address, and database access only from EC2 | They control who can connect |
| **IAM** | Using AWS without the root account | It is safer |

### Steps I plan to follow

- [ ] Set a billing alert, and check the cost and my available credits.
- [ ] Create the security groups, the RDS database and the EC2 server.
- [ ] Run the SQL scripts on RDS. Create a database user that has only the permissions the app needs.
- [ ] Add an encrypted database connection to the backend.
- [ ] Install Node.js and Nginx on EC2, and get the code from GitHub.
- [ ] Create `backend/.env` on the server with the production values, including `COOKIE_SECURE=true`.
- [ ] Build the frontend. Set up Nginx to serve it and to pass `/api` requests to Express.
- [ ] Run Express as a service, so it starts again if it stops.
- [ ] Decide how to set up HTTPS. CloudFront is one option, but the connection from CloudFront to EC2 must also be secure.
- [ ] Test everything on the public address: register, log in, and create, view and edit a profile.
- [ ] Delete the AWS resources when I no longer need them, so I am not charged.

## Credits

The font is [Figtree](https://github.com/erikdkennedy/figtree). It is free to use under the [SIL Open Font License](frontend/src/assets/figtree-LICENSE.txt).
