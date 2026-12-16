# OCAI Award Management System Backend

A REST API backend for managing awards, nominations, users, and administrative actions. It is built with Node.js, Express, and MongoDB and uses JWT authentication with bcrypt password hashing.

## Features

- Register and log in users
- Protect authenticated endpoints with JWT bearer tokens
- Restrict administrative endpoints to admin users
- Create, read, update, and delete awards
- Submit nominations and track nomination status
- View current-user nominations
- Provide dashboards and admin views for users and nominations
- Run controller, middleware, model, and route tests with Vitest

## Technology Stack

- Node.js
- Express 5
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- dotenv for environment variables
- Cors and Multer
- Vitest for tests

## Project Structure

```text
.
├── src/
│   ├── config/
│   │   ├── constant.js       # MongoDB database name
│   │   └── database.js       # MongoDB connection setup
│   ├── controller/           # Request handlers
│   ├── middleware/           # JWT authentication and admin authorization
│   ├── model/                # Mongoose models
│   ├── route/                # Express route definitions
│   ├── app.js                # Express application and route mounting
│   └── index.js              # Application entry point
├── tests/                    # Vitest test suite
├── package.json
├── package-lock.json
└── vitest.config.js
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB local instance or MongoDB Atlas

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd ocai-award-management-system-backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the repository root:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017
JWT_SECRET=replace-with-a-long-random-secret
```

For MongoDB Atlas, set `MONGODB_URI` to your Atlas connection string.

The database connection uses the database name `ocai-awards` from `src/config/constant.js`.

## Running the Server

Development mode with Nodemon:

```bash
npm run dev
```

Production-style mode:

```bash
npm start
```

The server starts on the port defined by `PORT`. The default base URL is:

```text
http://localhost:5000
```

Verify that the API is running:

```bash
curl http://localhost:5000/
```

Expected response:

```json
{
  "message": "API Connected Successfully"
}
```

## Environment Variables

| Variable | Required | Description |
|---|---:|---|
| `PORT` | Yes | Port where the Express server listens |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWT bearer tokens |

## Authentication

Register and log in with the auth endpoints. A successful login returns a JWT that expires after one day.

Send authenticated requests with:

```http
Authorization: Bearer <token>
```

## API Endpoints

### Health

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/` | None | Confirm that the API is available |

### Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register a user |
| POST | `/api/auth/login` | None | Log in and receive a JWT |

Example registration body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure-password",
  "role": "user"
}
```

Example login body:

```json
{
  "email": "jane@example.com",
  "password": "secure-password"
}
```

The `role` field accepts `user` or `admin` and defaults to `user`.

### Awards

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/awards` | None | List awards |
| POST | `/api/awards` | None* | Create an award |
| PATCH | `/api/awards/:id` | None* | Update an award |
| DELETE | `/api/awards/:id` | None* | Delete an award |

\* The public award mutation routes are also mounted, but the recommended protected routes are under `/api/admin/awards`.

Example award body:

```json
{
  "title": "Excellence in Innovation",
  "category": "Innovation",
  "description": "Recognizes exceptional innovative work.",
  "eligibilityCriteria": "Employee for at least one year",
  "isActive": true
}
```

### Nominations

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/nominations` | Bearer token | Submit a nomination |
| GET | `/api/nominations/me` | Bearer token | List the current user's nominations |
| GET | `/api/nominations` | Bearer token | List nominations |
| GET | `/api/nominations/:id` | Bearer token | Get a nomination |
| PATCH | `/api/nominations/:id/status` | Bearer token | Update nomination status |

Example nomination body:

```json
{
  "award": "<award-object-id>",
  "nomineeName": "John Smith",
  "reason": "Led a successful organization-wide improvement initiative"
}
```

Valid nomination statuses are `pending`, `approved`, and `rejected`.

### Admin

All `/api/admin` routes require both a valid bearer token and the `admin` role.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Get dashboard data |
| GET | `/api/admin/nominations` | List all nominations |
| PATCH | `/api/admin/nominations/:id/status` | Update nomination status |
| POST | `/api/admin/awards` | Create an award |
| PATCH | `/api/admin/awards/:id` | Update an award |
| DELETE | `/api/admin/awards/:id` | Delete an award |
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/users/:id` | Get user details |

## Tests

Run the complete test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Vitest loads tests from `tests/**/*.test.js` and runs in a Node.js environment.

## Development Notes

- Mongoose requests use `bufferCommands: false`, so a running database connection is required.
- CORS is configured to allow requests from all origins.
- The JWT payload contains the user ID and role and expires after one day.
- Keep `JWT_SECRET` private and use a strong secret in deployed environments.
