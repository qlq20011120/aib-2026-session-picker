# Data Extraction Notes

The live AIB schedule page appears to render its detailed session interface dynamically. A normal static HTML request currently exposes page chrome but not the 300+ detailed session records.

Suggested next steps:

1. Inspect the page in a browser and look for network requests that return JSON, CSV, or embedded schedule payloads.
2. If there is an accessible JSON endpoint, write a small normalizer that maps it into `public/data/sessions.json`.
3. If the only source is rendered HTML, use Playwright to capture the rendered DOM and parse session cards.
4. If the official page blocks automated extraction or requires interaction, maintain a `sessions.csv` manually and convert it to JSON.

The app is intentionally data-file driven, so the UI does not need to change when better data becomes available.
