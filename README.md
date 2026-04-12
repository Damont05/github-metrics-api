# GitHub Metrics API - NestJS (Hexagonal Architecture)

## Description

This project is a REST API built with NestJS that consumes the public GitHub API to retrieve user information and calculate derived metrics.

The goal of this service is to demonstrate a clean and maintainable architecture using the hexagonal (ports & adapters) pattern, along with good practices such as validation, error handling, caching, and testing.

---

## Tech Stack

* NestJS
* TypeScript
* Axios (HttpModule)
* Jest (unit + e2e tests)
* Class-validator / Class-transformer
* Hexagonal Architecture (Ports & Adapters)

---

## Requirements

* Node.js >= 18
* npm >= 9

---

## Environment Variables

Create a `.env` file in the root of the project.

Example:

```
PORT=3000
GITHUB_API_URL=https://api.github.com
GITHUB_TOKEN=
USER_AGENT=github-metrics-app
CACHE_TTL_SECONDS=300
```

* `GITHUB_TOKEN` is optional but recommended to avoid rate limits.
* `USER_AGENT` is required by GitHub API.
* `CACHE_TTL_SECONDS` controls the in-memory cache duration (in seconds).

---

## Installation & Run

```bash
npm install
cp .env.example .env
npm run start:dev
```

The application will run on:

```
http://localhost:3000
```

---

## Endpoints

### Health check

```
GET /health
```

Response:

```json
{
  "status": "ok"
}
```

---

### Get profile summary

```
GET /profiles/:username
```

Example:

```bash
curl http://localhost:3000/profiles/octocat
```

Response:

```json
{
    "username": "octocat",
    "fullName": "The Octocat",
    "avatarUrl": "https://avatars.githubusercontent.com/u/583231?v=4",
    "bio": null,
    "publicRepos": 8,
    "followers": 22317,
    "profileUrl": "https://github.com/octocat"
}
---

### Get user metrics

```
GET /metrics/:username
```

Example:

```bash
curl http://localhost:3000/metrics/octocat
```

Response:

```json
{
  "username": "octocat",
  "metrics": {
    "totalStars": 1340,
    "followersToReposRatio": 21.5,
    "lastPushDaysAgo": 12
  }
}
```

---

## Scripts

```bash
npm run start        # production
npm run start:dev    # development
npm run build
npm test             # unit tests
npm run test:e2e     # e2e tests
```

---

## Validation

User input is validated before reaching the business logic.

* A custom pipe is used to sanitize input (trim).
* DTOs with `class-validator` are used to validate the username format.

Invalid inputs (such as special characters or wrong formats) return:

```
400 Bad Request
```

---

## Error Handling

The API handles common scenarios:

* `400` → invalid input
* `404` → GitHub user not found
* `429` → GitHub rate limit exceeded
* `503` → external service failure

A global exception filter maps domain errors to proper HTTP responses.

---

## Caching

An in-memory cache is implemented using a custom adapter.

* Key format: `profile:{username}` and `metrics:{username}`
* Default TTL: 5 minutes
* Reduces repeated calls to GitHub API

You can verify cache behavior via logs:

* First request → `source: github`
* Next requests → `source: cache`

---

## Logging

Each use case logs:

* start
* finish
* execution time
* data source (github or cache)

Example:

```
GetMetricsUseCase started {"username":"octocat"}
GetMetricsUseCase finished in 120ms {"username":"octocat","source":"github"}
```

---

## Testing

### Unit Tests

* Metrics calculation logic is tested independently.

### E2E Tests

* `/metrics/:username` endpoint is tested using mocked ports.

Run tests:

```bash
npm test
npm run test:e2e
```

---

## Architecture

This project follows a hexagonal architecture:

### Domain

* Contains business logic and models
* Independent from frameworks and external services

### Application

* Contains use cases (one per endpoint)
* Orchestrates the flow of the application

### Infrastructure

* Controllers (HTTP layer)
* Adapters (GitHub API, Cache)

---

## Design Decisions

* One use case per endpoint for clear separation of responsibilities
* Ports (`GithubPort`, `CachePort`) used to decouple business logic from infrastructure
* Custom in-memory cache used to keep the solution simple and self-contained
* Validation handled before business logic to avoid unnecessary external calls
* Logging implemented at use case level to track performance and data origin

---

## External API

This service uses the GitHub public REST API:

* `GET /users/{username}`
* `GET /users/{username}/repos`

---

## Notes

* Rate limits may apply if no `GITHUB_TOKEN` is provided
* The API only works with public GitHub data

---

## Author

Luis Montero – Full Stack Developer
