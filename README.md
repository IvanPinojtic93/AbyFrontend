# Frontend

Vue 3 + Vite single-page application for the Webshop. Communicates with the backend exclusively through the API gateway.

**URL (Docker):** `http://localhost:8080`  
**URL (dev server):** `http://localhost:5173`

## Tech stack

- [Vue 3](https://vuejs.org/) — Composition API with `<script setup>`
- [Pinia](https://pinia.vuejs.org/) — state management
- [Vue Router](https://router.vuejs.org/)
- [Vite](https://vitejs.dev/) — build tool & dev server
- [TypeScript](https://www.typescriptlang.org/)

## Running in Docker

The Docker image is built with the gateway URL baked in as a build arg (`VITE_API_BASE_URL=http://localhost:5000`).

```powershell
docker compose up -d --build
```

To start all services together, use the script in `gateway/`:

```powershell
..\gateway\start-all.ps1
```

## Local development

```powershell
npm install
npm run dev
```

The dev server proxies API calls to the gateway at `http://localhost:5000` (configured in `vite.config.ts`).

## Testing

```powershell
npm run test        # watch mode
npm run test:run    # run once
npm run test:coverage
```

## Building

```powershell
npm run build
```

## Debugging the full system

1. Start all backend services: `cd ..\gateway ; .\start-all.ps1`
2. Run the frontend dev server: `npm run dev` (or `F5` in VS Code).
3. The gateway `.env` controls CORS — make sure `CORS_ORIGINS` includes `http://localhost:5173`.
4. Use the Postman collection at `gateway/webshop.postman_collection.json` to test the API directly against the gateway (`http://localhost:5000`).
5. Optionally start dev tools (pgAdmin, Redis Commander): `cd ..\gateway ; .\start-all.ps1 -DevTools`
