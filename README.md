# EventHive – Event & Ticket Booking Platform

EventHive is a RESTful backend application for managing events and ticket bookings. It is built with **Node.js, Express 5, TypeScript, and PostgreSQL**. The API supports two user roles—`attendee` and `organizer`—with JWT-based authentication and role-based access control.

> **Project:** Assignment 2 – Event & Ticket Booking Platform  
> **Backend:** TypeScript + Express  
> **Database:** PostgreSQL (Neon)  
> **API base URL (local):** `http://localhost:5000/api/v1`

---

## Table of Contents

- [Project Overview](#project-overview)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Database Design](#database-design)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Validation and Error Handling](#validation-and-error-handling)
- [Environment Variables](#environment-variables)
- [Installation and Setup](#installation-and-setup)
- [Running the Project](#running-the-project)
- [Testing with Postman](#testing-with-postman)
- [Important Implementation Notes](#important-implementation-notes)

---

## Project Overview

EventHive provides APIs for:

1. Registering users and logging in.
2. Creating, viewing, updating, and deleting events.
3. Booking tickets for events.
4. Viewing the authenticated user's bookings.
5. Cancelling bookings.

The application uses a feature-based, layered structure. Routes define the API paths, controllers handle HTTP requests and responses, services contain business logic, and the database layer communicates with PostgreSQL.

---

## Main Features

### Authentication
- User registration and login.
- Password hashing with `bcrypt`.
- JWT generation after successful login.
- Token verification for protected routes.
- Role-based access control for attendee and organizer actions.

### Event Management
- Organizers can create events.
- Events can be listed publicly.
- A single event can be retrieved by its ID.
- Organizers can update and delete events.
- Event records include seat capacity and ticket price.

### Ticket Booking
- Authenticated users can create bookings according to the API's role rules.
- A booking records the event, attendee, number of tickets, total price, and booking status.
- Authenticated users can retrieve their bookings.
- A booking can be cancelled according to the ownership and business rules.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | HTTP server and REST API routing |
| TypeScript | Static typing |
| PostgreSQL | Relational database |
| Neon | Hosted PostgreSQL database |
| `pg` | PostgreSQL connection pool and SQL queries |
| `bcrypt` | Password hashing and password comparison |
| `jsonwebtoken` | JWT creation and verification |
| Zod | Request data validation |
| `dotenv` | Environment variable loading |
| `tsx` | Running TypeScript during development |

---

## Project Architecture

The project follows a feature-based layered architecture.

```text
EventHive/
│
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   │
│   │   ├── events/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.route.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.validation.ts
│   │   │
│   │   └── bookings/
│   │       ├── booking.controller.ts
│   │       ├── booking.route.ts
│   │       ├── booking.service.ts
│   │       └── booking.validation.ts
│   │
│   ├── types/
│   │   └── express.db.ts
│   │
│   ├── utils/
│   │   |── app.error.ts
        |__asyncHandler.ts
│   │
│   └── server.ts
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

> This tree documents the current feature structure discussed during development. If additional files (for example, a global error middleware or SQL migration files) are added, update this tree to match the repository.

### Responsibilities of the main layers

| File / Layer | Responsibility |
|---|---|
| `server.ts` | Creates the Express application, registers middleware and routers, initializes the database, starts the HTTP server, and handles graceful shutdown. |
| `config/env.ts` | Loads and exposes validated environment configuration. |
| `config/db.ts` | Creates the PostgreSQL connection pool and initializes database tables, indexes, and timestamp triggers. |
| `*.route.ts` | Defines endpoint paths and attaches middleware/controllers. |
| `*.controller.ts` | Reads request data, calls service functions, and sends HTTP responses. |
| `*.service.ts` | Contains application/business logic and database queries. |
| `*.validation.ts` | Defines request validation schemas. |
| `auth.middleware.ts` | Verifies JWTs and enforces role requirements. |
| `validate.middleware.ts` | Validates request body, route parameters, and query parameters. |
| `app.error.ts` | Provides a structured application error with an HTTP status code. |
| `types/express.db.ts` | Contains shared TypeScript types, including the user role type. |

---

## User Roles and Permissions

EventHive has two roles:

| Role | Description |
|---|---|
| `attendee` | A user who can book tickets and manage their own bookings. |
| `organizer` | A user who can create and manage events and can use booking endpoints where permitted. |

The API uses authentication and role checks on protected routes. Ownership checks must also be enforced in the service layer for user-specific resources.

---

## Database Design

The database contains three main tables.

### 1. `users`

Stores registered account information.

| Column | Description |
|---|---|
| `id` | Primary key |
| `name` | User's name |
| `email` | Unique email address |
| `password` | Hashed password |
| `role` | `attendee` or `organizer` |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

### 2. `events`

Stores event information.

| Column | Description |
|---|---|
| `id` | Primary key |
| `title` | Event title |
| `description` | Event description |
| `category` | Event category |
| `date` | Event date and time |
| `location` | Event location |
| `total_seats` | Total ticket capacity |
| `available_seats` | Remaining available seats |
| `price` | Price per ticket |
| `organizer_id` | Foreign key referencing `users.id` |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

### 3. `bookings`

Stores ticket booking information.

| Column | Description |
|---|---|
| `id` | Primary key |
| `event_id` | Foreign key referencing `events.id` |
| `attendee_id` | Foreign key referencing `users.id` |
| `tickets_booked` | Number of tickets booked |
| `total_price` | Total booking price |
| `status` | `confirmed` or `cancelled` |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp |

### Database integrity

The database schema includes constraints for:
- Unique user email addresses.
- Allowed user roles.
- Positive event seat capacity.
- Available seats not being negative or greater than total seats.
- Non-negative ticket prices and booking totals.
- Positive ticket quantities.
- Valid booking statuses.
- Foreign-key relationships between users, events, and bookings.

The database initialization function in `src/config/db.ts` creates the tables and supporting database objects when the server starts. `CREATE TABLE IF NOT EXISTS` does not modify an already-existing table's structure; schema changes to existing databases require a migration or an appropriate `ALTER TABLE` statement.

---

## API Endpoints

All endpoints use the `/api/v1` prefix.

| # | Method | Endpoint | Purpose | Access |
|---:|---|---|---|---|
| 1 | `POST` | `/auth/signup` | Register a user | Public |
| 2 | `POST` | `/auth/login` | Log in a user | Public |
| 3 | `POST` | `/events` | Create an event | Organizer |
| 4 | `GET` | `/events` | Get the event list | Public |
| 5 | `GET` | `/events/:id` | Get one event | Public |
| 6 | `PATCH` | `/events/:id` | Update an event | Organizer |
| 7 | `DELETE` | `/events/:id` | Delete an event | Organizer |
| 8 | `POST` | `/bookings` | Book event tickets | Attendee or organizer |
| 9 | `GET` | `/bookings` | Get the authenticated user's bookings | Authenticated user |
| 10 | `PATCH` | `/bookings/:id/cancel` | Cancel a booking | Attendee or organizer, subject to ownership/business rules |

### Full local endpoint URLs

```text
POST   http://localhost:5000/api/v1/auth/signup
POST   http://localhost:5000/api/v1/auth/login

POST   http://localhost:5000/api/v1/events
GET    http://localhost:5000/api/v1/events
GET    http://localhost:5000/api/v1/events/:id
PATCH  http://localhost:5000/api/v1/events/:id
DELETE http://localhost:5000/api/v1/events/:id

POST   http://localhost:5000/api/v1/bookings
GET    http://localhost:5000/api/v1/bookings
PATCH  http://localhost:5000/api/v1/bookings/:id/cancel
```

### Request and response conventions

- Send JSON request bodies with `Content-Type: application/json`.
- Protected requests must include a valid JWT in the `Authorization` header.
- Use the exact snake_case request field names defined by the assignment and the corresponding validation schemas.
- The signup and login controllers use a JSON response wrapper with `success`, `message`, and `data` fields.
- The precise request fields and response examples for each endpoint should be kept aligned with the assignment specification and the schemas/controllers in the repository.

---

## Authentication

### Signup

```http
POST /api/v1/auth/signup
Content-Type: application/json
```

Example request body:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "StrongPassword123",
  "role": "attendee"
}
```

The `role` field is optional in the current service implementation and defaults to `attendee` when omitted. Passwords are hashed using `bcrypt` before they are stored in PostgreSQL.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Example request body:

```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```

After successful authentication, the API returns a JWT and user information. The token payload contains the user's `id` and `role`.

### Sending the token

For protected endpoints, use:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The authentication middleware also supports the raw token in the `Authorization` header, according to the assignment requirements.

### Authentication and authorization status codes

| Status | Meaning |
|---:|---|
| `401 Unauthorized` | The token is missing, invalid, or expired. |
| `403 Forbidden` | The authenticated user does not have the required role or resource permission. |

Do not share JWT tokens, passwords, or database credentials publicly.

---

## Validation and Error Handling

- Zod schemas validate incoming request data.
- Validation middleware checks the request body, route parameters, and query parameters.
- Invalid input returns a structured validation error.
- `AppError` is used for expected application errors and carries an HTTP status code.
- Database queries should use parameterized SQL values (for example, `$1`, `$2`) rather than string-concatenating user input.
- Authentication and authorization failures should return the appropriate HTTP status instead of exposing internal server details.

---

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
DATABASE_URL=your_neon_postgresql_connection_string
JWT_SECRET=your_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
```

| Variable | Purpose |
|---|---|
| `PORT` | Port used by the Express server. |
| `DATABASE_URL` | PostgreSQL connection string from Neon. |
| `JWT_SECRET` | Secret used to sign and verify JWTs. |
| `JWT_EXPIRES_IN` | JWT expiration duration. |

**Security:** Never commit `.env` to GitHub. Keep `.env` in `.gitignore`. Share an `.env.example` containing placeholder values only, never real secrets.

---

## Installation and Setup

### Prerequisites

Install the following before starting:

- Node.js (LTS version recommended)
- npm
- Git
- A PostgreSQL database (the project has been configured to use Neon)
- Postman for API testing

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EventHive
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create `.env` in the project root and add the required values shown in the [Environment Variables](#environment-variables) section.

### 4. Start the development server

```bash
npm run dev
```

The server initializes the database before listening for HTTP requests.

---

## Running the Project

Use the scripts configured in `package.json`:

```bash
# Start the development server
npm run dev

# Run TypeScript type checking (if configured in package.json)
npm run type-check

# Compile TypeScript (if configured in package.json)
npm run build

# Start the compiled application (if configured in package.json)
npm start
```

The expected local server address is:

```text
http://localhost:5000
```

The exact available scripts are determined by the current `package.json`.

---

## Testing with Postman

Set the base URL:

```text
http://localhost:5000/api/v1
```

### Test in this order

1. **Signup:** `POST /auth/signup`
2. **Login:** `POST /auth/login`
3. Copy the JWT from the login response.
4. **List events:** `GET /events`
5. Use an organizer account and its token to test event creation, updating, and deletion.
6. Use an authenticated account to create a booking.
7. Retrieve the authenticated user's bookings.
8. Test booking cancellation according to the assignment's ownership and business rules.

For JSON requests in Postman:

1. Open the **Body** tab.
2. Select **raw**.
3. Choose **JSON**.
4. Enter the request JSON.
5. For protected endpoints, open **Authorization**, select **Bearer Token**, and paste the JWT into the token field.

Do not type the word `Bearer` into Postman's Bearer Token field; Postman adds the prefix automatically.

---

## Important Implementation Notes

- The database must be initialized successfully before the API starts accepting requests.
- Passwords must never be stored as plain text.
- SQL queries must be parameterized.
- JWT authentication identifies the user; role checks and ownership checks authorize actions.
- Booking and cancellation logic must preserve event seat counts and booking consistency. Where multiple database operations form one business operation, use a database transaction.
- Event and booking operations must enforce the assignment's rules for available seats, booking status, ownership, and deletion.
- Keep the endpoint list, request field names, response shapes, and status codes exactly aligned with the assignment specification.

---

## Project Status

The development work covered in this README includes:
- Express and TypeScript server setup.
- PostgreSQL connection using `pg` and Neon.
- Database initialization for users, events, and bookings.
- Authentication service structure using `bcrypt` and JWT.
- Auth, event, and booking feature modules.
- Route registration under `/api/v1`.
- Authentication, role-checking, and request-validation middleware.
- Development and API testing workflow using Postman.

Update this section as additional implementation, testing, or deployment work is completed.
'''
path = Path("/mnt/data/README.md")
path.write_text(content, encoding="utf-8")
print(f"Created {path} ({len(content.splitlines())} lines)")
