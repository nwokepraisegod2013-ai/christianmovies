# ChristianMovies Documentation

This repository contains the ChristianMovies platform, including:

- `backend/` — NestJS API and video processing worker
- `frontend/` — Next.js web application
- `mobile/` — Flutter mobile application
- `infrastructure/` — Docker, nginx, and monitoring scripts

## Important notes

- `backend/.env.example` and `frontend/.env.example` provide local configuration templates.
- `backend/.env` and `frontend/.env.local` should not be checked into source control.
- `admin/` currently contains placeholder source scaffolding and requires a package manifest and build configuration to become a deployable admin dashboard.
