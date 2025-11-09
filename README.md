# AI Email Assistant

A lightweight project that provides an AI-powered email reply generator. It includes:

- A Spring Boot backend (WebFlux) that calls the AI service (Gemenia AI).
- A React frontend (Vite + Material UI) for standalone usage.
- A small Gmail extension (content script) that injects an "AI Reply" button into Gmail's compose toolbar.

This repository contains both the backend and frontend/extension code. The extension posts to the backend at `http://localhost:9090/api/email/generate` by default.

---

## Quick overview

- Backend: Spring Boot with WebFlux handling requests to generate replies using Gemenia AI.
- Frontend: `email-writer-frontend` (React + Material UI) — a small UI to paste original email content, choose Tone/Length and generate replies.
- Extension: `email-writer-ext` — a Chrome/Edge extension content script that injects the AI Reply button into Gmail.

---

## Screenshots

Place screenshots in the repository under `docs/screenshots/` and reference them here. Example:

- `docs/screenshots/frontend-1.png` — Frontend main screen
- `docs/screenshots/extension-1.png` — Gmail compose with injected AI Reply button

Add the files and update the paths below to show them in the README.

Example Markdown to embed images:

<!-- Arrange extension screenshots in a single row -->
<div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:nowrap;">
  <img src="docs/screenshots/extension (1).png" alt="Gmail extension 1" style="width:32%;height:auto;border:1px solid #e6e6e6;border-radius:6px;">
  <img src="docs/screenshots/extension (2).png" alt="Gmail extension 2" style="width:32%;height:auto;border:1px solid #e6e6e6;border-radius:6px;">
  <img src="docs/screenshots/extension (3).png" alt="Gmail extension 3" style="width:32%;height:auto;border:1px solid #e6e6e6;border-radius:6px;">
</div>

<!-- Frontend screenshot below -->
<div style="margin-top:12px;">
  <img src="docs/screenshots/frontend (1).png" alt="Frontend UI" style="width:48%;height:auto;border:1px solid #e6e6e6;border-radius:6px;">
</div>

---

## Video demonstration

Place a short demo video in `docs/video/` (e.g. `demo.mp4`) and optionally link to a hosted version (YouTube or private hosting).

Example embed/link:

[Watch demo video](docs/video/demo.mp4)

If your Markdown renderer supports HTML video embedding you can also include the demo inline. Example HTML fallback (will show controls where supported):

<!-- reduced video width so screenshots and layout fit on a single row -->
<video controls width="420">
  <source src="docs/video/demo.mp4" type="video/mp4">
  Your browser does not support the video tag. Download the video: <a href="docs/video/demo.mp4">demo.mp4</a>
</video>

Notes:

- GitHub sometimes shows a plain link instead of playing MP4 inline in the README; if the inline player doesn't appear for you, upload the demo to YouTube (private/unlisted) or attach it to a GitHub Release and link to that URL for reliable playback.
- If you prefer, I can add an external hosting link (YouTube) and embed that instead.

---

## Backend (server)

The backend is implemented with Spring Boot and WebFlux and integrates with Gemenia AI (the AI provider used to produce replies). Key points:

- Runs by default on port 9090 in this project (see `application.properties` under `src/main/resources` of the backend module).
- Exposes an endpoint: `POST /api/email/generate` — expects a JSON body containing fields such as `emailContent`, `tone`, `suggestion`, and `length`.

Run the backend (using Maven wrapper):

```powershell
# from project root or backend folder
./mvnw spring-boot:run
# on Windows PowerShell you may need the .cmd wrapper
./mvnw.cmd spring-boot:run
```

If you prefer to build a jar first:

```powershell
./mvnw package
java -jar target/your-artifact-name.jar
```

Notes:

- The backend logs will show incoming requests and any deserialization errors. If you see errors like `HttpMessageNotReadableException` complaining about arrays vs strings, check the JSON body being posted by the frontend/extension.
- The project contains a `pom.xml` in the backend module; consult it to see dependencies (WebFlux, Jackson, logging, etc.).

---

## Frontend (email-writer-frontend)

Tech: React (Vite), Material UI (@mui). The UI provides controls for:

- Original email input (multiline)
- Tone select
- Length select
- Small `My Suggestion` field
- Generate button

Run the frontend locally:

```powershell
cd email-writer-frontend
npm install
npm run dev
```

By default the frontend sends requests to `http://localhost:9090/api/email/generate`.

---

## Gmail extension (email-writer-ext)

This is a simple content script-based extension (Manifest v3) that injects a small rounded purple button into Gmail's compose toolbar and opens a compact dropdown with Tone/Length/Suggestion controls.

To install locally (Chrome/Edge):

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable Developer mode.
3. Click "Load unpacked" and select the `email-writer-ext` folder.
4. Reload Gmail and open a compose window — the AI Reply button should appear in the compose toolbar.

Notes:

- Ensure your backend is running and reachable at `http://localhost:9090` otherwise the extension's fetch calls will fail.
- If you modify `manifest.json`, reload the extension from the extensions page.

---

## API details

Endpoint: `POST /api/email/generate`

Payload example (JSON):

```json
{
  "emailContent": "<original email text>",
  "tone": "professional",
  "suggestion": "Please emphasize the timeline",
  "length": "short"
}
```

Response: plain text reply (or JSON depending on your backend implementation). The extension currently expects text and inserts it into the compose box.

---

## Troubleshooting

- CORS: If the extension or frontend can't contact the backend, check browser console for CORS or network errors. For local testing you can allow `http://localhost:9090/*` in `host_permissions` (the extension manifest already includes that) and ensure the backend allows requests from the extension origin.
- Serialization errors: If you see `HttpMessageNotReadableException` complaining about arrays vs strings, inspect the POST body in DevTools → Network; ensure `suggestion` is a string.
- Compose box not found: If insertion fails, Gmail changed its compose DOM. Update the selector used by the content script to find the compose textbox.
