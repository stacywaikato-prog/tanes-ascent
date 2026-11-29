# Ads set-up (Android)

The Android app shows Google AdMob ads:

- **Between heavens:** an ad after the heaven summary, before the next chapter card. Never mid-level.
- **Before a boss:** if Tāne is not at full health or mana, the player is asked whether to watch an ad for a full refill. "No thanks" starts the fight straight away.

The browser build (GitHub Pages, itch.io) has no ads.

Until you finish the steps below, the app shows Google's **test ads**. Test ads are safe to tap and earn nothing.

## 1. Create your AdMob app

1. Sign in at [admob.google.com](https://admob.google.com) with your Google account and accept the terms.
2. **Apps → Add app → Android**. Say the app is not yet published if it isn't, and name it "Tāne's Ascent".
3. Copy the **App ID**. It looks like `ca-app-pub-1234567890123456~1234567890`.
4. **Ad units → Add ad unit → Interstitial**. Name it "Between heavens". Copy its ID (it has a `/` in it).
5. **Ad units → Add ad unit → Rewarded**. Name it "Boss refill". Copy its ID.
6. **Privacy & messaging → GDPR → Create message** so the consent prompt works for players in Europe and the UK.

## 2. Put your IDs in the game

| File | Change |
| --- | --- |
| `android/app/src/main/res/values/strings.xml` | Replace the `admob_app_id` value with your **App ID** |
| `ads.js` | Replace `INTERSTITIAL_ID` and `REWARDED_ID` with your two ad unit IDs, and set `TESTING: false` |

Commit the change. GitHub builds a new app on the next push to main.

**Never tap your own real ads.** Google can close your account for it. Add your phone as a test device in AdMob (**Settings → Test devices**) before testing a release build.

## 3. Google Play Console

- **App content → Ads:** answer **Yes, my app contains ads**.
- **App content → Data safety:** declare what the Google Mobile Ads SDK collects: device or other IDs, approximate location, and app interactions, used for advertising and analytics. Google's own guide lists the answers: search "Google Mobile Ads SDK data disclosure".
- **App content → Target audience:** if you include ages under 13, the app joins Google Play's Families programme. AdMob then has to serve child-safe ads: in AdMob, **Settings → Blocking controls → mark the app as child-directed** (or tag for under age of consent). Choose the target age carefully; it changes which ads can show.
- **Privacy policy:** use `privacy.html` (already updated for ads), hosted on GitHub Pages.

## Where the code is

| Where | What |
| --- | --- |
| `ads.js` | Loads AdMob, asks for consent where required, and shows both ad types |
| `main.js`, `leaveSummary` | The ad between heavens |
| `main.js`, boss trigger in `play()` and `MENU.refill` | The refill offer before a boss |
| `android/app/src/main/AndroidManifest.xml` | App ID meta-data and the internet permission |
