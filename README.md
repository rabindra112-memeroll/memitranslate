# Memi Translate

An AI-powered translator that shows the **native script** and **Roman letters** together.

Phase 1 languages: Hindi, English, Hinglish, Japanese, Korean, Spanish and Chinese.

## Files

| File | Purpose |
|---|---|
| `index.html` | Translator page |
| `style.css` | Mobile-first dark theme |
| `app.js` | Language, tone, copy and share logic |
| `functions/api/translate.js` | Server function that calls Gemini; the API key stays here |
| `_headers` | Basic security headers |

## Deploy on Cloudflare Pages

1. Connect this GitHub repo to a Cloudflare Pages project.
2. Framework preset: **None**.
3. Build command: leave empty.
4. Build output directory: `/`.
5. In the Pages project, open **Settings → Variables and Secrets**.
6. Add a **Secret** named `GEMINI_API_KEY` with your Google AI Studio key.
7. Optional: add `GEMINI_MODEL` as a plain variable. Default is `gemini-3.5-flash-lite`.
8. Retry the deployment so the secret is loaded.

## Security

- The Gemini key is used only in the Pages Function. It is never sent to the browser.
- Never commit the key to this repository.
- Input is limited to 1000 characters.
- A small in-memory limit slows repeated requests. Before a public launch, add Turnstile or Cloudflare rate limiting.
- Free AI tiers may use submitted text to improve their products. Add a Privacy Policy before public use.

## Notes

- The AI can make mistakes. Show the disclaimer in the UI.
- Free Gemini quotas change and are shown in Google AI Studio. Add a friendly error for HTTP 429.
- This project does not scrape any unofficial translation endpoint.
