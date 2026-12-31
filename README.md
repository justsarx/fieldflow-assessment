# Fieldflow

**A calm, focused workspace for team requests.** Fieldflow gives a small team one place to capture work, clarify ownership and priority, and see what is moving or blocked.

## Features

- Create and edit requests with a title, description, owner, priority, status, and due date.
- Search the request title, description, and owner; filter the list by status.
- Move a request to Done (or reopen it) from the table, and delete requests with an explicit confirmation.
- Summary cards, empty/loading/error states, input validation, and responsive layouts.
- REST API backed by MongoDB with Mongoose schema validation and centralized error responses.

## Architecture

```text
React + Vite (client, :5173)
        │ /api proxy
        ▼
Express REST API (server, :4000)
        │ Mongoose
        ▼
MongoDB (fieldflow database)
```

The client owns presentation and form state. The Express routes handle list queries and CRUD operations. A shared validation module checks and normalizes user input before the model layer applies database constraints. The server fails fast with a readable connection error if MongoDB is unavailable.

## Requirements

- Node.js 20 or later and npm
- MongoDB Community Server locally, or a MongoDB Atlas connection string

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGODB_URI` if your MongoDB connection differs from the local default.

3. Start MongoDB, then optionally add the sample workspace data:

   ```bash
   npm run seed
   ```

   The seed command only inserts data into an empty database.

4. Start the API and frontend together:

   ```bash
   npm run dev
   ```

5. Open <http://localhost:5173>.

To run only the production frontend build, use `npm run build`. The app expects the API at the same origin under `/api` in production; configure a reverse proxy to forward `/api` to the Node server.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/requests?q=&status=` | List, search, and filter requests |
| `POST` | `/api/requests` | Create a request |
| `PATCH` | `/api/requests/:id` | Update supplied fields |
| `DELETE` | `/api/requests/:id` | Delete a request |

Create request example:

```json
{
  "title": "Review the onboarding flow",
  "description": "Share feedback on the first five minutes.",
  "owner": "Maya Chen",
  "priority": "High",
  "status": "Open",
  "dueDate": "2027-01-08"
}
```

Invalid fields return HTTP 400 with a field-level `errors` object. Unknown fields are rejected. Search text is limited to 80 characters and treated as literal text. Missing resources return 404 and malformed IDs return 400.

## Testing

### Automated validation tests

Run the Node.js built-in test suite from the repository root:

```bash
npm test
```

The suite contains five tests in `server/test/validation.test.js`:

| Case | What it checks | Result |
| --- | --- | --- |
| Valid request | A valid title and enum values are accepted; leading and trailing title whitespace is removed. | Pass |
| Invalid values | A title shorter than three characters and an unsupported status produce field errors. | Pass |
| Partial update | A status-only PATCH is valid without requiring a title. | Pass |
| Unknown property | An unsupported field such as `role` is rejected, so writes stay within the request schema. | Pass |
| Body shape | `null` and array bodies are rejected; request bodies must be objects. | Pass |

Latest run: **5 passed, 0 failed**. These are unit tests for the shared validation function; they do not start Express or MongoDB.

### Manual API and browser checks

The following workflows were checked separately against the local MongoDB instance and running app:

1. Started the API and checked `GET /api/health` returned a healthy response.
2. Seeded four example requests and checked `GET /api/requests` returned them.
3. Created a temporary request with `POST /api/requests`, changed its status with `PATCH /api/requests/:id`, and removed it with `DELETE /api/requests/:id`. Each operation returned the expected successful response and the temporary request was removed afterward.
4. In the browser, selected the Blocked tab and confirmed it showed the matching seeded row. Searched for an owner while Blocked was selected, confirmed the no-results state, then cleared the search and returned to All requests.
5. Ran `npm run build`; Vite produced the production bundle successfully.

The suite does not yet include automated Express route or MongoDB integration tests. The main user workflow to try is create, search, filter by status, edit, mark done/reopen, and delete.

## Screenshots

### Request board

![Fieldflow request board with four sample requests, status tabs, and summary cards](docs/screenshots/fieldflow-board.png)

### Create request form

![Create request form with title, context, status, priority, owner, and due date fields](docs/screenshots/create-request-form.png)

## Demo

Start with the sample-data step above to see a mixed-status board. Then add a request, search by owner, switch the status tabs, update an item, and delete a sample row. The responsive layout collapses the navigation on narrow screens. The focused demo preview is available at `http://localhost:5173/` while the development servers are running.

## Code0 development notes

The required Code0 VS Code extension was used in VS Code with its OpenRouter provider. The prompt text below is summarized when the exact original wording was not retained; the README audit prompt is quoted exactly. Code0 provided review suggestions, and I checked each against the current source before changing or documenting anything.

| Activity | Prompt used | Code0 reply | Independent check and outcome |
| --- | --- | --- | --- |
| Workspace and feature scope | Prompt summary: explore the project, identify its purpose, and map the main files and workflows. | Code0’s initial workspace search did not find the folder through its index. After I supplied the exact project path, it could inspect the application. | Confirmed the workspace path in VS Code Explorer and then reviewed the React entry, API routes, model, validation, and README. This exposed a workspace-index limitation before code review began. |
| API and architecture review | Prompt summary: inspect the Express routes, request validation, Mongoose schema, and error handling; call out edge cases and limitations. | Code0 highlighted regex-search cost at scale, the 100-record cap, absent authentication, and visual-only controls. It considered the current validation and error paths internally consistent. | Checked the route and validation source. Search is bounded to 80 characters and regex metacharacters are escaped; the 100-item cap remains documented. Authentication is listed as a limitation. |
| Client workflow review | Prompt summary: inspect the status tabs, search, mutation feedback, and visible controls for inconsistencies. | Code0 returned a list including inert controls, a table status pill that toggles only Done/Open, combined form errors, ambiguous filtered empty state, no search debounce, no row-level loading indicator, native delete confirmation, and a static footer. | Exercised the seeded browser flow and inspected the handlers. Removed the unused status-filter control. The remaining tradeoffs are not hidden: limited row status toggle and other UI polish are noted as limitations or follow-up work rather than claimed as implemented. |
| README and setup review | “Review this project's README setup and test instructions against the current source files. Check only whether the commands, environment requirements, validation coverage, and stated limitations are accurate. Do not edit anything. Return concise findings and mention what I should independently verify.” | Code0 questioned whether the seed script existed, whether the search limit and literal escaping were present, whether the summary counts matched the visible table, and whether the non-object body test existed. It also reported four tests. | Checked the current `package.json`, `requests.js`, `main.jsx`, and test file. `npm run seed` exists; the route enforces the 80-character escaped search; there are five validation tests including non-object bodies. Counts cover search-matched items, while a selected status tab filters only the table. README wording now states that distinction. |

Code0 is a reviewer, not the test runner. Its indexed view did not always match the latest local files, so I treated its findings as hypotheses and checked the current source and command output before recording results.

## Known limitations

- This assessment build has no authentication or role permissions; do not expose a production database with real user data.
- The API returns at most 100 requests per list query and does not paginate yet.
- Summary cards and status counts reflect the current search results. The selected status tab filters the table while the summary continues to describe all matching search results.
- Overview, Roadmap, Help, and Settings are visual navigation placeholders. Search and status tabs are the implemented filters.
