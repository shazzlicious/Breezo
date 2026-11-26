# Breezo: Every Breath Counts

Breezo is an Urban Air Quality Assistant for city families. It combines live air quality data with a family's daily routine to give personalised, practical advice.

**Live app:** <your-vercel-link>

## Chosen vertical
**Urban families**: households in cities who want to protect their health on polluted days and reduce their own emissions.

## What it does
1. **Live air quality:** search any city and see the current US AQI, PM2.5 and PM10 with a colour band and a text label.
2. **Family routine planner:** the family enters its size, who is sensitive (children, elderly, asthma), commute, cooking fuel and home air aids.
3. **Personalised plan:** low-emission steps, indoor air tips and an estimated monthly CO2 saving with a score out of 100.
4. **Ask Breezo:** an AI chat assistant (Google Gemini) that answers air quality questions using the live AQI and the family's profile.

## Approach and logic
- `src/lib/aqi.ts`: pure functions mapping an AQI value to a category and advice.
- `src/lib/advice.ts`: a rule-based engine producing steps, indoor tips and an impact score from the family profile and live AQI. Rules are deterministic and tested.
- `src/lib/airQuality.ts`: fetches data from the free Open-Meteo Geocoding and Air Quality APIs (no key needed).
- `src/lib/validateProfile.ts`: validates form input.
- `src/lib/chatApi.ts` and `src/lib/chatHandler.ts`: the server-side chat endpoint (`/api/chat`).

## How the AI assistant works
- The browser sends the question, recent messages, the live AQI and the family profile to `/api/chat`.
- The server validates the request with Zod, applies a per-IP rate limit and a body size limit, then calls the Gemini API with a system prompt that keeps answers on air quality topics.
- If one Gemini model is busy, the server automatically tries backup models. If all fail, the app falls back to simple local rules, so the chat never breaks.
- The Gemini API key lives only in server environment variables and is never sent to the browser.

## Security
- No secrets in the repository (`.env` is git-ignored; `.env.example` is provided).
- Input validation on both client and server, length limits, rate limiting.
- Safe, general guidance only; a visible "not medical advice" note.

## Accessibility
Semantic landmarks, skip link, labelled inputs, `aria-live` chat updates, visible focus rings, AA colour contrast and AQI levels shown as text as well as colour.

## Setup
```sh
npm install
cp .env.example .env   # then add your GEMINI_API_KEY
npm run dev
npm test
npm run build
```

Environment variables:
- `GEMINI_API_KEY`: your Google AI Studio key (server only)
- `GEMINI_MODEL`: preferred model (default `gemini-flash-latest`)

## Assumptions
- Emission factors (kg CO2 per km) and the 22 commuting days per month are rough averages for estimates, not precise measurements.
- US AQI from Open-Meteo is used as the standard scale.
- Advice is general guidance, not medical advice.

## Tech stack
TanStack Start, React, TypeScript, Tailwind CSS, Zod, Vitest, Open-Meteo, Google Gemini.