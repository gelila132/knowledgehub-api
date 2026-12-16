# KnowledgeHub — Question & Answer Platform API

KnowledgeHub is a RESTful backend API for a Question & Answer platform where users can ask questions, share knowledge, provide answers, comment on discussions, and vote on useful contributions.

The platform is designed to encourage collaborative learning and knowledge sharing through a secure, organized API.

## Features

### 1. Authentication and Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Short-lived access tokens.
- Refresh token rotation and revocation.
- Role-based access control.

### 2. User Profiles
- View personal profile.
- Update profile information.
- Change password securely.
- Revoke active refresh sessions after password changes.

### 3. Questions
- Create, view, update, and delete questions.
- Search questions.
- Filter questions by tags.
- Sort and paginate results.
- Track question views.
- Restrict modifications to question owners and administrators.

### 4. Answers
- Submit answers to questions.
- Retrieve answers.
- Update and delete answers.
- Accept an answer as the question owner.

### 5. Comments
- Comment on questions and answers.
- Retrieve comments.
- Update and delete comments.

### 6. Voting and Reputation
- Vote on questions and answers.
- Remove votes.
- Support reputation-related functionality.

### 7. Administration
- View and manage users.
- Change user roles.
- Delete users.
- Manage questions and answers.

### 8. API Documentation
- Interactive Swagger API documentation.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Swagger | API documentation |

## Project Structure

```text
knowledgehub-api/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── validators/
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/gelila132/knowledgehub-api.git
cd knowledgehub-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/knowledgehub"
JWT_SECRET="your_secure_secret"
PORT=5000
```

Replace the database username and password with your PostgreSQL credentials. Use a strong, private JWT secret.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Apply database migrations

```bash
npx prisma migrate deploy
```

For local development when creating new migrations, use:

```bash
npx prisma migrate dev
```

### 6. Start the development server

```bash
npm run dev
```

The API will run at:

`http://localhost:5000`

## API Endpoints

All endpoints use the `/api` base path unless otherwise specified.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/refresh` | Refresh tokens |
| POST | `/api/auth/logout` | Log out |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | View profile |
| PUT | `/api/users/me` | Update profile |
| PATCH | `/api/users/me/password` | Change password |

### Questions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/questions` | List questions |
| GET | `/api/questions/:id` | Get a question |
| POST | `/api/questions` | Create a question |
| PUT | `/api/questions/:id` | Update a question |
| DELETE | `/api/questions/:id` | Delete a question |

### Answers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/questions/:questionId/answers` | List answers |
| POST | `/api/questions/:questionId/answers` | Submit an answer |
| GET | `/api/answers/:id` | Get an answer |
| PATCH | `/api/answers/:id` | Update an answer |
| DELETE | `/api/answers/:id` | Delete an answer |
| PATCH | `/api/answers/:id/accept` | Accept an answer |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/questions/:questionId/comments` | Get question comments |
| POST | `/api/questions/:questionId/comments` | Comment on a question |
| GET | `/api/answers/:answerId/comments` | Get answer comments |
| POST | `/api/answers/:answerId/comments` | Comment on an answer |
| PATCH | `/api/comments/:id` | Update a comment |
| DELETE | `/api/comments/:id` | Delete a comment |

### Voting

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/questions/:questionId/vote` | Vote on a question |
| DELETE | `/api/questions/:questionId/vote` | Remove question vote |
| POST | `/api/answers/:answerId/vote` | Vote on an answer |
| DELETE | `/api/answers/:answerId/vote` | Remove answer vote |

### Search

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/search?q=keyword` | Search platform content |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/users` | List users |
| PATCH | `/api/admin/users/:id/role` | Change user role |
| DELETE | `/api/admin/users/:id` | Delete a user |
| GET | `/api/admin/questions` | List questions |
| DELETE | `/api/admin/questions/:id` | Delete a question |
| DELETE | `/api/admin/answers/:id` | Delete an answer |

Protected endpoints require authentication. Administrative endpoints additionally require administrator authorization.

## API Documentation

After starting the server, access the interactive Swagger documentation at:

`http://localhost:5000/api-docs`

## Security

- Passwords are hashed before database storage.
- Access tokens are short-lived.
- Refresh tokens are securely hashed in the database.
- Protected routes use authentication middleware.
- Administrative routes enforce role-based authorization.
- Request data is validated using Zod.
- Security middleware includes Helmet and CORS.

## Contributors

Developed collaboratively as a backend development project.

## Repository

[KnowledgeHub on GitHub](https://github.com/gelila132/knowledgehub-api)

