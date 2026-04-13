# FlatFinder

FlatFinder is a full-stack rental marketplace with:

- a Vite + React frontend in `flatfinder/frontend`
- an Express + MongoDB backend in `flatfinder/backend`

## Local setup

1. Install dependencies:

```powershell
cd flatfinder\backend
npm install
cd ..\frontend
npm install
```

2. Create environment files:

- Copy `flatfinder/backend/.env.example` to `flatfinder/backend/.env`
- Copy `flatfinder/frontend/.env.example` to `flatfinder/frontend/.env` only if you want to point the frontend at a deployed API during local work

3. Start the backend:

```powershell
cd flatfinder\backend
npm run dev
```

4. Start the frontend:

```powershell
cd flatfinder\frontend
npm run dev
```

The frontend uses the Vite proxy in development and talks to `http://localhost:5000`.

## Environment variables

### Backend

Use `flatfinder/backend/.env.example` as the template.

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `ALLOW_VERCEL_PREVIEWS`

### Frontend

Use `flatfinder/frontend/.env.example` as the template.

- `VITE_API_BASE_URL`

For production on Vercel, set this to your Render backend URL plus `/api`, for example:

```text
https://your-render-service.onrender.com/api
```

## GitHub

This workspace is ready to push to GitHub. If Git is not installed on the machine, install Git first and then run:

```powershell
git init
git add .
git commit -m "Prepare FlatFinder for deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploy backend on Render

This repo includes a root `render.yaml` Blueprint for the backend service.

1. Push the repo to GitHub.
2. In Render, create a new Blueprint from the GitHub repo.
3. Render will read `render.yaml` and create the `flatfinder-api` service.
4. Add these secret values in Render:
   - `MONGO_URI`
   - `CORS_ORIGIN`
5. Keep the generated `JWT_SECRET` or replace it with your own strong secret.

Recommended `CORS_ORIGIN` value:

```text
https://your-vercel-project.vercel.app
```

If you use Vercel preview deployments, `ALLOW_VERCEL_PREVIEWS=true` keeps those working.

## Deploy frontend on Vercel

1. Import the GitHub repo into Vercel.
2. Set the Root Directory to `flatfinder/frontend`.
3. Vercel should auto-detect Vite.
4. Add this environment variable in Vercel:

```text
VITE_API_BASE_URL=https://your-render-service.onrender.com/api
```

5. Deploy.

The frontend includes `flatfinder/frontend/vercel.json` so React Router routes rewrite to `index.html`.

## Notes

- Public registration no longer accepts arbitrary admin roles.
- Backend CORS is configurable for Vercel + Render production use.
- The frontend API base URL is now environment-driven, which fixes production requests on Vercel.
- `flatfinder/backend/.env` is intentionally ignored so secrets do not get pushed to GitHub.

## Useful docs

- Vercel rewrites: https://vercel.com/docs/rewrites
- Vercel `vercel.json`: https://vercel.com/docs/project-configuration/vercel-json
- Render Blueprint spec: https://render.com/docs/blueprint-spec
