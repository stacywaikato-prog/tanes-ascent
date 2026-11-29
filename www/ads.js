/* Tāne's Ascent — ads (Android app only, Google AdMob via @capacitor-community/admob)
 *
 *  - An interstitial ad plays between heavens, after the heaven summary.
 *  - Before a boss, the player is offered a full health and mana refill for watching a rewarded ad.
 *
 * In the browser build there are no ads: every call just carries on.
 *
 * BEFORE RELEASE: replace the three Google TEST ids below with your own from admob.google.com
 * (and the app id in android/app/src/main/res/values/strings.xml), then set TESTING to false.
 */
(() => {
  const G = window.G;
  const CONFIG = {
    TESTING: true,
    INTERSTITIAL_ID: 'ca-app-pub-3940256099942544/1033173712', // Google test interstitial
    REWARDED_ID: 'ca-app-pub-3940256099942544/5224354917' // Google test rewarded
  };

  const C = window.Capacitor;
  const native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const AdMob = native && C.Plugins && C.Plugins.AdMob;
  const A = (G.ads = { enabled: !!AdMob, interReady: false, rewardReady: false, busy: false });

  if (!AdMob) {
    A.showInterstitial = done => done && done();
    A.showRewarded = (onReward, done) => done && done(false);
    return;
  }

  let onInterDone = null,
    onRewardDone = null,
    rewarded = false;
  const finishInter = () => {
    A.busy = false;
    G.audio && G.audio.setPaused && G.audio.setPaused(false);
    const f = onInterDone;
    onInterDone = null;
    loadInter();
    f && f();
  };
  const finishReward = () => {
    A.busy = false;
    G.audio && G.audio.setPaused && G.audio.setPaused(false);
    const f = onRewardDone,
      got = rewarded;
    onRewardDone = null;
    rewarded = false;
    loadReward();
    f && f(got);
  };

  function loadInter() {
    A.interReady = false;
    AdMob.prepareInterstitial({ adId: CONFIG.INTERSTITIAL_ID, isTesting: CONFIG.TESTING }).then(
      () => (A.interReady = true),
      () => (A.interReady = false)
    );
  }
  function loadReward() {
    A.rewardReady = false;
    AdMob.prepareRewardVideoAd({ adId: CONFIG.REWARDED_ID, isTesting: CONFIG.TESTING }).then(
      () => (A.rewardReady = true),
      () => (A.rewardReady = false)
    );
  }

  AdMob.addListener('interstitialAdDismissed', finishInter);
  AdMob.addListener('interstitialAdFailedToShow', finishInter);
  AdMob.addListener('onRewardedVideoAdReward', () => (rewarded = true));
  AdMob.addListener('onRewardedVideoAdDismissed', finishReward);
  AdMob.addListener('onRewardedVideoAdFailedToShow', finishReward);

  // Start AdMob, ask for consent where the law requires it (Europe, the UK), then load the first ads
  AdMob.initialize({ initializeForTesting: CONFIG.TESTING })
    .then(() => AdMob.requestConsentInfo())
    .then(info => (info && info.status === 'REQUIRED' && info.isConsentFormAvailable ? AdMob.showConsentForm() : info))
    .catch(() => {})
    .then(() => {
      loadInter();
      loadReward();
    });

  /* An ad between heavens. done() always runs, ad or not. */
  A.showInterstitial = done => {
    if (!A.interReady || A.busy) {
      if (!A.interReady) loadInter();
      done && done();
      return;
    }
    A.busy = true;
    onInterDone = done;
    G.audio && G.audio.setPaused && G.audio.setPaused(true);
    AdMob.showInterstitial().catch(finishInter);
  };

  /* A rewarded ad. done(true) only if the player watched it through. */
  A.showRewarded = done => {
    if (!A.rewardReady || A.busy) {
      if (!A.rewardReady) loadReward();
      done && done(false);
      return;
    }
    A.busy = true;
    rewarded = false;
    onRewardDone = done;
    G.audio && G.audio.setPaused && G.audio.setPaused(true);
    AdMob.showRewardVideoAd().catch(finishReward);
  };
})();
