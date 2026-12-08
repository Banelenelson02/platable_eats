# Plateable Eats customer reviews service

An independent Node.js / Express API for fictional restaurant reviews. Mongoose stores documents in MongoDB, and the existing vanilla JavaScript frontend communicates with the service via Axios. Java/Spring Boot and PostgreSQL continue to own menu, orders and checkout.

## Architecture

Browser → Axios GET/POST → Express → Zod validation → Mongoose → MongoDB.

The frontend module loads the installed Axios browser bundle from the configured reviews service. No third-party CDN is required. The static reviews section is hidden on the deployed site until a public service URL is intentionally configured.

## Local development

Requires Node.js 22+, a local MongoDB server, and the existing Plateable frontend (Spring Boot on port 8080).

```bash
cd reviews-service
npm install
cp .env.example .env
npm start
```

The example enables writes for a local-only demo. Open the existing site at http://localhost:8080 and scroll to Customer Reviews. The service listens at http://127.0.0.1:4001. Only synthetic names and comments are allowed by project policy. No order ID, email, phone or address is collected. Reviews are not verified customer purchases.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | Database connection status |
| GET | /api/reviews | Latest 20 reviews, overall count and average, write permission |
| POST | /api/reviews | Create a fictional review (local opt-in only) |
| GET | /vendor/axios.min.js | Installed browser Axios module |

Example request:

```json
{"displayName":"Demo Diner","rating":5,"comment":"A fictional sample review."}
```

POST returns 201 on creation, 400 for invalid fields, 403 for read-only access or a disallowed origin, and 503 for database unavailability. All displayed review text is rendered as plain text.

## Testing

```bash
npm test
TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm run test:integration
```

CI uses a disposable MongoDB instance and exercises the browser workflow with fictional data. A randomly named test database is cleaned up after integration tests. Do not point tests at a production server.

## Deployment boundary

Public writes are disabled by default; local write mode requires loopback binding and local frontend origins. Do not expose the local write service through a reverse proxy. CORS is not authentication. Before a real public write workflow, implement authenticated or verified-order submission, moderation, rate limiting and privacy/retention controls. To deploy a read-only synthetic demo, configure the service's public HTTPS origin and approved frontend origins, keep ALLOW_DEMO_WRITES=false, and set the public service URL in src/main/resources/static/script/reviews-config.js. No hosting or MongoDB Atlas account has been provisioned by this change.

## Learning

- Axios: axios.create, baseURL, timeout, GET, POST and error responses.
- Express: routes, middleware, JSON parsing, CORS and HTTP status codes.
- MongoDB: documents, schema validation, indexes and aggregation for count/average.
- Separate data ownership: the review service does not access Spring Boot's database or checkout.
