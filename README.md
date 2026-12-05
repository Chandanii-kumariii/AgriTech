# KisanIQ – AI Farm Risk & Decision Copilot

> **Predict Risks. Protect Crops. Empower Farmers.**

KisanIQ is a full-stack, hackathon-ready AgriTech web application designed to help farmers in Bihar make timely, informed farming decisions using live local weather forecasts, cautious AI visual crop health screening, context-aware farm advice, and structured 7-day action planning.

---

## Problem Statement

Farmers in Bihar often make critical day-to-day farming decisions—such as when to irrigate, when to spray inputs, how to respond to sudden rain or wind gusts, and how to handle early leaf symptoms—with fragmented or incomplete information about weather risks, crop health, and preventive field actions.

## Solution

KisanIQ brings weather risk evaluation, AI-assisted crop leaf inspection, practical Q&A decision support, and 7-day action planning into a single, mobile- and desktop-friendly dashboard tailored for Bihar districts.

Every module includes transparent safety guardrails:
- **Weather Risk Assessment** is clearly labeled as an **estimated agricultural weather risk** from Open-Meteo data, **not** an official flood or government weather warning.
- **AI Crop Health Analysis** never claims certainty from unclear photos, never invents pesticide dosages or chemical treatments, and recommends consulting a local Krishi Vigyan Kendra (KVK) or agriculture officer for serious issues.
- **AI Farm Advisor & 7-Day Action Planner** distinguish **AI-generated recommendations** from **verified official advisories** (IMD, Bihar Agriculture Department, and KVK).

---

## Features

1. **Responsive AgriTech Dashboard**
   - Green, white, and light cream (`#fcfaf4` / `#f6f2e6`) farmer-friendly interface with Lucide icons.
   - Desktop fixed sidebar, mobile slide-over drawer, and sticky mobile bottom navigation bar.
   - **Recent Risk Alerts** card currently uses clearly labeled **Demo Alerts** sample data for MVP preview.

2. **Bihar Weather Risk Assessment (Live Open-Meteo API)**
   - Supports 8 Bihar districts using real coordinates: **Patna, Muzaffarpur, Darbhanga, Gaya, Bhagalpur, Purnia, Sitamarhi, and Samastipur**.
   - Fetches live rainfall, rainfall probability, maximum/minimum/current temperature, wind speed, humidity, and 5-day daily outlook.
   - Calculates a prototype **LOW / MODERATE / HIGH** risk indicator with clear explanations and practical precautions.

3. **AI Crop Health Analysis (Google Gemini + Multer)**
   - Upload crop/leaf images (`JPEG`, `PNG`, `WEBP` up to `5 MB`), select crop, and describe visible symptoms.
   - Securely analyzes images on the backend via `@google/genai` and returns:
     - Possible crop problem
     - Confidence / uncertainty explanation
     - Observed symptoms & possible causes
     - Safe, non-chemical next steps & prevention measures
     - When to contact a local agriculture expert (KVK)
   - Automatically deletes temporary uploaded image files after analysis.

4. **AI Farm Advisor (Google Gemini)**
   - Answers farmer questions using live context: selected district, crop, farm size, Open-Meteo weather risk, and reported symptoms.
   - Displays loading states, actionable steps, context considered, and cautions/limits.

5. **7-Day Farm Action Planner (Google Gemini)**
   - Generates a `Day 1`–`Day 7` task checklist tailored to the selected crop, weather forecast, and risks.
   - Includes irrigation precautions, crop inspection, and preventive actions with interactive task completion checkboxes.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), Lucide Icons
- **Backend:** Node.js, Express.js, Multer, CORS, dotenv
- **AI Integration:** Google Gemini API via official `@google/genai` SDK (backend-only)
- **Weather Data:** Open-Meteo Forecast API (backend-only)
- **Database:** None for MVP (lightweight, stateless prototype)

---

## Project Structure

```text
Agritech/
├── backend/
│   ├── src/
│   │   ├── config/          # env loader, Gemini client, Multer upload config
│   │   ├── controllers/     # health, weather, cropHealth, advisor, planner
│   │   ├── data/            # Bihar district coordinates & agro-zones
│   │   ├── middleware/      # 404 & Multer/global error handlers
│   │   ├── routes/          # Express /api route definitions
│   │   ├── services/        # Open-Meteo & Gemini business logic
│   │   ├── utils/           # Shared Gemini JSON helper
│   │   ├── app.js           # Express app & CORS configuration
│   │   └── server.js        # HTTP server entry point
│   ├── uploads/             # Temporary Multer upload staging folder
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Badge, SectionCard
│   │   │   ├── dashboard/   # WelcomeBanner, RiskOverviewCard, WeatherRiskCard,
│   │   │   │                # CropHealthCard, FarmAdvisorCard, ActionPlanCard,
│   │   │   │                # RiskAlertsCard, QuickActionsBar
│   │   │   └── layout/      # Header, Sidebar, Footer
│   │   ├── data/            # Demo starter profile, alerts, and presets
│   │   ├── pages/           # DashboardPage
│   │   ├── services/        # apiClient.js (talks only to backend /api)
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── package.json
└── README.md
```

---

## Installation Steps

**Prerequisites:** Node.js v20+ and npm installed.

1. **Install root, backend, and frontend dependencies:**
   ```bash
   npm install
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy the example files and add your Gemini API key to `backend/.env`:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
   *(On Windows PowerShell, use `Copy-Item` instead of `cp`.)*

---

## Environment Variable Setup

### Backend (`backend/.env`)
| Variable | Required | Default / Example | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Express API port |
| `NODE_ENV` | No | `development` | Runtime environment |
| `CLIENT_URL` | Yes | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173` | Comma-separated allowed CORS origins |
| `GEMINI_API_KEY` | Yes (for AI features) | `your_gemini_api_key_here` | Google Gemini API key (kept strictly on backend) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID used for vision and text |
| `OPEN_METEO_BASE_URL` | No | `https://api.open-meteo.com/v1` | Open-Meteo API base URL |

### Frontend (`frontend/.env`, optional in dev)
| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `/api` | API base path (Vite dev server proxies `/api` to `http://localhost:5000`) |

> **Security Note:** Never put `GEMINI_API_KEY` in `frontend/` or prefix it with `VITE_`. All Gemini calls are executed exclusively by the Express backend.

---

## How to Run Frontend and Backend

### Run Both Together (Recommended)
From the project root (`d:\Agritech`):
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`

### Run Individually
```bash
# Terminal 1 — Backend API
npm run dev:backend

# Terminal 2 — Frontend Client
npm run dev:frontend
```

### Production Build (Frontend)
```bash
npm run build
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

### 1. Health Check
- **`GET /api/health`**
  - Returns backend server status and integration configuration flags (`geminiConfigured`, `openMeteoBaseUrl`).

### 2. Bihar Districts
- **`GET /api/weather/districts`**
  - Returns the 8 supported Bihar districts with `id`, `name`, `state`, `latitude`, `longitude`, and `agroZone`.

### 3. Live Weather Risk Assessment
- **`GET /api/weather/risk?district=patna`**
  - Query params: `district` (`patna`, `muzaffarpur`, `darbhanga`, `gaya`, `bhagalpur`, `purnia`, `sitamarhi`, `samastipur`).
  - Returns live Open-Meteo metrics (`rainfallMm`, `rainfallProbabilityPct`, `maxTemperatureC`, `minTemperatureC`, `windSpeedKmh`, `humidityPct`), 5-day forecast, `risk` (`LOW` | `MODERATE` | `HIGH`, `riskScore`, `drivers`, `reasons`, `precautions`), and an explicit non-official disclaimer.
  - Errors: `400` for unsupported district, `502`/`503` if Open-Meteo is unreachable.

### 4. AI Crop Health Analysis
- **`POST /api/crop-health/analyze`** (`multipart/form-data`)
  - Fields:
    - `image` (file, required): `JPEG`, `PNG`, or `WEBP` up to `5 MB`
    - `cropName` (string, required)
    - `symptoms` (string, optional)
    - `district` (string, optional)
  - Returns structured Gemini visual inspection (`isImageClear`, `possibleProblem`, `confidenceLevel`, `uncertaintyExplanation`, `observedSymptoms`, `possibleCauses`, `recommendedNextSteps`, `preventionMeasures`, `whenToContactExpert`) and `safetyDisclaimer`.
  - Errors: `400` for missing/unsupported/oversized image or missing `cropName`, `429` for Gemini rate limit, `502`/`503` if Gemini key is missing or API fails.

### 5. AI Farm Advisor
- **`POST /api/advisor/ask`** (`application/json`)
  - Body: `{ question, district, cropName, farmSize, weatherRisk, cropSymptoms, cropAnalysisSummary }` (`question` required).
  - Returns `advisoryType: "AI_RECOMMENDATION"`, `advisoryLabel`, and `answer` (`directAnswer`, `actionableSteps`, `contextUsedSummary`, `cautionsAndLimits`).

### 6. 7-Day Action Planner
- **`POST /api/planner/generate`** (`application/json`)
  - Body: `{ district, cropName, farmSize, weatherRisk, cropSymptoms, cropAnalysisSummary }` (`cropName` required).
  - Returns `sourceType: "AI_RECOMMENDATION"`, `sourceDistinction` (separating AI guidance from official IMD/Bihar Agriculture Dept./KVK advisories), `planSummary`, and 7 `tasks` (`Day 1`–`Day 7`).

---

## Future Improvements

- **Live Risk Alerts Feed:** Connect **Recent Risk Alerts** to live threshold triggers and official IMD / Bihar Mausam Sewa Kendra feeds.
- **Multilingual & Voice Support:** Add Hindi, Bhojpuri, Maithili, and Magahi UI translations plus voice input/read-aloud for accessibility.
- **Persistent Farm Profiles:** Add optional farmer authentication and plot history storage (PostgreSQL / MongoDB) for multi-plot tracking.
- **Offline-First / SMS Alerts:** Support low-bandwidth caching and SMS/WhatsApp weather & drainage alerts for rural connectivity.
