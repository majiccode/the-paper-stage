# The Paper Stage

A WebGL cardboard puppet theatre with Verlet puppets, visible strings, scenery layers, and JSON-scripted shows. No build step or external libraries are required.

## Run

```sh
npm run dev
```

Open `http://127.0.0.1:4173/`. To choose another port, use `PORT=4180 npm run dev`.

## Presentation links

Visit **`/shows`** for the theatre programme: eight illustrated show cards with running times and direct presentation links. The page also links to the interactive studio.

Open a show with no controls and an edge-to-edge stage:

- `/?show=starwars` or `/show=starwars` — A Spark of Rebellion.
- `/?show=rescue` — A Paper Galaxy.
- `/?show=demo` — the original show.
- `/?show=amy` or `/?show=valerie` — Amy Winehouse, live at the Paper Soul Club.
- `/?show=rocketman` — Elton John, Rocket Man, a cosmic paper revue.
- `/?show=jacko` (also `billiejean`, `billyjean`, or `jackson`) — Michael Jackson, Billie Jean, in Chicago after midnight.
- `/?show=madonna` (also `monalisa`) — Mona Lisa comes to life singing Like a Virgin.
- `/?show=starwars/spotlight.json` — a specific file under `scripts/`.

Presentation mode hides all UI, disables puppet manipulation, crops the stage to cover the viewport without borders, and plays once through the final curtain close even if the script normally loops. Query links also work on static hosting; `/show=...` links require the included server's route or an equivalent hosting rewrite. The normal Fullscreen button uses the same borderless stage framing. Browser-native fullscreen still requires a user gesture; URL presentation already fills the browser viewport.

On arrival, presentation mode immediately shows a closed velvet curtain with **Waiting for performance**. This remains visible for at least five seconds and until the script, cast, scenery, fonts, and first stage render are ready. Controls remain hidden throughout startup. If preparation fails, the curtain stays closed with a performance-unavailable message.

Audio is enabled automatically on arrival, with no sound prompt. If the browser blocks autoplay, the first click/tap or keypress silently retries audio. MP3 music is decoded and played through the Web Audio context, so delayed music cues also work on mobile browsers. Presentation controls remain hidden.

On phones, presentation mode fits the full stage in both portrait and landscape instead of cropping the sides. Portrait leaves space around the wide theatre; landscape gives the larger view. Framing follows the visual viewport when rotating or when browser bars change height.

## Write a show

The show selector defaults to **Amy Winehouse — Valerie**. **Star Wars — A Spark of Rebellion**, **Star Wars — A Paper Galaxy**, and **The Paper Stage — Original Show** are also available.

### Star Wars — A Spark of Rebellion

`scripts/starwars/spotlight.json` is a six-scene, fast-paced original adventure: a Tatooine ambush, detention-block rescue, hangar crossfire, reactor sabotage, Luke–Vader showdown and full-company curtain call. Including all curtain transitions, it runs approximately **172.5 seconds (2:52.5)**. The included `assets/starwars.mp3` is about 186 seconds; the show stops playback at its final curtain to stay under three minutes.

Top-level `music` plays one continuous soundtrack across scenes and scene transitions. Restarting the whole show restarts the track; normal scene changes keep it playing. The play uses the MP3 instead of synthesized background themes. Blaster, saber and applause effects remain locally generated.

The expanded cast includes Luke, Vader, Leia, Han, Chewbacca, Stormtroopers, Obi-Wan, Yoda, R2-D2, C-3PO, Boba Fett and the Emperor. All are available in the cast library and show editor. Portraits now have distinct hair, face, helmet, armor and droid features; Stormtroopers have segmented white armor, Fett has a T-visor and rangefinder, and the droids have blue/silver and gold mechanical artwork. See `src/actors/starwars/portraits.js` and `ensemble.js`.

`shoot` aims the carrying arm at actor `to` and fires visible travelling bolts; `interval` controls firing cadence and `crouch: true` fires from cover. Bolts flash at impact and are reflected away from lightsaber-equipped targets. `charge` is an aggressive run with a raised saber. `duel` now adds rapid swings, lunges, moving footwork and optional `acrobatic: true` leaps/crouches; `tempo` and `phase` control attack rhythm. Scripted runs, jumps, charges, retreats and renewed exchanges break up the Luke–Vader battle. Blade intersections still produce contact flashes and clash sounds. Combat is choreographed paper-theatre action, not a damage simulation.

New layered settings `hangar`, `reactor` and `throne` supplement Tatooine, Death Star and Endor. All twelve principal cast members run on from both wings for the finale, wave, bow/curtsy, and celebrate before the blackout and final curtain.

### Ships and planets on sticks

Reusable `cutout` characters `falcon`, `tieFighter`, `xwing`, `starDestroyer`, `deathStar`, `tatooinePlanet` and `endorPlanet` have their own paper artwork and visible wooden support sticks. They default to `stickOnly: true` (without overhead marionette strings), with suitable sizes and heights. They are available in the cast library and Show editor; cutout height and width and action destination Y are editable there.

The adventure includes a Falcon departure above Tatooine, a Falcon/TIE pursuit above the hangar firefight, an X-wing reactor-escape flyover, a Star Destroyer throne-room pass, planet globes and a Falcon salute over the curtain call. Flight cues fit inside the existing scene durations, keeping the full show at 172.5 seconds.

```json
{
  "name": "Falcon flyover", "character": "falcon",
  "x": -9, "y": 4.5, "z": 0.5, "startHidden": true,
  "actions": [{ "at": 5, "duration": 6, "action": "flyTo", "x": 9, "y": 4.7 }]
}
```

`flyTo` reveals a hidden cutout and holds its destination. For a slowly moving planet, start it on stage and give a long `flyTo` cue with `angle: 0`. Ship/planet artwork is in `src/actors/starwars/spacecutouts.js`.

### Amy Winehouse — Valerie

`scripts/amy/valerie.json` defines a 270-second soul-club performance. Amy walks from stage left to the microphone over five seconds, waves for two seconds, bows for two seconds, then settles beside the stand. Music and the supporting cast start at scene time 10 seconds. After the MP3 finishes, all seven actors move to the front, wave, bow, curtsy and wave again; the lights fade at 267 seconds before the curtain closes. The show features two backing dancers, a warm 3.4-unit spotlight (twice the previous 1.7-unit special), and a subtle background wash. Five scenery depths create a 1920s-inspired soul revue with velvet, a bulb-lined marquee, gold Art Deco portals and sconces, drum/keyboard backline, piano, saxophone, music stands, side drapes and foreground monitors. Her reference-inspired paper likeness has textured swept beehive hair, a red flower, hazel almond-shaped eyes, arched brows, bold winged eyeliner, fuller lips, hoop earrings, tattoos, a fitted dress, bare legs, red heels, and `headScale: 2`.

The `sing` action adds hip/shoulder sway, alternating knee bends, head movement and an animated singing mouth while the right hand rocks the 1920s ring microphone stand around its floor base and follows its moving grip. The left hand carries a drink. `heldBy` connects a floor-standing prop to its performer; `carriedBy` attaches a prop to its specified `hand`.

Amy’s choreography changes across five sixteen-beat phrases, including slower sways, deeper knee bends, crouches, dips and a small drink toast. Seeded, overlapping movement frequencies vary the drink hand and sway without changing the performance on every replay. During crouches her microphone hand slides down the stand.

### Elton John — Rocket Man

`scripts/rocketmen/rocketman.json` stages the complete `assets/rocketman.mp3` (282.11 seconds), starting immediately at scene time 0 when the curtain finishes opening. The 293-second scene ends with a company bow and blackout before the curtain closes. Select **Elton John — Rocket Man** or open `/?show=rocketman` (also `/?show=rocketmen/rocketman.json`).

Elton's enlarged `headScale: 2` portrait has auburn swept hair, blue rhinestone glasses and an ivory-and-gold star suit. Artwork lives in `src/actors/rocketman/eltonjohn.js`. He sits on a padded bench at the left-hand keyboard of a compact, side-on raised-lid grand piano with a boom microphone, plays the keys with both hands and works the sustain pedal. `playKeys` accepts `seated`, `upperBodyLift`, `keysX`, `keysY`, `keysSpread`, and optional `vocals: true` with scene-relative `vocalCues: [{ at, until }]` for singing while playing.

Five scenery depths provide a star cloth, painted nebula ribbons, Earth/Saturn orbital flats, a cratered lunar horizon with launch gantries, and silver-star wings. Ruby and Pearl sing backing vocals beside a drummer, bassist and guitarist. Four additional marionettes make thirteen timed crossings carrying oversized wooden-stick rocket, Earth, ringed-planet and spaceman cutouts; `carryHigh: true` raises the carrying arm during walking entrances and exits, and prop `carryOffsetY` places its artwork above the gripping hand. Scenery and prop artwork are in `src/scene/scenery/rocketman.js` and `src/scene/props/rocketman.js`.

The 49 lyric boards preserve the supplied transcription in `assets/lyrics/rocketman.txt`, including its recognition errors, and use its segment/word timestamps. Audio-clock synchronization keeps the boards, singing and parade aligned with the recording. The long opening segment and two repeated outro segments are split into shorter boards using word boundaries.

### Michael Jackson — Billie Jean

`scripts/jacko/billyjean.json` stages the complete 295.83-second recording in a 307-second scene (5:11 including curtains). Five alternating-wing scenery flats create Chicago in 1927: a midnight skyline, brick hotel and fire escape, speakeasy and elevated railway, Art Deco velvet portals, and street-lamp/railing foreground. A standing mirror sits at centre stage, with a fringed standing lamp and telephone/candle table to either side.

The music begins under an empty centre special. Jacko enters from the left at 4 seconds, waits on the left, and the stage blacks out at 9 seconds. His followspot snaps on at 11 seconds; he walks to centre, then moonwalks backwards at 16 seconds. Beat-locked choreography at 117 BPM develops through kicks, shoulder/chest isolations, step-touches, spins, toe stands and repeated moonwalks, with fedora tips, sweeps and airborne spinning toss/catches. A final bow, hat salute, applause and blackout follow the recording.

Reusable actor `jacko` has a custom curly-haired Michael Jackson portrait, sequined black jacket over an ivory shirt, cropped trousers, white socks, black loafers and one glitter glove. The fedora is an independently animated actor accessory. `jacksonDance` accepts `routine: "step" | "kick" | "isolate" | "spin" | "toe" | "slide"`; omitting it cycles phrases. `moonwalk` accepts destination `x` and optional `facing`. `hatWork` accepts `routine: "tip" | "sweep" | "toss"`. All accept `tempo` and timed `vocalCues`. The scene’s `lyrics` path loads the supplied timestamped transcription into lyric boards and vocal cues when the show is loaded; its text is preserved. Artwork lives in `src/actors/jacko.js`, `src/scene/scenery/chicago.js` and `src/scene/props/chicago.js`.

### Madonna — Mona Lisa Comes to Life

`scripts/madonna/madonna.json` places the supplied Mona Lisa photograph in a gilded cardboard frame, suspended on two strings. The painting lowers from above the stage over six seconds and settles for two seconds under a followspot. At scene time 8, the complete 229.63-second `assets/madonna.mp3` begins. The `livingPortrait` action gently awakens the face: singing lips, teeth/tongue detail, periodic blinks, gaze shifts and eyebrow expressions are composited into the original image. Vocal windows come from `assets/lyrics/madonna.txt`; `lyricBoards: false` keeps the painting unobstructed. The portrait returns to its original smile as the recording ends, followed by a blackout and curtain close. Total running time including curtains is approximately 4:04.

The photograph is bundled as `assets/monalisa.jpg`, downloaded from https://cdn.mos.cms.futurecdn.net/44kXT82VEHfqTG6uQ9kHVh.jpg. Portrait artwork and animation live in `src/actors/monalisa.js`; three scenery depths create a midnight gallery with wall panels, gilded columns, sconces, burgundy drapes and velvet ropes. Reusable cutout actor `monalisa` is available in the cast library and editor. `livingPortrait` accepts scene-relative `vocalCues: [{ at, until }]`; it holds the suspended painting and fades facial animation back to the original image at the action end. Portrait animation follows the scene clock and freezes when paused.

### Reusable soul-revue cast

The backing dancers and four supporting musicians are regular marionettes, available to any show. Select their `character` and action in the scene’s `actors` array:

| Character | Performance action | Instrument prop |
| --- | --- | --- |
| `soulDancer` | `soulDance` | — |
| `soulDancerRuby` / `soulDancerPearl` | `soulDance` | — |
| `soulDrummer` | `playDrums` | `drumKit` |
| `soulBassist` | `playBass` | `doubleBass` |
| `soulGuitarist` | `playGuitar` | `guitar` |
| `soulKeyboardist` | `playKeys` | `stageKeyboard` |

Musicians have distinct paper faces and revue suits. Their actions animate drumsticks, alternating drum hits, bass plucking/fretting, guitar strumming and keyboard playing. All actions accept `at`, `duration` and `tempo`. Set the action’s `prop` to its instrument name, and use instrument `heldBy` to associate it with the musician while leaving it positioned on stage. Dancers with matching `at`, `tempo` and `phase` perform in sync. Ruby has a dark curled bob, warm skin, teal fringe dress and gold trim; Pearl has a copper updo, lighter skin, plum fringe dress and pearl-toned jewelry. Their eight smoothly blended routines include step-touches, knee lifts, side kicks, low sweeps, overhead waves and dips. Shared left/right travel preserves their spacing; `partnerSide: -1` and `1` add mirrored movement during selected phrases. Their actions begin with music, after Amy’s entrance.

```json
{
  "props": [
    { "name": "House bass", "type": "doubleBass", "x": -2.6, "z": 0.2, "heldBy": "Bassist" }
  ],
  "actors": [
    { "name": "Bassist", "character": "soulBassist", "x": -3, "z": 0, "actions": [
      { "at": 0, "duration": 60, "action": "playBass", "prop": "House bass", "tempo": 106 }
    ] },
    { "name": "Dancer A", "character": "soulDancerRuby", "x": 2, "z": 1, "actions": [
      { "at": 0, "duration": 60, "action": "soulDance", "tempo": 106, "phase": 0 }
    ] },
    { "name": "Dancer B", "character": "soulDancerPearl", "x": 3.6, "z": 1, "actions": [
      { "at": 0, "duration": 60, "action": "soulDance", "tempo": 106, "phase": 0 }
    ] }
  ]
}
```

Reusable musician artwork is in `src/actors/soulband.js`; instrument artwork is in `src/scene/props/instruments.js`.

The soundtrack is included as **`assets/valerie.mp3`**, referenced by `music.src: "assets/valerie.mp3"`. Relative audio paths resolve from the application root, so they work both locally and under a GitHub Pages repository path. The included server supports byte-range requests. `music.at: 10` delays the track until Amy has completed her entrance and greeting. Music pauses with the performance. Click **Enable audio** in the controls, or click the stage in presentation mode to unlock browser audio.

Use **Background audio file** to choose another local MP3, or **Use show audio** to restore the scripted soundtrack. The file selection lasts for the current browser session and applies to subsequent shows. File URLs remain configurable through `music.src`. Include the `assets/` folder when publishing the project to static hosting.

All supplied lyrics are stored in scene `dialogue` cues, with `dialogueActor: "Amy Winehouse"`, and displayed on speech boards lowered and raised on two strings above her enlarged head. `sungAt` and `sungUntil` specify vocal times in the bundled MP3; the board begins lowering `drop` seconds before `sungAt` and begins retracting at `sungUntil`. Timings were derived from local Whisper word transcription with additional passes over repeated choruses. Singing recognition is imperfect, so individual boundaries remain editable; supplied lyric text is preserved. Mouth movement is stylized rather than phoneme-level lip sync.

`music.sync: true` uses the audio element’s playback clock plus `music.at` for scene cues and speech-board progress, including buffering and late audio enablement. `sungAt` and `sungUntil` remain relative to the MP3’s start; the director adds `music.at` automatically. Ordinary action and lighting `at` times remain relative to the scene. Without enabled/available audio, the show uses its regular scene clock. Once the track ends, the scene clock continues through the final fade and curtain. Other shows keep their usual timeline behavior.

To find timestamps for another track, install `faster-whisper` and `av`, then run:

```sh
python3 transcribe_lyrics.py assets/valerie.mp3 --out /tmp/valerie-words.json --prompt "Amy Winehouse singing Valerie"
python3 transcribe_lyrics.py assets/valerie.mp3 --out /tmp/valerie-chorus.json --start 130 --end 137 --prompt "Valerie"
```

The first run downloads the `small.en` model. Output includes segment and word start/end times and word confidence. Use those times to update `sungAt`/`sungUntil`; repeated refrains can benefit from short-clip passes.

Amy uses pronounced hip sway, alternating knee bends and heel lifts. The two backing dancers stand together and share a `soulDance` action, `tempo` and `phase` for synchronized eight-beat sequences of step-touches, knee lifts, low side sweeps and overhead arm waves. Character artwork lives in `src/actors/amy.js`, scenery in `src/scene/scenery/soulclub.js`, and props in `src/scene/props/soul.js`.

Edit `scripts/starwars/rescue.json` or `scripts/demo.json` and reload the page.

## Scripted lighting

Edit `scripts/starwars/spotlight.json` for the lighting demonstration. Each scene has an initial `lighting` state and timed `lightingCues`, using the same scene clock as actor actions. Omitted lighting defaults to a full white wash.

```json
{
  "lighting": { "mode": "blackout" },
  "lightingCues": [
    {
      "at": 2,
      "duration": 1.5,
      "mode": "spots",
      "ambient": 0,
      "spots": [
        {
          "id": "vader-special",
          "actor": "Darth Vader",
          "color": "#a6c7ff",
          "intensity": 1,
          "radius": 1.7,
          "softness": 0.4,
          "shadow": 0.85,
          "position": { "x": -1.5, "y": 4, "z": 8 }
        }
      ]
    },
    { "at": 10, "duration": 2, "mode": "blackout" },
    { "at": 15, "duration": 2.5, "mode": "full", "color": "#c8ddff", "intensity": 0.8 },
    { "at": 23, "duration": 0.16, "mode": "flash", "color": "#ffffff", "intensity": 0.9 }
  ]
}
```

- `blackout` fades the stage, scenery, actors, props, and footlights into darkness. The theatre frame and curtains remain visible.
- `full` provides a coloured stage wash. `intensity` or `ambient` controls brightness from 0 to 1.
- `spots` replaces the current spotlight set. List several spots to light different actors. Stable `id` values allow the same spot to fade and change colour/size between cues. Spots removed by a cue fade out.
- `actor` makes a spotlight follow that actor and disappear when they leave. Alternatively, use spot `x`, `y`, and `z` for a fixed target.
- `radius` is in stage units; `softness` ranges from 0.01 to 0.95. `color` is a six-digit hex colour. `position` is the physical lamp location used for projected shadows.
- `shadow` ranges from 0 (off) to 1. Puppet and prop silhouettes are projected from each lamp onto the stage floor and visible scenery flats, clipped to the receiving surface. This is paper-card projected shadowing, matching the theatre's 2D construction.
- `duration` is fade time for wash/spot/blackout cues, and pulse length for `flash` cues. Zero-duration fades are immediate.
- Lighting fades and flashes freeze when the show is paused.

### Lightsaber contact

Actors carrying lightsabers can use `{ "action": "duel", "to": "Luke", "duration": 10, "tempo": 1.3 }`. Give both duelists matching start times and tempo, place them roughly 1.8 stage units apart, and use similar depths. The action moves the sword arm and blade angle through attack/block cycles.

Actual blade-segment intersections trigger brief blue-white stage flashes and a glow at the contact point. A separation/debounce check prevents a continuously touching pair from flashing every frame. Manual `flash` cues are also available for other effects.

## Dialogue and audio

`src/scene/dialogue.js` draws large paper dialogue cards suspended on two strings. They drop above their actor's head, remain readable, then retract quickly. Cards follow the actor, respect their lighting and visibility, and freeze with the show.

```json
{
  "dialogue": [
    { "at": 4, "actor": "Darth Vader", "text": "Your escape ends here.", "duration": 3.5, "drop": 0.45, "pull": 0.2 }
  ],
  "music": { "theme": "imperial", "tempo": 92, "volume": 0.3 },
  "soundCues": [
    { "at": 2.5, "effect": "vaderBreath", "duration": 1.2, "volume": 0.6 },
    { "at": 4.5, "effect": "saberIgnite", "duration": 0.8, "volume": 0.5 }
  ]
}
```

Dialogue can also be placed in an actor's `dialogue` array; the actor name is then inferred. `duration` includes drop and pull times. A new line replaces that actor's current card. Dialogue is displayed text, not recorded character voices.

The included Star Wars play has original dialogue for all five characters and an **original synthesized space-adventure score**, not the film soundtrack. Themes `imperial` and `rebel` provide darker and brighter arrangements. Music and effects are generated locally using Web Audio in `src/audio/sound.js`.

Effects: `saberIgnite`, `saberHum`, `saberClash`, `saberSwing`, `blaster`, `vaderBreath`, `chewbacca`, `door`, and `applause`. Blade contact automatically plays `saberClash` alongside the lighting flash.

To use an audio file, specify `music: { "src": "/audio/your-score.mp3", "volume": 0.35, "loop": true }`, or a sound cue with `src` instead of `effect`. Files must be supplied at those URLs. In the normal UI, click **Enable audio**, then use mute and volume controls. Audio pauses with the show and stops when a scene/show is replaced or the show ends.

### Asset organization

```text
src/actors/starwars/
  luke.js, vader.js, chewbacca.js, han.js, leia.js
  shared.js     Shared paper-puppet drawing helpers
  index.js      Cast texture registry
src/scene/scenery/starwars/
  tatooine.js, deathstar.js, endor.js
  shared.js     Canvas flat helpers
  index.js      Scenery registry
src/scene/props/starwars/
  lightsaber.js, blaster.js, plans.js
  index.js      Prop registry and sizes
scripts/starwars/
  rescue.json   Scene timelines
```

Each character has its own costume definition and texture factory. Shared geometry and character details live in `shared.js`. Each location owns its scenery layers in a separate file.

Use actor `character: "luke"`, `"vader"`, `"chewbacca"`, `"han"`, or `"leia"` to select the new artwork. These are all articulated marionettes and support the existing action presets. The original marionette defaults to `"pip"`.

Star Wars props: `lightsaberBlue`, `lightsaberGreen`, `lightsaberRed`, `blaster`, `bowcaster`, and `deathstarPlans`. Set `carriedBy` to an actor's name to equip a prop from the start, with optional `hand: "left"` or `"right"`. Lightsabers are anchored at their hilts and tilt as the puppet gestures. The duel is choreographed using movement, pointing, waving, jumping, and crouching presets.

```json
{
  "title": "A Small Adventure",
  "loop": false,
  "curtain": { "openDuration": 1.5, "closeDuration": 1.3 },
  "scenes": [
    {
      "name": "The Garden",
      "scenery": "storybook",
      "camera": "front",
      "props": [
        { "name": "letter", "type": "letter", "x": 0, "z": 3 }
      ],
      "actors": [
        {
          "name": "Pip",
          "type": "marionette",
          "x": -2,
          "z": 3,
          "facing": "right",
          "actions": [
            { "at": 0, "duration": 2, "action": "wave" },
            { "at": 2.5, "duration": 2, "action": "walkTo", "x": 0 },
            { "at": 5, "duration": 2, "action": "pickUp", "prop": "letter" },
            { "at": 7.5, "duration": 2, "action": "giveTo", "to": "Corvus" }
          ]
        },
        { "name": "Corvus", "type": "cutout", "x": 1, "y": 2.5, "z": 3 }
      ]
    }
  ]
}
```

All times are in seconds. The scene clock begins after the curtain opens. Scenery and cast are prepared behind the closed curtain; when the scene finishes, the curtain closes before the next scene is prepared.

Scene `duration` is optional: it defaults to the last action's end plus a short pause. An explicit duration shorter than the action timeline is extended. Each actor performs one action at a time; a later scheduled action replaces its current action. Actors and props are recreated for each scene.

### Scene and cast settings

- Scenery: `storybook`, `forest`, `village`, `pageant`, `tatooine`, `deathstar`, `endor`, `soulclub`, or `empty`.
- Camera: `front`, `stalls`, `dress`, `upper`, or `balcony`.
- Actor types: `marionette` (limbed puppet) and `cutout` (crow on a stick).
- Actor position: `x` is across the stage, `z` is depth, and cutout `y` is centre height. Larger `z` places the actor in front of more scenery; `z: 3` is a useful starting point.
- Facing: `"left"` or `"right"`. Use `startHidden: true` for an actor awaiting an entrance.
- Props: `letter`, `flower`, `lantern`, `crown`, `book`, `orb`, `key`, and `box`. Optional `width` sets their size; prop `y` is the supporting surface height.
- Curtain timings can also be overridden inside an individual scene.

### Actions

| Group | Presets | Parameters |
| --- | --- | --- |
| Entrances and exits | `enterLeft`, `enterRight`, `exitLeft`, `exitRight` | `speed: "walk"` or `"run"`; entrance `x`/`z` optionally override the actor's home position |
| Travel | `walkTo`, `runTo`, `flyTo` | Destination `x`, `z`; `flyTo` also accepts `y` |
| Posture | `collapse`, `lieDown`, `sitDown`, `crouchDown`, `standUp` | Low postures persist until the next action; use `standUp` to rise |
| Gestures | `nod`, `wave`, `turnLeft`, `turnRight`, `jump`, `talk`, `dance`, `bow`, `curtsy`, `clap`, `cheer`, `shrug` | `wave` accepts `arm: "left"` or `"right"`; `jump` accepts `height` |
| Singing | `sing` | `prop` names a stationary microphone, `hand` selects its gripping hand, `tempo` sets beats/minute, `vocals: false` keeps the sway with a resting mouth |
| Soul choreography | `soulDance` | Matching `at`, `tempo` (beats/minute) and `phase` (beats) synchronize dancers through eight eight-beat patterns and left/right travel; `partnerSide` enables mirrored phrases |
| Attention | `point`, `lookAt` | `to` names another actor; `point` also accepts `direction: "left"`, `"right"`, or `"up"` |
| Interaction | `pickUp`, `giveTo` | `pickUp` accepts `prop` by name, otherwise chooses the nearest available prop; `giveTo` transfers the carried prop to actor `to` |
| Timing | `wait` | Leaves the existing held pose intact |

Every action accepts `at` and `duration`; each preset supplies a default duration if omitted. `flyTo` holds its destination, and low postures hold their final pose, unless `hold: false` is supplied. Gesture variation is seeded by actor identity. Cutouts use bobbing, tilting, and fluttering equivalents for limbed gestures.

## Controls

### Cast library, props, and lighting

The normal director UI lists the scene cast and an **Available actors** library: Pip, Corvus, Amy, Ruby, Pearl, the four soul musicians, Luke, Darth Vader, Princess Leia, Han Solo and Chewbacca. Selecting an actor pauses the script and highlights their stage silhouette with a dashed drag outline. An offstage actor enters from stage left; a character missing from the current scene is added as a new cast member and walks on. Drag or use the existing movement keys to position them, then Play to resume the script.

The **Props** section lists all original, Star Wars and musical props. Choose a type and **Place prop**, select an existing prop, edit X/Y/Z, or drag its highlighted stage card. X is horizontal position, Y is its supporting-surface height and Z is depth. Positioning a carried prop places it on stage. **Remove prop** removes the selected item.

The **Lighting** section provides **Stage on**, **Blackout**, a wash slider and color picker, and **Selected actor on/off** spotlight controls. Manual lighting pauses the script and stays active until **Script lights** restores the current scene’s scripted lighting or another scene loads. Actor-light off removes that actor’s special; stage wash can still illuminate them.

### Show editor

Open **Show editor** in the Show section to build a draft. Create a new show or load the current show (including manually added cast and props), then add/duplicate/remove scenes. Edit scenery, camera, duration, soundtrack URL/start/volume, cast, timed actions, prop positions/carrying, speech boards, and initial lighting/actor spotlights/timed light cues. The advanced JSON field exposes all remaining engine settings.

**Preview show** validates and runs the draft. **Export JSON** downloads a show file; **Import show JSON** loads one. Drafts are saved locally in the current browser. To publish, place the exported JSON under `scripts/`, include its audio assets, and link to `?show=path/to/show.json`. The editor and manual controls are hidden in presentation mode.

The Show section provides pause/play, scene restart, previous/next scenes, a scene selector, and progress. Replay starts the whole show again after it ends.

Pause freezes the show, actors, props, scenery, and curtain. Moving a puppet or changing scenery/curtain enters manual mode and pauses the script timeline. Dragging or using movement keys cancels that actor's current action so it can be manipulated; Play resumes the remaining scheduled cues.

- Drag a puppet to move it.
- Arrow keys: horizontal movement and depth.
- `W` / `S`: lift; `Q` / `E`: pull strings.
- `Tab`: select another actor; `Space`: toggle curtain.
- `1`–`5`: camera positions; `F`: fullscreen; `H`: hide controls.

For browser debugging, `window.theatre` exposes the current `show`, `actors`, `props`, renderer, stage, curtain, and camera rig.
