# AI Microtech Link - Strategy-Aware Website Generation

A full-stack application that generates and deploys strategy-aware AI-powered websites through intelligent business-focused automation.

## What Makes AI Microtech Link Different?

Unlike traditional website builders that use generic templates, AI Microtech Link creates websites that understand your business strategy, target audience, and conversion goals. Our AI analyzes your business requirements and generates cohesive, multi-page websites designed to drive results.

## Features

- **Strategy-Aware AI**: Analyzes business goals and target audience for targeted content generation
- **Multi-Page Coherence**: Creates 1-10 pages with consistent business messaging and navigation
- **Business-Focused Content**: AI generates content aligned with your strategic objectives
- **Google Gemini Integration**: Advanced AI for intelligent content creation
- **Instant Deployment**: One-click deployment to Netlify with professional hosting
- **SEO-Optimized**: Built-in performance optimization and search engine optimization
- **Export Freedom**: Full code export with no vendor lock-in
- **Real-time Tracking**: Live deployment status and deployment history

## Architecture

```
User Form (Site Name + Page Count + Prompt)
                    |
                    v
            Express.js API
                    |
                    v
    Google Gemini AI --> Generate Multi-Page HTML
                    |
                    v
        Archiver --> Create ZIP (multiple .html files)
                    |
                    v
        Netlify API --> Create Site & Deploy
                    |
                    v
    JSON Database --> Track Deployments with Page Info
```

## Page Configurations

| Count | Pages Generated |
|-------|-----------------|
| 1 | Home |
| 3 | Home, About, Contact |
| 5 | Home, About, Services, Portfolio, Contact |
| 7 | Home, About, Services, Portfolio, Team, Blog, Contact |
| Custom | Home + additional pages from: About, Services, Portfolio, Team, Blog, Testimonials, FAQ, Pricing, Features |

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.tsx        # Multi-page form & deployment UI
│   │   ├── index.css
│   │   └── main.tsx
│   └── ...
├── server/                 # Express.js backend
│   ├── data/
│   │   └── deployments.json
│   ├── src/
│   │   └── index.ts       # Multi-page generation & API
│   └── .env
└── README.md
```

## Quick Start

### 1. Install Dependencies

```bash
cd server && pnpm install
cd ../client && pnpm install
```

### 2. Configure API Keys (Optional)

Edit `server/.env`:

```env
PORT=5000
GEMINI_API_KEY=your_key_here
NETLIFY_ACCESS_TOKEN=your_token_here
```

### 3. Run

```bash
# Backend
cd server && pnpm build && node dist/index.js

# Frontend (new terminal)
cd client && pnpm dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/deploy` | Create deployment (accepts pageCount: 1-10) |
| GET | `/api/deploy/:id/status` | Poll status (includes pages array) |
| GET | `/api/deployments` | List all with page counts |
| GET | `/api/deployments/:id` | Get single deployment |
| DELETE | `/api/deployments/:id` | Delete deployment |
| GET | `/api/health` | Health check + API status |

### Deploy Request

```json
{
  "siteName": "my-startup",
  "prompt": "A modern SaaS company website with blue theme",
  "pageCount": 5,
  "userId": "user-123",
  "userEmail": "user@example.com"
}
```

### Deploy Response

```json
{
  "deploymentId": "uuid",
  "status": "pending",
  "pageCount": 5
}
```

### Status Response

```json
{
  "id": "uuid",
  "status": "completed",
  "siteUrl": "https://my-startup-abc12345.netlify.app",
  "pageCount": 5,
  "pages": ["Home", "About", "Services", "Portfolio", "Contact"],
  "completedAt": "2024-01-01T00:00:00.000Z"
}
```

## Multi-Page Content Generation

Each page is generated with:
- Consistent navigation linking all pages
- Shared color scheme and typography
- Page-specific content matching its purpose
- Responsive design with modern styling

### Example Generated Structure

```
site.zip/
├── index.html      # Home page with hero
├── about.html      # Company story
├── services.html   # Service offerings
├── portfolio.html  # Work showcase
└── contact.html    # Contact form
```

## Environment Modes

| Mode | Gemini | Netlify | Auth |
|------|--------|---------|------|
| Production | Real API | Real API | Netlify Identity |
| Demo | Fallback HTML | Mock URLs | Mock User |

Demo mode generates professional multi-page sites with:
- Navigation bar with all page links
- Hero sections and content cards
- Contact forms and team grids
- Consistent footer across pages

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Backend**: Express.js, TypeScript, Node.js
- **AI**: Google Gemini 1.5 Flash
- **Deployment**: Netlify API
- **File Processing**: Archiver (ZIP)
- **Data**: JSON file storage

## Production Deployment

### Backend
```bash
cd server
pnpm build
node dist/index.js
```

### Frontend
```bash
cd client
pnpm build
# Deploy dist/ to hosting
```

## License

MIT
