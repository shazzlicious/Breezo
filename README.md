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

## Project structure

- `src/lib/aqi.ts`: AQI category, colour and advice mapping
- `src/lib/advice.ts`: rule-based advice and impact score
- `src/lib/airQuality.ts`: Open-Meteo geocoding and air quality client
- `src/lib/validateProfile.ts`: family profile validation
- `src/lib/chatApi.ts`: request schema and prompt building for the chat
- `src/lib/gemini.ts`: Gemini API client with model fallback
- `src/lib/rateLimit.ts`: per-IP rate limiter
- `src/lib/chatHandler.ts`: the `/api/chat` request handler
- `src/components/`: UI components (Hero, AirQualityCard, RoutineForm, ResultsPanel, ChatPanel and others)

## Testing

Unit and component tests use Vitest and Testing Library, covering the advice engine, AQI mapping, air quality client, validation, rate limiter, chat API and handler, and key components.

```sh
npm test          # run all tests
npm run lint      # ESLint + Prettier
```

## Assumptions

- Emission factors (kg CO2 per km) and the 22 commuting days per month are rough averages for estimates, not precise measurements.
- US AQI from Open-Meteo is used as the standard scale.
- Advice is general guidance, not medical advice.

## Tech stack

TanStack Start, React, TypeScript, Tailwind CSS, Zod, Vitest, Open-Meteo, Google Gemini.

## Testing

Run `npm test` (Vitest). Tests cover:

- `chatHandler`: API key check, validation errors (400/413), rate limiting (429), Gemini success and failure paths (502), key sent in a header.
- `chatApi`: request schema limits, system prompt content, Gemini history mapping.
- `aqi`: every AQI category boundary (50, 51, 100, 101, 150, 151, 200, 201).
- `advice`: banner text by AQI, commute and fuel steps, indoor tips, score range.
- `airQuality`: response parsing and the geocode + fetch flow with mocked network calls.
- `askBreezo`: AI success, error and empty-reply fallbacks.
- `validateProfile`: form limits and boundary values.

CI (`.github/workflows/ci.yml`) runs typecheck, tests and build on every push.
