# Bible App — Design

*15 December 2026 · for Ron*

## 1. What it is and why

A personal Bible study app for Ron's phone and tablet. He uses it to read Scripture and prepare sermons and prayer-meeting exhortations. Its special feature: tap any verse and an explanation opens beside it, drawing together a built-in commentary, three trusted teaching websites, and Ron's own notes.

**Who it's for:** Ron only, for now. If it is later shared with his church, the copyright points in section 6 need to be revisited.

## 2. Goals

- Read the Bible in several translations, on phone and tablet, **with or without internet**.
- Tap a verse → see an explanation **side by side** with the text (tablet), or under the pinned verse (phone).
- In one place per verse: Matthew Henry's commentary, links into Precept Austin, Grace to You (John MacArthur) and Desiring God (John Piper), and Ron's own notes.
- Get a plain-English summary of those websites using the Claude app he already pays for.
- Compare two translations verse by verse (tablet).
- **Costs nothing to run.**

## 3. Non-goals (not in this version)

- No AI built into the app, no API keys, no paid services.
- No accounts, logins or syncing between devices.
- No copying of GTY, Precept Austin or Desiring God content into the app.
- No copyrighted translations (NIV, ESV, NKJV, NASB) stored in the app.
- No audio Bible, reading plans or sharing with others.

## 4. Anti-goals (would make it a failure even if it "works")

- It costs money each time Ron uses it.
- It stops working at church or at home because there's no internet.
- It shows wrong Bible text (every translation must come from a verified public-domain source, never typed from memory).
- Ron loses his notes.

## 5. Constraints

- Ron's phone and tablet are **Android**. The app installs from Chrome ("Add to Home screen" / "Install app"), and "Summarize in Claude" uses Android's Share menu, where the Claude app appears.
- Free hosting; installable to the home screen; works offline after the first load.
- Phone (~390 px wide) and tablet (~1194 px wide) layouts.
- Bible texts must be public domain: KJV, BSB, WEB, ASV.
- Matthew Henry's commentary is public domain and is stored in the app.

## 6. Copyright rules the app follows

| Source | What the app does |
|---|---|
| KJV, BSB, WEB, ASV | Stored in full (public domain). |
| Matthew Henry | Stored in full (public domain). |
| Precept Austin | Link to the exact verse; no text copied. |
| Grace to You | Link to GTY's material on the passage; no text copied. |
| Desiring God | Link to Piper's material on the chapter; no text copied. |
| NKJV, NIV, ESV, NASB | Link to the same chapter on Bible Gateway. |

Summaries happen in the Claude app, for Ron's personal study, and are not stored or shared by the app.

## 7. Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| **Website on GitHub Pages** (installable web app) | Free; works anywhere; offline; needs a one-time free GitHub account | **Yes** — Ron picked this |
| Claude page | Quickest start, no account; offline unreliable; large page | No |
| Office server PC | Already used for the inventory app; only works on office Wi-Fi | No |

Earlier choices, also decided with Ron:
- Explanations from built-in commentary + links, **not** a paid AI summary (cost).
- Summaries via a **"Summarize in Claude"** button that hands the link to the Claude app (free under his plan).

## 8. What Ron will see (approved layout)

The approved mockups are on the "Bible app layout" design canvas.

- **Reader:** book and chapter at the top (tap to change), translation button (KJV ▾), search. Verses with numbers. Previous/next chapter.
- **Tap a verse:** it's highlighted, and a bar offers **Explain · Highlight · Note · Copy**.
- **Explanation panel** (tablet: right-hand side; phone: below the pinned verse):
  - Matthew Henry, shown directly, with "Read more"
  - Precept Austin, Grace to You and Desiring God, each with **Open** and **Summarize in Claude** buttons
  - **My notes** box for that verse
- **Choose a passage:** Old/New Testament tabs → book → chapter grid.
- **Choose a translation:** "In the app" (KJV, BSB, WEB, ASV) and "Open online" (NKJV, NIV, ESV, NASB via Bible Gateway).
- **Compare mode (tablet):** two translations side by side, lined up verse by verse.
- **Bottom tabs (phone):** Read · Search · My notes · Settings.
- **Look:** "Clean modern": white background, navy blue, near-black text, orange highlight.

## 9. How the buttons behave

- **Open (Precept Austin):** opens the exact verse on preceptaustin.org. The links are read from Precept Austin's own index page, not guessed, because a few pages break the usual pattern. If a verse has no comment (common in the Old Testament), the row says so.
- **Open (Grace to You):** opens GTY's resources for that passage.
- **Open (Desiring God):** opens Piper's resources for that **chapter**. Desiring God indexes by chapter, not verse; some chapters have none.
- **Summarize in Claude:** opens the phone's Share menu with a ready message, e.g. *"Summarize Precept Austin's comments on Matthew 8:2: [link]"*. If sharing isn't available, the message is copied so Ron can paste it into Claude.
- **Search:** finds words or phrases in the current translation, and jumps straight to a reference such as "Matt 8:1-4".
- **My notes and highlights:** saved on the device. The Notes tab lists every note by book. Settings has **Export notes** (save a backup file) and **Import notes**, so notes survive a phone change.

## 10. Decided by Claude (Ron can overrule)

- The app remembers the last chapter and translation.
- The default translation is KJV.
- Font size can be adjusted in Settings.
- On the phone, compare mode is left out (the screen is too narrow).
- The Bible texts come from eBible.org's public-domain files, and Matthew Henry from a public-domain digital edition. Each is checked against its source before use.

## 11. Left to the builder

- The exact file format for the Bible and commentary data, and how it is split so the app loads fast.
- How the offline storage works.
- The exact Grace to You and Desiring God link addresses (to be confirmed on their sites).
- Step-by-step GitHub setup instructions written for Ron.

## 12. Build order

1. Reader with KJV, book/chapter picker, home-screen install, offline.
2. Other translations, the translation picker, tablet compare mode.
3. Explanation panel: Matthew Henry + the three website buttons + Summarize in Claude.
4. Notes, highlights, search, settings, backup.
5. Put it on GitHub Pages with Ron.
