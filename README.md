# Bible

A personal Bible study app for phone and tablet. It works offline and can be installed to the home screen from Chrome.

- **Read** the KJV, BSB or ASV. NKJV, NIV, ESV and NASB open on Bible Gateway.
- **Tap a verse → Explain** to see Matthew Henry's commentary, links to Precept Austin, Grace to You and Desiring God, and **Summarize in Claude**, which shares the link to the Claude app.
- **Compare** two translations side by side (tablet).
- **Highlight**, **Note**, **Search** words or references (e.g. `Matt 8:1-4`), and **back up** your notes in Settings.

## Sources and licences

| What | Source | Licence |
|---|---|---|
| KJV, BSB, ASV text | [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) | Public domain texts (dataset MIT) |
| Matthew Henry | [Free Use Bible API](https://bible.helloao.org), commentary `matthew-henry` | Public domain |
| Fonts | Inter, Source Serif 4 (via @fontsource) | SIL Open Font License (`fonts/`) |
| Precept Austin, Grace to You, Desiring God, Bible Gateway | Linked only; nothing copied | Their own terms |

## For whoever maintains it

```bash
npm test                        # unit tests (Node 22+)
npm run test:browser            # offline and screen checks (Python Playwright + Chrome)
npm run build:data              # re-download KJV/BSB/ASV into data/
node tools/build-henry.mjs      # optional: bundle Matthew Henry into data/henry/ for offline-from-first-open
python3 -m http.server 8000     # run locally at http://localhost:8000
```

After changing any app file, run `npm run stamp` (a test fails if you forget). Installed copies then update themselves.
New app files must also be listed in `sw-files.json`.

## Publishing on GitHub Pages

1. Create a free account at github.com.
2. Create a new public repository called `bible`.
3. Upload every file in this folder, keeping the folders.
4. Go to **Settings → Pages**, choose **Deploy from a branch** with branch `main` and folder `/ (root)`, and save.
5. After a minute the app is at `https://<your-username>.github.io/bible/`.
6. On Android, open that address in Chrome, then use **⋮ → Add to Home screen** (or **Install app**).
