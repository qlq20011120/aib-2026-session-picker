# Data Extraction Notes

The public AIB schedule page embeds the detailed draft program in this iframe:

```text
https://member.aib.world/events/2026program_0507.html
```

As of the first extraction, that iframe exposed 340 sessions for 28 June through 3 July 2026. The generated output lives in `public/data/sessions.json`.

Suggested next steps:

1. Inspect the page in a browser and look for network requests that return JSON, CSV, or embedded schedule payloads.
2. If there is an accessible JSON endpoint, write a small normalizer that maps it into `public/data/sessions.json`.
3. If the only source is rendered HTML, use Playwright to capture the rendered DOM and parse session cards.
4. If the official page blocks automated extraction or requires interaction, maintain a `sessions.csv` manually and convert it to JSON.

The app is intentionally data-file driven, so the UI does not need to change when better data becomes available.
