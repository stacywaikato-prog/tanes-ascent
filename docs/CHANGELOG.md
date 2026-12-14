# Change log

## 1.8.0-beta (30 November 2026)

**A kinder climb.**
- **Health and safety notice** after the SW Aotearoa intro, on every launch: a photosensitivity (flashing lights) warning, when to stop and see a doctor, a reminder to play in a well-lit room and take breaks, a note that tellings differ between iwi, and that saves stay on the device (plus an ads note in the app). It offers a "Reduce flashing and motion" switch right there. The first time, it waits for Continue; after that it moves on by itself after 7 seconds.
- **Fix: no more getting stuck at the last gate.** If you continue a finished journey, you start in Toi-o-ngā-Rangi with Whiro already beaten and his gate open. Walking through that gate (▲ ASCEND) used to look for a 14th heaven that doesn't exist, and the game froze. It now plays the ending.
- **Story text reads like a visual novel:** text types out more slowly, then waits on screen with "▼ Tap to continue". The first tap shows the whole line and the next tap moves on. This applies to the opening, chapter cards, the descent and the ending.
- **Auto mode:** tap AUTO in the bottom-left corner, press the light key, or use Settings › Game › Story text. Each line then stays up long enough to read (a gold bar shows the time left) and moves on by itself.
- **Skipping the ending asks first:** "Keep watching" is the default. In the Android app, skipping needs a rewarded ad. On the web there are no ads, so it's free. Skipping also skips the credits. Other cutscenes still skip freely with SKIP ❯❯.
- **Every guardian shows when to strike:** gold stars and "STRIKE!" over the weak spot whenever a guardian is open, and touching it then doesn't hurt. Ngārara (dazed), Pouākai (grounded), Moon Keeper (sunk), Hollow Host (the lit heart), Champion (after a lunge or guard break), Shadow Tāne (recovering) and Whiro (tired after his lunge).
- **Weakness tips:** a line under each guardian's health bar says what it is weak to and when to attack. It reads "STRIKE NOW!" during an opening. Whiro's tip changes with his phases. Turn it off with Settings › Progress bar and hints.
- **Whiro tires after his lunge:** he drifts for a moment and takes 1.5× damage. His health rises from 120 to 130 to balance this.
- **Guardian health now rises through the climb:** Ngārara 32 › Pouākai 34 › Moon Keeper 36 (was 30) › Hollow Host 38 (was 30) › Champion 42 (was 36) › Shadow Tāne 46 (was 40).
- **Trials are optional:** touching a trial stone now asks first. "Not now" is the default and nothing spawns. To be asked again, step away from the stone and come back.
- **Keeper of the Moon Gate:**
  - Once its four moons break, it sinks to the ground and stays still for 7 seconds, marked "STRIKE!". Hits land there for 1.5× damage, and touching it doesn't hurt.
  - Light bolts now chip the moons too.
  - Its moonbeams come one at a time, with a longer warning (1.8 s), less damage (10) and a softer glow. Its volleys are smaller and slower.
- **Normal difficulty:** takes 15% less damage, and guardians have 10% less health. Hard and Toa are unchanged.
- **Boss help screen:** after every three falls to the same guardian, it offers an easier difficulty, or a skip that carries straight on to the next heaven. The skip needs a rewarded ad in the Android app and is free on the web, where there are no ads.

**Help after three boss deaths.** Fall three times in a row against the same guardian and a screen offers three choices:
- **Make it easier:** drops the difficulty one step.
- **Skip this guardian:** after a rewarded ad, the gate opens and the guardian's gift is still given, so later heavens stay passable. A skipped guardian earns no achievement and no score bonus.
- **Keep fighting.**

The skip only appears in the Android app, where ads run. It never appears in the guardian rush.

**Phone play fixed.** The page had no mobile viewport setting, so phones treated it as a desktop page that scrolls and zooms. On touch screens it is now an app-style screen. Nothing scrolls, bounces, zooms or pulls to refresh, and the game fills the screen. Android browsers go full screen and lock to landscape on the first tap. iPhone gets a hint to Add to Home Screen, which opens the game without Safari's bars. A web app manifest lets Android install it full screen too, and portrait shows a turn-sideways screen. Checked by `tests/phone.js`.

**Heaven music is calmer and adaptive.** The new Suno loops played louder, brighter and busier than the synth themes they replaced. Each heaven now plays a calm version of its loop while you explore: percussion pulled back, top end softened, and the level matched to its original synth theme. The full mix fades in when creatures are near or a trial starts. Realm of Storms, Broken Heavens and War of Light got the strongest treatment.

**SW Aotearoa studio ident.** A 6-second studio logo now plays before the title screen each time the game opens. Tap or press any key to skip it. It plays with sound where the device allows it (always in the Android app); otherwise it plays muted. The video is `media/studio-intro.mp4`, recut to landscape from the original 9:16 file.

**A recorded score.** 27 tracks made with Suno now play in the game. The full list and Suno links are in `docs/SOUNDTRACK.md`.

- **Opening:** three cues that follow the shots. Te Kore and Te Pō, then the separation (a tension loop while you push), then first light.
- **Heavens:** one loop for each of the 13 heavens. It starts on the heaven's chapter card.
- **Guardians:** a theme for each of the six guardians.
- **Whiro:** three cues that change with his phases: The Elder Brother, Darkness Rises, and The Light Returns once Tāne carries Te Ao Mārama.
- **Journey screen:** The Journey Map plays there. The heaven's music picks up where it left off when you close it.
- **Ending:** Ngā Kete Come Home plays over the ending cinematic, then Stacy's credits song takes over for the credits.
- **How it plays:** loops are cut on the beat with a baked crossfade so they repeat seamlessly. Tracks are levelled to match the title and credits songs, and the next heaven and its guardian are preloaded.
- **Fallback:** the synth score only plays if a track can't load.
- **Tests:** a new `tests/score.js` checks that every track decodes and that the music follows the game. It runs in CI.
- **Not in the game yet:** the 7 stingers and 4 system loops are made and in the Suno workspace. They stay as synth sounds until Suno's download allowance renews on 16 December.

## 1.7.0-beta (30 November 2026)

Everything from the audit that didn't need testers, recordings or new cultural content.

**Guardians**
- Three new guardian fights, making seven in all:
  - Pouākai (Rangi Tuatoru): circles, then dives. Strike it while it's grounded.
  - The Hollow Host (Rangi Tuawhitu): five wairua, but only one is the heart. Get close, or strike a decoy, to see it.
  - Shadow Tāne (Rangi Tuangahuru): dashes, dark bolts and leaps. It parries light strikes from the front.
- Each new guardian has its own theme and sounds.

**Abilities**
- Aka Vine (Rangi Tuaono): press up in mid-air to pull yourself to a vine or ledge above.
- Breath of Hau (Rangi Tuaiwa): hold jump while falling to glide.
- Strengthen gifts: spend feathers to upgrade six abilities (Swift Dash, Deep Shield, Wide Burst, Long Vine, Twin Spear, Strong Hau).

**Enemies and the world**
- Elite creatures from Rangi Tuatoru on: tougher, marked in red and gold, and drop more.
- Mixed groups from Rangi Tuawhā on: flyers now cover ground fighters.
- Hidden light platforms (from Rangi Tuarua): charged light or a burst reveals them, each with a reward.
- Dark zones (from Rangi Tuaono): Whiro's breath drains mana until you clear it with charged light or a burst.
- Whiro's darkness creeps in Rangi Tuaiwa to Tekau-mā-tahi. Lighting pou pushes it back.

**Side content**
- A side trial in every heaven from Rangi Tuatahi to Tekau-mā-tahi. Win it for a kete fragment (11 in all).
- 20 achievements, kept across journeys.
- Cosmetics: six cloak colours and five dash-trail colours, unlocked by achievements.
- Guardian rush (after the climb is finished): six guardians back to back, with a best time. It never touches your saves.

**Menus and presentation**
- Journey screen (pause menu): heaven map, gift upgrades, achievements and cosmetics. From the title screen: achievements, cosmetics and the rush.
- A short climb scene between heavens. It's skipped when reduced motion is on.

**Controls and accessibility**
- Tap-to-toggle charging, for players who can't hold a button (Settings → Gameplay).
- On touch, holding Strike gives a heavy strike (Settings → Gameplay, on by default).

**Tests**
- New `tests/guardians.js` fights each new guardian.
- New `tests/extras.js` (18 checks) covers the rest of the above.
- Both run in CI.

## 1.6.0-beta — 30 November 2026: ads and design-audit improvements

- **Ads in the Android app (Google AdMob):** an ad plays between heavens, after the heaven summary. Before each boss, if Tāne is hurt or low on mana, the player can watch an ad for a full refill or fight straight away. No ads in the browser build. Uses Google's test IDs until the real ones go in; see `docs/ADS_SETUP.md`.
- **Consent:** players in Europe and the UK see Google's consent prompt before ads load.
- **Privacy policy** rewritten for ads.
- **Boss quick-retry:** dying in a boss fight brings Tāne back at the arena, and the fight starts again at once. No walk back from the last pou.
- **Heaven goals:** each heaven opens with a short goal: the shrine, the gate, the guardian or Whiro.
- **Whiro speaks:** a line from Whiro every second heaven as Tāne climbs.
- **Star Spear foothold:** a charged Star Spear that hits a wall sticks there as a one-way ledge for about six seconds (two at most, not during boss fights).
- **Secret hints:** gold motes rise from a hidden secret when Tāne is near, even through rock.
- **Cultural review complete:** the README and review record now say the content is reviewed and accepted by the cultural lead.
- **Tests:** new `tests/features.js` with 13 checks for all of the above, including a fake AdMob.

## 1.5.0-beta — 29 November 2026: audit follow-through

- **More enemies in the quiet heavens:** pekapeka from Whiro's army now fly over the path in Rangi Tuarima (2), Tuawhitu (3) and Tuawaru (3). These heavens had 0–1 enemies.
- **Best times:** every cleared heaven records its best time. "Revisit a heaven" shows ◆ carving, ★ stars and the best time.
- **Heaven timer:** an optional on-screen timer with your best, in Settings → Display and accessibility.
- **Toa mode, unlocked by finishing:** the hardest hits and toughest foes, guardian wind-ups about 35% faster, and fewer pou in heavens that have more than two. It's on the new-journey screen and in Settings.
- **Removed the unused lives and game-over screen:** lives never went down, so the screen could never appear. Old saves keep the field, so they still load.
- **Code formatted with Prettier:** the longest lines are now readable, with no change in behaviour, and every test passes.
- **Tests:** the integrity suite now has 12 checks, waits on game frames rather than the clock so slow test machines don't fail it, and runs on GitHub with a full-game traversal report.

## 1.4.0-beta — 29 November 2026: pre-launch studio audit fixes

- **Every heaven now holds a carving.** Only 4 of the 13 existed, because the hand-built heavens never placed one. Missing carvings now sit above each heaven's last pou.
- **Secrets give a sacred feather** (mana +5, capped at 120). There was only one feather in the whole game.
- **Revisit a heaven:** a new title-screen menu lists every heaven reached (all 13 after the ending) and marks found carvings with ◆.
- **Saves are repaired on load,** so a damaged save no longer crashes Continue. Completion and the furthest heaven reached are now saved.
- **No first-use stutter:** Tāne's sprites and each heaven's enemies are built during the fade-in instead of mid-play. That stutter reached 41 ms on a slowed CPU.
- **Speed:** colour parsing is cached.
- **Removed** the unused Gatekeeper boss code and sprite.
- **Clearer names:** the secret pickup now says "Secret found" (three things were called "carved stone").
- **Pause screen** shows the goal.
- **Tests:** new `tests/integrity.js` with 8 automated checks, run by GitHub on every push.

## 1.3.0-beta — 29 November 2026: animation polish

Ideas from the OpenGame game-feel guides, built in the game's own pixel style. No new imagery was added.

- **Smoother strikes:** the three combo strikes and the air strike now have 6 frames instead of 4.
- **Squash and stretch:** Tāne squashes when he lands (more after a long fall) and stretches as he takes off.
- **Taiaha light arc:** a light arc follows each strike.
- **Dash and roll trails:** dashing and rolling leave fading jade afterimages.
- **Enemy hit reactions:** enemies flinch when hit (squash plus a small knock-back) on top of the white flash.
- **Idle life:** creatures that stand still breathe gently.
- **Boss warnings:** every boss wind-up shows one shared warning, a red-pink ring closing in and a "!" overhead. The colour is used for nothing else, so it always means "big attack coming".
- **Reduced motion:** with "Reduced motion and flashing" on, squash, trails, arcs and breathing are switched off.

## 1.2.1-beta — 29 November 2026: OpenGame review fixes

Checked against the OpenGame skill guides. See docs/OPENGAME_REVIEW.md.

- **No lost taps:** a jump, strike or roll pressed during a hit-stop now happens straight after it.
- **Direction keys:** holding left and right together no longer stops Tāne dead; the last one pressed wins.
- **Sound:** combat, creature and player sounds vary their pitch slightly (±5%), so repeats don't sound robotic.
- **Reduced motion:** turns on by itself when the phone or computer is set to reduce motion.
- **Touch:** the HEAVY and BURST buttons never shrink below 48 px.
- **Safety nets:** a bad position on Tāne puts him back where he last stood, and a broken enemy is removed, instead of crashing the game.

## 1.2.0-beta — 29 November 2026: cinematic ending and credits song

- **Credits song:** Stacy's "Ascent of the Sacred Peak" (credits) starts the moment Tāne completes his climb. It carries the whole ending, from the final push against Whiro and the three kete to the knowledge spreading. It replaces the game's generated victory music.
- **Cinematic credits:**
  - The camera drifts down through all twelve heavens to Papatūānuku, each crossfading into the one below, with light motes rising and each heaven's name in the corner.
  - The roll is timed to finish with the song, then holds on a dawn scene: Tāne with the three kete, "Ngā mihi", "Thank you for playing", and Tāne-te-wānanga-ā-rangi.
  - It fades to black as the song ends.
- **New credits:** cultural lead, both songs, sources (the Knowledge Basket legend and Timoti Kāretu), and "made for rangatahi". The collected line now says pounamu.
- **Skipping:** a stray tap no longer skips the credits; only pause or back does. Afterwards the title song returns.
- **Stability:** the glow effect now ignores bad positions instead of crashing the game.

## 1.1.1-beta — 4 November 2026: title song

- **Title song:** Stacy's "Ascent of the Sacred Peak" now plays on the title screen and the menus you open from it. It loops, fades in, and fades out when a journey starts, when the game's own music takes over.
- It follows the music volume and Settings → Sound off, and it pauses when the app is hidden.
- It's loudness-matched and stored as music/title.mp3 (3.4 MB).
- The credits name the title song.
- The playtest report uses the new heaven names.

## 1.1.0-beta — 3 November 2026: story moments, readability, Android app

**Story moments**
- **Rangi Tuatoru:** near the gate, Whiro sends his swarm, and the winds turn and blow it away. This is the truce, shown on screen, and it matches the tradition of the winds aiding Tāne.
- **Rangi Tuaono:** Tāne dresses his father, Rangi, in stars. The first star he throws says so, and the chapter card and a carving set it up.
- **Rangi Tuawhitu** is now Tahu-nui-a-Rangi, the aurora, "the great glow of the sky".
- **Rangi Tuawaru:** Whiro visibly draws the light out of Tāne into his hand, and the world drains of colour. Light pressed in the dark fizzles: "No light answers. Whiro holds it now."
- **Rangi Tuangahuru:** the ancestors step out of the pou in a glow before they fight.
- **Whiro's army:** pekapeka (bats) are a new enemy. They roost, then dart and retreat. The hostile birds are restyled as brown carrion birds with hooked beaks.

**Readability**
- One shared "strike this" cue, a pulsing gold ring, now marks seeds, gate stones, moon stones and the kererū cage.
- New Kupu (words) page in the lore book: 26 te reo words with meanings.
- No more than two messages on screen at once.
- New tips for the strike ring and for which walls can't be climbed.

**Android app**
- Capacitor project (`android/`) with the app ID `nz.tanesascent.game`.
- The app is locked sideways and fills the screen, sound can start without a tap, and it asks for no permissions.
- The phone's back button opens the pause menu, goes back a screen, or closes the app from the title screen.
- The app icon and splash screen are made from the game's own art.
- A GitHub Actions build makes a test APK and an app bundle on every push. It signs the bundle once the upload-key secrets are added.

**Store kit**
- `store/` holds the icon, feature graphic, 7 screenshots and the answers for the Play Console forms.
- `privacy.html` is a privacy policy: no data collected.

## 1.0.5-beta — 3 November 2026: lore and story fixes

Stacy's decisions as cultural lead, based on the Knowledge Basket legend and Timoti Kāretu, "Te Kete Tuawhā, Te Kete Aroiti" (Te Kaharoa, 2008).

- **Twelve heavens.** Level 1 is now Papatūānuku, the earth where the climb begins. Levels 2–13 are Rangi Tuatahi to Rangi Tekau-mā-rua, and the twelfth is Toi-o-ngā-Rangi. The game now matches its own carving and both sources.
- **The kete follow Kāretu:** Tuauri holds peace, love and all things good; Tuatea holds warfare and mākutu, and the crafts of food, wood, stone and earth; Aronui holds karakia, literature, philosophy and ritual. The lore book notes that tellings differ.
- **Io-matua-kore gives Tāne the kete** in Matangireia.
- **Mana is defined** as Tāne's light and strength.
- **Contradictions fixed:**
  - the Rangi 11 card no longer promises a guardian;
  - "every bird you freed" is now the one kererū;
  - the Ngārara intro no longer says "third heaven".
- **Causes added:**
  - Whiro's swarm caged the kererū;
  - Whiro tears the breaking heaven apart;
  - Rūaumoko shakes the land;
  - light reaching the world below is why it changes;
  - every power now says where it came from.
- **Whiro** now names his grievance: "You tore our parents apart."
- **Story text** speaks of Tāne, not "you"; instructions still say "you".
- **Generic fantasy words replaced:** glyph stone, greenstone relic, temples, Cloud Kingdom, Celestial Forest, "Lord of darkness".
- **Moon Keeper** tests all who climb and serves no one.
- **Tips updated:** out-of-date tips are fixed and a duplicate is removed.
- **Credits** now say the tests in each heaven are imagined for this game.
- **The ancestors who rise in Rangi Tuangahuru** are the generations of Te Pō, Tāne's own whakapapa. The first carving now says Tāne descends from them, and the chapter card sets them up.

## 1.0.4-beta — 3 November 2026: sound on phones

- Sound now starts on phones. Phones only allow sound from a finished tap, so the game now listens for the end of a tap as well as the start.
- On iPhone, the game asks for "playback" audio and keeps a silent track running. Sound then plays even with the ring/silent switch on.
- Turning sound off in Settings also stops the silent track.

## 1.0.3-beta — 3 November 2026: sound on by default

- Sound is on by default. Browsers only allow sound after the player's first tap, click or key press, so it starts then; the title screen says so until it does.
- The M shortcut no longer mutes. Sound can only be turned off in Settings → Audio, and that choice is remembered.
- Anyone muted by the old M shortcut has sound turned back on once.
- A gamepad button press also starts the sound.

## 1.0.2-beta — 3 November 2026: HEAVY and BURST buttons

- **Phone:** new HEAVY button (left of STRIKE) and BURST button (left of LIGHT). BURST appears only once Mana Burst is earned. The stick combinations still work.
- **Keyboard:** F for heavy strike and R for Mana Burst, both rebindable in Settings. The old combinations still work.
- **Gamepad:** right trigger for heavy strike, left trigger for Mana Burst.
- Heavy strike from the button works while running, without sliding.
- The keyboard keys settings page is spaced to fit the two new actions.

## 1.0.1-beta — 3 November 2026: controls on every device

- **Heavy strike with down now works.** Holding down crouched Tāne first, which blocked the strike, so "down + strike" never gave a heavy strike on keyboard, touch or gamepad. It now stands him straight into the heavy strike.
- **Ability messages name your buttons.** "Press JUMP again in mid-air" on touch, "Press B in mid-air to dash" on a gamepad, your own keys on a keyboard.
- **Controls screens list every move** for keyboard, touch and gamepad: drop through a branch, brace against the wind, growing seeds and striking moon stones and cages, the hold-to-push, Kererū Lift and Star Spear.
- The kererū is now the HUD icon for Kererū Lift.
- Touch prompts read naturally ("Hold the stick down to crouch").

## 1.0.0-beta — 3 November 2026: all three acts hand-built

Every heaven now has its own idea, and the ending carries the story home.

**Act 2, the spirit**
- **Rangi 5, The Celestial Forest: the still pool.** No creatures. Step into a still pool and the heaven turns to its reflection, where some stone exists and some does not. In the reflection Tāne sees Ranginui and Papatūānuku still together, and stops to look. Step into a pool again to return.
- **Rangi 6, The Moon Heaven: turning the moon.** Strike a moon stone to wax or wane the moon. High tide lifts floating stones to climb; low tide brings back the rocks and drops the tide wall. Whiro speaks for the first time. The Moon Keeper guards the gate.
- **Rangi 7, The Star Pathways: paths of stars.** Over the void, throw light and it leaves a path of stars that holds for a few seconds. Mana matters here. The stars die out behind Tāne as he goes.
- **Rangi 8, The Aurora Realm: riding the aurora.** Leap into an aurora ribbon and it carries you across the void; chain ribbon to ribbon. Near the end, darkness tears through the aurora and the colour drains away.

**Act 3, the ancestors**
- **Rangi 9, Whiro's Grip: the light taken.** Whiro appears and tears Tāne's light out of him, and leaves him alive. With no light bolt and almost no glow, the kererū's flicker shows the way. Deep in the dark, every bird returns the light, warmer than before. The Shadow Champion guards the gate.
- **Rangi 10, The Broken Heavens: the breaking heaven.** Cracked stone crumbles after Tāne leaves it. A long bridge gives way beneath him, and as he falls, the lower heavens show through. Light grows bridges from the debris.
- **Rangi 11, The War: the ancestors rise.** Fallen pou lie on the battlefield. Touch one and an ancestor of light rises to fight beside Tāne. At the last pou, all of them rise together.
- **Rangi 12, The Golden Summit: the escape.** No guardian: Whiro's darkness rises from below, always just under the screen's foot, and touching it is a fall. Climb branches, a vine you grow, and a storm-column of ledges to the top. The world-below view shows every heaven climbed and a green world beneath.

**The finale**
- **Toi-o-ngā-Rangi** opens with a quiet walk with no creatures, then Whiro.
- **The final push:** after Whiro falls, his darkness rises one last time. Hold to push it down, as Tāne once pushed the sky up, while beams in the colours of all twelve heavens join in him.
- **Whiro withdraws** into the dark and looks back once, alone.
- **The journey home:** after the kete and the whatu-kura, a run down through every heaven, each restored (the storm parts, the aurora is mended, the forest is green in the rain). Heavens where you found the carving show it glowing.

**Other changes**
- The Gatekeeper fight is removed from Rangi 12.
- Tall stone walls in the new set pieces can no longer be wall-jumped.
- New tests in `tests/mechanics.js` check each heaven's idea directly; `tests/bot.js` traverses all 13 heavens with puzzles pre-solved.
- `docs/CULTURAL_REVIEW.md` lists all the new story text with questions for the reviewer.

## 0.9.0 — 3 November 2026: Act 1 hand-built (Rangi 1–4)

Every heaven in Act 1 is now laid out by hand around one idea, instead of assembled from random pieces.

- **Rangi 1, The Primal Forest: light makes life grow.** Throw light at a seed (or strike it) and it grows: a vine to climb, or a fern bridge across thorns. The forest ahead is grey and asleep, and colour wakes as Tāne passes. A light rain falls: Ranginui's grief. Teaching sections, the carved gate and a carving on a high ledge reached by growing a vine.
- **Rangi 2, The Living Canopy: a climb up one giant tree.** Branches, a hollow trunk with a vine, a hidden greenstone relic. Halfway up, a kererū is caught in thorns: strike the cage to free it and the gate opens. It is dark under the canopy; at the top Tāne breaks into open sky, and the kererū he freed waits there and lifts him: the double jump (now called Kererū Lift, given here instead of at the end of Rangi 1).
- **Rangi 3, The Cloud Kingdom: Ngārara stalks the clouds.** A vast shape swims behind the cloud islands, and three times the guardian rises behind the path, before the fight at the end. Whiro's watching shape stays.
- **Rangi 4, The Realm of Storms: Tāwhirimātea's storm.** Gusts come in a rhythm and push Tāne back; hold down to brace, or shelter behind rock. Lightning marks a spot near Tāne, then strikes it; it breaks cracked stone, so the way through the stone wall is to wait beside it and step away. The heaven ends with a climb up a storm column.
- Sealed gates now say "carved stone" instead of "glyph stone", and the kererū's cage explains itself.
- The world-below view after each heaven draws its hills and forest in the right colours.

## 0.8.0 — 3 November 2026: first pass of the twelve heavens redesign

- **The separation is played, not watched.** In the opening, hold jump (or press and hold on touch) to push Ranginui away. The push builds in pulses, the screen and controller shake, and letting go lets the dark close again. A new scene follows: Ranginui's grief falling as rain.
- **The kererū.** Once Tāne gains the double jump, a kererū follows him, perches on his taiaha when he stands still, and flies under his feet on every double jump.
- **Whiro is present before the end.** In Rangi 3 a dark shape watches from behind the clouds and slips away as Tāne nears. In Rangi 6 Whiro speaks for the first time.
- **The world below changes.** After each heaven, the end screen shows Papatūānuku changing because of the climb: first shoots, birds, rain, rivers, forest, tides, stars, seasons, the long night and its dawn, mountains, people's fires, daylight.
- **No lives, no score, no stars.** Falling returns Tāne to the last pou, always. After four falls in a heaven the game points to Assist mode. The HUD shows the heaven's name instead of a score.
- **New journey starts straight away.** Difficulty stays in Settings.
- **Six enemies, each with a job:** wētā, lizard, bird, cave horror, heavenly beast, shadow warrior. Mosquitoes, spiders, stalkers, spirits and shielded guards are gone.
- **Game feel:** Tāne falls faster than he rises, hangs briefly at the top of a held jump, drifts less in the air, recovers from wall jumps sooner, can roll out of the end of an attack, lands harder after long falls, and the hurt shake is gentler. Climbing off the top of a vine is more reliable.
- **Shorter chapter cards** with no tips. Carved stones restore health instead of lives.

## 0.7.0 — 3 November 2026: art direction fixes

- **Tāne stands out.** A red feather cloak with a black and white tāniko hem replaces the speckled brown one. A warm light now edges his top and a pāua-blue light his back, and his pounamu is larger.
- **Creatures of darkness read on dark heavens.** The stalker, spirit, spider, shadow warrior, cave horror, corrupted creatures, the Champion and Whiro now have a violet rim light.
- **Moon Keeper.** The forehead cross is gone, and the toothy mouth is now a carved line.
- **Toi-o-ngā-Rangi.** Domes and minarets are replaced with wharenui and pou silhouettes, and the pillars with carved pou.
- **Ground tiles.** Random speckles are replaced with soil layers and stones.
- **Glyph stone item.** A koru on a river stone replaces the question mark.
- Store screenshots retaken.

## 0.6.1 — 2 November 2026

- **Rangi 2 wall fixed.** The tall wall that needs Light Wings was 6 tiles high and only cleared with a near-perfect double jump. It is now 5 tiles and clears with the second jump pressed any time from the rise to well after the peak. A carved sign beside it explains the double jump.
- **Sealed gates explain themselves.** Near a closed glyph gate the game shows "Sealed gate" and an arrow over each glyph stone still to wake.

## 0.6.0 — 2 November 2026: audit fixes

Every recommendation from the release audit, with what was done.

### Critical

| Audit item | Status | What changed |
| --- | --- | --- |
| No repo or backup | Done here, finish on GitHub | This folder is the complete project. README explains the GitHub upload. |
| No cultural review | Ready for a reviewer | `docs/CULTURAL_REVIEW.md` lists every line of story text with questions to ask. The review itself needs a person. |
| Zero human playtests | Ready for testers | Built-in playtest log and copyable report; `docs/TEST_MATRIX.md` for devices and five full playthroughs. |
| No release build or hosting | Done | This folder runs as-is from `index.html` and uploads to itch.io as a zip. Store text and screenshots included. |

### High

| Audit item | Status | What changed |
| --- | --- | --- |
| Template levels, no set pieces or puzzles | Partly done | Each of Rangi 1–12 now has one hand-authored glyph-gate set piece: strike or shoot glyph stones to open a sealed gate. Some use vines, tunnels, spike pits, reflecting pools or a cave horror ambush. The rest of each heaven is still assembled from templates. |
| Art below the brief | Not done | Needs a pixel artist. New art this pass: glyph stones, sealed gates, carved signs, two new creatures, foreground foliage, water reflections. |
| No tutorial | Done | Rangi 1 now opens with six teaching sections and carved signs: walk, jump, ledge grab, vine, strike, roll, slide and light. Signs show the right key, button or touch control. |
| Unbalanced, one difficulty | Done (needs playtest data) | Assist, Normal and Hard, chosen when starting a journey and changeable in Settings. The first guardian has 20% less health. |
| Untested on real devices | Ready for testers | See `docs/TEST_MATRIX.md`. |
| Timers ignore pause | Fixed | All gameplay timers run on the game clock. Tested: a timer set before pausing does not fire until play resumes. |
| Silent crashes | Fixed | Repeated errors open a "Something went wrong" screen with Reload from the last checkpoint and Quit to title. Errors are written to the playtest report. |

### Medium

| Audit item | Status | What changed |
| --- | --- | --- |
| Abilities gate almost nothing | Partly done | Five set pieces (Rangi 2, 3, 4, 5 and 9) hide a greenstone relic reachable only with Light Wings. Rangi 4 and 10 need Light Wings or Celestial Dash to cross. |
| Missing heavenly beasts, cave horrors, glyphs | Done | Cave horror (drops from ceilings, hunts in bursts) in Rangi 4, 6 and 9. Heavenly beast (telegraphs, charges, then stands dazed and open to critical hits) in Rangi 8, 10, 11 and 12. Ancient glyphs: one per set piece; every fourth restores a life. |
| Water reflections, real shadows | Reflections done | Shallow reflecting pools in Rangi 1, 5 and 6. Real shadows not added. |
| Saves only in browser storage | Done | Export and import a save file from Settings → Saves and playtest. |
| Accessibility | Done | Key rebinding, three text sizes, reduced motion and flashing, separate screen-shake toggle, Assist mode. |
| Synthesised taonga pūoro | Not done | Needs recordings from practitioners. Flagged in the cultural review questions. |
| Fonts loaded from Google | Fixed | Fonts are bundled in `fonts/`, including the Latin Extended set for macrons. |
| No automated tests in the project | Done | `tests/` holds the browser tests. |

### Low

| Audit item | Status | What changed |
| --- | --- | --- |
| Mostly still cutscenes | Not done | Needs animation work; best done alongside the art upgrade. |
| No crash reporting | Done locally | Errors go to the playtest report. No online reporting. |
| Foreground blobs | Fixed | Replaced with fern, vine, cloud and rock silhouettes per heaven. |
| Score has no purpose | Fixed | End-of-heaven summary: time, foes, falls, secrets, up to three stars and a star bonus. Best stars are saved per heaven. |

### Bugs found and fixed during this pass

- **Ledge grabbing never worked.** A missing starting value made the check always fail. Fixed and tested.
- **The new gates could be climbed by wall-jumping up their face.** Gate stone is now too smooth to cling to.
- Lightning, boss and power flashes now respect Reduced motion.
