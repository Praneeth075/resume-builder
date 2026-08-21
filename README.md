# ATS Resume Builder — AI-Powered Resume Optimization

A complete, production-ready web application that helps users create professional, ATS-friendly resumes tailored to specific job descriptions using OpenAI's API.

> **ATS Score Disclaimer:** ATS scores shown are *estimated compatibility scores* for guidance purposes only. Actual results from specific ATS vendors may vary significantly.

---

## Features

- **AI Resume Parsing** — Upload PDF/DOCX resume and auto-extract all information
- **Job Description Analyzer** — Paste or upload JDs to extract keywords, skills, and requirements
- **ATS Compatibility Score** — Estimated 0–100 score with detailed breakdown and keyword analysis
- **AI Resume Tailoring** — Intelligently rewrites your resume for a specific job (never fabricates info)
- **AI Writing Assistance** — Generate/improve summary, improve bullet points, add action verbs
- **5 ATS-Safe Templates** — Classic ATS, Modern ATS, Software Engineer, Graduate, Professional
- **Split-Screen Editor** — Real-time preview alongside editing controls
- **PDF Download** — A4-sized, selectable, professional output
- **Version History** — Auto-saved before AI modifications; restore any version
- **Dashboard** — Manage multiple resumes with stats, search, and filters
- **Secure Auth** — JWT-based with bcrypt password hashing
- **Autosave** — Debounced automatic saving with visual indicators

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| State | Zustand, TanStack Query |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| AI | OpenAI API (GPT-4o-mini) |
| Auth | JWT + bcryptjs |
| File Parsing | pdf-parse, mammoth (DOCX) |
| PDF Output | HTML/CSS rendered via iframe (print-to-PDF) |
| Testing | Jest + Supertest |

---

## Prerequisites

- Node.js v18+
- PostgreSQL 14+ running locally or remote
- OpenAI API key

---

## Installation

```bash
# 1. Clone/navigate to the project
cd ats-resume-builder

# 2. Install all dependencies
cd server && npm install
cd ../client && npm install
```

---

## Environment Variables

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in:

```env
# Required: PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/ats_resume_builder?schema=public"

# Required: Your OpenAI API key
OPENAI_API_KEY="sk-your-openai-api-key-here"

# OpenAI model (gpt-4o-mini recommended for cost, gpt-4o for quality)
OPENAI_MODEL="gpt-4o-mini"

# JWT secret (use a long random string in production)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

PORT=5000
NODE_ENV="development"
CLIENT_URL="http://localhost:5173"
```

---

## Database Setup

### 1. Create PostgreSQL Database

```sql
CREATE DATABASE ats_resume_builder;
```

### 2. Run Prisma Migrations

```bash
cd server
npx prisma migrate dev --name init
```

### 3. Generate Prisma Client

```bash
cd server
npx prisma generate
```

### 4. Seed Demo Data (Optional)

```bash
cd server
npx ts-node prisma/seed.ts
```

Demo credentials after seeding:
- **Email:** demo@atsbuilder.com
- **Password:** Demo@12345

---

## Development

```bash
# Terminal 1 — Start backend
cd server
npm run dev

# Terminal 2 — Start frontend  
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/health

---

## Production Build

```bash
# Build backend
cd server && npm run build

# Build frontend
cd client && npm run build

# Start production server
cd server && npm run start
```

---

## Available Scripts

### Root
```bash
npm run dev          # Start both frontend and backend (requires concurrently)
npm run build        # Build both
npm run test         # Run backend tests
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio (database GUI)
```

### Backend (`server/`)
```bash
npm run dev          # Start with nodemon hot-reload
npm run build        # Compile TypeScript to dist/
npm run start        # Run compiled production build
npm run test         # Run Jest tests
npm run prisma:generate  # Regenerate Prisma client
npm run prisma:migrate   # Run pending migrations
npm run prisma:seed      # Seed database
npm run prisma:studio    # Open Prisma Studio
```

### Frontend (`client/`)
```bash
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
```

---

## OpenAI Configuration

- Set `OPENAI_API_KEY` in your `.env` file
- Default model: `gpt-4o-mini` (affordable, fast, good quality)
- For best quality: change `OPENAI_MODEL` to `gpt-4o`
- The API key is **never exposed to the frontend**
- All AI calls go through the backend API

**Estimated costs (gpt-4o-mini):**
- Resume parsing: ~$0.002 per parse
- JD analysis: ~$0.001 per analysis
- ATS scoring: ~$0.003 per analysis
- Resume tailoring: ~$0.010 per tailor

---

## PDF Generation

The app generates resumes as HTML with proper A4 formatting. To download as PDF:
1. Click "Download PDF" in the editor
2. The HTML file opens/downloads
3. Open in a browser and use **File → Print → Save as PDF**
4. Set paper size to A4, no margins

For server-side PDF generation with Puppeteer (optional upgrade):
```bash
cd server
npm install puppeteer
```
Then update `pdfController.ts` to use Puppeteer's `page.pdf()` method.

---

## API Endpoints

### Authentication
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Resumes
- `POST /api/resumes` — Create resume
- `GET /api/resumes` — List all resumes
- `GET /api/resumes/:id` — Get resume
- `PUT /api/resumes/:id` — Update resume
- `DELETE /api/resumes/:id` — Delete resume
- `POST /api/resumes/:id/duplicate` — Duplicate
- `GET /api/resumes/:id/versions` — Version history
- `POST /api/resumes/:id/versions` — Save version
- `POST /api/resumes/:id/versions/:versionId/restore` — Restore version

### AI
- `POST /api/ai/parse-resume` — Parse uploaded resume file
- `POST /api/ai/analyze-jd` — Analyze job description
- `POST /api/ai/analyze-ats` — ATS compatibility score
- `POST /api/ai/tailor-resume` — Tailor resume to JD
- `POST /api/ai/generate-summary` — AI summary actions
- `POST /api/ai/improve-bullet` — AI bullet improvements
- `POST /api/ai/prioritize-skills` — Reorder skills for JD
- `POST /api/ai/improve-project` — Improve project description

### PDF
- `GET /api/pdf/preview/:id` — Get HTML preview
- `GET /api/pdf/download/:id` — Download resume HTML

---

## Security Features

- JWT authentication with 7-day expiry
- bcrypt password hashing (12 rounds)
- Rate limiting (auth: 20/15min, AI: 15/min, uploads: 10/min)
- File type validation (PDF, DOCX, TXT only)
- File size limits (10MB)
- Helmet security headers
- CORS with explicit origin whitelist
- Prisma parameterized queries (SQL injection protection)
- Input validation with Zod schemas
- No stack traces in production error responses

---

## Project Structure

```
ats-resume-builder/
├── client/                      # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ats/            # ATS analysis components
│   │   │   ├── editor/         # Resume editor + section forms
│   │   │   ├── layout/         # Navbar, AppLayout
│   │   │   ├── resume/         # Preview, templates, versions
│   │   │   └── ui/             # shadcn-style UI primitives
│   │   ├── hooks/              # useAutosave
│   │   ├── pages/              # LoginPage, RegisterPage, Dashboard, EditorPage
│   │   ├── services/           # api.ts (all API calls)
│   │   ├── store/              # Zustand stores (auth, resume)
│   │   ├── types/              # TypeScript interfaces
│   │   └── utils/              # cn(), helpers
│   └── public/
│
└── server/                      # Express backend
    ├── src/
    │   ├── controllers/        # authController, resumeController, aiController, pdfController
    │   ├── middleware/         # auth, errorHandler, rateLimiter, upload
    │   ├── routes/             # auth, resumes, ai, pdf
    │   ├── services/
    │   │   ├── ai/             # openaiClient, prompts, aiService
    │   │   ├── parsers/        # fileParser (PDF/DOCX)
    │   │   └── pdf/            # pdfService (HTML generation)
    │   ├── types/              # TypeScript interfaces
    │   ├── utils/              # prisma, jwt, errors
    │   └── __tests__/          # Jest tests
    └── prisma/
        ├── schema.prisma       # Database schema
        └── seed.ts             # Demo data
```

---

## Troubleshooting

**Database connection fails:**
- Ensure PostgreSQL is running
- Check `DATABASE_URL` format: `postgresql://user:pass@host:port/dbname`
- Verify database exists: `CREATE DATABASE ats_resume_builder;`

**OpenAI errors:**
- Verify `OPENAI_API_KEY` is set correctly in `server/.env`
- Check you have API credits at platform.openai.com
- Try with `gpt-3.5-turbo` if hitting rate limits

**Prisma errors:**
- Run `npx prisma generate` in the server directory
- Run `npx prisma migrate dev` to apply migrations

**PDF download:**
- The download produces an HTML file
- Open in Chrome/Edge → Ctrl+P → Save as PDF → A4 size

**Port conflicts:**
- Backend default: 5000 (change with `PORT` env var)
- Frontend default: 5173 (change in `vite.config.ts`)

---

## Known Limitations

1. PDF generation uses browser print-to-PDF (no server-side Puppeteer by default)
2. File uploads are stored in memory (not on disk); for production use S3/cloud storage
3. Version history shows snapshots but no visual diff UI
4. No email verification flow
5. No password reset functionality

---

## License

MIT
