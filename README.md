# ApiTienda

Set `DATABASE_URL` in `.env` to point to a PostgreSQL database that uses the `public` schema. Run the commands from the API project directory.

## New database

```powershell
npm ci
npx prisma migrate deploy
npm run build
```

## Authentication

Set `JWT_SECRET` in `.env` to a secret of at least 32 bytes. Start the built API with `npm start`.

| Method | Endpoint | Request |
| --- | --- | --- |
| POST | `/api/auth/register` | JSON with `first_name`, `last_name`, `email`, and `password`. New accounts start without roles. |
| POST | `/api/auth/login` | JSON with `email` and `password`. Read the token from `data.accessToken`. |
| GET | `/api/users/me` | Send `Authorization: Bearer <accessToken>` to retrieve the account, roles, and permissions. |

Registration passwords must be at least 12 characters and at most 72 UTF-8 bytes.

## Existing database

If the database already contains the original store tables and has no Prisma migration history, verify that its existing store tables match the `0_init` migration. If they match, mark `0_init` as applied.

```powershell
npm ci
npx prisma migrate resolve --applied 0_init
```

If the database already has a Prisma migration history, run `npx prisma migrate status` to check which migrations are pending. If you previously created the user and permission tables manually, compare them with `20261123000000_users_rbac`. Mark that migration as applied only if the tables match its SQL.

Then apply any pending migrations and build the API.

```powershell
npx prisma migrate deploy
npm run build
```
