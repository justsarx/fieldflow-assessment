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

Run the validation test suite with:

```bash
npm test
```

The suite covers accepted and rejected input, whitespace normalization, partial updates, unknown fields, and non-object request bodies. The manual API workflow was checked against a local MongoDB instance: create a request, update its status, and delete it. The browser flow was checked with seeded records. The main workflow is to create a request, search/filter it, edit its details, mark it done, reopen it, and delete it.

## Demo

Start with the sample-data step above to see a mixed-status board. Then add a request, search by owner, switch the status tabs, update an item, and delete a sample row. The responsive layout collapses the navigation on narrow screens. The focused demo preview is available at `http://localhost:5173/` while the development servers are running.

## Code0 development notes

The required Code0 VS Code extension was used as a development assistant with the OpenRouter provider. These notes describe completed activities and the checks done independently:

1. **Workspace and feature scope:** Asked Code0 to explore the project. Its first pass could not locate the folder through its index, so I supplied the exact checkout path and confirmed it against the VS Code Explorer. That got the review onto the right app and exposed a repository indexing limitation.
2. **API and architecture review:** Asked Code0 to inspect the routes, validation, schema, and error handling. It flagged the user supplied regular expression search, the 100 record cap, and missing authentication. I independently checked the source and test suite; I bounded and escaped search input, retained and documented the current cap, and listed authentication as a limitation.
3. **Client workflow review:** Asked Code0 to inspect status tabs, search, mutation feedback, and visible controls. It flagged inert controls and limitations in the status pill and feedback. I independently exercised the seeded browser flow and checked the create, edit, status, and delete handlers. I removed the unused status-filter control.

4. **README and setup review:** Asked Code0 to compare setup and test instructions with the source. It questioned the seed command, test count, and count behavior. I checked the current package scripts and source: the seed script exists, five validation tests are present, search is applied by the API before summary counts are calculated, and status tabs filter the table. I clarified the summary behavior and independently verified the tests and build.

Code0 supplied review prompts and surfaced limitations. I made the final changes and independently verified the resulting code and runtime behavior.

## Known limitations

- This assessment build has no authentication or role permissions; do not expose a production database with real user data.
- The API returns at most 100 requests per list query and does not paginate yet.
- Summary cards and status counts reflect the current search results. The selected status tab filters the table while the summary continues to describe all matching search results.
- Overview, Roadmap, Help, and Settings are visual navigation placeholders. Search and status tabs are the implemented filters.
