# README

# Customer Care API

## Description

This API allows CustomerCare operators to reply messages from customers. Messages are collected into tickets that eventually will be resolved by the operators.

## Installation and execution

## .env

The project requires a `.env` file with the following content.

```text
PGUSER=api
PGPASSWORD=apiPassword
PGDATABASE=api
PGHOST=localhost
```

### Execution

The API can be run using Docker.

Run `docker compose up api` to run the database, apply database migrations, and start the API.

Once the API is up and running, the database can be populated by running `docker compose up seed`.

> **Note:** Both `api` and `seed` services automatically wait for the `migrate` service to complete successfully before starting. This ensures the database schema is up-to-date before the application runs or seeds are inserted.

#### Execution Order

1. `db` - PostgreSQL database starts and becomes healthy
2. `migrate` - Runs all pending migrations from `/migrations` folder
3. `api` or `seed` - Starts only after migrations complete successfully

### Development

To set up the development environment Node.js v22 is required.

Run the following commands:

```bash
npm ci
docker compose up -d db
npm run migrate:up
npm run seed
```

Execute `npm start` to run the API.
