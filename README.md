# AIB 2026 Session Picker

A static GitHub Pages project for browsing and picking AIB 2026 Manchester sessions in a calendar-like interface.

## Current Status

This is an MVP with:

- Day tabs for AJBS, pre-conference, and main conference dates.
- Search, type filter, track filter, and picked-only mode.
- Session details modal with official source links.
- Picked sessions stored locally in the browser.
- Free-time windows for the selected day.
- ICS export for picked sessions.

The current data file contains 340 sessions extracted from the official AIB 2026 draft schedule iframe, covering 28 June through 3 July 2026.

Extracted schedule source:

- `https://member.aib.world/events/2026program_0507.html`
- Draft version: 7 May 2026

## Run Locally

Open `index.html` directly in a browser, or serve the folder with any static file server.

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Data

Sessions live in:

```text
public/data/sessions.json
```

Each session uses this shape:

```json
{
  "id": "stable-session-id",
  "date": "2026-07-01",
  "startTime": "08:30",
  "endTime": "10:00",
  "title": "Session title",
  "type": "Conference",
  "track": "Main Conference",
  "room": "Alliance Manchester Business School",
  "chairs": "TBA",
  "speakers": "TBA",
  "abstract": "Short description",
  "sourceUrl": "https://www.aib.world/events/2026-annual-meeting/program/schedule-of-sessions/"
}
```

If the official schedule is easier to clean in a spreadsheet first, save it as CSV with the same column names and run:

```powershell
node scripts/normalize-csv.mjs sessions.csv
```

## Deploy To GitHub Pages

1. Create a GitHub repository.
2. Push this folder to the repository.
3. In GitHub, go to `Settings > Pages`.
4. Choose `Deploy from a branch`.
5. Select the `main` branch and root folder.

No build step is required.

## Official Sources

- https://www.aib.world/events/2026-annual-meeting/program/schedule-of-sessions/
- https://www.aib.world/events/2026/program/conference-overview/
- https://www.aib.world/events/2026/preconference/ajbs/
- https://www.aib.world/event/annual-meeting-aib-2026-manchester/
