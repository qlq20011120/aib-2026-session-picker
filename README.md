# AIB 2026 Session Picker

A public static web app for browsing and picking AIB 2026 Manchester sessions in a calendar-like interface.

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

## Try Locally

Serve the folder with any static file server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` directly from the filesystem may prevent the browser from loading `public/data/sessions.json`, so a tiny static server is recommended.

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

## Publish As A Clickable Website

This project does not need a backend or build step. The easiest public deployment options are Netlify or Vercel.

### Option 1: Netlify

1. Go to `https://app.netlify.com/`.
2. Choose `Add new site`.
3. Import this GitHub repository, or use Netlify Drop and drag this project folder into the browser.
4. Leave build command empty.
5. Set publish directory to `.`.
6. Deploy.

Netlify will give you a public URL that anyone can open and use immediately.

### Option 2: Vercel

1. Go to `https://vercel.com/new`.
2. Import this GitHub repository.
3. Keep framework preset as `Other`.
4. Leave build command empty.
5. Set output directory to `.`.
6. Deploy.

No build step is required.

## Official Sources

- https://www.aib.world/events/2026-annual-meeting/program/schedule-of-sessions/
- https://www.aib.world/events/2026/program/conference-overview/
- https://www.aib.world/events/2026/preconference/ajbs/
- https://www.aib.world/event/annual-meeting-aib-2026-manchester/
