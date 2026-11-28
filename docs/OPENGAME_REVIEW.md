# OpenGame review: 29 November 2026

Tāne's Ascent was checked against the OpenGame skill guides (nexu-io/opengame): the review rubric, game feel, audio, 3C controls and 2D animation. The guides were used as checklists. The game was not moved into OpenGame Studio.

| Check | Result |
| --- | --- |
| Coyote time (80–120 ms) | Already in: 117 ms |
| Jump buffering (~100 ms) | Already in: 133 ms |
| Fixed-step simulation | Already in: 60 fps fixed step |
| Hit-stop on hits (45–120 ms) | Already in: 50–100 ms. It is global, not per-actor |
| **Inputs kept during hit-stop** | **Fixed in 1.2.1:** taps were dropped, now they are queued |
| **Opposite directions held** | **Fixed in 1.2.1:** left+right stopped Tāne dead, now the last pressed wins |
| Held keys cleared when the window loses focus | Already in |
| **SFX pitch variation (±5%)** | **Added in 1.2.1** for combat, creature and player sounds |
| Duck music under danger cues | Already in: getting hurt and boss telegraphs |
| Sound-effect rate limiting and voice cap | Already in |
| Mute covers music and SFX; playable muted | Already in |
| **Follows the device's reduced-motion setting** | **Added in 1.2.1:** turns on "Reduced motion and flashing" automatically |
| No flashes above 3 Hz | Lightning is occasional; Reduced motion removes flashes |
| **Touch targets of 48 px or more** | **Fixed in 1.2.1:** HEAVY and BURST could shrink to 44 px |
| **NaN / Infinity guards** | **Added in 1.2.1:** Tāne returns to his last footing, broken enemies are removed, glow ignores bad values |
| Zero missing files (404s) | Pass |
| Readability (ground < obstacles < hero) | Pass by eye. Strike targets now share one gold ring |
| Looping music bed and real songs | Pass: title and credits songs, generated heaven music |
| Full-viewport play on desktop | Not done. The page shows a framed game with notes beside it. Phones held sideways fill the screen. Full screen was reverted at Stacy's request |
| Audible quality | Unverified. Headless tests can't listen; needs a human ear on real speakers |
