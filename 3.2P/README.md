# IncidentLens — SIT725 Task 4.2P (Add a Database)

This version upgrades the existing `SIT725-3.2P-IncidentLens` project in place. It adds MongoDB persistence through Mongoose and moves incident data access and management to the Express server. The existing IncidentLens page and timeline presentation are retained.

## Different data design

The database model uses IncidentLens-specific fields: `caseNumber`, `caseTitle`, `reportedOn`, `workflowStatus`, `incidentType`, and event fields `eventCode`, `occurredAt`, `eventTitle`, `riskLevel`, and `investigationNote`. The sample case is an account-compromise investigation with its own event codes and sample descriptions; it does not copy the Practical 4 project schema or kitten sample data.

## Requirements

- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup (run inside this project folder)

1. Install dependencies:
   ```powershell
   npm.cmd install
   ```
2. Copy `.env.example` to `.env` and set `MONGODB_URI` if your MongoDB connection string differs from the local default.
3. Insert the sample case:
   ```powershell
   npm.cmd run seed
   ```
4. Start the application:
   ```powershell
   npm.cmd start
   ```
5. Open `http://localhost:3000`.

## API routes

- `GET /api/health` — server and database status
- `GET /api/incidents` — retrieve all cases
- `GET /api/incidents/:caseNumber` — retrieve one case
- `POST /api/incidents` — create a case
- `PUT /api/incidents/:caseNumber` — update allowed case fields
- `DELETE /api/incidents/:caseNumber` — delete a case

All database operations are performed in `server.js` using the Mongoose model in `models/Incident.js`. `Public/script.js` only requests data from the API and renders the timeline.

## Persistence check

After seeding and starting the server, visit `http://localhost:3000/api/incidents` and confirm the case is returned. Stop and restart the server, then refresh the endpoint. The record remains because it is stored in MongoDB rather than a JavaScript array in server memory.

## GitHub and evidence

Do not commit `.env` or `node_modules`. The `.gitignore` excludes both. Push the updated project to your Task 1.3P repository. Capture screenshots of the running IncidentLens page, `/api/incidents`, `/api/health`, and your MongoDB collection showing the stored case. Put the screenshots and repository URL into a short PDF for OnTrack.
