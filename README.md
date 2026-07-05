# PrivacyGuard AI

> **Data Privacy in the AI Era** — An AI-powered Privacy Governance Platform that acts as a secure layer between users and AI models.

![PrivacyGuard AI](https://img.shields.io/badge/Status-Production%20Ready-green)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20Express%20%7C%20MongoDB-blue)
![License](https://img.shields.io/badge/License-MIT-purple)

## Problem Statement

Organizations need to leverage AI for innovation while protecting personal data. PrivacyGuard AI solves this by automatically detecting sensitive information, classifying it, anonymizing it, verifying user consent, assessing privacy risks, and only then allowing AI processing.

## Features

- **Smart Data Scanner** — Detect PII (Names, Emails, Aadhaar, PAN, Bank Details, etc.)
- **Privacy Protection Engine** — Auto-mask, anonymize, and encrypt sensitive data
- **Consent Management** — Grant, withdraw, and audit consent records
- **AI Safety Gateway** — Sanitize data before it reaches Gemini/OpenAI
- **Compliance Checker** — GDPR, DPDP Act, ISO 27001 reports
- **AI Privacy Assistant** — Chat-based privacy guidance
- **Admin Dashboard** — User management, analytics, system monitoring
- **Audit Logs** — Complete activity trail

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion, Recharts |
| Backend | Node.js, Express.js, MongoDB, JWT, RBAC |
| AI | Google Gemini API / OpenAI API |
| Deployment | Vercel (Frontend) + Render (Backend) |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gemini or OpenAI API key (optional — fallback responses available)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and API keys

# Frontend
cd ../frontend
npm install
cp .env.local.example .env.local
```

### 2. Seed Database

```bash
cd backend
npm run seed
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend (port 5000)
cd backend && npm run dev

# Terminal 2 - Frontend (port 3000)
cd frontend && npm run dev
```

### 4. Access Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@privacyguard.ai | admin123 |
| User | demo@privacyguard.ai | demo123 |

## Project Structure

```
PrivacyGuard-AI/
├── frontend/          # Next.js App Router frontend
├── backend/           # Express.js REST API
├── docs/              # Architecture, API, Deployment docs
├── README.md
└── LICENSE
```

## Documentation

- [Architecture](docs/Architecture.md)
- [API Documentation](docs/API_Documentation.md)
- [Database Schema](docs/Database_Schema.md)
- [Deployment Guide](docs/Deployment_Guide.md)

## License

MIT License — see [LICENSE](LICENSE)
