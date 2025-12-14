# AI Website Generator

A full-stack application that allows users to generate and deploy AI-powered websites through a streamlined workflow.

## Features

- **Real Google Gemini AI Integration**: Generate HTML content using Gemini 1.5 Flash (with fallback for demo mode)
- **Real Netlify API Integration**: Create sites and deploy via Netlify API (with mock fallback)
- **Real ZIP File Processing**: Uses `archiver` library to create deployment packages
- **Netlify Identity Authentication**: Auto-detects Netlify hosting for real auth
- **Real-time Status Updates**: Poll deployment progress live
- **Deployment History**: JSON-based tracking system

## Architecture

```
User Form Submission
        |
        v
  Express.js API
        |
        v
Google Gemini AI --> Generate HTML Content
        |
        v
    Archiver --> Create ZIP (index.html)
        |
        v
  Netlify API --> Create Site & Deploy
        |
        v
JSON Database --> Track Deployments
```

## Project Structure

```
.
├── client/                 # React frontend (Vite + TailwindCSS)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── App.tsx        # Main application with auth & forms
│   │   ├── index.css      # Tailwind styles
│   │   └── main.tsx       # Entry point
│   └── ...
├── server/                 # Express.js backend
│   ├── data/
│   │   └── deployments.json
│   ├── src/
│   │   └── index.ts       # API endpoints & integrations
│   └── .env               # API keys configuration
└── README.md
```

## Quick Start

### 1. Install Dependencies

```bash
# Backend
cd server && pnpm install

# Frontend  
cd client && pnpm install
```

### 2. Configure API Keys (Optional)

Edit `server/.env`:

```env
PORT=5000

# Google Gemini API Key (leave empty for demo mode)
# Get from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_key_here

# Netlify Personal Access Token (leave empty for demo mode)
# Get from: https://app.netlify.com/user/applications#personal-access-tokens
NETLIFY_ACCESS_TOKEN=your_token_here
```

### 3. Run the Application

```bash
# Terminal 1 - Backend
cd server
pnpm build && node dist/index.js

# Terminal 2 - Frontend
cd client
pnpm dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check + API status |
| GET | `/api/deployments` | List all deployments |
| GET | `/api/deployments/:id` | Get deployment by ID |
| POST | `/api/deploy` | Create new deployment |
| GET | `/api/deploy/:id/status` | Poll deployment status |
| DELETE | `/api/deployments/:id` | Delete deployment |

### Health Check Response

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "integrations": {
    "gemini": true,  // false if no API key
    "netlify": true  // false if no token
  }
}
```

## Workflow Details

### 1. Form Submission
User enters site name and AI prompt via frontend form.

### 2. AI Processing (Google Gemini)
```typescript
// Real Gemini API call
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
  {
    method: 'POST',
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
    })
  }
);
```

### 3. ZIP Creation (Archiver)
```typescript
// Real ZIP file creation
const archive = archiver('zip', { zlib: { level: 9 } });
archive.append(htmlContent, { name: 'index.html' });
archive.finalize();
```

### 4. Site Creation & Deployment (Netlify API)
```typescript
// Create site
await fetch('https://api.netlify.com/api/v1/sites', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});

// Deploy ZIP
await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/zip' },
  body: zipBuffer
});
```

### 5. Database Record
Deployment details saved to `server/data/deployments.json`.

## Authentication

### Demo Mode (Default)
When not hosted on Netlify, the app uses a mock user for demonstration.

### Production Mode (Netlify Hosting)
When deployed to Netlify:
1. Enable Identity in Netlify dashboard
2. App auto-detects Netlify hosting
3. Real Netlify Identity widget activates

## Environment Modes

| Mode | Gemini | Netlify | Auth |
|------|--------|---------|------|
| Full Production | Real API | Real API | Netlify Identity |
| Demo (No Keys) | Fallback HTML | Mock URLs | Mock User |
| Partial | Either real or mock based on available keys |

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Backend**: Express.js, TypeScript, Node.js
- **AI**: Google Gemini 1.5 Flash
- **Deployment**: Netlify API
- **File Processing**: Archiver (ZIP)
- **Data**: JSON file storage

## Production Deployment

### Backend
Deploy to any Node.js hosting (Render, Railway, Heroku, etc.):
```bash
cd server
pnpm build
node dist/index.js
```

### Frontend  
Deploy to Netlify for full Identity support:
```bash
cd client
pnpm build
# Deploy dist/ folder to Netlify
```

## License

MIT
