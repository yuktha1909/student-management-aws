# Student Management Application

This is a full-stack web application where students can register, log in and manage their own profile. I built it with React, Node.js, Express and PostgreSQL. It runs on AWS Lambda.

**Live site:** https://x6v7yoec4caoo6tnu4ycoprcgm0pwztp.lambda-url.ap-south-1.on.aws/ (on until my assignment demonstration is finished)

![Student profile page](docs/screenshots/view-profile-desktop.png)

## Current status

| Part | Status |
|---|---|
| Database with stored procedures and functions | Completed |
| Backend API with login | Completed |
| React frontend | Completed |
| Tests | Completed |
| Neon online database | Completed |
| AWS deployment | Completed and tested on the live site |
| Forgot Password | Completed and on the live site |

Section 13 explains how I deployed it and how to turn it off.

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
13. [AWS deployment](#13-aws-deployment)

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
- **Forgot password:** the student gets an email with a link to choose a new password. The link works once and expires in 20 minutes.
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
| **Motion 15** | Animates the pages (it was called Framer Motion before) | It gives smooth, natural movement and can turn it off for people who ask for less motion |
| **Plain CSS** | Styles the pages | The project did not need a UI library |
| **Node.js** | Runs the backend | I can use JavaScript for both the frontend and the backend |
| **Express 5** | Handles API requests | It makes routes and middleware simple to write |
| **PostgreSQL 17** | Stores the data | The data is related, and PostgreSQL supports constraints, procedures and functions |
| **pg** | Connects Node.js to PostgreSQL | It keeps a pool of connections open and reuses them |
| **bcrypt** | Hashes passwords | It is slow on purpose, so stolen hashes are hard to crack |
| **jsonwebtoken** | Creates and checks login tokens | The server can tell if a token is genuine |
| **cookie-parser** | Reads cookies | The login token is stored in a cookie |
| **express-rate-limit** | Limits failed attempts | It makes password guessing much harder |
| **nodemailer** | Sends the password reset email | It works with Gmail and any other email provider that supports SMTP |
| **serverless-http** | Connects Express to AWS Lambda | The same Express app works on Lambda without rewriting it |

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

There are four tables:

- `users` stores the account details.
- `student_profiles` stores the profile of each student.
- `career_interests` stores the dropdown options.
- `password_resets` stores the newest password reset request of each student.

```mermaid
erDiagram
    users ||--o| student_profiles : "has"
    users ||--o| password_resets : "asks for"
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
    password_resets {
        int user_id PK, FK
        varchar token_hash UK
        timestamptz requested_at
        timestamptz expires_at
        timestamptz used_at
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
| `sp_create_password_reset` | Saves the hash of a new reset link | The `user_id`, or `NULL` if the user asked in the last 5 minutes |
| `sp_reset_password` | Marks a reset link as used and saves the new password | The `user_id`, or `NULL` if the link is unknown, expired or used |

### Functions

These only read data. They are run with `SELECT`.

| Function | What it does |
|---|---|
| `fn_get_user_by_email` | Finds a user when they log in or forget their password |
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
    class PasswordResetRepository {
        +usePasswordReset(newPassword)
    }
    class ProfileRepository {
        +update(profile)
        +findByUserId(userId)
        +findCareerInterests()
    }
    BaseModel <|-- User
    BaseModel <|-- StudentProfile
    BaseModel <|-- PasswordResetRequest
    BaseModel <|-- NewPassword
    BaseRepository <|-- UserRepository
    BaseRepository <|-- ProfileRepository
    BaseRepository <|-- PasswordResetRepository
```

## 7. Login and security

This is how login works:

1. The student enters their email and password.
2. The server finds the user and compares the password with the saved bcrypt hash.
3. If they match, the server creates a signed token (JWT) and puts it in a cookie.
4. The browser sends this cookie with every API request.
5. The server checks the token and gets the student's ID from it.

### Forgot password

1. The student enters their email. The reply is the same whether or not an account exists.
2. If it exists, the server creates a random 256-bit token and saves only its SHA-256 hash.
3. The student gets an email with a link. The token is after the `#`, so the browser does not send it when it opens the page.
4. The student chooses a new password. In one step, the database checks the link, marks it as used and saves the new bcrypt hash.

### Security steps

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
| Finding out who has an account from the Forgot Password page | Every email gets the same reply, which takes at least 4 seconds. |
| Stolen or reused reset links | A link works once, expires in 20 minutes and stops working when a new one is sent. The database has only its hash. |
| Too many reset emails | Each IP address can ask 5 times in 15 minutes. Each student gets at most one email in 5 minutes. |
| Wrong data | Data is checked in the browser, on the server and by the database. |
| Error details leaking | Unexpected errors show only a general message in the browser. |
| Secrets on GitHub | Passwords and keys are in `backend/.env`, which Git ignores. |

### Limitations

- Logging out removes the cookie from the browser. But if someone had already copied the token, it would still work until it expires. That is at most one hour after login.
- The registration page tells you if an email is already registered.
- There is no email verification.
- A password reset does not end logins that are already open. They end by themselves within one hour.
- The failed attempt count is kept in memory. On AWS Lambda, each running copy has its own count, and the count is lost when a copy stops. So the limit is weaker there than on one server.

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
│   │   ├── lambda.js        # Starting point on AWS Lambda
│   │   ├── lambdaHandler.js # Turns Lambda events into Express requests
│   │   ├── server.js        # Starts the API on a local computer
│   │   └── site.js          # Serves the React build and the API together
│   ├── tests/
│   └── .env.example         # Sample settings without passwords
├── database/
│   ├── 01_tables.sql
│   ├── 02_procedures.sql    # Procedures and functions
│   ├── 03_seed.sql          # Career interests
│   ├── 04_tests.sql
│   └── 05_password_reset.sql # Forgot Password table and procedures
├── docs/screenshots/
├── scripts/
│   ├── build-lambda.ps1     # Creates the zip file for Lambda
│   └── bundle-lambda.mjs    # Joins the backend into one file
└── frontend/
    ├── public/              # App icon
    ├── src/
    │   ├── components/      # Form fields, GPA sun, grade path, menus, messages
    │   ├── context/         # Login state and pop-up messages
    │   ├── hooks/           # Shared form and loading code
    │   ├── layouts/         # Login screen and dashboard layout
    │   ├── pages/           # Register, Login, passwords, Create, View, Edit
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
psql -U postgres -d student_management -v ON_ERROR_STOP=1 -f database/05_password_reset.sql
```

`04_tests.sql` is only for testing. If you already had the database before Forgot Password was added, run only the last command.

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
| `DB_SSL` | `false` | Use `true` for an online database such as Neon. Lambda always encrypts the connection. |
| `PORT` | `5000` | Port used by the API |
| `JWT_SECRET` | *(random text)* | Used to sign login tokens. It must have at least 32 characters. |
| `APP_ORIGIN` | `http://localhost:5173` | The website address that is allowed to change data |
| `COOKIE_SECURE` | `false` | Use `false` only for local HTTP. Use `true` with HTTPS. |
| `SMTP_HOST` | `smtp.gmail.com` | Email server for Forgot Password |
| `SMTP_PORT` | `465` | Email server port |
| `SMTP_USER` | *(Gmail address)* | Account that sends the emails |
| `SMTP_PASSWORD` | *(app password)* | App password of that account, without spaces |
| `MAIL_FROM` | `'Student Portal <address>'` | Sender shown in the email. Use the same address. |

The five email settings are optional. If all of them are empty, only Forgot Password is switched off.

Run this command to create a random `JWT_SECRET`, then copy the result into `.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Set up Forgot Password emails

1. Create a **new Gmail account** only for this project. An app password can open the whole mailbox, so do not use a personal account.
2. In that Google account, turn on **2-Step Verification**.
3. Create an app password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
4. Put the five email settings in `backend/.env` and restart the backend. Never put them in any other file in this repository.
5. Click **Forgot password?** on the login page and check the inbox. Look in the spam folder too.

Gmail is free and allows about 500 emails a day. After that, it stops sending for up to 24 hours and does not charge.

If no email arrives, look for `Password reset email failed` in the backend window. `EAUTH` means that the address or app password is wrong.

## 11. Testing

| Tests | How to run | What they check |
|---|---|---|
| Backend (41 tests) | `npm test` in `backend` | Models, repositories, all API URLs, access to profiles, CSRF, the failed attempt limit, Forgot Password, and the Lambda version |
| Frontend (6 tests) | `npm test` in `frontend` | The form checks |
| Database (23 checks) | `psql -U postgres -d student_management -f database/04_tests.sql` in the project folder | The procedures, functions and constraints |

- The backend tests need the database and the `.env` file. They delete the test accounts they create and never send real emails.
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

## 13. AWS deployment

**Live site:** https://x6v7yoec4caoo6tnu4ycoprcgm0pwztp.lambda-url.ap-south-1.on.aws/

I keep the site on only until my assignment demonstration is finished. If it does not open, I have turned it off.

```mermaid
flowchart LR
    User["Browser"] -->|"HTTPS"| URL
    subgraph AWS["AWS Mumbai (ap-south-1)"]
        URL["Lambda function URL"] --> Lambda["Lambda function<br/>React build and Express API"]
        Lambda -->|"logs"| Logs["CloudWatch Logs<br/>kept for 3 days"]
    end
    Lambda -->|"encrypted, pooled"| Neon[("Neon, Singapore<br/>PostgreSQL 18")]
```

One Lambda function serves both the React pages and the API. The browser sees one address, as it does during development, so the login cookie stays `SameSite=Strict` and CORS is not needed.

| AWS resource | Name | Settings |
|---|---|---|
| Lambda function | `student-management` | Node.js 24, arm64, 512 MB memory, 30-second timeout |
| Function URL | The live site address above | Public. The app's own login protects the data. |
| IAM role | `student-management-lambda` | Can only write this function's logs |
| CloudWatch log group | `/aws/lambda/student-management` | Deletes logs after 3 days |

The project does not use EC2, RDS, API Gateway, S3 or a NAT Gateway.

### Cost

I expect normal demo use to cost about **$0 to $0.06 a month** before tax. **AWS does not promise a zero bill on a Paid Plan**, and the site is public.

| Service | Free allowance each month | Mumbai price after that |
|---|---|---|
| Lambda requests | 1 million | $0.20 per million |
| Lambda compute | 400,000 GB-seconds | $0.0000133334 per GB-second |
| CloudWatch logs | 5 GB | $0.67 per GB |
| Data sent to the internet | 100 GB | $0.1093 per GB. This is the biggest risk if someone floods the site. |
| Neon Free | 1 GB storage, 100 compute hours and 5 GB transfer | Neon stops the database or new data. It does not charge. |

These prices are from December 2026. My AWS account can run at most 10 copies of the function at once, which limits how fast costs can grow. I turn the site off when nobody needs it.

### Step 1: Create the database on Neon

1. Create a project at [neon.com](https://neon.com) on the **Free** plan. Choose **AWS Singapore**. It does not need a card. My project uses PostgreSQL 18, which Neon selected.
2. Use the `neondb` database that Neon creates.
3. In the SQL Editor, run `01_tables.sql`, `02_procedures.sql`, `03_seed.sql` and `05_password_reset.sql` in this order.
4. Create a user that can do only what the app needs. Use a long random password and do not save it in this repository.

```sql
CREATE ROLE student_app LOGIN PASSWORD 'your-long-random-password';
GRANT SELECT, INSERT, UPDATE ON users, student_profiles, password_resets TO student_app;
GRANT SELECT ON career_interests TO student_app;
```

5. Click **Connect** and copy the **pooled** host name. It contains `-pooler`.

### Step 2: Test Neon from the local computer

Copy `backend/.env` to `backend/.env.neon`. Git ignores both files. In the copy, set `DB_HOST` to the pooled host, `DB_NAME` to `neondb`, `DB_USER` to `student_app`, `DB_PASSWORD` to its password and `DB_SSL` to `true`. Stop the normal backend and run this in `backend`:

```powershell
node --env-file=.env.neon src/server.js
```

Start the frontend as usual, then register, log in and save a profile.

Do not run the tests with these values. The tests delete their own accounts, and `student_app` is not allowed to delete.

### Step 3: Create the zip file

Run this in the project folder. It does not contact AWS.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-lambda.ps1
```

The result is `build\function.zip`, about 570 KB. It does not contain `.env`. The script joins the backend and its packages into one file, because my slow connection could not upload the first 1.8 MB version.

### Step 4: Create the private function

Install the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html). Run all the commands below in the same PowerShell window, in the project folder. `aws login` opens the browser, so no access keys are saved in the project.

```powershell
aws login --region ap-south-1
$env:AWS_REGION = 'ap-south-1'
$env:AWS_PAGER = ''
$name = 'student-management'
$account = aws sts get-caller-identity --query Account --output text
```

Create the log group and a role that can only write to it:

```powershell
aws logs create-log-group --log-group-name "/aws/lambda/$name"
aws logs put-retention-policy --log-group-name "/aws/lambda/$name" --retention-in-days 3

@"
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
"@ | Set-Content build\trust.json -Encoding ascii
@"
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["logs:CreateLogStream","logs:PutLogEvents"],"Resource":"arn:aws:logs:ap-south-1:${account}:log-group:/aws/lambda/${name}:*"}]}
"@ | Set-Content build\logs.json -Encoding ascii

aws iam create-role --role-name "$name-lambda" --assume-role-policy-document file://build/trust.json --query Role.RoleName
aws iam put-role-policy --role-name "$name-lambda" --policy-name write-own-logs --policy-document file://build/logs.json
```

Put the settings in a temporary file. It takes the Neon and email values from `backend/.env.neon` and creates a new `JWT_SECRET`. **This file has real passwords.** Git ignores the `build` folder, and step 5 deletes the file.

```powershell
node --env-file=backend/.env.neon -e "const e = process.env; require('fs').writeFileSync('build/env.json', JSON.stringify({ Variables: { DB_HOST: e.DB_HOST, DB_NAME: e.DB_NAME, DB_USER: e.DB_USER, DB_PASSWORD: e.DB_PASSWORD, SMTP_HOST: e.SMTP_HOST, SMTP_PORT: e.SMTP_PORT, SMTP_USER: e.SMTP_USER, SMTP_PASSWORD: e.SMTP_PASSWORD, MAIL_FROM: e.MAIL_FROM, JWT_SECRET: require('crypto').randomBytes(48).toString('hex'), APP_ORIGIN: 'https://example.invalid' } }))"
```

Create the function. Keep `--query` in these commands, because without it AWS prints the passwords on the screen. If AWS says the role cannot be assumed, wait 10 seconds and try again.

```powershell
aws lambda create-function --function-name $name --runtime nodejs24.x --architectures arm64 --handler index.handler --memory-size 512 --timeout 30 --role "arn:aws:iam::${account}:role/$name-lambda" --zip-file fileb://build/function.zip --environment file://build/env.json --query State
aws lambda wait function-active-v2 --function-name $name
```

### Step 5: Make it public

Create the address, save it as `APP_ORIGIN` without the `/` at the end, and delete the temporary file. The last two commands let anyone open the site.

```powershell
$url = aws lambda create-function-url-config --function-name $name --auth-type NONE --query FunctionUrl --output text
node -e "const fs = require('fs'), f = 'build/env.json', s = JSON.parse(fs.readFileSync(f)); s.Variables.APP_ORIGIN = process.argv[1].replace(/\/$/, ''); fs.writeFileSync(f, JSON.stringify(s))" $url
aws lambda update-function-configuration --function-name $name --environment file://build/env.json --query LastUpdateStatus
aws lambda wait function-updated-v2 --function-name $name
Remove-Item build\env.json

aws lambda add-permission --function-name $name --statement-id UrlPolicyInvokeURL --action lambda:InvokeFunctionUrl --principal '*' --function-url-auth-type NONE
aws lambda add-permission --function-name $name --statement-id UrlPolicyInvokeFunction --action lambda:InvokeFunction --principal '*' --invoked-via-function-url
$url
```

Open the address. Register, log in, then create, view, edit and refresh a profile.

### Update the site or read its logs

After changing the code, run step 3 again and upload the new zip file:

```powershell
aws lambda update-function-code --function-name $name --zip-file fileb://build/function.zip --query LastUpdateStatus
aws logs tail "/aws/lambda/$name" --since 1h
```

### Turn it off or delete it

In a new PowerShell window, run the first block of step 4 again before these commands.

**Turn it off.** The address stays the same:

```powershell
aws lambda put-function-concurrency --function-name $name --reserved-concurrent-executions 0
```

**Turn it on again:**

```powershell
aws lambda delete-function-concurrency --function-name $name
```

**Delete everything on AWS.** This cannot be undone, and a new deployment gets a different address:

```powershell
aws lambda delete-function-url-config --function-name $name
aws lambda delete-function --function-name $name
aws iam delete-role-policy --role-name "$name-lambda" --policy-name write-own-logs
aws iam delete-role --role-name "$name-lambda"
aws logs delete-log-group --log-group-name "/aws/lambda/$name"
```

The student data stays in Neon. To delete that too, delete the Neon project on its website.

## Credits

The fonts are free to use under the SIL Open Font License:

- [Figtree](https://github.com/erikdkennedy/figtree) for text ([license](frontend/src/assets/figtree-LICENSE.txt))
- Familjen Grotesk for headings ([license](frontend/src/assets/familjen-grotesk-LICENSE.txt))
