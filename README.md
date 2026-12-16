# CCIIRDC Website

Institutional website of the Chemical and Construction Inputs Industry Research and Development Center (Ethiopia). React + TypeScript (Vite) frontend, Node/Express API, MySQL. Amharic and English.

The technical audit and roadmap are in [docs/technical-audit](docs/technical-audit/README.md).

## Local development
```
npm install            # frontend
cd server && npm install
cp server/.env.example server/.env   # then fill in values; JWT_SECRET (32+ chars) is required
cd server && npm start               # API on :5000 (serves server/dist if built)
npm run dev                          # frontend on :5173 (calls the API on :5000)
```
Database: create the schema from `server/schema.sql` on a LOCAL database. Seed users are not created by the schema; create the first admin by inserting a bcrypt hash you generate yourself.

## Checks
```
npm run lint && npx tsc -p tsconfig.app.json --noEmit
cd server && npm test      # API tests; uses a throwaway local database named cciirdc_test (dropped and recreated)
```
`npm run build` writes to `server/dist` (and empties it first); keep a copy of the current production build before running it.

## Security notes
- The server will not start without a strong `JWT_SECRET`. Rotate it on the host and set a strong admin password after deployment.
- Do not keep `.env`, SQL dumps or zip archives inside the web root or the repository.
- Roles: `admin` (everything), `editor` (news/services/gallery/resources and page headers), `guest` (no writes).
