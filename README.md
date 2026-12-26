# Goat Health Tracker API

## Run the API

```bash
npm install
npm run dev
```

The server uses `PORT` from `.env` when set, or defaults to `3000`.
Set `DATABASE_URL`, `JWT_ACCESS_SECRET` (at least 32 random characters), and
`ADMIN_SECRET` (a separate long random value) in `.env`. Copy
`.env.example` as a starting point; never use its placeholders in production.

Apply the database schema and generate the Prisma client before starting:

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

## Seed demo data

Set `SEED_FARMER_PASSWORD` in `.env` to a local password of at least 8
characters, then run:

```bash
npm run seed
```

The idempotent seed data in `prisma/seedData.js` creates three villages, fifty
farmers (distributed 17/17/16), and fifty goats (one per farmer), plus the two
vaccine rules and their initial pending doses. All farmers use the password
supplied through `SEED_FARMER_PASSWORD`; passwords are not stored in the seed
data file.

## Authentication and roles

The first administrator is created once with `POST /api/auth/create-admin`,
the `x-admin-secret` header, and `{ "name", "email", "password" }` in JSON.
After an admin exists, this endpoint cannot create another admin. Admins log
in at `POST /api/auth/login`; access tokens are short-lived bearer JWTs and
refresh tokens are opaque, stored hashed, rotated on use, and revoked by
`POST /api/auth/logout`. Use `POST /api/auth/refresh` to rotate the token pair.

Authenticated endpoints use `Authorization: Bearer <accessToken>`.

| Endpoint | Access | Purpose |
| --- | --- | --- |
| `POST /api/users/farmers` | Admin | Create a farmer and their village |
| `POST /api/users/paravets` | Admin | Create a para-vet and assign one or more villages |
| `GET /api/users/farmers` / `GET /api/users/paravets` | Admin | List users by role |
| `GET /api/users/villages/summary` | Admin | Counts of active goats and vaccination doses by village |
| `POST /api/goats` | Admin | Register a goat |
| `GET /api/goats` | All roles | Paginated list; supports `village` and `status` filters |
| `GET /api/goats/:goatId` | All roles | View a goat and its vaccination history |
| `PATCH /api/goats/:goatId` | Admin or assigned para-vet | Update goat details/status |
| `POST /api/goats/:goatId/vaccinations` | Admin or assigned para-vet | Record a vaccination |
| `POST /api/goats/sync/vaccinations` | Admin or assigned para-vet | Sync up to 100 offline vaccination records |

Farmers are restricted to goats they own. Para-vets are restricted to goats in
villages assigned by an admin. Both vaccination endpoints require a
phone-generated UUID `clientRecordId`; the server does not generate a
replacement ID. Sending the same record again after an offline retry reports it
as a duplicate instead of creating another vaccination.

Offline sync accepts `{ "records": [{ "clientRecordId", "goatId",
"scheduledDoseId", "vaccineName", "givenAt" }] }`.


## Interactive API documentation

Open [http://localhost:PORT/api-docs](http://localhost:3000/api-docs) while the server is running. Use **Try it out** to send requests from Swagger UI. The generated OpenAPI document is also available at `/api-docs.json`.

Document each new route with an `@openapi` JSDoc block in a JavaScript file under `src/`. Swagger scans `src` automatically, so route documentation is picked up without changing the Swagger configuration.

## Design decisions

The application uses a layered architecture to keep responsibilities clear:

- `server.js` configures and starts the server.
- `src/app.js` sets up middleware and mounts the routes.
- Routers map HTTP paths to controller actions.
- Controllers handle requests and responses.
- Services contain business rules and database transactions.

This keeps HTTP handling separate from business logic and makes the latter
easier to test and maintain.

## AI assistance

AI assistance was used to generate initial Swagger/OpenAPI schemas, Joi
validation schemas, the seed script, and automated test files. The API was
tested with data using the test suite.

## Scope and next steps

### 5. Daily reminders (not implemented yet)

Add a daily job that finds every scheduled dose due within the next three days
and saves a reminder for it in a database table. Re-running the job, including
on multiple servers, must not create duplicate reminders; enforce this with a
database uniqueness constraint and an atomic insert/upsert. This feature will
only persist reminders: it will not send real SMS or WhatsApp messages.

Next, implement the reminder table and job, then add tests for the three-day
window and duplicate prevention when jobs run repeatedly or concurrently.