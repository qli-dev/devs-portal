# Qubic Developer Portal

A comprehensive developer portal for the Qubic ecosystem, showcasing all Qubic products, their releases, and providing email subscription functionality for release notifications.

## Features

- **Product Showcase**: Display all 5 Qubic repositories with descriptions and metadata
- **Release Tracking**: View detailed release information including changelogs and download links
- **Email Subscriptions**: Subscribe to receive notifications when new releases are published
- **Real-time Data**: Fetches live data from GitHub API for up-to-date information

## Architecture

- **Frontend**: React with TypeScript, Vite, Tailwind CSS, and shadcn/ui components
- **Backend**: FastAPI with Python for GitHub API integration and subscription management
- **Data Source**: GitHub Releases API for real-time release information

## Qubic Products

1. **qubic/core** - Main Qubic node software (C++)
2. **qubic/go-archiver** - Go-based archiver service for blockchain data
3. **qubic/go-archiver-v2** - Next-generation archiver service
4. **qubic/archive-query-service** - Query service for archived blockchain data
5. **qubic/qubic-http** - HTTP bridge service for Qubic network interaction

## Development

### Backend
```bash
cd backend
poetry install
poetry run fastapi dev app/main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment

The application is designed to be deployed as a fullstack solution with the backend on Fly.io and frontend on a static hosting service.
