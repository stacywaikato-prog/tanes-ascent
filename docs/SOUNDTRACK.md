# Soundtrack

The game's music is a recorded score made with Suno, planned in the *Soundtrack Plan and Suno Prompts* doc. The two original songs (`music/title.mp3`, `music/credits.mp3`) stay as they were. All tracks live in the Suno workspace **Tāne's Ascent Soundtrack**.

## How it plays

- `music/score/score.js` maps each game mood to a file in `music/score/`. `audio.js` fetches and decodes a track the first time its mood is needed and preloads the next heaven and its guardian.
- Loops are cut on beats into whole bars, with a 0.5 s crossfade baked in at the seam, so they repeat without a gap. One-shots (the opening and the ending) play once.
- Everything is levelled to about −20 dBFS RMS, the same as the title and credits songs, and encoded as 96 kbps Opus (25 MB in total).
- The synth score in `audio.js` is still there as a fallback. It plays only when a track can't load (for example when the game is opened straight from a file) and stays silent while a recorded track is loading.
- A track the player loads in Settings still overrides the score.
- **Adaptive heaven music.** Each heaven has two versions of its loop, locked together:
    - A calm explore version (`H<n>c.ogg`), with the percussion pulled back, the top end softened and the level lowered.
    - The full Suno mix.

  The calm version plays while Tāne explores. The full mix fades in within about half a second when a creature is within about 10 tiles or a side trial is running. It settles back over about 3 seconds once the danger has been gone for 4 seconds. Built by `music/src/calm.py`.

## Matching the original synth themes

The first Suno loops played louder, brighter and busier than the synth themes they replaced, so the heavens felt intense rather than relaxing. Each heaven was measured in the game's own music mix, the synth theme against the new loop:
- loudness
- brightness (spectral centroid)
- percussive punch (spectral flux)

The calm layer and per-heaven levels then bring each one back to its synth theme's character.

| Heaven | Synth theme | Suno loop, first pass | Calm layer now |
| --- | --- | --- | --- |
| H1 | −25.2 dB, bright 1078 | −24.7 dB, bright 1072 | Matched; already gentle |
| H4 Realm of Storms | −25.6 dB, bright 2064, punch .006 | −24.3 dB, bright 2453, punch .009 | −25.8 dB, bright 1992, punch .007 |
| H10 Broken Heavens | −26.7 dB, bright 1193, punch .005 | −23.3 dB, bright 1999, punch .008 | Level matched; bright 1478, punch .006 |
| H11 War of Light | −26.2 dB, bright 1651, punch .005 | −23.6 dB, bright 2464, punch .009 | Level matched; bright 2139, punch .007 |
| Others | −25 to −28 dB | 1–3.5 dB louder | Level matched within 1 dB |

H4, H10 and H11 had the heaviest drums, so their calm layers keep only 10% of the percussion, cut the treble by 6 dB and roll off the top above 7 kHz. H2, H7 and H12 were a little busy and get a lighter version of the same. The rest only needed their level matched.

To rebuild after swapping a take: put the new MP3 in a folder as `<ID>.mp3`, update its entry in `music/src/picks.json` (clip id and the rough loop region), then run `python3 music/src/process.py <folder>`.

## In the game (27 tracks)

| ID | Track | Plays during | Mood | Type | Suno |
| --- | --- | --- | --- | --- | --- |
| O1 | Te Kore and Te Pō | Opening: Te Pō | `o1` | one-shot, 88 s | [take](https://suno.com/song/d6c25204-5edf-4cbc-bc5b-e1331fa7af7d) |
| O2 | The Separation | Opening: the separation (hold scene) | `o2` | loop, 42 s | [take](https://suno.com/song/43bed3de-15f5-4b2e-b7a8-0d149850216e) |
| O3 | Te Ao Mārama | Opening: first light | `o3` | one-shot, 44 s | [take](https://suno.com/song/2d5dde74-0bb1-4cef-be70-1a312b9cd47d) |
| M1 | The Journey Map | Journey screen (from pause) | `journey` | loop, 55 s | [take](https://suno.com/song/bf03019a-2e91-4843-ac40-d6c1ca323dfe) |
| H1 | The First Forest | Heaven 1 (Papatūānuku) | `h1` | loop, 87 s | [take](https://suno.com/song/c169098a-9a98-4cff-8491-2c49acbc42fa) |
| H2 | The Living Canopy | Heaven 2 (Rangi 1) | `h2` | loop, 96 s | [take](https://suno.com/song/14110d3a-004c-4f5c-8623-8b89363544a5) |
| H3 | The Islands of Mist | Heaven 3 (Rangi 2) | `h3` | loop, 95 s | [take](https://suno.com/song/222b2025-eb34-4186-b4e9-0b01ab8f4c6b) |
| H4 | The Realm of Storms | Heaven 4 (Rangi 3) | `h4` | loop, 39 s | [take](https://suno.com/song/48c7f238-bc45-40b6-817a-c48fac312c28) |
| H5 | The Still Pool | Heaven 5 (Rangi 4) | `h5` | loop, 110 s | [take](https://suno.com/song/6d688c69-f6a1-4e25-a4b9-f15bc7ffb9d0) |
| H6 | The Moon Heaven | Heaven 6 (Rangi 5) | `h6` | loop, 51 s | [take](https://suno.com/song/506fd6cd-7943-4c30-83e7-fbb900464fc6) |
| H7 | The Star Pathways | Heaven 7 (Rangi 6) | `h7` | loop, 121 s | [take](https://suno.com/song/86eb932d-a457-4900-b98d-d306c2745a53) |
| H8 | Tahu-nui-a-Rangi | Heaven 8 (Rangi 7) | `h8` | loop, 37 s | [take](https://suno.com/song/005d4f21-24cf-4341-9027-2441697f07d2) |
| H9 | Where Whiro Takes Hold | Heaven 9 (Rangi 8) | `h9` | loop, 51 s | [take](https://suno.com/song/6abfcba7-8bbc-4d0d-ba6b-f293bd7fdfd6) |
| H10 | The Broken Heavens | Heaven 10 (Rangi 9) | `h10` | loop, 103 s | [take](https://suno.com/song/ded3809c-ca7e-48c4-9b06-ad6ced305e84) |
| H11 | The War of Light and Darkness | Heaven 11 (Rangi 10) | `h11` | loop, 98 s | [take](https://suno.com/song/e1a94a86-c981-4223-8254-bd8e16f9cee8) |
| H12 | The Golden Summit | Heaven 12 (Rangi 11) | `h12` | loop, 45 s | [take](https://suno.com/song/8daeba09-fa8c-4627-89ff-3e8b7eb059f3) |
| H13 | Toi-o-ngā-Rangi | Heaven 13 (Rangi 12) | `h13` | loop, 94 s | [take](https://suno.com/song/e3b4b9be-b7ea-4c26-8a18-97c83ebd923c) |
| G1 | Guardian Ngārara | Ngārara fight | `boss` | loop, 61 s | [take](https://suno.com/song/2b8bd79e-1551-4a69-b7d6-c68f3be43663) |
| G2 | The Pouākai | Pouākai fight | `boss4` | loop, 80 s | [take](https://suno.com/song/0e7a0818-ef74-4481-b7d1-1e026b03b7f5) |
| G3 | Keeper of the Moon Gate | Moon Gate fight | `boss2` | loop, 50 s | [take](https://suno.com/song/d4c48e5f-5fd7-4689-b827-36a52326a2e1) |
| G4 | The Hollow Host | Hollow Host fight | `boss5` | loop, 35 s | [take](https://suno.com/song/b39426e4-4c9a-4add-8bd0-4ce7b5a0e809) |
| G5 | Whiro's Shadow Champion | Champion fight | `boss3` | loop, 81 s | [take](https://suno.com/song/1d06674f-9c16-461e-9312-e9b2455e2d27) |
| G6 | Shadow Tāne | Shadow Tāne fight | `boss6` | loop, 70 s | [take](https://suno.com/song/7522df0f-3edc-486c-b9bb-69885fcdd298) |
| W1 | Whiro: The Elder Brother | Whiro, phase 1 | `final` | loop, 57 s | [take](https://suno.com/song/ae242d95-5c0a-4d27-81c8-0fdb784bbe5d) |
| W2 | Whiro: Darkness Rises | Whiro, phases 2–3 | `final2` | loop, 29 s | [take](https://suno.com/song/3c1e731e-a7fc-49e6-b7d6-cadacd76a989) |
| W3 | Whiro: The Light Returns | Whiro, from Te Ao Mārama on | `final3` | loop, 60 s | [take](https://suno.com/song/0b8469b0-9e8a-4773-8bb0-49ef53611186) |
| E1 | Ngā Kete Come Home | Ending cinematic, then the credits song | `e1` | one-shot, 119 s | [take](https://suno.com/song/d99a4415-515b-4d4b-9d55-57cab473f5ca) |

## Made, not yet in the game (11 tracks)

These are in the Suno workspace. The game keeps its synth versions until they are downloaded, since Suno's download allowance ran out (it renews 16 December). Each one has two takes to choose from.

| ID | Track | Suno |
| --- | --- | --- |
| L1 | Heaven Complete | [take 1](https://suno.com/song/7e8d1734-ebe0-40ac-b600-b87ee3f252c4) · [take 2](https://suno.com/song/cf2f336d-a875-4f5e-b664-8dc82948f25f) |
| L2 | Side Trial | [take 1](https://suno.com/song/d9b43e30-ce87-4888-8bcf-60a87e7f67ab) · [take 2](https://suno.com/song/61db3f72-d4f6-4252-8779-a48a2ca27d15) |
| L3 | Guardian Rush | [take 1](https://suno.com/song/47763d74-9720-4ca0-bffc-fa1a33e4a346) · [take 2](https://suno.com/song/7c5298f9-644c-483c-b003-ea84f39bce43) |
| L4 | Whiro's Breath | [take 1](https://suno.com/song/d35e4aad-2253-4252-9bb4-90cafb41ec60) · [take 2](https://suno.com/song/57b2625f-11ca-48d9-9eb6-c3f9d12f287a) |
| S1 | The Climb | [take 1](https://suno.com/song/df12b3fd-f456-4a6b-920e-370960896758) · [take 2](https://suno.com/song/a53817ba-b0bc-4151-9ccf-33556aa917ca) |
| S2 | A New Gift | [take 1](https://suno.com/song/b4c7ca55-1e69-40a2-b50c-0b789c523d9b) · [take 2](https://suno.com/song/7ffab2e3-885e-4c5c-b565-82c866a51e0d) |
| S3 | A Carving Speaks | [take 1](https://suno.com/song/4d26c918-0617-45da-8d7b-0c3d7c25cd30) · [take 2](https://suno.com/song/120e8491-f930-49b1-b066-10a07e6dcf94) |
| S4 | A Guardian Waits | [take 1](https://suno.com/song/4badb9dd-5c8d-455d-a3af-9c0547801b5e) · [take 2](https://suno.com/song/eaf1ffdd-a2d6-4f98-a3b4-91e014586673) |
| S5 | The Way Opens | [take 1](https://suno.com/song/b53e1704-b6af-47c2-a6da-a042c53188c9) · [take 2](https://suno.com/song/45e6388a-6c35-4ad4-90da-f71c6ac0bed2) |
| S6 | Tāne Rises Again | [take 1](https://suno.com/song/30953bcd-f229-4e0b-9ab0-959894813ac3) · [take 2](https://suno.com/song/6c5af8e8-df24-4558-9f7e-575e06856cde) |
| S7 | Trial Won | [take 1](https://suno.com/song/21d87da0-6944-48da-8bc7-78955310471a) · [take 2](https://suno.com/song/f2459f52-8de7-43ee-9609-6fcf65fc54b1) |

## Takes worth redoing

Suno's own listening check rated most takes 4–5 out of 5 for the brief. These were weaker:

- **H6 The Moon Heaven:** no real 6/8 sway, and it lands in G minor. The loop uses its calmer first minute.
- **H2 The Living Canopy:** pleasant, but missing the poi-like swish, and it reads more East Asian than Māori. It is the weakest fit of the heavens.
- **G5 Whiro's Shadow Champion:** has a chanting choir the brief didn't ask for.
