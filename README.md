# SmartCity360

> A city operations workspace for exploring infrastructure, complaints, energy streams, and policy rules.

[Quick start](#quick-start) | [Architecture](#architecture) | [Configuration](#configuration) | [API reference](#api-reference) | [Testing and quality](#testing-and-quality)

SmartCity360 brings common city operations into a single workspace. Operators can inspect a hierarchy of zones, process meter readings, route resident complaints, review streetlights, and evaluate policies. Administrators can also manage accounts and simulated power controls.

Complaints, policies, and accounts are stored in PostgreSQL. The zone hierarchy, streetlight fleet, and meter readings are simulated: they are not connected to physical infrastructure. Zone and streetlight state resets when the backend restarts.

## Contents

- [Explore the workspace](#explore-the-workspace)
- [How the application works](#how-the-application-works)
- [Architecture](#architecture)
- [Technical decisions](#technical-decisions)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Accounts and API access](#accounts-and-api-access)
- [API reference](#api-reference)
- [Testing and quality](#testing-and-quality)
- [Containers and CI](#containers-and-ci)
- [Security and operations](#security-and-operations)
- [License](#license)

## Explore the workspace

| Area              | What you can do                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview          | Review a summary of zones, complaints, policies, and streetlights.                                                                                            |
| Energy streams    | Enter a reading, choose compression, encryption, and an authentication gate, and inspect the transformed output.                                              |
| Smart zones       | Explore the city hierarchy and aggregated usage. Administrators can shut down or restore a zone and its buildings.                                            |
| Complaints        | Submit an issue with a location and severity, inspect its assignment and escalation trace, and mark it resolved. The list contains the latest 100 complaints. |
| Streetlights      | Inspect the 48 simulated lights and their shared profile. Administrators can change the state of lights that are not faulty.                                  |
| City policies     | Create numeric rules and evaluate them against supplied values.                                                                                               |
| Users and account | Administrators can create accounts; signed-in users can change their own password.                                                                            |

The workspace includes light and dark themes and a navigation menu for smaller screens.

## How the application works

### Zones and streetlights

The sample city is organized as a tree of groups and buildings. Each group aggregates building counts and energy usage from its descendants. An administrator can apply a shutdown or restore operation to a building or an entire group.

The streetlight fleet shares a profile describing its model, wattage, and color. Each light has its own location and status. The fleet and zone hierarchy are held in backend memory, so changes last only until the backend restarts.

### Complaints and policies

A complaint has a title, location, and severity. The escalation chain assigns it to a response team and records the path used to reach that assignment. Complaints and their resolution status are saved in PostgreSQL.

Policies are named expressions made up of numeric comparisons. Supported operators are `>`, `>=`, `<`, `<=`, and `==`, with comparisons joined by `AND`. For example:

```text
usage > 100 AND temperature <= 30
```

Evaluation uses the numeric values supplied with the request and returns whether the rule matches. Evaluating a policy does not execute a physical action.

### Energy streams

A meter reading can pass through optional gzip compression, AES-GCM encryption, and a demonstration credential gate. The result includes the selected layers, input and output sizes, and Base64-encoded output. The credential for the demonstration gate is `demo-meter`. Encryption uses a new temporary key per request; the application does not retain a key for later decryption or connect to a real meter.

## Architecture

```mermaid
flowchart LR
  Browser["Browser - React and TypeScript"]
  Nginx["Nginx - static frontend and API proxy"]
  API["Spring Boot API"]
  Security["Spring Security - sessions and roles"]
  Services["City services and design patterns"]
  DB[("PostgreSQL")]
  Memory["In-memory zones and streetlights"]

  Browser -->|"HTTP"| Nginx
  Nginx -->|"/api"| API
  API --> Security
  API --> Services
  Security --> DB
  Services -->|"complaints and policies"| DB
  Services --> Memory
```

This diagram shows the Docker Compose setup. In local development, Vite serves the frontend and proxies API requests to the host-run backend. Flyway applies database migrations at startup, and Spring Data JPA accesses persistent records.

## Technical decisions

| Design pattern          | Application                                                               |
| ----------------------- | ------------------------------------------------------------------------- |
| Decorator               | Adds optional processing layers to a meter stream.                        |
| Composite               | Represents the city as groups and buildings with shared operations.       |
| Chain of Responsibility | Routes complaints according to severity and records the escalation trace. |
| Flyweight               | Shares streetlight profile data across individual lights.                 |
| Interpreter             | Parses and evaluates policy expressions against numeric input.            |

The frontend uses a shared API client and TanStack Query for server data. Authentication and authorization are enforced by the backend as well as reflected in the interface.

## Technology

| Layer                     | Technology                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Frontend                  | React 18, TypeScript, Vite, Tailwind CSS, Radix UI, TanStack Query, Axios, Recharts  |
| Backend                   | Java 17, Spring Boot 3.3, Spring Security, Spring Data JPA, Maven, Lombok, MapStruct |
| Data                      | PostgreSQL 16, Flyway                                                                |
| Testing and quality       | JUnit, H2, Vitest, Testing Library, ESLint, Prettier, Checkstyle                     |
| Containers and automation | Docker Compose, Nginx, GitHub Actions                                                |
| API tools                 | Springdoc OpenAPI, Postman                                                           |

## Project structure

```text
SmartCity360/
├── backend/
│   ├── src/main/java/
│   ├── src/main/resources/
│   ├── src/test/
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── postman/
├── .github/workflows/
└── docker-compose.yml
```

## Quick start

Clone the repository:

```bash
git clone https://github.com/hellohirusha/smart-city-360.git smartcity360
cd smartcity360
```

### Run with Docker Compose

Requirements: Docker Desktop or Docker Engine with the Compose plugin.

1. Create a `.env` file in the repository root:

   ```dotenv
   BOOTSTRAP_ADMIN_USERNAME=admin
   BOOTSTRAP_ADMIN_PASSWORD=replace-with-a-strong-local-password
   DATABASE_PASSWORD=smartcity
   ```

   Choose your own administrator password. Usernames must contain 3-64 letters, digits, dots, underscores, or hyphens. Passwords must contain at least 12 characters and at most 72 UTF-8 bytes. Compose reads this file automatically; shell variables take precedence.

2. Build and start the services:

   ```bash
   docker compose up -d --build
   docker compose ps
   ```

3. Open [http://localhost:8080](http://localhost:8080) and sign in with the bootstrap credentials. The backend applies migrations and creates the administrator when the account table is empty. If the frontend starts before the backend is ready, inspect the backend logs:

   ```bash
   docker compose logs -f backend
   ```

4. Stop the services with `docker compose down`. The PostgreSQL named volume remains available for the next start.

The bootstrap variables do not change an existing account. PostgreSQL initializes its password when the volume is first created; changing `DATABASE_PASSWORD` later does not change the password stored in an existing volume. Removing the volume deletes its data.

### Run locally

Requirements: JDK 17, Maven 3.9+, Node.js 22.13 or later in the 22.x line, npm, and PostgreSQL 16. The commands below use Docker Compose for PostgreSQL. Maven must be installed or provided by the IDE; the repository does not include a Maven wrapper.

1. From the repository root, start the database and wait for it to become healthy:

   ```bash
   docker compose up -d db
   docker compose ps
   ```

   PostgreSQL is available at `localhost:5433`. Its default database, user, and password are `smartcity`; use the password configured when the volume was first initialized.

2. Set the backend environment variables in the terminal that will run Spring Boot. Replace the bootstrap password and, if necessary, the database password.

   PowerShell:

   ```powershell
   $env:DATABASE_URL = 'jdbc:postgresql://localhost:5433/smartcity'
   $env:DATABASE_USER = 'smartcity'
   $env:DATABASE_PASSWORD = 'smartcity'
   $env:BOOTSTRAP_ADMIN_USERNAME = 'admin'
   $env:BOOTSTRAP_ADMIN_PASSWORD = 'replace-with-a-strong-local-password'
   ```

   Bash:

   ```bash
   export DATABASE_URL='jdbc:postgresql://localhost:5433/smartcity'
   export DATABASE_USER='smartcity'
   export DATABASE_PASSWORD='smartcity'
   export BOOTSTRAP_ADMIN_USERNAME='admin'
   export BOOTSTRAP_ADMIN_PASSWORD='replace-with-a-strong-local-password'
   ```

   A Compose `.env` file is not automatically loaded into a locally started Spring Boot process.

3. Start the backend from the repository root:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. In a second terminal, start the frontend from the repository root:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

   Open the URL printed by Vite, normally [http://localhost:5173](http://localhost:5173), and sign in. Vite proxies `/api` to `http://localhost:8080` by default.

A separate PostgreSQL installation can be used by creating a database and user, granting schema permissions, and setting the `DATABASE_*` variables. For IntelliJ IDEA, import `backend/pom.xml`, select a Java 17 SDK, and run `com.hiru.smartcity360.SmartCityApplication` with the backend environment variables.

## Configuration

| Variable                   | Default                                      | Purpose                                                   |
| -------------------------- | -------------------------------------------- | --------------------------------------------------------- |
| `DATABASE_URL`             | `jdbc:postgresql://localhost:5432/smartcity` | Backend JDBC URL. Compose supplies the container address. |
| `DATABASE_USER`            | `smartcity`                                  | Database user.                                            |
| `DATABASE_PASSWORD`        | `smartcity`                                  | Database password.                                        |
| `BOOTSTRAP_ADMIN_USERNAME` | unset                                        | Username for the first administrator.                     |
| `BOOTSTRAP_ADMIN_PASSWORD` | unset                                        | Password for the first administrator.                     |
| `SESSION_COOKIE_SECURE`    | `false`                                      | Set to `true` when serving the application over HTTPS.    |
| `VITE_API_PROXY_TARGET`    | `http://localhost:8080`                      | Backend address for the Vite development proxy.           |

| Service            | Host address     | Description                                             |
| ------------------ | ---------------- | ------------------------------------------------------- |
| Compose frontend   | `localhost:8080` | Nginx serves the app and proxies `/api`.                |
| Local backend      | `localhost:8080` | Spring Boot API and Swagger UI.                         |
| Local frontend     | `localhost:5173` | Default Vite port; use the URL printed in the terminal. |
| Compose PostgreSQL | `localhost:5433` | Maps to port 5432 in the database container.            |

The Compose backend is not published directly to the host. Stop the Compose frontend before starting a local backend on port 8080.

### Database migrations

Flyway applies the versioned SQL in [backend/src/main/resources/db/migration/](backend/src/main/resources/db/migration/) at startup. Hibernate validates the resulting schema. The database user needs permission to create and alter the required schema objects.

To inspect migration history, set `FLYWAY_URL`, `FLYWAY_USER`, and `FLYWAY_PASSWORD` for the target database, then run `mvn flyway:info` from `backend/`.

For databases created before the V1 and V2 migration files were renamed, stop application instances and back up the database before investigating a Flyway validation failure. Compare applied migration descriptions and checksums with the current SQL. Use `mvn flyway:repair` only after verifying that the differences are expected; it should not be used to bypass unexplained checksum changes.

## Accounts and API access

There is no public registration. An administrator creates `ADMIN` and `OPERATOR` accounts from the Users page. Administrators can manage users and change simulated zone and streetlight power; operators can use the other operational features. Changing a password invalidates the current session.

The API uses server-side sessions and CSRF protection. When the backend runs locally, sign in and open [Swagger UI](http://localhost:8080/swagger-ui/index.html). In the full Compose setup, Nginx exposes `/api` but does not expose Swagger UI.

For Postman, import the [SmartCity360 collection](postman/SmartCity360.postman_collection.json), set `baseUrl`, `username`, and `password`, and run **Sign in**. The collection uses the session cookie and obtains CSRF tokens for state-changing requests.

## API reference

| Endpoint                                                                            | Purpose                                                                   |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /api/auth/csrf`                                                                | Obtain the CSRF token and header name.                                    |
| `POST /api/auth/login`, `POST /api/auth/logout`                                     | Start or end a session.                                                   |
| `GET /api/auth/me`, `POST /api/auth/password`                                       | Inspect the current account or change its password.                       |
| `GET /api/users`, `POST /api/users`                                                 | List or create accounts; administrator only.                              |
| `GET /api/zones`                                                                    | Read the zone hierarchy.                                                  |
| `POST /api/zones/{name}/shutdown`, `POST /api/zones/{name}/restore`                 | Change simulated zone power; administrator only.                          |
| `GET /api/lights`, `PATCH /api/lights/{id}`                                         | List lights or change a light's status; changes require an administrator. |
| `GET /api/complaints`, `POST /api/complaints`, `PATCH /api/complaints/{id}/resolve` | List, submit, or resolve complaints.                                      |
| `GET /api/policies`, `POST /api/policies`, `POST /api/policies/{id}/evaluate`       | List, create, or evaluate policies.                                       |
| `POST /api/streams/transform`                                                       | Apply selected processing layers to a meter reading.                      |

Requests other than the CSRF and login endpoints require authentication. State-changing requests require a CSRF token. The API specification and Postman collection provide request fields and examples.

## Testing and quality

From `backend/`:

```bash
mvn clean verify
```

From `frontend/`:

```bash
npm ci
npm run format:check
npm run lint
npm test
npm run build
```

Backend verification runs tests and Checkstyle; backend tests use H2. Frontend checks cover formatting, ESLint, Vitest tests, TypeScript, and the Vite build. The frontend format check also checks the Java sources and selected project configuration files.

## Containers and CI

[Docker Compose](docker-compose.yml) starts PostgreSQL, the Spring Boot backend, and the Nginx-served frontend. PostgreSQL data is stored in the `city-data` named volume.

[GitHub Actions](.github/workflows/ci.yml) runs backend verification and frontend formatting, lint, tests, and build on pushes and pull requests. After those jobs succeed on a push to the default branch, the workflow builds and publishes backend and frontend images to GitHub Container Registry with `latest` and commit SHA tags. The workflow does not deploy the application.

## Security and operations

Passwords are stored as BCrypt hashes, requests use session cookies and CSRF protection, and the backend checks roles for administrator-only operations. Sessions are held in memory. Login throttling, multi-factor authentication, account recovery, distributed sessions, and an audit trail are not implemented.

Keep credentials out of committed files. For a shared deployment, serve the application over HTTPS, set `SESSION_COOKIE_SECURE=true`, and manage secrets outside the repository. The simulated infrastructure controls do not operate real devices.

## License

SmartCity360 is licensed under the [MIT License](LICENSE).
