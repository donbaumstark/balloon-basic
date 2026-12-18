// 5.11.0 Board 1: a side-scrolling balloon-feel sandbox. One balloon, plain blocks.
// Reuses the shared guy drawing (character.js drawKid, two working arms), the shared GUY box/gravity and FEEL walk/bounce numbers (config.js, read only).
// New here: the plain level, the balloon float/follow, the tune panel. No shared file is edited, so My Day is unchanged.
import { GUY, FEEL } from '../js/config.js?v=20261201v5cmg';
import { getSettings } from '../js/settings.js?v=20261201v5cmg';
import { drawKid } from '../js/character.js?v=20261201v5cmg';

// Every number is a dial. The tune panel edits the ones listed in TUNE; they save in localStorage (balloon3.board1.v1). URL ?key=value also overrides.
export const BOARD1 = {
  worldH: 560, groundY: 480, levelW: 3700, viewW: 440,  // view: at least viewW world px wide (phones zoom out to fit)
  run: 280, accel: FEEL.accel, decel: FEEL.decel, turn: FEEL.turn,
  jump: 700, hopHeight: 163, gravity: GUY.gravity,   // 5.11.1 side hop height (the game's own setting is 80, too low for these pipes; dial) jumpCut: 0.45, coyoteMs: 90,
  riseG: FEEL.bounceG,   // the established pop-up: decelerates at this rate and stops at the top of the screen (about 0.8 s up)
  topPad: 18,            // px of sky left above the balloon at the top of its rise
  fallSecs: 6,           // a soft fall from the top to the ground takes about this long
  drag: 2.2,             // air drag (1/s): how quickly it settles into its slow fall after the top (higher = floatier start, less stone)
  sway: 18,              // side-to-side sway while it drifts down (px)
  swayHz: 0.45,          // sway speed (cycles per second)
  follow: 0,             // 5.11.1: auto-follow toward him, off by default (how hard it drifts toward his x, 1/s)
  followMax: 240,        // fastest sideways drift (px/s)
  hitPushPx: 90,         // 5.11.1: a hit on one side of the balloon nudges it the other way at this speed (px/s)
  hDrag: 1.1,            // 5.11.1: horizontal air drag (1/s): it coasts to a stop, then only sways and falls
  carry: 0.35,           // share of his running speed a hit gives the balloon
  reach: 30,             // extra hit reach around his hands and head (px)
  minRise: 140,          // a hit near the top still lifts at least this much (px)
  hitCooldownMs: 220, respawnMs: 700, radius: 22,
  startX: 120,           // the start (a pit or a pop puts him back here)
  popRestarts: true,     // 5.11.1: a balloon pop (or his pit fall) ends the run: "Popped! Starting over", then back to the start. false = the 5.11.0 behavior
  popMsgMs: 1000,        // how long the message shows
  popOnObjects: false,   // 5.11.2: false = the balloon only pops on the ground (or down a pit); on top of a block, pipe, stair or the wall it sits, then slides off. true = 5.11.1 (any landing pops)
  objectRestMs: 250,     // 5.11.2: how long it sits on an object top before it starts sliding off (ms)
  objectSlide: 40,       // 5.11.2: slide-off speed on an object top (px/s)
  objectEdge: 6,         // 5.11.2: how far past the object's edge its center goes before it drops off (px)
  coinsOn: true,         // 5.11.3: collectible coins on Board 1. false (or ?coinsOn=0) = 5.11.2, no coins
  coinRadius: 11,        // 5.11.3: coin half-size (px)
  coinReach: 6,          // 5.11.3: extra pickup reach around his body (px)
  coinBobPx: 3,          // 5.11.3: how far a coin bobs up and down (px)
  coinBobHz: 0.8,        // 5.11.3: coin bob speed (cycles per second)
  coinSkin: 'coin',      // 5.11.3: what a coin looks like: 'coin' now; 'money' draws a green bill with a $ (reskin later)
  coinPopMs: 600,        // 5.11.3: how long the +1 pickup pop shows (ms)
  coinPopRise: 34,       // 5.11.3: how far the +1 floats up (px)
  coinChimeHz: 988,      // 5.11.3: coin chime first note (Hz); the second note is 1.5x
  coinVolume: 0.12,      // 5.11.3: coin chime volume (0-1)
  walkersOn: true,       // 5.11.4: patrolling ground walkers on Board 1. false (or ?walkersOn=0) = 5.11.3, no walkers
  walkerSpeed: 55,       // 5.11.4: walker patrol speed (px/s)
  walkerW: 28,           // 5.11.4: walker width (px)
  walkerH: 26,           // 5.11.4: walker height (px)
  walkerStompBounce: 380,   // 5.11.4: upward speed he gets from stomping a walker (px/s)
  walkerStompBand: 0.5,  // 5.11.4: a stomp needs his feet to come down onto the top part of the walker: within this share of its height below its top
  walkerRestarts: true,  // 5.11.4: running into a walker's side trips him: "Tripped! Starting over" and the run restarts. false = a brief stumble instead
  walkerKnockPx: 220,    // 5.11.4: stumble knockback speed away from the walker when walkerRestarts is off (px/s)
  walkerStumbleMs: 350,  // 5.11.4: how long the stumble knockback holds, and walkers can't trip him again (ms)
  walkerSkin: 'walker',  // 5.11.4: what a walker looks like: 'walker' now; 'stool' draws a wooden hallway step stool (reskin later)
  walkerSquashMs: 260,   // 5.11.4: how long a stomped walker shows squashed before it is gone (ms)
  walkerStepHz: 5,       // 5.11.4: foot wobble speed while it walks (steps per second)
  walkerFxMs: 300,       // 5.11.4: how long the stomp pop effect shows (ms)
  walkerThumpHz: 160,    // 5.11.4: stomp thump start pitch (Hz); it drops to half
  walkerVolume: 0.18,    // 5.11.4: stomp thump volume (0-1)
  walkerTripText: 'Tripped! Starting over',   // 5.11.4: message on a side trip
  flagOn: true,          // 5.11.5: finish flag pole near the end of Board 1. false (or ?flagOn=0) = 5.11.4, no flag, no win
  flagX: 3560,           // 5.11.5: flag pole center x (after the stairs and the last walker, before the end wall at 3660)
  flagPoleH: 300,        // 5.11.5: flag pole height above the ground (px)
  flagPoleW: 6,          // 5.11.5: flag pole width (px)
  flagBannerW: 46,       // 5.11.5: banner width, hanging to the right of the pole (px)
  flagBannerH: 32,       // 5.11.5: banner height (px)
  flagWaveHz: 1.2,       // 5.11.5: banner wave speed (cycles per second)
  flagWavePx: 3,         // 5.11.5: banner wave size (px)
  flagReach: 16,         // 5.11.5: extra reach around the pole for his body to touch it (px)
  flagRequireBalloon: true,   // 5.11.5: the flag only clears the board while the balloon is still up
  flagDropMs: 700,       // 5.11.5: how long the banner takes to slide down the pole on a clear (ms)
  flagSkin: 'flag',      // 5.11.5: what the finish looks like: 'flag' now; 'door' draws a front door (end of day) (reskin later)
  flagFanfareHz: 523,    // 5.11.5: fanfare first note (Hz); the other notes are 1.25x, 1.5x and 2x
  flagVolume: 0.16,      // 5.11.5: fanfare volume (0-1)
  flagAgainDelayMs: 600, // 5.11.5: Play Again ignores taps and keys for this long after the clear, so the touch that reached the flag doesn't restart (ms)
  flagCelebrateRise: 160,   // 5.11.5: during the win screen the balloon floats back up when it sinks this close to the ground (px)
  flagClearText: 'Board 1 Clear!',   // 5.11.5: win banner title
  unlockGate: true,      // 5.11.6: Board 2 stays locked until Board 1 has been cleared at least once (clears >= 1 in balloon3.board1.wins.v1). false = Board 2 always open. ?unlock=1 opens it for testing
  board2WalkerMul: 1.15, // 5.11.6: Board 2 walkers patrol at walkerSpeed x this (slightly brisker)
  board2LevelW: 4000,    // 5.11.6: Board 2 width (px)
  board2FlagX: 3860,     // 5.11.6: Board 2 flag pole center x (before the end wall at 3960)
  board2Sky: 0x4b3f72,   // 5.11.6: Board 2 palette, a dusk sky
  board2Ground: 0x5e4a52,
  board2Block: 0xc98a5a,
  board2Pipe: 0x3d8f7a,
  board2Stair: 0x7d6470,
  board2Wall: 0x4e3f4a,
  unlockClears: 1,       // 5.11.6: Board 1 clears needed to unlock Board 2
  switcherOn: true,      // 5.11.6: Board 1 / Board 2 switcher in the top bar
  lockedHintMs: 1800,    // 5.11.6: how long the locked-board note shows (ms)
  lockedHintText: 'Clear Board 1 to unlock Board 2',   // 5.11.6: note when tapping locked Board 2
  board1UnlockClearText: 'Board 1 Clear! Board 2 Unlocked!',   // 5.11.6: Board 1 win title on the first clear
  board2ClearText: 'Board 2 Clear!',   // 5.11.6: Board 2 win title
  theme: 'classic',      // 5.11.7: 'classic' = coins, walkers and flag; 'myworld' = green bills, hallway step stools and the front door. Saved in balloon3.board1.theme.v1 when toggled in Tune; ?theme=myworld / ?theme=classic overrides for that load only
  cratesOn: true,        // 5.11.7: pushable crate blocks (a portable step you can push forward or push back later). false (or ?cratesOn=0) = 5.11.6, no crates
  crateSize: 42,         // 5.11.7: crate width and height (px)
  cratePushSpeed: 110,   // 5.11.7: how fast a crate slides while he walks into its side (px/s)
  crateStopAtPit: true,  // 5.11.7: a crate stops at pit edges (and level bounds) so it never falls into a pit
  crateSideSlack: 4,     // 5.11.7: how close his side must be to a crate side to push it (px)
  board3WalkerMul: 1.25, // 5.11.8: Board 3 walkers patrol at walkerSpeed x this (brisker than Board 2)
  board3LevelW: 4200,    // 5.11.8: Board 3 width (px)
  board3FlagX: 4060,     // 5.11.8: Board 3 flag pole center x (before the end wall at 4160)
  board3Sky: 0xe8894a,   // 5.11.8: Board 3 palette, a warm sunset / amber sky
  board3Ground: 0x6e4636,
  board3Block: 0xd9a05b,
  board3Pipe: 0x8a4f7d,
  board3Stair: 0x9c6a4a,
  board3Wall: 0x5e3a30,
  board2UnlockClearText: 'Board 2 Clear! Board 3 Unlocked!',   // 5.11.8: Board 2 win title on the first clear
  board3ClearText: 'Board 3 Clear!',   // 5.11.8: Board 3 win title
  lockedHint3Text: 'Clear Board 2 to unlock Board 3',   // 5.11.8: note when tapping locked Board 3
  hazardsOn: true,       // 5.11.8: dedicated balloon hazards (Board 3 only). false (or ?hazardsOn=0) hides them
  hazardPopsBalloon: true,   // 5.11.8: the balloon pops at once when it touches a hazard (regular object tops stay safe)
  hazardTripsGuy: false, // 5.11.8: false = a balloon-only hazard: he can jump or walk past it without tripping. true (?hazardTripsGuy=1) = touching it trips him
  hazardSkin: 'auto',    // 5.11.8: 'auto' = 'spikes' in Classic, 'cactus' in My World; 'spikes' or 'cactus' forces one look (?hazardSkin=cactus)
  hazardW: 36,           // 5.11.8: hazard width (px)
  hazardH: 26,           // 5.11.8: hazard height above the surface it sits on (px)
  board4WalkerMul: 1.3,  // 5.11.9: Board 4 walkers patrol at walkerSpeed x this
  board4LevelW: 4400,    // 5.11.9: Board 4 width (px)
  board4FlagX: 4260,     // 5.11.9: Board 4 flag pole center x (before the end wall at 4360)
  board4Sky: 0x0d2a3a,   // 5.11.9: Board 4 palette, a starry night / deep teal sky
  board4Ground: 0x1f4a4e,
  board4Block: 0x4f9a96,
  board4Pipe: 0x2f7f8f,
  board4Stair: 0x3b6b72,
  board4Wall: 0x1a3a44,
  board4Mover: 0xc9b27a, // 5.11.9: moving platform color (warm, easy to spot against the night)
  board4Stars: 70,       // 5.11.9: stars drawn per screen width of Board 4 sky (0 = none)
  board3UnlockClearText: 'Board 3 Clear! Board 4 Unlocked!',   // 5.11.9: Board 3 win title on the first clear
  board4ClearText: 'Board 4 Clear!',   // 5.11.9: Board 4 win title
  moversOn: true,        // 5.11.9: moving platforms (Board 4 only). false (or ?moversOn=0) hides them
  moverSpeedMul: 1,      // 5.11.9: moving platform speed multiplier (1 = each mover's own period)
  moverW: 96,            // 5.11.9: moving platform width (px)
  moverH: 18,            // 5.11.9: moving platform thickness (px)
  moverStandSlack: 6,    // 5.11.9: how far his feet may be from a mover top and still count as standing on it (px)
  boardPickerStyle: 'select',
  board4UnlockClearText: 'Board 4 Clear! Board 5 Unlocked!',   // 5.11.10: Board 4 win title on the first clear
  board5ClearText: 'Board 5 Clear!',   // 5.11.10: Board 5 win title
  board5WalkerMul: 1.35, // 5.11.10: Board 5 walkers patrol at walkerSpeed x this
  board5LevelW: 4600,    // 5.11.10: Board 5 width (px)
  board5FlagX: 4460,     // 5.11.10: Board 5 flag pole center x (before the end wall at 4560)
  board5Sky: 0xb9b3d6,   // 5.11.10: Board 5 palette, a misty dawn / lavender-slate sky
  board5Ground: 0x4f5568,
  board5Block: 0x8f8aa8,
  board5Pipe: 0x6f8f9c,
  board5Stair: 0x6b6a80,
  board5Wall: 0x43485a,
  board5Mover: 0xd9a86c, // 5.11.10: Board 5 moving platform color (warm, easy to spot against the dawn)
  board5Mist: 7,         // 5.11.10: soft mist bands drawn per screen width of Board 5 sky (0 = none)
  board5Sun: 0xf6d9b8,   // 5.11.10: pale dawn sun color on Board 5
  updraftsOn: true,      // 5.11.10: fan / vent updrafts (Board 5 only). false (or ?updraftsOn=0) hides them
  updraftLift: 320,      // 5.11.10: upward push inside an updraft column (px/s^2)
  updraftMaxVy: 155,     // 5.11.10: fastest upward speed an updraft gives the balloon (px/s); it never pushes faster than this
  updraftColH: 280,      // 5.11.10: height of the rising air column above the vent (px)
  updraftW: 76,          // 5.11.10: vent width (px)
  updraftSlack: 6,       // 5.11.10: extra width on each side of the vent that still counts as inside the column (px)
  updraftCenter: 1.6,    // 5.11.10: gentle pull toward the column center while inside (1/s)
  updraftSway: 10,       // 5.11.10: gentle side-to-side sway inside the column (px/s)
  updraftSwayHz: 0.6,    // 5.11.10: sway speed inside the column (cycles per second)
  updraftRibbonHz: 0.55, // 5.11.10: how fast the air ribbons rise (cycles per second)
  updraftRibbons: 3,     // 5.11.10: air ribbons per vent
  updraftVentH: 10,      // 5.11.10: floor vent / fan unit height (px)   // 5.11.9: top-bar board picker: 'select' = one compact drop-down that scales to 100 boards; 'buttons' = the 5.11.8 number buttons
  board5UnlockClearText: 'Board 5 Clear! Board 6 Unlocked!',   // 5.11.11: Board 5 win title on the first clear
  board6ClearText: 'Board 6 Clear!',   // 5.11.11: Board 6 win title
  board6WalkerMul: 1.4,  // 5.11.11: Board 6 walkers patrol at walkerSpeed x this
  board6LevelW: 4800,    // 5.11.11: Board 6 width (px)
  board6FlagX: 4660,     // 5.11.11: Board 6 flag pole center x (before the end wall at 4760)
  board6Sky: 0x9fdcb4,   // 5.11.11: Board 6 palette, a crisp forest-glade sky
  board6Ground: 0x2f5d3a, // 5.11.11: emerald-pine ground
  board6Block: 0x6fae6a,
  board6Pipe: 0x2e7d5b,
  board6Stair: 0x4f7a45,
  board6Wall: 0x244a30,
  board6Mover: 0xe0b25a, // 5.11.11: Board 6 moving platform color (warm, easy to spot against the glade)
  board6Pines: 5,        // 5.11.11: distant pine trees drawn per screen width of Board 6 sky (0 = none)
  board6Pine: 0x3f7f55,  // 5.11.11: distant pine color on Board 6
  springsOn: true,       // 5.11.11: spring pads / mini-trampolines (Board 6 only). false (or ?springsOn=0) hides them
  springJumpVy: 1014,    // 5.11.11: upward launch speed for the guy on a spring pad (px/s); about 1.45x his normal hop speed, about 343 px high
  springBalloonVy: 260,  // 5.11.11: upward bounce speed for the balloon off a spring pad (px/s); it never pops on a spring
  springW: 56,           // 5.11.11: spring pad width (px)
  springH: 20,           // 5.11.11: spring pad height above its surface (px); a low pad he walks onto, not a wall
  springBounceMs: 180,   // 5.11.11: length of the pad compression / rebound animation (ms)
  springSlack: 4,        // 5.11.11: extra width on each side of the pad that still counts as touching it (px)
  springLandSlack: 10,   // 5.11.11: how far above the pad top his feet may be when falling onto it and still bounce (px)
  springCooldownMs: 250, // 5.11.11: shortest time between two guy launches from the same pad (ms)
  springBoingHz: 220,    // 5.11.11: spring boing start pitch (Hz); the guy gets a cheerful rising boing, the balloon a softer one
  springVolume: 0.18,    // 5.11.11: spring boing volume
  board6UnlockClearText: 'Board 6 Clear! Board 7 Unlocked!',   // 5.11.12: Board 6 win title on the first clear
  board7ClearText: 'Board 7 Clear!',   // 5.11.12: Board 7 win title
  board7WalkerMul: 1.45, // 5.11.12: Board 7 walkers patrol at walkerSpeed x this
  board7LevelW: 5000,    // 5.11.12: Board 7 width (px)
  board7FlagX: 4860,     // 5.11.12: Board 7 flag pole center x (before the end wall at 4960)
  board7Sky: 0xf2c48d,   // 5.11.12: Board 7 palette, a warm desert-canyon sky
  board7Ground: 0xb5623a, // 5.11.12: terracotta ground
  board7Block: 0xd9905a,
  board7Pipe: 0xa8503a,
  board7Stair: 0xc9784a,
  board7Wall: 0x7e3b26,
  board7Mover: 0x5f8f8a, // 5.11.12: Board 7 moving platform color (cool, easy to spot against the sandstone)
  board7Mesas: 3,        // 5.11.12: distant mesas drawn per screen width of Board 7 sky (0 = none)
  board7Mesa: 0xc9785a,  // 5.11.12: distant mesa silhouette color on Board 7
  board7MesaFar: 0xdca27e, // 5.11.12: farther mesa silhouette color on Board 7
  crumblesOn: true,      // 5.11.12: crumble / drop-away bridges (Board 7 only). false (or ?crumblesOn=0) hides them
  crumbleWarnMs: 550,    // 5.11.12: how long a crumble bridge shakes after he steps on it before it drops away (ms)
  crumbleRespawnMs: 2600, // 5.11.12: how long a dropped crumble bridge stays gone before it pops back (ms)
  crumbleShakePx: 3,     // 5.11.12: horizontal tremor of a shaking crumble bridge (px)
  crumbleShakeHz: 14,    // 5.11.12: tremor cycles per second while shaking
  crumbleW: 96,          // 5.11.12: crumble bridge width (px)
  crumbleH: 18,          // 5.11.12: crumble bridge thickness (px)
  crumbleStandSlack: 6,  // 5.11.12: how close his feet must be to the bridge top to count as standing on it (px)
  crumbleDropPx: 26,     // 5.11.12: how far the pieces fall while dropping away (px, visual only)
  crumblePopMs: 180,     // 5.11.12: pop-back animation length when a bridge respawns (ms)
  crumbleCreakHz: 95,    // 5.11.12: creak / rumble pitch while a bridge shakes (Hz)
  crumbleVolume: 0.12,   // 5.11.12: creak / rumble volume
  board7UnlockClearText: 'Board 7 Clear! Board 8 Unlocked!',   // 5.11.13: Board 7 win title on the first clear
  board8ClearText: 'Board 8 Clear!',   // 5.11.13: Board 8 win title
  board8WalkerMul: 1.5,  // 5.11.13: Board 8 walkers patrol at walkerSpeed x this
  board8LevelW: 5200,    // 5.11.13: Board 8 width (px)
  board8FlagX: 5060,     // 5.11.13: Board 8 flag pole center x (before the end wall at 5160)
  board8Sky: 0xbfe8f7,   // 5.11.13: Board 8 palette, a crisp coastal-breeze ocean-blue sky
  board8Ground: 0xe2c68c, // 5.11.13: warm sand ground
  board8Block: 0xf1dcae,
  board8Pipe: 0x2f86b8,
  board8Stair: 0xd8b878,
  board8Wall: 0x1f5f86,
  board8Mover: 0xf08a5d, // 5.11.13: Board 8 moving platform color (coral, easy to spot against the sand)
  board8Clouds: 4,       // 5.11.13: soft cloud bands drawn per screen width of Board 8 sky (0 = none)
  board8Cloud: 0xffffff, // 5.11.13: soft cloud band color on Board 8
  board8Marks: 2,        // 5.11.13: distant lighthouse / sail silhouettes drawn per screen width of Board 8 sky (0 = none)
  board8Mark: 0x5f9fc4,  // 5.11.13: distant lighthouse and sail silhouette color on Board 8
  windsOn: true,         // 5.11.13: crosswind gust zones (Board 8 only). false (or ?windsOn=0) hides them
  windAccel: 160,        // 5.11.13: horizontal push on the balloon inside a wind zone (px/s^2)
  windMaxVx: 135,        // 5.11.13: fastest sideways drift the wind gives the balloon (px/s); it never pushes faster than this
  windH: 340,            // 5.11.13: height of a wind zone above the ground (px)
  windStreakHz: 1.1,     // 5.11.13: how fast the breeze streaks drift across a zone (cycles per second)
  windStreaks: 6,        // 5.11.13: breeze streaks per wind zone
  windGuyAccel: 0,       // 5.11.13: horizontal push on the guy inside a wind zone (px/s^2); 0 = his controls stay crisp
  board8UnlockClearText: 'Board 8 Clear! Board 9 Unlocked!',   // 5.11.14: Board 8 win title on the first clear
  board9ClearText: 'Board 9 Clear!',   // 5.11.14: Board 9 win title
  board9WalkerMul: 1.55, // 5.11.14: Board 9 walkers patrol at walkerSpeed x this
  board9LevelW: 5400,    // 5.11.14: Board 9 width (px)
  board9FlagX: 5260,     // 5.11.14: Board 9 flag pole center x (before the end wall at 5360)
  board9CheckpointX: 2680, // 5.11.14: Board 9 mid-board checkpoint post x
  board9VentX: 3030,     // 5.11.14: Board 9 middle floor vent x (moved off the checkpoint spot)
  board9Sky: 0xf6c76b,   // 5.11.14: Board 9 palette, a crisp autumn-orchard golden-amber sky
  board9Ground: 0xc98a3c, // 5.11.14: warm orchard-earth ground
  board9Block: 0xe0a85a,
  board9Pipe: 0x6b3a5d,  // 5.11.14: deep-plum pipes
  board9Stair: 0xb8763a,
  board9Wall: 0x4a2540,  // 5.11.14: deep-plum end wall
  board9Mover: 0x8e3b4f, // 5.11.14: Board 9 moving platform color (plum-red, easy to spot against the amber ground)
  board9Hills: 3,        // 5.11.14: distant rolling hills drawn per screen width of Board 9 sky (0 = none)
  board9Hill: 0x7a4a62,  // 5.11.14: distant rolling hill color (deep plum)
  board9HillFar: 0xb07a6a, // 5.11.14: farther rolling hill color
  board9Trees: 3,        // 5.11.14: distant orchard trees drawn per screen width of Board 9 sky (0 = none)
  board9Tree: 0x5e3450,  // 5.11.14: distant orchard tree color
  checkpointsOn: true,   // 5.11.14: mid-board checkpoint posts (Board 9 only). false (or ?checkpointsOn=0) hides them
  checkpointKeepCoins: true, // 5.11.14: respawning at an active checkpoint keeps the coins already collected
  checkpointHitW: 44,    // 5.11.14: activation reach around the checkpoint post (px); he activates it once he reaches post x - half this
  checkpointPostH: 68,   // 5.11.14: checkpoint post height (px)
  checkpointStartOffset: 0, // 5.11.14: balloon respawn x offset from the checkpoint post (px); 0 = floating right above him
  checkpointToastMs: 1200, // 5.11.14: how long the "Checkpoint!" toast shows (ms)
  checkpointToastText: 'Checkpoint!', // 5.11.14: toast text when a checkpoint activates
  checkpointSparkles: 14, // 5.11.14: golden sparkles burst when a checkpoint activates
  checkpointSparkleMs: 700, // 5.11.14: sparkle burst length (ms)
  checkpointChimeHz: 1175, // 5.11.14: checkpoint chime first note (Hz)
  checkpointVolume: 0.12, // 5.11.14: checkpoint chime volume (0-1)
  checkpointRaiseMs: 350, // 5.11.14: pennant raise / mailbox flag flip animation length (ms)
  board9UnlockClearText: 'Board 9 Clear! Board 10 Unlocked!', // 5.11.15: Board 9 win title on the first clear
  board10ClearText: 'Board 10 Clear!', // 5.11.15: Board 10 win title
  board10WalkerMul: 1.6, // 5.11.15: Board 10 walkers patrol at walkerSpeed x this
  board10LevelW: 5600,   // 5.11.15: Board 10 width (px)
  board10FlagX: 5460,    // 5.11.15: Board 10 flag pole center x (before the end wall at 5560)
  board10CheckpointX: 2680, // 5.11.15: Board 10 mid-board checkpoint post x
  board10KeyX: 1870,     // 5.11.15: Board 10 key x (centered above high bonus ledge 2, reached via spring 2)
  board10KeyY: 192,      // 5.11.15: Board 10 key y (30 px above ledge 2 top at 222)
  board10GateX: 5240,    // 5.11.15: Board 10 locked gate center x (220 px before the flag, on open ground)
  board10Sky: 0xc5daec,  // 5.11.15: Board 10 winter-snow palette, pale blue-gray sky
  board10Ground: 0xe6eff7, // 5.11.15: snowy ground
  board10Block: 0xb0c8de, // 5.11.15: frosted ice-slate blocks
  board10Pipe: 0x3b688a, // 5.11.15: winter-steel blue pipes
  board10Stair: 0xc4d8ea, // 5.11.15: icy stone stairs
  board10Wall: 0x26445c, // 5.11.15: deep evergreen-slate end wall
  board10Mover: 0xc94a4a, // 5.11.15: winter berry-red moving platforms
  board10Pines: 5,       // 5.11.15: distant snowy pines drawn per screen width of Board 10 sky (0 = none)
  board10Pine: 0x3b6358, // 5.11.15: distant snowy pine color
  board10SnowCap: 0xf4f9fd, // 5.11.15: snow cap color on distant pines
  board10Snow: 36,       // 5.11.15: light falling snow flecks on screen (0 = none)
  board10SnowSpeed: 28,  // 5.11.15: falling snow speed (px/s)
  board10SnowColor: 0xffffff, // 5.11.15: falling snow fleck color
  keysOn: true,          // 5.11.15: key and locked gate (Board 10 only). false (or ?keysOn=0) removes both
  keyBobPx: 5,           // 5.11.15: vertical bob amplitude of the floating key (px)
  keyBobHz: 1.8,         // 5.11.15: key bob cycles per second
  keyHitR: 24,           // 5.11.15: pickup reach radius around the key (px)
  keyToastText: 'Got the key!', // 5.11.15: toast text on key pickup
  keyToastMs: 1200,      // 5.11.15: key pickup toast duration (ms)
  keyChimeHz: 1318,      // 5.11.15: key pickup chime base frequency (Hz)
  keyVolume: 0.12,       // 5.11.15: key pickup chime volume (0-1)
  keySparkles: 12,       // 5.11.15: sparkle count on key pickup
  keySparkleMs: 650,     // 5.11.15: sparkle burst duration (ms)
  keyKeepAtCheckpoint: true, // 5.11.15: keep a key collected before activating a checkpoint across pop/pit/trip restarts
  gateOpenMs: 450,       // 5.11.15: how long the gate takes to slide up open (ms)
  gateW: 24,             // 5.11.15: locked gate thickness (px)
  gateH: 380,            // 5.11.15: locked gate height from ground up (px, well above jump height)
  gateTouchPad: 8,       // 5.11.15: horizontal contact pad around the gate for opening / toast (px)
  gateLockedText: 'Find the key!', // 5.11.15: toast when touching a locked gate without the key
  board10UnlockClearText: 'Board 10 Clear! Board 11 Unlocked!', // 5.11.16: Board 10 win title on the first clear
  board11ClearText: 'Board 11 Clear!', // 5.11.16: Board 11 win title
  board11WalkerMul: 1.65, // 5.11.16: Board 11 walkers patrol at walkerSpeed x this
  board11LevelW: 5800,   // 5.11.16: Board 11 width (px)
  board11FlagX: 5660,    // 5.11.16: Board 11 flag pole center x (140 px before levelW, 100 px before end wall at 5760)
  board11CheckpointX: 2680, // 5.11.16: Board 11 mid-board checkpoint post x
  board11KeyX: 1870,     // 5.11.16: Board 11 key x (above high bonus ledge 2, with a conveyor belt on the ledge)
  board11KeyY: 192,      // 5.11.16: Board 11 key y (30 px above ledge 2 top at 222)
  board11GateX: 5440,    // 5.11.16: Board 11 locked gate center x (220 px before the flag, on open ground)
  board11Sky: 0xd99b66,  // 5.11.16: Board 11 workshop/factory palette, warm amber sky glow
  board11Ground: 0x6b4b3e, // 5.11.16: warm kiln-brick factory floor
  board11Block: 0x9e513b, // 5.11.16: warm terracotta brick blocks
  board11Pipe: 0x4b5c63, // 5.11.16: riveted iron-slate pipes
  board11Stair: 0x8a6d56, // 5.11.16: cast stone-brick stairs
  board11Wall: 0x3a2b26, // 5.11.16: dark brick-iron end wall
  board11Mover: 0xc98a2e, // 5.11.16: industrial brass moving platforms
  board11Factory: 0x5c362c, // 5.11.16: distant factory silhouette color (gears & smokestacks)
  board11FactoryFar: 0x854f3a, // 5.11.16: far factory silhouette layer
  board11Gears: 6,       // 5.11.16: distant silhouette gears per screen width (0 = none)
  board11Stacks: 4,      // 5.11.16: distant smokestacks per screen width (0 = none)
  conveyorsOn: true,     // 5.11.16: conveyor belts (Board 11 only). false (or ?conveyorsOn=0) removes them
  conveyorSpeed: 110,    // 5.11.16: belt push speed on the guy (px/s, capped below run speed so he can always walk against it)
  conveyorWalkerPush: 0.65, // 5.11.16: fraction of belt speed added to walkers crossing a belt
  conveyorBalloonPush: 0.75, // 5.11.16: fraction of belt speed drifting a balloon resting on a belt
  conveyorCratePush: 0.55, // 5.11.16: fraction of belt speed drifting a crate on a belt
  conveyorStripePx: 18,  // 5.11.16: animated tread stripe / plank spacing (px)
  conveyorH: 12,         // 5.11.16: belt deck visual thickness (px)
  board11UnlockClearText: 'Board 11 Clear! Board 12 Unlocked!', // 5.11.17: Board 11 win title on the first clear
  board12ClearText: 'Board 12 Clear!', // 5.11.17: Board 12 win title
  board12WalkerMul: 1.7, // 5.11.17: Board 12 walkers patrol at walkerSpeed x this
  board12LevelW: 6000,   // 5.11.17: Board 12 width (px)
  board12FlagX: 5860,    // 5.11.17: Board 12 flag pole center x (140 px before levelW, 100 px before end wall at 5960)
  board12CheckpointX: 2680, // 5.11.17: Board 12 mid-board checkpoint post x
  board12KeyX: 1870,     // 5.11.17: Board 12 key x (above high bonus ledge 2)
  board12KeyY: 192,      // 5.11.17: Board 12 key y (30 px above ledge 2 top at 222)
  board12GateX: 5640,    // 5.11.17: Board 12 locked gate center x (220 px before the flag, on open ground)
  board12Sky: 0x1e223d,  // 5.11.17: Board 12 crystal cavern palette, deep slate-indigo cavern sky
  board12Ground: 0x3b3d54, // 5.11.17: dark cavern stone ground
  board12Block: 0x4f4870, // 5.11.17: slate-amethyst stone blocks
  board12Pipe: 0x2f5f73, // 5.11.17: deep teal-slate pipes
  board12Stair: 0x565273, // 5.11.17: cut cavern stone stairs
  board12Wall: 0x25263a, // 5.11.17: dark basalt end wall
  board12Mover: 0x4fc3d9, // 5.11.17: glowing cyan crystal moving platforms
  board12Stalactite: 0x2c3052, // 5.11.17: ceiling stalactites color
  board12StalactiteFar: 0x242847, // 5.11.17: far ceiling stalactites layer
  board12CrystalA: 0x45e3ff, // 5.11.17: glowing cyan crystal clusters
  board12CrystalB: 0xb76bff, // 5.11.17: glowing amethyst crystal clusters
  board12Stalactites: 8, // 5.11.17: ceiling stalactites per screen width (0 = none)
  board12Crystals: 5,    // 5.11.17: background crystal clusters per screen width (0 = none)
  switchesOn: true,      // 5.11.17: floor switches & timed bridges (Board 12 only). false (or ?switchesOn=0) removes them
  switchDurationMs: 6000, // 5.11.17: how long a timed bridge stays open after stepping on its switch (ms)
  switchWarnMs: 1500,    // 5.11.17: final warning blink duration before a timed bridge retracts (ms)
  switchW: 36,           // 5.11.17: floor switch pad width (px)
  switchH: 10,           // 5.11.17: floor switch pad height above surface (px)
  bridgeH: 16,           // 5.11.17: timed bridge deck thickness (px)
  switchOpenText: 'Bridge open!', // 5.11.17: toast when a floor switch extends its bridge
  switchToastMs: 1100,   // 5.11.17: bridge-open toast duration (ms)
  switchChimeHz: 660,    // 5.11.17: switch activation chime base frequency (Hz)
  switchVolume: 0.08,    // 5.11.17: switch chime volume (0-1)
  board12UnlockClearText: 'Board 12 Clear! Board 13 Unlocked!', // 5.11.18: Board 12 win title on the first clear
  board13ClearText: 'Board 13 Clear!', // 5.11.18: Board 13 win title
  board13WalkerMul: 1.75, // 5.11.18: Board 13 walkers patrol at walkerSpeed x this
  board13LevelW: 6200,   // 5.11.18: Board 13 width (px)
  board13FlagX: 6060,    // 5.11.18: Board 13 flag pole center x (140 px before levelW, 100 px before end wall at 6160)
  board13CheckpointX: 2680, // 5.11.18: Board 13 mid-board checkpoint post x
  board13KeyX: 1870,     // 5.11.18: Board 13 key x (above high bonus ledge 2)
  board13KeyY: 192,      // 5.11.18: Board 13 key y (30 px above ledge 2 top at 222)
  board13GateX: 5840,    // 5.11.18: Board 13 locked gate center x (220 px before the flag, on open ground)
  board13Sky: 0x102138,  // 5.11.18: Board 13 glacier/aurora palette, crisp arctic indigo-teal sky
  board13Ground: 0xd2eaf7, // 5.11.18: frosted glacier ground
  board13Block: 0x6ea8c9, // 5.11.18: glacial ice-blue blocks
  board13Pipe: 0x2d6b87, // 5.11.18: deep arctic teal pipes
  board13Stair: 0x8ec1dc, // 5.11.18: carved ice-block stairs
  board13Wall: 0x1b3a54, // 5.11.18: dark glacier cliff end wall
  board13Mover: 0x7ef2ff, // 5.11.18: luminous ice-cyan moving platforms
  board13AuroraA: 0x45f5b8, // 5.11.18: shimmering aurora emerald-mint ribbon
  board13AuroraB: 0x68c6ff, // 5.11.18: shimmering aurora arctic cyan ribbon
  board13AuroraC: 0x9b7bff, // 5.11.18: shimmering aurora violet accent
  board13Peak: 0x1d3f5e, // 5.11.18: distant jagged ice peaks near layer
  board13PeakFar: 0x16314c, // 5.11.18: distant jagged ice peaks far layer
  board13Peaks: 5,       // 5.11.18: distant jagged ice peaks per screen width (0 = none)
  iceOn: true,           // 5.11.18: slippery ice patches (Board 13 only). false (or ?iceOn=0) removes them
  iceFrictionMul: 0.14,  // 5.11.18: guy deceleration multiplier on ice (lower = glides farther)
  iceAccelMul: 0.45,     // 5.11.18: guy acceleration/turn multiplier on ice
  iceBalloonDrag: 0.992, // 5.11.18: per-60fps-step velocity factor for a balloon gliding on ice
  iceCrateSlideMul: 0.25, // 5.11.18: crate velocity retention per second on ice (slides smoothly after push)
  iceH: 10,              // 5.11.18: visual ice patch thickness (px)
  iceSparkleMs: 420,     // 5.11.18: frost-sparkle lifetime when skidding/turning on ice (ms)
  board13UnlockClearText: 'Board 13 Clear! Board 14 Unlocked!', // 5.11.19: Board 13 win title on the first clear
  board14ClearText: 'Board 14 Clear!', // 5.11.19: Board 14 win title
  board14WalkerMul: 1.8, // 5.11.19: Board 14 walkers patrol at walkerSpeed x this
  board14LevelW: 6400,   // 5.11.19: Board 14 width (px)
  board14FlagX: 6260,    // 5.11.19: Board 14 flag pole center x (140 px before levelW, 100 px before end wall at 6360)
  board14CheckpointX: 2680, // 5.11.19: Board 14 mid-board checkpoint post x
  board14KeyX: 1870,     // 5.11.19: Board 14 key x (above high bonus ledge 2)
  board14KeyY: 192,      // 5.11.19: Board 14 key y (30 px above ledge 2 top at 222)
  board14GateX: 6040,    // 5.11.19: Board 14 locked gate center x (220 px before the flag, on open ground)
  board14Sky: 0x5ab2f5,  // 5.11.19: Board 14 cloud temple / sky ruins palette, bright sunlit azure sky
  board14SkyTop: 0x2f86e0, // 5.11.19: upper sunlit azure sky band
  board14Cloud: 0xffffff, // 5.11.19: layered sunlit cumulus clouds
  board14CloudShade: 0xd8ecff, // 5.11.19: cool-blue cloud underside shading
  board14Ruin: 0xdce6f2, // 5.11.19: distant floating stone columns and temple arches
  board14RuinShade: 0xb7c9df, // 5.11.19: shaded column flutes and arch depth
  board14Ground: 0xe9dfc5, // 5.11.19: ivory-gold temple stone ground
  board14Block: 0xd4b678, // 5.11.19: sunlit sandstone-gold floating blocks
  board14Pipe: 0xc29b4d, // 5.11.19: gilded temple pillar pipes
  board14Stair: 0xdfd1af, // 5.11.19: carved marble temple steps
  board14Wall: 0xa68952, // 5.11.19: monumental temple sanctuary end wall
  board14Mover: 0xf7e396, // 5.11.19: radiant gold-trimmed floating sky platforms
  board14Ruins: 5,       // 5.11.19: distant floating temple arches/columns per screen width (0 = none)
  bumpersOn: true,       // 5.11.19: bouncy pinball bumpers (Board 14 only). false (or ?bumpersOn=0) removes them
  bumperR: 20,           // 5.11.19: bouncy pinball bumper radius (px)
  bumperBalloonBounce: 340, // 5.11.19: ricochet speed impulse for the balloon (px/s)
  bumperGuyBounce: 460,  // 5.11.19: radial bounce speed impulse for the guy (px/s)
  bumperCooldownMs: 180, // 5.11.19: per-bumper cooldown preventing jitter-trap double hits (ms)
  bumperPulseMs: 240,    // 5.11.19: expanding ring pulse and glow flash duration on hit (ms)
  bumperChimeHz: 784,    // 5.11.19: musical pinball chime base frequency (Hz)
  bumperVolume: 0.10,    // 5.11.19: bumper chime volume (0-1)
  board14UnlockClearText: 'Board 14 Clear! Board 15 Unlocked!', // 5.11.20: first Board 14 win title
  board15ClearText: 'Board 15 Clear!', // 5.11.20: Board 15 win title
  board15WalkerMul: 1.85, // 5.11.20: Board 15 walkers patrol at walkerSpeed x this
  board15LevelW: 6600,   // 5.11.20: Board 15 width (px)
  board15FlagX: 6460,    // 5.11.20: Board 15 flag pole center x (140 px before levelW, 100 px before end wall at 6560)
  board15CheckpointX: 2680, // 5.11.20: Board 15 mid-board checkpoint post x
  board15KeyX: 1870,     // 5.11.20: Board 15 key x (above high bonus ledge 2)
  board15KeyY: 192,      // 5.11.20: Board 15 key y (30 px above ledge 2 top at 222)
  board15GateX: 6240,    // 5.11.20: Board 15 locked gate center x (220 px before the flag, on open ground)
  board15Sky: 0x3b1724,  // 5.11.20: Board 15 volcano / magma ridge palette, smoky twilight crimson-amber sky
  board15SkyTop: 0x1a0914, // 5.11.20: upper smoky twilight band
  board15Glow: 0xd9481e, // 5.11.20: warm volcanic magma horizon glow
  board15Peak: 0x2c1219, // 5.11.20: distant volcanic peak silhouette
  board15PeakLava: 0xff6b26, // 5.11.20: glowing magma crater rim and lava fissures
  board15Smoke: 0x5c2c38, // 5.11.20: drifting volcanic smoke plumes
  board15Ground: 0x332b2e, // 5.11.20: dark basalt stone ground
  board15Block: 0x523934, // 5.11.20: scorched basalt floating blocks
  board15Pipe: 0x6e3a28, // 5.11.20: forged iron-bronze ridge pipes
  board15Stair: 0x453538, // 5.11.20: obsidian-basalt steps
  board15Wall: 0x2a1d20, // 5.11.20: volcanic citadel end wall
  board15Mover: 0xc86428, // 5.11.20: ember-trimmed moving basalt platforms
  board15Peaks: 5,       // 5.11.20: distant volcanic peaks per screen width (0 = none)
  board15Embers: 26,     // 5.11.20: drifting volcanic ember flecks (0 = none)
  board15EmberSpeed: 28, // 5.11.20: upward ember drift speed (px/s)
  board15EmberColor: 0xff9a3c, // 5.11.20: warm ember fleck color
  portalsOn: true,       // 5.11.20: paired teleport portals (Board 15 only). false (or ?portalsOn=0) removes them
  portalR: 24,           // 5.11.20: teleport portal ring radius (px)
  portalCooldownMs: 900, // 5.11.20: per-entity portal cooldown (ms) preventing ping-pong re-warp
  portalExitLift: 135,   // 5.11.20: gentle upward float speed given to balloon on portal exit (px/s)
  portalFlashMs: 360,    // 5.11.20: portal entry/exit glow pulse duration (ms)
  portalToastText: 'Warped!', // 5.11.20: toast shown when the guy warps through a portal
  portalToastMs: 950,    // 5.11.20: warp toast duration (ms)
  portalToastCooldownMs: 1400, // 5.11.20: minimum time between warp toasts (ms)
  portalChimeHz: 520,    // 5.11.20: warp chime base frequency (Hz)
  portalVolume: 0.08,    // 5.11.20: warp chime volume (0-1)
  board15UnlockClearText: 'Board 15 Clear! Board 16 Unlocked!', // 5.11.21: first Board 15 win title
  board16ClearText: 'Board 16 Clear!', // 5.11.21: Board 16 win title
  board16WalkerMul: 1.9, // 5.11.21: Board 16 walkers patrol at walkerSpeed x this
  board16LevelW: 6800,   // 5.11.21: Board 16 width (px)
  board16FlagX: 6660,    // 5.11.21: Board 16 flag pole center x (140 px before levelW, 100 px before end wall at 6760)
  board16CheckpointX: 2680, // 5.11.21: Board 16 mid-board checkpoint post x
  board16KeyX: 1870,     // 5.11.21: Board 16 key x (above high bonus ledge 2)
  board16KeyY: 192,      // 5.11.21: Board 16 key y (30 px above ledge 2 top at 222)
  board16GateX: 6440,    // 5.11.21: Board 16 locked gate center x (220 px before the flag, on open ground)
  board16Sky: 0x16332c,  // 5.11.21: Board 16 bamboo garden / lantern courtyard palette, misty jade-emerald twilight sky
  board16SkyTop: 0x0b1f1c, // 5.11.21: deep jade-night upper sky band
  board16Mist: 0x2a5a4a, // 5.11.21: soft emerald courtyard mist horizon band
  board16Pagoda: 0x0f241f, // 5.11.21: distant layered pagoda silhouette
  board16Bamboo: 0x204d3c, // 5.11.21: swaying bamboo stalk silhouette
  board16BambooHi: 0x3b7a5e, // 5.11.21: bamboo leaf and node highlight
  board16Lantern: 0xffb347, // 5.11.21: warm glowing courtyard paper lantern
  board16LanternCore: 0xfff0b3, // 5.11.21: inner paper lantern glow
  board16Ground: 0x384d3b, // 5.11.21: mossy stepping-stone courtyard ground
  board16Block: 0x4f644d, // 5.11.21: moss-trimmed stone floating blocks
  board16Pipe: 0x2f6b4f, // 5.11.21: lacquered jade-bamboo pipes
  board16Stair: 0x435745, // 5.11.21: garden stone steps
  board16Wall: 0x253629, // 5.11.21: courtyard sanctuary end wall
  board16Mover: 0xc98c3e, // 5.11.21: cedar-and-gold moving platforms
  board16Pagodas: 3,     // 5.11.21: distant pagodas per screen width (0 = none)
  board16Stalks: 14,     // 5.11.21: distant bamboo stalks per screen width (0 = none)
  board16Lanterns: 6,    // 5.11.21: overhead hanging paper lanterns per screen width (0 = none)
  board16Fireflies: 22,  // 5.11.21: drifting warm courtyard fireflies (0 = none)
  board16FireflySpeed: 18, // 5.11.21: firefly drift speed (px/s)
  board16FireflyColor: 0xffe484, // 5.11.21: warm firefly glow color
  ringsOn: true,         // 5.11.21: floating boost rings (Board 16 only). false (or ?ringsOn=0) removes them
  ringR: 26,             // 5.11.21: boost ring radius (px)
  ringBonusCoins: 3,     // 5.11.21: bonus coins awarded on boost ring pass-through
  ringBoostVx: 190,      // 5.11.21: horizontal boost surge speed in ring.dir (px/s)
  ringBoostVy: -150,     // 5.11.21: gentle upward lift on boost ring pass-through (px/s)
  ringBoostMs: 1200,     // 5.11.21: glowing speed-trail timer duration (ms)
  ringCooldownMs: 2500,  // 5.11.21: per-ring dimmed cooldown preventing infinite coin spam (ms)
  ringFlashMs: 420,      // 5.11.21: ring pass-through bright flash duration (ms)
  ringChimeHz: 587,      // 5.11.21: arpeggio chime base frequency (Hz)
  ringVolume: 0.09,      // 5.11.21: arpeggio chime volume (0-1)
  ringPopupMs: 850,      // 5.11.21: floating bonus coin toast duration (ms)
  board16UnlockClearText: 'Board 16 Clear! Board 17 Unlocked!', // 5.11.22: first Board 16 win title
  board17ClearText: 'Board 17 Clear!', // 5.11.22: Board 17 win title
  board17WalkerMul: 1.95, // 5.11.22: Board 17 walkers patrol at walkerSpeed x this
  board17LevelW: 7000,   // 5.11.22: Board 17 width (px)
  board17FlagX: 6860,    // 5.11.22: Board 17 flag pole center x (140 px before levelW, 100 px before end wall at 6960)
  board17CheckpointX: 2680, // 5.11.22: Board 17 mid-board checkpoint post x
  board17KeyX: 1870,     // 5.11.22: Board 17 key x (above high bonus ledge 2)
  board17KeyY: 192,      // 5.11.22: Board 17 key y (30 px above ledge 2 top at 222)
  board17GateX: 6640,    // 5.11.22: Board 17 locked gate center x (220 px before the flag, on open ground)
  board17Sky: 0x0c4a6e,  // 5.11.22: Board 17 sunken coral reef / deep ocean palette, sun-dappled turquoise-cobalt underwater sky
  board17SkyTop: 0x072c46, // 5.11.22: deeper cobalt upper ocean water band
  board17RayColor: 0x7ce8f5, // 5.11.22: slanting sunlit underwater light rays
  board17Coral: 0x165e75, // 5.11.22: distant coral reef ridge silhouettes
  board17CoralAccent: 0xe86b7a, // 5.11.22: warm reef coral fan & branch accents
  board17Kelp: 0x1b7a68, // 5.11.22: gently swaying distant kelp fronds
  board17Ground: 0xc9b086, // 5.11.22: sandy sea-floor ground
  board17Block: 0x7a6e82, // 5.11.22: coral-stone floating blocks
  board17Pipe: 0x248277, // 5.11.22: teal coral-encrusted pipes
  board17Stair: 0x8c8172, // 5.11.22: sunken limestone steps
  board17Wall: 0x1c4b59, // 5.11.22: deep reef sanctuary end wall
  board17Mover: 0xb88b5a, // 5.11.22: pearl-and-driftwood moving platforms
  board17Rays: 7,        // 5.11.22: slanting sunlight rays per screen width (0 = none)
  board17KelpFronds: 12, // 5.11.22: distant kelp fronds per screen width (0 = none)
  board17Bubbles: 24,    // 5.11.22: rising ambient ocean air bubbles (0 = none)
  board17BubbleSpeed: 28, // 5.11.22: ambient ocean air bubble rise speed (px/s)
  board17BubbleColor: 0xbef6ff, // 5.11.22: ambient ocean air bubble tint
  lowGravZonesOn: true,  // 5.11.22: low-gravity float zones (Board 17 only). false (or ?lowGravZonesOn=0) removes them
  lowGravGuyMul: 0.42,   // 5.11.22: guy gravity multiplier inside a low-gravity float zone
  lowGravBalloonMul: 0.35, // 5.11.22: balloon downward gravity multiplier inside a low-gravity float zone
  lowGravH: 360,         // 5.11.22: vertical height of low-gravity column above ground/zone bottom (px)
  lowGravChimeHz: 440,   // 5.11.22: soft chime base frequency on entering a float zone (Hz)
  lowGravChimeVolume: 0.07, // 5.11.22: soft entry chime volume (0-1)
  lowGravChimeCooldownMs: 900, // 5.11.22: minimum ms between float-zone entry chimes
  lowGravBubbleCount: 10, // 5.11.22: rising shimmer-bubble particles per float zone
  lowGravBubbleSpeed: 42, // 5.11.22: shimmer-bubble rise speed inside each float zone (px/s)
  board17UnlockClearText: 'Board 17 Clear! Board 18 Unlocked!', // 5.11.23: first Board 17 win title
  board18ClearText: 'Board 18 Clear!', // 5.11.23: Board 18 win title
  board18WalkerMul: 2.0, // 5.11.23: Board 18 walkers patrol at walkerSpeed x this
  board18LevelW: 7200,   // 5.11.23: Board 18 width (px)
  board18FlagX: 7060,    // 5.11.23: Board 18 flag pole center x (140 px before levelW, 100 px before end wall at 7160)
  board18CheckpointX: 2680, // 5.11.23: Board 18 mid-board checkpoint post x
  board18KeyX: 1870,     // 5.11.23: Board 18 key x (above high bonus ledge 2)
  board18KeyY: 192,      // 5.11.23: Board 18 key y (30 px above ledge 2 top at 222)
  board18GateX: 6840,    // 5.11.23: Board 18 locked gate center x (220 px before the flag, on open ground)
  board18Sky: 0xf6b26b,  // 5.11.23: Board 18 sunlit savanna / golden steppe palette, warm golden-apricot sunset sky
  board18SkyTop: 0xe08a4e, // 5.11.23: deeper apricot upper sky band
  board18Sun: 0xfff0b0,  // 5.11.23: large glowing sun low on the horizon
  board18SunGlow: 0xffd98a,
  board18HorizonY: 262,    // 5.11.23: savanna horizon line y where mesas and acacia trees stand (in the open sky band above the platforms)
  board18Horizon: 0xffc98a, // 5.11.23: warm horizon glow band color // 5.11.23: soft halo around the low sun
  board18SunX: 250,      // 5.11.23: sun center x within each screen width (px, repeats across the level)
  board18SunY: 236,      // 5.11.23: sun center y (px)
  board18SunR: 46,       // 5.11.23: sun radius (px)
  board18Mesa: 0xb5653a, // 5.11.23: distant flat-topped mesa silhouettes
  board18Acacia: 0x6b3f22, // 5.11.23: distant acacia tree silhouettes
  board18Acacias: 5,     // 5.11.23: acacia trees per screen width (0 = none)
  board18Ground: 0xc2703a, // 5.11.23: terracotta-ochre ground
  board18Block: 0xa8623a, // 5.11.23: sun-baked clay floating blocks
  board18Pipe: 0x8a6a3c, // 5.11.23: weathered savanna stone pipes
  board18Stair: 0xb07a48, // 5.11.23: ochre sandstone steps
  board18Wall: 0x7a4526, // 5.11.23: savanna ridge end wall
  board18Mover: 0xd39a55, // 5.11.23: dry-wood moving platforms
  board18Dust: 18,       // 5.11.23: warm drifting dust motes (0 = none)
  board18DustSpeed: 22,  // 5.11.23: dust mote drift speed (px/s)
  board18DustColor: 0xffe2a8, // 5.11.23: dust mote tint
  magnetsOn: true,       // 5.11.23: collectible coin magnets (Board 18 only). false (or ?magnetsOn=0) removes them
  magnetRadius: 170,     // 5.11.23: coins within this distance (px) of the guy are pulled in while the magnet is active
  magnetPullSpeed: 380,  // 5.11.23: speed (px/s) at which pulled coins move toward the guy
  magnetDurationMs: 8000, // 5.11.23: how long (ms) the magnet field stays active after a pickup (another magnet refreshes it)
  magnetHitR: 22,        // 5.11.23: touch distance (px) for collecting a magnet
  magnetBobPx: 5,        // 5.11.23: magnet bob amplitude (px)
  magnetBobHz: 0.8,      // 5.11.23: magnet bob frequency (Hz)
  magnetPickupR: 12,     // 5.11.23: extra reach (px) added to magnetHitR for pickups
  magnetCollectPad: 4,   // 5.11.23: extra distance (px) at which a pulled coin counts as collected
  magnetToastText: 'Magnet!', // 5.11.23: toast text on magnet pickup
  magnetToastMs: 1100,   // 5.11.23: magnet pickup toast duration (ms)
  magnetChimeHz: 880,    // 5.11.23: bright magnetic chime base frequency (Hz)
  magnetVolume: 0.1,     // 5.11.23: magnet pickup chime volume (0-1)
  magnetSparkles: 14,    // 5.11.23: sparkle burst particles on magnet pickup
  magnetSparkleMs: 520,  // 5.11.23: magnet sparkle lifetime (ms)
  magnetRingR: 34,       // 5.11.23: radius (px) of the shimmering field ring drawn around the guy while active
  magnetBadgeIcon: '🧲', // 5.11.23: compact HUD countdown badge icon while the magnet is active
  board18UnlockClearText: 'Board 18 Clear! Board 19 Unlocked!', // 5.11.24: first Board 18 win title
  board19ClearText: 'Board 19 Clear!', // 5.11.24: Board 19 win title
  board19WalkerMul: 2.05, // 5.11.24: Board 19 walkers patrol at walkerSpeed x this
  board19LevelW: 7400,   // 5.11.24: Board 19 width (px)
  board19FlagX: 7260,    // 5.11.24: Board 19 flag pole center x (140 px before levelW, 100 px before end wall at 7360)
  board19CheckpointX: 2680, // 5.11.24: Board 19 mid-board checkpoint post x
  board19KeyX: 1870,     // 5.11.24: Board 19 key x (above high bonus ledge 2)
  board19KeyY: 192,      // 5.11.24: Board 19 key y (30 px above ledge 2 top at 222)
  board19GateX: 7040,    // 5.11.24: Board 19 locked gate center x (220 px before the flag, on open ground)
  board19Sky: 0x0d2b33,  // 5.11.24: Board 19 moonlit bayou / firefly marsh palette, deep midnight-teal sky
  board19SkyTop: 0x071a22, // 5.11.24: darker upper sky band
  board19Moon: 0xe6ecf2, // 5.11.24: large glowing silver full moon
  board19MoonGlow: 0xb9c9dd, // 5.11.24: soft halo around the full moon
  board19MoonX: 262,     // 5.11.24: moon center x within each screen width (px, repeats across the level)
  board19MoonY: 78,      // 5.11.24: moon center y, high in the open sky band above the platforms (px)
  board19MoonR: 34,      // 5.11.24: moon radius (px)
  board19Cypress: 0x061418, // 5.11.24: distant cypress tree silhouettes
  board19Willow: 0x0a1f22, // 5.11.24: distant weeping-willow silhouettes and hanging moss
  board19Cypresses: 4,   // 5.11.24: cypress trees per screen width (0 = none)
  board19Willows: 2,     // 5.11.24: weeping willows per screen width (0 = none)
  board19MossStrands: 7, // 5.11.24: hanging moss strands per willow
  board19Ground: 0x3b3a2a, // 5.11.24: dark mossy boardwalk ground
  board19Block: 0x4a4632, // 5.11.24: weathered cypress-plank floating blocks
  board19Pipe: 0x3a4a3a, // 5.11.24: moss-covered hollow-log pipes
  board19Stair: 0x4f4a36, // 5.11.24: mossy boardwalk steps
  board19Wall: 0x2a2c20, // 5.11.24: bayou end wall
  board19Mover: 0x5a5238, // 5.11.24: driftwood moving platforms
  board19Fireflies: 22,  // 5.11.24: drifting golden fireflies (0 = none)
  board19FireflySpeed: 14, // 5.11.24: firefly drift speed (px/s)
  board19FireflyColor: 0xffe27a, // 5.11.24: firefly glow tint
  shieldsOn: true,       // 5.11.24: balloon shield bubbles (Board 19 only). false (or ?shieldsOn=0) removes them
  shieldHitR: 22,        // 5.11.24: touch distance (px) for collecting a shield orb
  shieldPickupR: 12,     // 5.11.24: extra reach (px) added to shieldHitR for pickups
  shieldSaveVy: -260,    // 5.11.24: upward bounce speed (px/s) given to the balloon when the shield absorbs a hit
  shieldGraceMs: 700,    // 5.11.24: brief invulnerability (ms) after a shield save so the balloon can't immediately re-hit
  shieldBobPx: 5,        // 5.11.24: shield orb bob amplitude (px)
  shieldBobHz: 0.7,      // 5.11.24: shield orb bob frequency (Hz)
  shieldPickupY: 448,    // 5.11.24: shield orb center y on open ground (px)
  shieldBubblePad: 9,    // 5.11.24: how far (px) the shield bubble extends past the balloon radius
  shieldToastText: 'Shield!', // 5.11.24: toast text on shield pickup
  shieldSavedText: 'Saved!', // 5.11.24: toast text when the shield absorbs a hit
  shieldToastMs: 1100,   // 5.11.24: shield toast duration (ms)
  shieldChimeHz: 1175,   // 5.11.24: bright crystalline pickup chime base frequency (Hz)
  shieldPopChimeHz: 660, // 5.11.24: soft bubble-pop chime base frequency (Hz) on a shield save
  shieldVolume: 0.1,     // 5.11.24: shield chime volume (0-1)
  shieldSparkles: 14,    // 5.11.24: sparkle burst particles on shield pickup
  shieldBurstSparkles: 18, // 5.11.24: iridescent sparkle particles when the shield bursts
  shieldSparkleMs: 560,  // 5.11.24: shield sparkle lifetime (ms)
  shieldBadgeIcon: '🛡️', // 5.11.24: compact HUD badge icon while the balloon is shielded
  board19UnlockClearText: 'Board 19 Clear! Board 20 Unlocked!', // 5.11.25: first Board 19 win title
  board20ClearText: 'Board 20 Clear!', // 5.11.25: Board 20 win title
  board20WalkerMul: 2.1, // 5.11.25: Board 20 walkers patrol at walkerSpeed x this
  board20LevelW: 7600,   // 5.11.25: Board 20 width (px)
  board20FlagX: 7460,    // 5.11.25: Board 20 flag pole center x (140 px before levelW, 100 px before end wall at 7560)
  board20CheckpointX: 2680, // 5.11.25: Board 20 mid-board checkpoint post x
  board20KeyX: 1870,     // 5.11.25: Board 20 key x (above high bonus ledge 2)
  board20KeyY: 192,      // 5.11.25: Board 20 key y (30 px above ledge 2 top at 222)
  board20GateX: 7240,    // 5.11.25: Board 20 locked gate center x (220 px before the flag, on open ground)
  board20Sky: 0x1a1040,  // 5.11.25: Board 20 starlight observatory / cosmic summit palette, deep midnight-violet nebula sky
  board20SkyTop: 0x0b0726, // 5.11.25: darker upper sky band
  board20Nebula: 0x5a2d8c, // 5.11.25: soft violet nebula clouds
  board20Nebula2: 0x2d5aa8, // 5.11.25: soft blue nebula clouds
  board20Stars: 70,      // 5.11.25: twinkling stars per screen width (0 = none)
  board20StarColor: 0xf2f0ff, // 5.11.25: star color
  board20StarTwinkleHz: 0.9, // 5.11.25: star twinkle frequency (Hz)
  board20Planet: 0xd9a066, // 5.11.25: ringed planet body color
  board20PlanetBand: 0xb57a48, // 5.11.25: ringed planet band color
  board20PlanetRing: 0xf1d9a8, // 5.11.25: ringed planet ring color
  board20PlanetX: 110,   // 5.11.25: ringed planet center x within each screen width (px, repeats across the level)
  board20PlanetY: 92,    // 5.11.25: ringed planet center y, high in the open sky band (px)
  board20PlanetR: 26,    // 5.11.25: ringed planet radius (px)
  board20Crescent: 0xf4f1e4, // 5.11.25: crescent moon color
  board20CrescentX: 290, // 5.11.25: crescent moon center x within each screen width (px)
  board20CrescentY: 66,  // 5.11.25: crescent moon center y, high in the open sky band (px)
  board20CrescentR: 20,  // 5.11.25: crescent moon radius (px)
  board20Observatory: 0x0e0a24, // 5.11.25: domed observatory silhouettes along the ridge
  board20Observatories: 3, // 5.11.25: observatory domes per screen width (0 = none)
  board20ObservatoryY: 300, // 5.11.25: observatory ridge line y (px)
  board20Ground: 0x6d7385, // 5.11.25: silver-slate marble stone ground
  board20Block: 0x7b8196, // 5.11.25: polished slate floating blocks
  board20Pipe: 0x5c6275, // 5.11.25: dark slate pipes
  board20Stair: 0x767c8e, // 5.11.25: marble steps
  board20Wall: 0x454a5c, // 5.11.25: observatory summit end wall
  board20Mover: 0x8d93a6, // 5.11.25: slate moving platforms
  hourglassesOn: true,   // 5.11.25: time-slow hourglasses (Board 20 only). false (or ?hourglassesOn=0) removes them
  slowMoDurationMs: 6000, // 5.11.25: how long slow-motion lasts after collecting an hourglass (ms); another hourglass refreshes it
  slowMoWorldMul: 0.35,  // 5.11.25: speed multiplier for walkers, moving platforms and crumble-bridge timers during slow-motion
  slowMoBalloonMul: 0.55, // 5.11.25: balloon downward fall speed multiplier during slow-motion
  hourglassHitR: 22,     // 5.11.25: touch distance (px) for collecting an hourglass
  hourglassPickupR: 12,  // 5.11.25: extra reach (px) added to hourglassHitR for pickups
  hourglassBobPx: 5,     // 5.11.25: hourglass bob amplitude (px)
  hourglassBobHz: 0.75,  // 5.11.25: hourglass bob frequency (Hz)
  hourglassPickupY: 448, // 5.11.25: hourglass center y on open ground (px)
  hourglassToastText: 'Slow-Mo!', // 5.11.25: toast text on hourglass pickup
  hourglassToastMs: 1100, // 5.11.25: hourglass toast duration (ms)
  hourglassChimeHz: 294, // 5.11.25: deep resonant pickup chime base frequency (Hz)
  hourglassVolume: 0.12, // 5.11.25: hourglass chime volume (0-1)
  hourglassSparkles: 16, // 5.11.25: golden sand sparkle burst particles on hourglass pickup
  hourglassSparkleMs: 620, // 5.11.25: hourglass sparkle lifetime (ms)
  slowMoAuraParticles: 14, // 5.11.25: drifting golden sand-sparkle particles around the guy while slow-motion is active
  slowMoAuraR: 34,       // 5.11.25: radius (px) of the drifting sand-sparkle aura around the guy
  slowMoRimAlpha: 0.45,  // 5.11.25: golden rim glow strength around the view edges while slow-motion is active (0-1)
  hourglassBadgeIcon: '⏳', // 5.11.25: compact HUD countdown badge icon while slow-motion is active
  board20UnlockClearText: 'Board 20 Clear! Board 21 Unlocked!', // 5.11.26: first Board 20 win title
  board21ClearText: 'Board 21 Clear!', // 5.11.26: Board 21 win title
  board21WalkerMul: 2.15, // 5.11.26: Board 21 walkers patrol at walkerSpeed x this
  board21LevelW: 7800,   // 5.11.26: Board 21 width (px)
  board21FlagX: 7660,    // 5.11.26: Board 21 flag pole center x (140 px before levelW, 100 px before end wall at 7760)
  board21CheckpointX: 2680, // 5.11.26: Board 21 mid-board checkpoint post x
  board21KeyX: 1870,     // 5.11.26: Board 21 key x (above high bonus ledge 2)
  board21KeyY: 192,      // 5.11.26: Board 21 key y (30 px above ledge 2 top at 222)
  board21GateX: 7240,    // 5.11.26: Board 21 locked gate center x (420 px before the flag, on open ground)
  board21Sky: 0xf2a65a,  // 5.11.26: Board 21 desert mirage / golden dunes palette, warm desert sunset sky
  board21SkyTop: 0xd9607a, // 5.11.26: rosy upper sky band
  board21SkyMid: 0xf6c77a, // 5.11.26: pale golden band near the horizon
  board21Sun: 0xfff1c2,  // 5.11.26: low setting sun color
  board21SunX: 300,      // 5.11.26: sun center x within each screen width (px, repeats across the level)
  board21SunY: 236,      // 5.11.26: sun center y, low in the sky (px)
  board21SunR: 34,       // 5.11.26: sun radius (px)
  board21MesaFar: 0xc97a5a, // 5.11.26: far sandstone mesas / dunes (parallax)
  board21Mesa: 0xb35f45, // 5.11.26: near sandstone mesas / dunes (parallax)
  board21Mesas: 3,       // 5.11.26: mesas per screen width (0 = none)
  board21Oasis: 0x3f9fbf, // 5.11.26: oasis pool water (mirage shimmer)
  board21Palm: 0x3f7a3a, // 5.11.26: oasis palm fronds
  board21Oases: 1,       // 5.11.26: oasis mirages per screen width (0 = none)
  board21MySky: 0xf7b267, // 5.11.26: My World painted desert-oasis sky
  board21MySkyTop: 0xf28c6b, // 5.11.26: My World painted upper sky band
  board21MyDune: 0xe9b96e, // 5.11.26: My World painted dunes
  board21Ground: 0xd9a955, // 5.11.26: golden-sand ground
  board21Block: 0xc9974a, // 5.11.26: golden-sand blocks
  board21Pipe: 0xb8863f, // 5.11.26: sandstone pipes
  board21Stair: 0xd2a04e, // 5.11.26: sandstone steps
  board21Wall: 0x9c6b33, // 5.11.26: sandstone end wall
  board21Mover: 0xc99a55, // 5.11.26: sandstone moving platforms
  feathersOn: true,      // 5.11.26: double-jump feathers (Board 21 only). false (or ?feathersOn=0) removes them
  featherDurationMs: 8000, // 5.11.26: how long the air jump lasts after collecting a feather (ms); another feather refreshes it
  featherJumpMul: 0.95,  // 5.11.26: mid-air jump speed as a multiple of his normal hop speed
  featherHitR: 22,       // 5.11.26: touch distance (px) for collecting a feather
  featherPickupR: 12,    // 5.11.26: extra reach (px) added to featherHitR for pickups
  featherBobPx: 5,       // 5.11.26: feather bob amplitude (px)
  featherBobHz: 0.7,     // 5.11.26: feather bob frequency (Hz)
  featherPickupY: 448,   // 5.11.26: feather center y on open ground (px)
  featherToastText: 'Air Jump!', // 5.11.26: toast text on feather pickup
  featherToastMs: 1100,  // 5.11.26: feather toast duration (ms)
  featherChimeHz: 880,   // 5.11.26: light airy pickup chime base frequency (Hz)
  featherVolume: 0.1,    // 5.11.26: feather chime volume (0-1)
  featherSparkles: 14,   // 5.11.26: golden sparkle burst particles on feather pickup
  featherSparkleMs: 560, // 5.11.26: feather sparkle lifetime (ms)
  featherPuffs: 9,       // 5.11.26: golden puff particles under his feet on a mid-air jump
  featherPuffMs: 420,    // 5.11.26: golden puff lifetime (ms)
  featherBadgeIcon: '🪶', // 5.11.26: compact HUD countdown badge icon while the air jump is available
  board21UnlockClearText: 'Board 21 Clear! Board 22 Unlocked!', // 5.11.27: first Board 21 win title
  board22ClearText: 'Board 22 Clear!', // 5.11.27: Board 22 win title
  board22WalkerMul: 2.2, // 5.11.27: Board 22 walkers patrol at walkerSpeed x this
  board22LevelW: 8000,   // 5.11.27: Board 22 width (px)
  board22FlagX: 7860,    // 5.11.27: Board 22 flag pole center x (140 px before levelW, 100 px before end wall at 7960)
  board22CheckpointX: 2680, // 5.11.27: Board 22 mid-board checkpoint post x
  board22KeyX: 1870,     // 5.11.27: Board 22 key x (above high bonus ledge 2)
  board22KeyY: 192,      // 5.11.27: Board 22 key y (30 px above ledge 2 top at 222)
  board22GateX: 7240,    // 5.11.27: Board 22 locked gate center x (420 px before Board 21's flag spot, on open ground)
  board22Sky: 0xf9c98a,  // 5.11.27: Board 22 tidal harbor / lighthouse pier palette, coastal dawn sky near the horizon
  board22SkyTop: 0x6f9fd8, // 5.11.27: soft blue upper sky band
  board22SkyMid: 0xf6dcb0, // 5.11.27: pale peach band above the horizon
  board22Sun: 0xffe7a8,  // 5.11.27: low rising dawn sun color
  board22SunX: 90,       // 5.11.27: sun center x within each screen width (px, repeats across the level)
  board22SunY: 250,      // 5.11.27: sun center y, low in the sky (px)
  board22SunR: 30,       // 5.11.27: sun radius (px)
  board22Sea: 0x3f7fae,  // 5.11.27: harbor water band along the ridge
  board22SeaFoam: 0xd8eef8, // 5.11.27: foam line on the harbor water
  board22Light: 0xf4f1ea, // 5.11.27: lighthouse tower white
  board22LightStripe: 0xd8433a, // 5.11.27: lighthouse red stripes
  board22LightRoof: 0x2f3a4a, // 5.11.27: lighthouse lamp room roof
  board22Sail: 0xfbf7ee, // 5.11.27: sailboat sails
  board22Hull: 0x6b4a2e, // 5.11.27: sailboat hulls
  board22Lighthouses: 1, // 5.11.27: lighthouses per screen width (0 = none)
  board22Boats: 2,       // 5.11.27: sailboats per screen width (0 = none)
  board22MySky: 0xf7d9a0, // 5.11.27: My World painted nautical board-game sky
  board22MySkyTop: 0x8fc3e8, // 5.11.27: My World painted upper sky band
  board22MySea: 0x4fa3c9, // 5.11.27: My World painted harbor water
  board22Ground: 0x9a7048, // 5.11.27: weathered wooden boardwalk / pier planks
  board22Block: 0x8a6440, // 5.11.27: weathered pier-timber blocks
  board22Pipe: 0x6f7f8c, // 5.11.27: harbor bollard / mooring-post pipes
  board22Stair: 0x93704a, // 5.11.27: pier steps
  board22Wall: 0x5e4630, // 5.11.27: dark pier-timber end wall
  board22Mover: 0xa37c52, // 5.11.27: floating dock moving platforms
  dashBootsOn: true,     // 5.11.27: speed-boost dash boots (Board 22 only). false (or ?dashBootsOn=0) removes them
  dashDurationMs: 8000,  // 5.11.27: how long the speed boost lasts after collecting a boot (ms); another boot refreshes it
  dashBoostMul: 1.55,    // 5.11.27: his horizontal run speed while the speed boost is active, as a multiple of normal
  dashHitR: 22,          // 5.11.27: touch distance (px) for collecting a boot
  dashPickupR: 12,       // 5.11.27: extra reach (px) added to dashHitR for pickups
  dashBobPx: 4,          // 5.11.27: boot bob amplitude (px)
  dashBobHz: 0.8,        // 5.11.27: boot bob frequency (Hz)
  dashPickupY: 446,      // 5.11.27: boot center y on open ground (px)
  dashToastText: 'Turbo Boots!', // 5.11.27: toast text on boot pickup
  dashToastMs: 1100,     // 5.11.27: boot toast duration (ms)
  dashChimeHz: 660,      // 5.11.27: quick rising pickup chime base frequency (Hz)
  dashVolume: 0.1,       // 5.11.27: boot chime volume (0-1)
  dashSparkles: 14,      // 5.11.27: sparkle burst particles on boot pickup
  dashSparkleMs: 520,    // 5.11.27: boot sparkle lifetime (ms)
  dashStreaks: 4,        // 5.11.27: speed-streak lines drawn behind him while the boost is active and he is moving
  dashStreakLen: 26,     // 5.11.27: speed-streak line length (px)
  dashStreakMinVx: 40,   // 5.11.27: minimum horizontal speed (px/s) before speed streaks show
  dashBadgeIcon: '👟',   // 5.11.27: compact HUD countdown badge icon while the speed boost is active
  board22UnlockClearText: 'Board 22 Clear! Board 23 Unlocked!', // 5.11.28: first Board 22 win title
  board23ClearText: 'Board 23 Clear!', // 5.11.28: Board 23 win title
  board23WalkerMul: 2.25, // 5.11.28: Board 23 walkers patrol at walkerSpeed x this
  board23LevelW: 8200,   // 5.11.28: Board 23 width (px)
  board23FlagX: 8060,    // 5.11.28: Board 23 flag pole center x (140 px before levelW, 100 px before end wall at 8160)
  board23CheckpointX: 2680, // 5.11.28: Board 23 mid-board checkpoint post x
  board23KeyX: 1870,     // 5.11.28: Board 23 key x (above high bonus ledge 2)
  board23KeyY: 192,      // 5.11.28: Board 23 key y (30 px above ledge 2 top at 222)
  board23GateX: 7240,    // 5.11.28: Board 23 locked gate center x (on open ground)
  board23Sky: 0x141238,  // 5.11.28: Board 23 neon skyline / midnight city palette, deep midnight indigo sky
  board23SkyTop: 0x0b0a24, // 5.11.28: opaque deep indigo upper sky band
  board23SkyGlow: 0x2a1f5c, // 5.11.28: faint violet glow band above the skyline
  board23Star: 0xe8ecff, // 5.11.28: tiny night-sky stars
  board23Moon: 0xf4f1d8, // 5.11.28: moon color
  board23MoonX: 300,     // 5.11.28: moon center x within each screen width (px, repeats across the level)
  board23MoonY: 120,     // 5.11.28: moon center y (px)
  board23MoonR: 24,      // 5.11.28: moon radius (px)
  board23Tower: 0x1d2150, // 5.11.28: far city tower silhouette
  board23TowerNear: 0x262a63, // 5.11.28: nearer city tower silhouette
  board23NeonCyan: 0x35e6ff, // 5.11.28: cyan neon window / edge glow
  board23NeonMagenta: 0xff4fd8, // 5.11.28: magenta neon window / sign glow
  board23Towers: 5,      // 5.11.28: city towers per screen width (0 = none)
  board23MySky: 0x3b3470, // 5.11.28: My World painted twilight board-game sky
  board23MySkyTop: 0x2a2358, // 5.11.28: My World painted upper sky band
  board23MyTower: 0x4a4288, // 5.11.28: My World painted city towers
  board23Ground: 0x2f3547, // 5.11.28: sleek dark-slate rooftop ground
  board23Block: 0x394056, // 5.11.28: dark-slate grid blocks
  board23Pipe: 0x3d4a66, // 5.11.28: slate vent-shaft pipes
  board23Stair: 0x343b4f, // 5.11.28: slate rooftop steps
  board23Wall: 0x232838, // 5.11.28: dark slate end wall
  board23Mover: 0x414a66, // 5.11.28: floating slate moving platforms
  board23EdgeTrim: 0x35e6ff, // 5.11.28: cyan edge trim drawn around Board 23 solids
  board23EdgeTrimAlpha: 0.55, // 5.11.28: cyan edge trim opacity (0-1)
  starDoublersOn: true,  // 5.11.28: 2x coin-doubler stars (Board 23 only). false (or ?starDoublersOn=0) removes them
  starDurationMs: 10000, // 5.11.28: how long coins count double after collecting a star (ms); another star refreshes it
  starCoinMul: 2,        // 5.11.28: coin value while the 2x coin timer is active
  starHitR: 22,          // 5.11.28: touch distance (px) for collecting a star
  starPickupR: 12,       // 5.11.28: extra reach (px) added to starHitR for pickups
  starBobPx: 4,          // 5.11.28: star bob amplitude (px)
  starBobHz: 0.8,        // 5.11.28: star bob frequency (Hz)
  starPulseHz: 1.4,      // 5.11.28: star glow pulse frequency (Hz)
  starPickupY: 446,      // 5.11.28: star center y on open ground (px)
  starToastText: '2x Coins!', // 5.11.28: toast text on star pickup
  starToastMs: 1100,     // 5.11.28: star toast duration (ms)
  starChimeHz: 784,      // 5.11.28: bright rising pickup chime base frequency (Hz)
  starVolume: 0.1,       // 5.11.28: star chime volume (0-1)
  starSparkles: 16,      // 5.11.28: sparkle burst particles on star pickup
  starSparkleMs: 560,    // 5.11.28: star sparkle lifetime (ms)
  starPopColor: '#7df9ff', // 5.11.28: coin popup text color while coins count double
  starBadgeIcon: '⭐', // 5.11.28: compact HUD countdown badge icon while coins count double
  board23UnlockClearText: 'Board 23 Clear! Board 24 Unlocked!', // 5.11.29: first Board 23 win title
  board24ClearText: 'Board 24 Clear!', // 5.11.29: Board 24 win title
  board24WalkerMul: 2.3, // 5.11.29: Board 24 walkers patrol at walkerSpeed x this
  board24LevelW: 8400,   // 5.11.29: Board 24 width (px)
  board24FlagX: 8260,    // 5.11.29: Board 24 flag pole center x (140 px before levelW, 100 px before end wall at 8360)
  board24CheckpointX: 2680, // 5.11.29: Board 24 mid-board checkpoint post x
  board24KeyX: 1870,     // 5.11.29: Board 24 key x (above high bonus ledge 2)
  board24KeyY: 192,      // 5.11.29: Board 24 key y (30 px above ledge 2 top at 222)
  board24GateX: 7240,    // 5.11.29: Board 24 locked gate center x (on open ground)
  board24Sky: 0x6cc4f0,  // 5.11.29: Board 24 emerald jungle / canopy ruins palette, sunlit rainforest sky
  board24SkyTop: 0x4fb0e6, // 5.11.29: opaque upper sky band
  board24Sun: 0xfff4b0,  // 5.11.29: sun color
  board24SunX: 310,      // 5.11.29: sun center x within each screen width (px, repeats across the level)
  board24SunY: 110,      // 5.11.29: sun center y (px)
  board24SunR: 26,       // 5.11.29: sun radius (px)
  board24CanopyFar: 0x2f8a4a, // 5.11.29: far canopy silhouette
  board24CanopyNear: 0x1f6e38, // 5.11.29: nearer canopy silhouette
  board24Ruin: 0x6f8f6a, // 5.11.29: mossy stone ruin pillars and arches in parallax
  board24Vine: 0x3b7a2c, // 5.11.29: hanging vines
  board24Ruins: 3,       // 5.11.29: mossy ruin groups per screen width (0 = none)
  board24MySky: 0x8fd0c8, // 5.11.29: My World painted jungle-expedition board-game sky
  board24MySkyTop: 0x6fbdb4, // 5.11.29: My World painted upper sky band
  board24MyCanopy: 0x3f8f55, // 5.11.29: My World painted canopy
  board24Ground: 0x5a7a3a, // 5.11.29: mossy jungle ground
  board24Block: 0x6d8a52, // 5.11.29: carved mossy temple blocks
  board24Pipe: 0x5f7f4a, // 5.11.29: mossy temple pipes
  board24Stair: 0x667f4c, // 5.11.29: mossy temple steps
  board24Wall: 0x4a6336, // 5.11.29: mossy temple end wall
  board24Mover: 0x7a9460, // 5.11.29: floating mossy stone platforms
  board24MossTrim: 0x3f9a3a, // 5.11.29: moss edge trim drawn around Board 24 solids
  board24MossTrimAlpha: 0.6, // 5.11.29: moss edge trim opacity (0-1)
  powerGlovesOn: true,   // 5.11.29: power-tap gloves (Board 24 only). false (or ?powerGlovesOn=0) removes them
  powerGloveDurationMs: 9000, // 5.11.29: how long Power Tap lasts after collecting a glove (ms); another glove refreshes it
  powerGloveReachMul: 1.55, // 5.11.29: his balloon-tap hit reach while Power Tap is active, as a multiple of normal
  powerGloveLiftMul: 1.25, // 5.11.29: upward balloon lift from his tap while Power Tap is active, as a multiple of normal
  powerGloveHitR: 22,    // 5.11.29: touch distance (px) for collecting a glove
  powerGlovePickupR: 12, // 5.11.29: extra reach (px) added to powerGloveHitR for pickups
  powerGlovePickupY: 446, // 5.11.29: glove center y on open ground (px)
  powerGloveBobPx: 3,    // 5.11.29: glove bob amplitude (px)
  powerGloveBobHz: 0.8,  // 5.11.29: glove bob frequency (Hz)
  powerGlovePulseHz: 1.4, // 5.11.29: glove glow pulse frequency (Hz)
  powerGloveToastText: 'Power Tap!', // 5.11.29: toast text on glove pickup
  powerGloveToastMs: 1100, // 5.11.29: glove toast duration (ms)
  powerGloveChimeHz: 659, // 5.11.29: glove pickup chime base frequency (Hz)
  powerGloveVolume: 0.1, // 5.11.29: glove chime volume (0-1)
  powerGloveSparkles: 16, // 5.11.29: sparkle burst particles on glove pickup
  powerGloveSparkleMs: 560, // 5.11.29: glove sparkle lifetime (ms)
  powerGloveBurstMs: 320, // 5.11.29: golden-emerald burst duration on a Power Tap balloon hit (ms)
  powerGloveAuraColor: 0x3ddc84, // 5.11.29: emerald aura ring around his hands while Power Tap is active
  powerGloveGoldColor: 0xffd23f, // 5.11.29: gold accent of the glove aura and tap burst
  powerGloveBadgeIcon: '<span class="pgb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#1fbf6a;border:1.5px solid #ffd23f;color:#fffbe0;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="9.2" cy="6.4" r="2" fill="#1fbf6a" stroke="#0d5a30" stroke-width="0.8"/><rect x="2" y="1.4" width="7" height="7.2" rx="3" fill="#1fbf6a" stroke="#0d5a30" stroke-width="0.8"/><rect x="1.8" y="7.8" width="7.4" height="3" rx="1" fill="#ffd23f" stroke="#0d5a30" stroke-width="0.8"/></svg></span>', // 5.11.30: compact HUD countdown badge while Power Tap is active: emerald-gold pill with a drawn emerald glove and gold cuff
  board24UnlockClearText: 'Board 24 Clear! Board 25 Unlocked!', // 5.11.30: first Board 24 win title
  board25ClearText: 'Board 25 Clear!', // 5.11.30: Board 25 win title
  board25WalkerMul: 2.35, // 5.11.30: Board 25 walkers patrol at walkerSpeed x this
  board25LevelW: 8600,   // 5.11.30: Board 25 width (px)
  board25FlagX: 8460,    // 5.11.30: Board 25 flag pole center x (140 px before levelW, 100 px before end wall at 8560)
  board25CheckpointX: 2680, // 5.11.30: Board 25 mid-board checkpoint post x
  board25KeyX: 1870,     // 5.11.30: Board 25 key x (above high bonus ledge 2)
  board25KeyY: 192,      // 5.11.30: Board 25 key y (30 px above ledge 2 top at 222)
  board25GateX: 7240,    // 5.11.30: Board 25 locked gate center x (on open ground)
  board25Sky: 0xffd27a,  // 5.11.30: Board 25 solar citadel / golden summit palette, radiant golden-amber sun-temple sky
  board25SkyTop: 0xffbf5c, // 5.11.30: opaque upper sky band
  board25Sun: 0xfff6c8,  // 5.11.30: sun color
  board25SunX: 300,      // 5.11.30: sun center x within each screen width (px, repeats across the level)
  board25SunY: 96,       // 5.11.30: sun center y (px)
  board25SunR: 34,       // 5.11.30: sun radius (px)
  board25SunRays: 12,    // 5.11.30: sun rays (0 = none)
  board25FarHill: 0xe8a44a, // 5.11.30: far golden hills
  board25Pillar: 0xd9a25a, // 5.11.30: sunlit pillars in parallax
  board25Citadel: 0xc98f45, // 5.11.30: stepped citadel silhouettes in parallax
  board25Citadels: 2,    // 5.11.30: stepped citadels per screen width (0 = none)
  board25MySky: 0xf6d9a0, // 5.11.30: My World painted golden-summit board-game sky
  board25MySkyTop: 0xefc77f, // 5.11.30: My World painted upper sky band
  board25MyCitadel: 0xd8a35c, // 5.11.30: My World painted citadel
  board25Ground: 0xc9a05a, // 5.11.30: sunlit sandstone ground
  board25Block: 0xdcb46a, // 5.11.30: gilded sandstone blocks
  board25Pipe: 0xd2a85e, // 5.11.30: gilded sandstone pipes
  board25Stair: 0xd6ad64, // 5.11.30: gilded sandstone steps
  board25Wall: 0xb88a48, // 5.11.30: gilded sandstone end wall
  board25Mover: 0xe0ba72, // 5.11.30: floating gilded sandstone platforms
  board25GoldTrim: 0xffd23f, // 5.11.30: gold edge trim along the top of Board 25 solids
  board25GoldTrimAlpha: 0.75, // 5.11.30: gold edge trim opacity (0-1)
  freezeCrystalsOn: true, // 5.11.30: walker-freeze crystals (Board 25 only). false (or ?freezeCrystalsOn=0) removes them
  freezeCrystalDurationMs: 7000, // 5.11.30: how long Freeze lasts after collecting a crystal (ms); another crystal refreshes it
  freezeCrystalHitR: 22, // 5.11.30: touch distance (px) for collecting a crystal
  freezeCrystalPickupR: 12, // 5.11.30: extra reach (px) added to freezeCrystalHitR for pickups
  freezeCrystalPickupY: 446, // 5.11.30: crystal center y on open ground (px)
  freezeCrystalBobPx: 3, // 5.11.30: crystal bob amplitude (px)
  freezeCrystalBobHz: 0.9, // 5.11.30: crystal bob frequency (Hz)
  freezeCrystalPulseHz: 1.6, // 5.11.30: crystal shimmer frequency (Hz)
  freezeCrystalToastText: 'Freeze!', // 5.11.30: toast text on crystal pickup
  freezeCrystalToastMs: 1100, // 5.11.30: crystal toast duration (ms)
  freezeCrystalChimeHz: 988, // 5.11.30: crystal pickup chime base frequency (Hz)
  freezeCrystalVolume: 0.1, // 5.11.30: crystal chime volume (0-1)
  freezeCrystalSparkles: 16, // 5.11.30: sparkle burst particles on crystal pickup
  freezeCrystalSparkleMs: 560, // 5.11.30: crystal sparkle lifetime (ms)
  freezeCrystalColor: 0x7fe8ff, // 5.11.30: ice-cyan crystal body
  freezeCrystalCore: 0xd8f8ff, // 5.11.30: pale crystal core highlight
  freezeWalkerTint: 0x9fe6ff, // 5.11.30: ice-blue frost shell over frozen walkers
  freezeWalkerTintAlpha: 0.55, // 5.11.30: frost shell opacity (0-1)
  freezeBadgeHtml: '<span class="fcb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#1f9fd1;border:1.5px solid #bff3ff;color:#eafcff;font-weight:700;line-height:15px">&#10052;</span>', // 5.11.30: compact ice-cyan HUD countdown badge while Freeze is active
  board25UnlockClearText: 'Board 25 Clear! Board 26 Unlocked!', // 5.11.31: first Board 25 win title
  board26ClearText: 'Board 26 Clear!', // 5.11.31: Board 26 win title
  board26WalkerMul: 2.4, // 5.11.31: Board 26 walkers patrol at walkerSpeed x this
  board26LevelW: 8800,   // 5.11.31: Board 26 width (px)
  board26FlagX: 8660,    // 5.11.31: Board 26 flag pole center x (140 px before levelW, 100 px before end wall at 8760)
  board26CheckpointX: 2680, // 5.11.31: Board 26 mid-board checkpoint post x
  board26KeyX: 1870,     // 5.11.31: Board 26 key x (above high bonus ledge 2)
  board26KeyY: 192,      // 5.11.31: Board 26 key y (30 px above ledge 2 top at 222)
  board26GateX: 7240,    // 5.11.31: Board 26 locked gate center x (on open ground)
  board26Sky: 0xb8734a,  // 5.11.31: Board 26 clockwork foundry / brass gears palette, warm copper foundry sky
  board26SkyTop: 0x4a4f5c, // 5.11.31: opaque slate upper sky band
  board26Glow: 0xffb35c, // 5.11.31: furnace glow color
  board26GlowX: 300,     // 5.11.31: furnace glow center x within each screen width (px, repeats across the level)
  board26GlowY: 100,     // 5.11.31: furnace glow center y (px)
  board26GlowR: 30,      // 5.11.31: furnace glow radius (px)
  board26FarWall: 0x6b4a3a, // 5.11.31: far foundry walls
  board26Gear: 0xc9963c, // 5.11.31: brass gears in parallax
  board26GearTeeth: 12,  // 5.11.31: teeth per parallax gear
  board26Arch: 0x5d6470, // 5.11.31: slate foundry arches in parallax
  board26Arches: 2,      // 5.11.31: foundry arches per screen width (0 = none)
  board26MySky: 0xd9a77e, // 5.11.31: My World painted clockwork-workshop board-game sky
  board26MySkyTop: 0x8d8a86, // 5.11.31: My World painted upper sky band
  board26MyGear: 0xd8aa52, // 5.11.31: My World painted brass gear
  board26Ground: 0x8a5a3c, // 5.11.31: copper foundry floor
  board26Block: 0xa8703f, // 5.11.31: riveted bronze blocks
  board26Pipe: 0x9c6839, // 5.11.31: riveted bronze pipes
  board26Stair: 0xa26c3c, // 5.11.31: riveted bronze steps
  board26Wall: 0x7a4e30, // 5.11.31: bronze end wall
  board26Mover: 0xb07a45, // 5.11.31: floating bronze platforms
  board26BrassTrim: 0xe0b050, // 5.11.31: brass edge trim along the top of Board 26 solids
  board26BrassTrimAlpha: 0.8, // 5.11.31: brass edge trim opacity (0-1)
  tetherOrbsOn: true,    // 5.11.31: balloon tether orbs (Board 26 only). false (or ?tetherOrbsOn=0) removes them
  tetherOrbDurationMs: 8000, // 5.11.31: how long Tether lasts after collecting an orb (ms); another orb refreshes it
  tetherOrbHitR: 22,     // 5.11.31: touch distance (px) for collecting an orb
  tetherOrbPickupR: 12,  // 5.11.31: extra reach (px) added to tetherOrbHitR for pickups
  tetherOrbPickupY: 446, // 5.11.31: orb center y on open ground (px)
  tetherOrbMaxDist: 140, // 5.11.31: tether length (px): past this the pull is at full strength
  tetherOrbSoftFrac: 0.5, // 5.11.31: pull starts once the horizontal gap passes tetherOrbMaxDist x this
  tetherOrbPull: 520,    // 5.11.31: horizontal acceleration (px/s^2) pulling the balloon back toward him at full strength
  tetherOrbMaxVx: 300,   // 5.11.31: fastest sideways speed (px/s) the tether adds toward him
  tetherOrbBobPx: 3,     // 5.11.31: orb bob amplitude (px)
  tetherOrbBobHz: 0.8,   // 5.11.31: orb bob frequency (Hz)
  tetherOrbPulseHz: 1.4, // 5.11.31: orb core pulse frequency (Hz)
  tetherOrbToastText: 'Tether!', // 5.11.31: toast text on orb pickup
  tetherOrbToastMs: 1100, // 5.11.31: orb toast duration (ms)
  tetherOrbChimeHz: 784, // 5.11.31: orb pickup chime base frequency (Hz)
  tetherOrbVolume: 0.1,  // 5.11.31: orb chime volume (0-1)
  tetherOrbSparkles: 16, // 5.11.31: sparkle burst particles on orb pickup
  tetherOrbSparkleMs: 560, // 5.11.31: orb sparkle lifetime (ms)
  tetherOrbBrass: 0xd9a441, // 5.11.31: brass ring color
  tetherOrbViolet: 0x8a4fe0, // 5.11.31: violet energy core color
  tetherRibbonWidth: 4,  // 5.11.31: energy ribbon thickness (px)
  tetherRibbonSag: 26,   // 5.11.31: how far (px) the ribbon droops at its middle
  tetherBadgeHtml: '<span class="tob" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#7b3fd1;border:1.5px solid #d9a441;color:#fff4d6;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="#f2c14e" stroke-width="1.8"/><circle cx="6" cy="6" r="2" fill="#c9a6ff"/></svg></span>', // 5.11.31: compact brass-violet HUD countdown badge while Tether is active
  board26UnlockClearText: 'Board 26 Clear! Board 27 Unlocked!', // 5.11.32: first Board 26 win title
  board27ClearText: 'Board 27 Clear!', // 5.11.32: Board 27 win title
  board27WalkerMul: 2.45, // 5.11.32: Board 27 walkers patrol at walkerSpeed x this
  board27LevelW: 9000,   // 5.11.32: Board 27 width (px)
  board27FlagX: 8860,    // 5.11.32: Board 27 flag pole center x (140 px before levelW, 100 px before end wall at 8960)
  board27CheckpointX: 2680, // 5.11.32: Board 27 mid-board checkpoint post x
  board27KeyX: 1870,     // 5.11.32: Board 27 key x (above high bonus ledge 2)
  board27KeyY: 192,      // 5.11.32: Board 27 key y (30 px above ledge 2 top at 222)
  board27GateX: 7240,    // 5.11.32: Board 27 locked gate center x (on open ground)
  board27Sky: 0x1d3a55,  // 5.11.32: Board 27 bioluminescent crystal cavern palette, deep indigo-teal cavern
  board27SkyTop: 0x0b1426, // 5.11.32: opaque dark cavern ceiling band
  board27Ceiling: 0x101c33, // 5.11.32: cavern ceiling rock
  board27CeilingH: 70,   // 5.11.32: cavern ceiling rock height (px)
  board27Stalactite: 0x24395a, // 5.11.32: glowing stalactites hanging from the ceiling
  board27CrystalCyan: 0x3fe0f0, // 5.11.32: luminous cyan crystal clusters in parallax
  board27CrystalMagenta: 0xe04fd8, // 5.11.32: luminous magenta crystal clusters in parallax
  board27CrystalGlowAlpha: 0.22, // 5.11.32: crystal halo opacity (0-1)
  board27FarWall: 0x16263f, // 5.11.32: far cavern wall
  board27MySky: 0x4f6f9a, // 5.11.32: My World painted crystal-grotto board-game cavern
  board27MySkyTop: 0x2c3c5c, // 5.11.32: My World painted upper cavern band
  board27MyCrystal: 0x7ff0f6, // 5.11.32: My World painted crystal
  board27Ground: 0x2f3a4c, // 5.11.32: dark slate cavern floor
  board27Block: 0x3a465c, // 5.11.32: dark slate crystal-veined blocks
  board27Pipe: 0x354156, // 5.11.32: dark slate crystal-veined pipes
  board27Stair: 0x38445a, // 5.11.32: dark slate crystal-veined steps
  board27Wall: 0x2a3446, // 5.11.32: dark slate end wall
  board27Mover: 0x42506a, // 5.11.32: floating slate platforms
  board27VeinTrim: 0x3fe0f0, // 5.11.32: glowing cyan crystal vein along the top of Board 27 solids
  board27VeinTrimAlpha: 0.75, // 5.11.32: crystal vein opacity (0-1)
  giantBerriesOn: true,  // 5.11.32: giant balloon berries (Board 27 only). false (or ?giantBerriesOn=0) removes them
  giantBerryDurationMs: 9000, // 5.11.32: how long Giant Balloon lasts after collecting a berry (ms); another berry refreshes it
  giantBerryScale: 1.45, // 5.11.32: balloon visual size and tap/pickup radius while Giant Balloon is active, as a multiple of normal
  giantBerryFallMul: 0.72, // 5.11.32: balloon downward fall speed while Giant Balloon is active, as a multiple of normal
  giantBerryHitR: 22,    // 5.11.32: touch distance (px) for collecting a berry
  giantBerryPickupR: 12, // 5.11.32: extra reach (px) added to giantBerryHitR for pickups
  giantBerryPickupY: 446, // 5.11.32: berry center y on open ground (px)
  giantBerryBobPx: 3,    // 5.11.32: berry bob amplitude (px)
  giantBerryBobHz: 0.9,  // 5.11.32: berry bob frequency (Hz)
  giantBerryPulseHz: 1.2, // 5.11.32: berry halo pulse frequency (Hz)
  giantBerryToastText: 'Giant Balloon!', // 5.11.32: toast text on berry pickup
  giantBerryToastMs: 1100, // 5.11.32: berry toast duration (ms)
  giantBerryChimeHz: 659, // 5.11.32: berry pickup chime base frequency (Hz)
  giantBerryVolume: 0.1, // 5.11.32: berry chime volume (0-1)
  giantBerrySparkles: 16, // 5.11.32: sparkle burst particles on berry pickup
  giantBerrySparkleMs: 560, // 5.11.32: berry sparkle lifetime (ms)
  giantBerryMagenta: 0xd842c8, // 5.11.32: magenta berry color
  giantBerryCyan: 0x4fe3f2, // 5.11.32: cyan berry leaf and halo color
  giantBerryAuraPad: 7,  // 5.11.32: glowing aura ring distance (px) outside the giant balloon
  giantBerryAuraWidth: 3, // 5.11.32: glowing aura ring thickness (px)
  giantBadgeHtml: '<span class="gbb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#c2359f;border:1.5px solid #5fe6f5;color:#fff0fb;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="5.4" cy="7.2" r="3.8" fill="#f06adf" stroke="#5a1450" stroke-width="0.8"/><path d="M5.6 3.6 Q7.2 0.8 10.4 1.6 Q8.8 4.2 5.6 3.6 Z" fill="#5fe6f5" stroke="#14606a" stroke-width="0.6"/></svg></span>', // 5.11.32: compact magenta-cyan HUD countdown badge while Giant Balloon is active: drawn berry with cyan leaf
  board27UnlockClearText: 'Board 27 Clear! Board 28 Unlocked!', // 5.11.33: first Board 27 win title
  board28ClearText: 'Board 28 Clear!', // 5.11.33: Board 28 win title
  board28WalkerMul: 2.5, // 5.11.33: Board 28 walkers patrol at walkerSpeed x this
  board28LevelW: 9200,   // 5.11.33: Board 28 width (px)
  board28FlagX: 9060,    // 5.11.33: Board 28 flag pole center x (140 px before levelW, 100 px before end wall at 9160)
  board28CheckpointX: 2680, // 5.11.33: Board 28 mid-board checkpoint post x
  board28KeyX: 1870,     // 5.11.33: Board 28 key x (above high bonus ledge 2)
  board28KeyY: 192,      // 5.11.33: Board 28 key y (30 px above ledge 2 top at 222)
  board28GateX: 7240,    // 5.11.33: Board 28 locked gate center x (on open ground)
  board28Sky: 0x8fd0f2,  // 5.11.33: Board 28 crisp alpine winter sky palette, clear cold blue
  board28SkyTop: 0x4f9fdc, // 5.11.33: opaque deeper blue upper sky band
  board28PeakFar: 0xb9cbe0, // 5.11.33: far pale blue-grey mountain peaks
  board28PeakNear: 0x8fa3ba, // 5.11.33: near jagged granite mountain peaks
  board28Snow: 0xf4f9ff,  // 5.11.33: snow caps on peaks, pines and blocks
  board28Pine: 0x2f5d4a,  // 5.11.33: alpine pine silhouettes in parallax
  board28Glacier: 0xd9eef8, // 5.11.33: glacier band at the mountain base
  board28MySky: 0xa9dcf5, // 5.11.33: My World painted alpine-chalet board-game sky
  board28MySkyTop: 0x6fb3e4, // 5.11.33: My World painted upper sky band
  board28MyPeak: 0x9fb6cc, // 5.11.33: My World painted mountain
  board28MyChalet: 0x8a5a3b, // 5.11.33: My World painted alpine chalet walls
  board28MyChaletRoof: 0x5b3a2a, // 5.11.33: My World painted chalet roof
  board28Ground: 0x7d8794, // 5.11.33: frosted granite ground
  board28Block: 0x8b95a2, // 5.11.33: frosted granite blocks
  board28Pipe: 0x7f8a98, // 5.11.33: frosted granite pipes
  board28Stair: 0x86909d, // 5.11.33: frosted granite steps
  board28Wall: 0x737d8a, // 5.11.33: frosted granite end wall
  board28Mover: 0x97a1ae, // 5.11.33: floating frosted granite platforms
  board28SnowTrim: 0xf4f9ff, // 5.11.33: snowcap line along the top of Board 28 solids
  board28SnowTrimAlpha: 0.9, // 5.11.33: snowcap opacity (0-1)
  hoverHalosOn: true,    // 5.11.33: balloon hover halos (Board 28 only). false (or ?hoverHalosOn=0) removes them
  hoverHaloDurationMs: 7000, // 5.11.33: how long Hover lasts after collecting a halo (ms); another halo refreshes it
  hoverHaloFloorOffset: 110, // 5.11.33: Hover cushion height (px) above the ground: the balloon cannot sink below groundY - this
  hoverHaloHitR: 22,     // 5.11.33: touch distance (px) for collecting a halo
  hoverHaloPickupR: 12,  // 5.11.33: extra reach (px) added to hoverHaloHitR for pickups
  hoverHaloPickupY: 446, // 5.11.33: halo center y on open ground (px)
  hoverHaloBobPx: 5,     // 5.11.33: soft bob amplitude (px) of the hovering balloon on the cushion
  hoverHaloBobHz: 0.8,   // 5.11.33: soft bob frequency (Hz) of the hovering balloon
  hoverHaloEase: 0.25,   // 5.11.33: how quickly (fraction per 1/60 s step) a balloon below the cushion is lifted back to it
  hoverHaloBobPxItem: 3, // 5.11.33: uncollected halo bob amplitude (px)
  hoverHaloBobHzItem: 0.9, // 5.11.33: uncollected halo bob frequency (Hz)
  hoverHaloPulseHz: 1.1, // 5.11.33: halo shimmer pulse frequency (Hz)
  hoverHaloToastText: 'Hover!', // 5.11.33: toast text on halo pickup
  hoverHaloToastMs: 1100, // 5.11.33: halo toast duration (ms)
  hoverHaloChimeHz: 784, // 5.11.33: halo pickup chime base frequency (Hz)
  hoverHaloVolume: 0.1,  // 5.11.33: halo chime volume (0-1)
  hoverHaloSparkles: 16, // 5.11.33: sparkle burst particles on halo pickup
  hoverHaloSparkleMs: 560, // 5.11.33: halo sparkle lifetime (ms)
  hoverHaloGold: 0xf6c945, // 5.11.33: radiant sky-gold halo color
  hoverHaloSky: 0x7fd0ff, // 5.11.33: sky-blue shimmer color
  hoverHaloAbovePx: 34,  // 5.11.33: floating halo height (px) above the balloon center while Hover is active
  hoverBadgeHtml: '<span class="hhb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#e0a51b;border:1.5px solid #8fd8ff;color:#fffbe6;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><ellipse cx="6" cy="6" rx="5" ry="2.6" fill="none" stroke="#fff1a8" stroke-width="1.8"/><ellipse cx="6" cy="6" rx="2.4" ry="1.1" fill="#8fd8ff"/></svg></span>', // 5.11.33: compact sky-gold HUD countdown badge while Hover is active: drawn golden halo ring with sky-blue center
  board28UnlockClearText: 'Board 28 Clear! Board 29 Unlocked!', // 5.11.34: first Board 28 win title
  board29ClearText: 'Board 29 Clear!', // 5.11.34: Board 29 win title
  board29WalkerMul: 2.55, // 5.11.34: Board 29 walkers patrol at walkerSpeed x this
  board29LevelW: 9400,   // 5.11.34: Board 29 width (px)
  board29FlagX: 9260,    // 5.11.34: Board 29 flag pole center x (140 px before levelW, 100 px before end wall at 9360)
  board29CheckpointX: 2680, // 5.11.34: Board 29 mid-board checkpoint post x
  board29KeyX: 1870,     // 5.11.34: Board 29 key x (above high bonus ledge 2)
  board29KeyY: 192,      // 5.11.34: Board 29 key y (30 px above ledge 2 top at 222)
  board29GateX: 7240,    // 5.11.34: Board 29 locked gate center x (on open ground)
  board29Sky: 0xf2a65a,  // 5.11.34: Board 29 bright volcanic caldera sky, warm amber
  board29SkyTop: 0xd9743c, // 5.11.34: opaque warm terracotta upper sky band
  board29Haze: 0xffc27a, // 5.11.34: warm haze band above the caldera rim
  board29PeakFar: 0x6b6470, // 5.11.34: far slate-basalt caldera rim peaks
  board29PeakNear: 0x4a4550, // 5.11.34: near slate-basalt peaks
  board29Magma: 0xff6a1f, // 5.11.34: glowing magma veins and lava streams on the peaks
  board29Lava: 0xffb13b, // 5.11.34: bright lava core of the veins and streams
  board29MySky: 0xf6b36e, // 5.11.34: My World painted volcano board-game sky
  board29MySkyTop: 0xe0854a, // 5.11.34: My World painted upper sky band
  board29MyPeak: 0x6e5a55, // 5.11.34: My World painted volcano slopes
  board29MyCone: 0x8a4a36, // 5.11.34: My World painted volcano cone
  board29Ground: 0x2e2b31, // 5.11.34: dark obsidian ground
  board29Block: 0x3a363e, // 5.11.34: dark obsidian blocks
  board29Pipe: 0x35313a, // 5.11.34: dark obsidian pipes
  board29Stair: 0x38343c, // 5.11.34: dark obsidian steps
  board29Wall: 0x2a272d, // 5.11.34: dark obsidian end wall
  board29Mover: 0x454049, // 5.11.34: floating obsidian platforms
  board29EmberTrim: 0xff8a2a, // 5.11.34: warm ember line along the top of Board 29 solids
  board29EmberTrimAlpha: 0.9, // 5.11.34: ember trim opacity (0-1)
  thermalVentsOn: true,  // 5.11.34: volcanic thermal vents (Board 29 only). false (or ?thermalVentsOn=0) removes them
  thermalVentHalfW: 22,  // 5.11.34: half-width (px) of the updraft column (44 px wide)
  thermalVentHeight: 220, // 5.11.34: how far (px) the updraft column rises above the vent
  thermalVentLiftAccel: 760, // 5.11.34: smooth upward acceleration (px/s^2) while the balloon is inside the column
  thermalVentMaxUpVy: -185, // 5.11.34: fastest upward speed (px/s, negative = up) the column gives the balloon
  thermalVentHitR: 20,   // 5.11.34: vent grate body radius (px), used to keep coins and walkers clear
  thermalVentY: 446,     // 5.11.34: vent center y on open ground (px)
  thermalVentGrateH: 12, // 5.11.34: vent grate height (px)
  thermalVentRibbonHz: 0.6, // 5.11.34: how fast the warm-air shimmer ribbons rise (cycles per second)
  thermalVentRibbons: 3, // 5.11.34: warm-air shimmer ribbons per vent
  thermalVentPulseHz: 1.2, // 5.11.34: glowing core pulse frequency (Hz)
  thermalVentCore: 0xff8a2a, // 5.11.34: glowing amber-orange core color
  thermalVentHot: 0xffd36b, // 5.11.34: bright hot center of the core
  thermalVentBasalt: 0x3b3740, // 5.11.34: dark basalt grate color
  thermalVentRibbon: 0xffb35c, // 5.11.34: warm-air shimmer ribbon color
  board29UnlockClearText: 'Board 29 Clear! Board 30 Unlocked!', // 5.11.35: first Board 29 win title
  board30ClearText: 'Board 30 Clear!', // 5.11.35: Board 30 win title
  board30WalkerMul: 2.6, // 5.11.35: Board 30 walkers patrol at walkerSpeed x this
  board30LevelW: 9600,   // 5.11.35: Board 30 width (px)
  board30FlagX: 9460,    // 5.11.35: Board 30 flag pole center x (140 px before levelW, 100 px before end wall at 9560)
  board30CheckpointX: 2680, // 5.11.35: Board 30 mid-board checkpoint post x
  board30KeyX: 1870,     // 5.11.35: Board 30 key x (above high bonus ledge 2)
  board30KeyY: 192,      // 5.11.35: Board 30 key y (30 px above ledge 2 top at 222)
  board30GateX: 7240,    // 5.11.35: Board 30 locked gate center x (on open ground)
  board30WaterTop: 0x1f9fc4, // 5.11.35: Board 30 sunlit turquoise water near the surface
  board30WaterMid: 0x3fc3dc, // 5.11.35: Board 30 clear turquoise mid water
  board30WaterLow: 0x86dfe6, // 5.11.35: Board 30 lighter turquoise water near the reef floor
  board30Sunbeam: 0xf4fff4, // 5.11.35: soft sunbeams slanting down from the surface
  board30SunbeamAlpha: 0.16, // 5.11.35: sunbeam opacity (0-1)
  board30CoralFar: 0x2f8fa8, // 5.11.35: far coral arch silhouettes
  board30CoralNear: 0xe8748a, // 5.11.35: near coral arches and fans
  board30CoralAccent: 0xf5a55c, // 5.11.35: orange coral accent
  board30Kelp: 0x1f7a5a,  // 5.11.35: swaying kelp silhouettes
  board30Sand: 0xf1dda4, // 5.11.35: sandy reef floor band behind the ground
  board30MyWaterTop: 0x3aaecb, // 5.11.35: My World painted reef board-game water top
  board30MyWaterMid: 0x62cfe0, // 5.11.35: My World painted mid water
  board30MyWaterLow: 0xa6e8e8, // 5.11.35: My World painted lower water
  board30MyCoral: 0xef8a7a, // 5.11.35: My World painted coral
  board30MyKelp: 0x3c9a6e, // 5.11.35: My World painted kelp
  board30Ground: 0xe6cf95, // 5.11.35: sandy reef floor
  board30Block: 0xf08a78, // 5.11.35: coral blocks
  board30Pipe: 0x3fb3a8, // 5.11.35: sea-glass tube coral pipes
  board30Stair: 0xec9a86, // 5.11.35: coral steps
  board30Wall: 0xd9786a, // 5.11.35: coral end wall
  board30Mover: 0xf4a58e, // 5.11.35: floating coral platforms
  board30RimTrim: 0x2fc4c8, // 5.11.35: turquoise-coral rim line along the top of Board 30 solids
  board30RimTrimAlpha: 0.9, // 5.11.35: rim trim opacity (0-1)
  currentRingsOn: true,  // 5.11.35: aerial coral current rings (Board 30 only). false (or ?currentRingsOn=0) removes them
  currentRingR: 24,      // 5.11.35: current ring hoop visual radius (px)
  currentRingHitR: 28,   // 5.11.35: trigger distance (px) between the balloon center and the ring center
  currentRingBoostVx: 140, // 5.11.35: forward horizontal glide boost (px/s) when the balloon passes through an armed ring
  currentRingBoostVy: -155, // 5.11.35: upward lift boost (px/s, negative = up) when the balloon passes through an armed ring
  currentRingCooldownMs: 3000, // 5.11.35: each ring re-arms this long after it fires (ms)
  currentRingY1: 310,    // 5.11.35: current ring 1 and 3 center y (px)
  currentRingY2: 275,    // 5.11.35: current ring 2 center y (px)
  currentRingY3: 310,    // 5.11.35: current ring 3 center y (px)
  currentRingX1: 9388,   // 5.11.35: current ring 1 center x (px)
  currentRingX2: 9456,   // 5.11.35: current ring 2 center x (px)
  currentRingX3: 9524,   // 5.11.35: current ring 3 center x (px)
  currentRingRippleMs: 520, // 5.11.35: glowing ripple burst duration on a ring that just fired (ms)
  currentRingSwirlHz: 0.7, // 5.11.35: swirling current highlight speed (turns per second)
  currentRingPulseHz: 1.1, // 5.11.35: gentle pulse speed while a ring refills during cooldown (Hz)
  currentRingTeal: 0x1fc8c2, // 5.11.35: sea-teal hoop color
  currentRingAqua: 0x9ff5ea, // 5.11.35: bright aqua shimmer highlight
  currentRingGold: 0xffd76a, // 5.11.35: aqua-gold accent on the hoop
  currentRingCoral: 0xff8f7a, // 5.11.35: coral accent beads on the hoop
  currentRingChimeHz: 740, // 5.11.35: current ring boost chime base frequency (Hz)
  currentRingVolume: 0.08, // 5.11.35: current ring boost chime volume (0-1)
  board30UnlockClearText: 'Board 30 Clear! Board 31 Unlocked!', // 5.11.36: first Board 30 win title
  board31ClearText: 'Board 31 Clear!', // 5.11.36: Board 31 win title
  board31WalkerMul: 2.65, // 5.11.36: Board 31 walkers patrol at walkerSpeed x this
  board31LevelW: 9800,   // 5.11.36: Board 31 width (px)
  board31FlagX: 9660,    // 5.11.36: Board 31 flag pole center x (140 px before levelW, 100 px before end wall at 9760)
  board31CheckpointX: 2680, // 5.11.36: Board 31 mid-board checkpoint post x
  board31KeyX: 1870,     // 5.11.36: Board 31 key x (above high bonus ledge 2)
  board31KeyY: 192,      // 5.11.36: Board 31 key y (30 px above ledge 2 top at 222)
  board31GateX: 7240,    // 5.11.36: Board 31 locked gate center x (on open ground)
  board31SkyTop: 0xfbe7a6, // 5.11.36: Board 31 crisp pale-gold sky at the top
  board31SkyMid: 0xf8d48a, // 5.11.36: Board 31 warm golden sky
  board31SkyLow: 0xf2b765, // 5.11.36: Board 31 soft amber sky near the hills
  board31Sun: 0xfff3c4,  // 5.11.36: pale autumn sun
  board31HillFar: 0xd9a35a, // 5.11.36: far rolling hills
  board31HillNear: 0xc98b45, // 5.11.36: near rolling hills
  board31LeafRusset: 0xb5502a, // 5.11.36: russet maple canopy
  board31LeafOrange: 0xe8842a, // 5.11.36: orange maple canopy
  board31LeafCrimson: 0xb8323a, // 5.11.36: crimson maple canopy
  board31LeafGold: 0xe8b93a, // 5.11.36: golden canopy accent
  board31Trunk: 0x6b4423, // 5.11.36: orchard tree trunks
  board31Apple: 0xd8302c, // 5.11.36: red apples in the canopies
  board31Soil: 0xa8703a, // 5.11.36: warm orchard soil band behind the ground
  board31MySkyTop: 0xfcebb8, // 5.11.36: My World painted autumn board-game sky top
  board31MySkyLow: 0xf5c77e, // 5.11.36: My World painted lower sky
  board31MyHill: 0xd39a52, // 5.11.36: My World painted hills
  board31MyLeaf: 0xdc7a34, // 5.11.36: My World painted tree canopies
  board31Ground: 0x7a4a26, // 5.11.36: rich warm-brown orchard earth
  board31Block: 0xc8742e, // 5.11.36: autumn-orange blocks
  board31Pipe: 0x8a5a2b, // 5.11.36: bark-brown pipes
  board31Stair: 0xb5652c, // 5.11.36: russet steps
  board31Wall: 0x8e4e24, // 5.11.36: orchard end wall
  board31Mover: 0xd98a3c, // 5.11.36: floating autumn platforms
  board31LeafTrim: 0xe6b23c, // 5.11.36: golden fallen-leaf trim line along the top of Board 31 solids
  board31LeafTrimAlpha: 0.9, // 5.11.36: leaf trim opacity (0-1)
  appleBasketsOn: true,  // 5.11.36: cradle-and-toss apple baskets (Board 31 only). false (or ?appleBasketsOn=0) removes them
  appleBasketW: 44,      // 5.11.36: basket rim width (px); half-width 22 px
  appleBasketH: 22,      // 5.11.36: basket height (px)
  appleBasketHoldMs: 1800, // 5.11.36: max cradle time before the gentle auto-toss (ms)
  appleBasketTossVy: -340, // 5.11.36: upward velocity on the auto-toss (px/s, negative = up); 5.11.37: -210 -> -340 for a clear high arc
  appleBasketTapVy: -360, // 5.11.36: upward velocity if he taps the balloon while it is cradled (px/s); 5.11.37: -245 -> -360 so a tap stays at least as strong as the auto-toss
  appleBasketCooldownMs: 600, // 5.11.36: brief re-catch cooldown after a toss so the balloon clears the rim (ms)
  appleBasketX1: 9588,   // 5.11.36: apple basket 1 center x (px)
  appleBasketX2: 9656,   // 5.11.36: apple basket 2 center x (px)
  appleBasketX3: 9724,   // 5.11.36: apple basket 3 center x (px)
  appleBasketY: 446,     // 5.11.36: apple basket center y (px); basket sits on open ground
  appleBasketWicker: 0xb07a3c, // 5.11.36: woven wicker basket body
  appleBasketWickerDark: 0x7a4e22, // 5.11.36: wicker weave lines and shadow
  appleBasketRim: 0xd9a85a, // 5.11.36: braided rim
  appleBasketGlow: 0xffd86b, // 5.11.36: soft golden glow ring / cradle-time progress arc
  appleBasketChimeHz: 620, // 5.11.36: basket catch/toss chime base frequency (Hz)
  appleBasketVolume: 0.08, // 5.11.36: basket chime volume (0-1)
  board31UnlockClearText: 'Board 31 Clear! Board 32 Unlocked!', // 5.11.37: first Board 31 win title
  board32ClearText: 'Board 32 Clear!', // 5.11.37: Board 32 win title
  board32WalkerMul: 2.7, // 5.11.37: Board 32 walkers patrol at walkerSpeed x this
  board32LevelW: 10000,  // 5.11.37: Board 32 width (px)
  board32FlagX: 9860,    // 5.11.37: Board 32 flag pole center x (140 px before levelW, 100 px before end wall at 9960)
  board32CheckpointX: 2680, // 5.11.37: Board 32 mid-board checkpoint post x
  board32KeyX: 1870,     // 5.11.37: Board 32 key x (above high bonus ledge 2)
  board32KeyY: 192,      // 5.11.37: Board 32 key y (30 px above ledge 2 top at 222)
  board32GateX: 7240,    // 5.11.37: Board 32 locked gate center x (on open ground)
  board32SkyTop: 0x1d2a6b, // 5.11.37: Board 32 clear deep-twilight blue-indigo sky at the top
  board32SkyMid: 0x34479a, // 5.11.37: Board 32 twilight indigo sky
  board32SkyLow: 0x6a6cc4, // 5.11.37: Board 32 soft lavender-indigo sky near the ridge
  board32Star: 0xf3ecff, // 5.11.37: soft pastel stars
  board32StarLine: 0xb9c4ff, // 5.11.37: delicate constellation lines
  board32Moon: 0xfbe7a8, // 5.11.37: glowing pale-gold crescent moon
  board32Dome: 0xd9d6c8, // 5.11.37: silver-cream observatory domes
  board32DomeShade: 0x9fa3b8, // 5.11.37: dome shading / slit
  board32RidgeFar: 0x3b4278, // 5.11.37: far ridge silhouette
  board32RidgeNear: 0x2c3160, // 5.11.37: near ridge silhouette
  board32MySkyTop: 0x2a3680, // 5.11.37: My World painted twilight board-game sky top
  board32MySkyLow: 0x7b79cf, // 5.11.37: My World painted lower sky
  board32MyDome: 0xe8e2cf, // 5.11.37: My World painted observatory domes
  board32MyRidge: 0x3a3f74, // 5.11.37: My World painted ridge
  board32Ground: 0x6f7789, // 5.11.37: cool slate-stone walkway ground
  board32Block: 0x7d8599, // 5.11.37: slate blocks
  board32Pipe: 0x5d6578, // 5.11.37: dark slate pipes
  board32Stair: 0x78808f, // 5.11.37: slate steps
  board32Wall: 0x4b5266, // 5.11.37: observatory end wall
  board32Mover: 0x8b93a8, // 5.11.37: slate floating platforms
  board32BrassTrim: 0xd4a94a, // 5.11.37: warm brass rim trim along the top of Board 32 solids
  board32BrassTrimAlpha: 0.9, // 5.11.37: brass trim opacity (0-1)
  moonLanternsOn: true,  // 5.11.37: moon-gravity lanterns (Board 32 only). false (or ?moonLanternsOn=0) removes them
  moonLanternDurationMs: 8000, // 5.11.37: how long Moon Gravity lasts after touching a lantern (ms); another lantern refreshes it
  moonLanternGravMul: 0.55, // 5.11.37: balloon fall multiplier while Moon Gravity is active
  moonLanternJumpMul: 1.22, // 5.11.37: guy jump velocity multiplier while Moon Gravity is active
  moonLanternHitR: 22,   // 5.11.37: balloon pickup radius (px) for a lantern
  moonLanternPickupR: 12, // 5.11.37: visual lantern radius (px)
  moonLanternX1: 9788,   // 5.11.37: moon lantern 1 center x (px)
  moonLanternX2: 9856,   // 5.11.37: moon lantern 2 center x (px)
  moonLanternX3: 9924,   // 5.11.37: moon lantern 3 center x (px)
  moonLanternY: 446,     // 5.11.37: moon lantern center y (px); lantern sits on open ground
  moonLanternToastText: 'Moon Gravity!', // 5.11.37: toast text on lantern pickup
  moonLanternToastMs: 1100, // 5.11.37: lantern toast duration (ms)
  moonLanternChimeHz: 660, // 5.11.37: lantern pickup chime base frequency (Hz)
  moonLanternVolume: 0.09, // 5.11.37: lantern chime volume (0-1)
  moonLanternSparkles: 14, // 5.11.37: sparkle burst particles on lantern pickup
  moonLanternSparkleMs: 600, // 5.11.37: lantern sparkle lifetime (ms)
  moonLanternBrass: 0xd9ad4c, // 5.11.37: brass lantern frame
  moonLanternSilver: 0xdfe6f2, // 5.11.37: silver lantern trim and crescent
  moonLanternGlow: 0xfff0b8, // 5.11.37: glowing silver-gold core and halo
  moonBadgeHtml: '<span class="mlb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#2b3a86;border:1.5px solid #fbe7a8;color:#fff6d8;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M8.2 1.4c-2.9.6-4.6 2.4-4.6 4.6s1.7 4 4.6 4.6c-1.5-1.1-2.3-2.7-2.3-4.6s.8-3.5 2.3-4.6z" fill="#fbe7a8"/></svg></span>', // 5.11.37: compact crescent-moon HUD countdown badge while Moon Gravity is active
  board32UnlockClearText: 'Board 32 Clear! Board 33 Unlocked!', // 5.11.38: first Board 32 win title
  board33ClearText: 'Board 33 Clear!', // 5.11.38: Board 33 win title
  board33WalkerMul: 2.75, // 5.11.38: Board 33 walkers patrol at walkerSpeed x this
  board33LevelW: 10200,  // 5.11.38: Board 33 width (px)
  board33FlagX: 10060,   // 5.11.38: Board 33 flag pole center x (140 px before levelW, 100 px before end wall at 10160)
  board33CheckpointX: 2680, // 5.11.38: Board 33 mid-board checkpoint post x
  board33KeyX: 1870,     // 5.11.38: Board 33 key x (above high bonus ledge 2)
  board33KeyY: 192,      // 5.11.38: Board 33 key y (30 px above ledge 2 top at 222)
  board33GateX: 7240,    // 5.11.38: Board 33 locked gate center x (on open ground)
  board33SkyTop: 0xffe58a, // 5.11.38: Board 33 bright sunlit sky-gold at the top
  board33SkyMid: 0xffdca0, // 5.11.38: Board 33 warm sunlit gold sky
  board33SkyLow: 0xffc9a8, // 5.11.38: Board 33 soft peach horizon
  board33Sun: 0xfff8d0,  // 5.11.38: bright midday sun
  board33DuneFar: 0xf0c878, // 5.11.38: far rolling golden sand dunes
  board33DuneNear: 0xe0ad58, // 5.11.38: near rolling golden sand dunes
  board33PalmTrunk: 0x8a5a2e, // 5.11.38: date-palm trunks
  board33PalmFrond: 0x3f8a3a, // 5.11.38: lush green date-palm fronds
  board33PalmFrondLight: 0x62ad4a, // 5.11.38: sunlit date-palm frond highlight
  board33Date: 0xb5652a, // 5.11.38: date clusters
  board33Pool: 0x3fc4c8, // 5.11.38: shimmering turquoise oasis pool
  board33PoolDeep: 0x2496a6, // 5.11.38: oasis pool deeper edge
  board33PoolShine: 0xd8fbff, // 5.11.38: oasis pool shimmer highlight
  board33Mirage: 0xe8fbff, // 5.11.38: faint heat-shimmer mirage bands above the dunes
  board33MySkyTop: 0xffe9a0, // 5.11.38: My World painted sunlit board-game sky top
  board33MySkyLow: 0xffd0b0, // 5.11.38: My World painted peach lower sky
  board33MyDune: 0xe6b566, // 5.11.38: My World painted dunes
  board33MyPalm: 0x4c9a44, // 5.11.38: My World painted palm fronds
  board33MyPool: 0x55d0d0, // 5.11.38: My World painted oasis pool
  board33Ground: 0xd2a05a, // 5.11.38: warm sandstone-and-sand ground
  board33Block: 0xc9954e, // 5.11.38: sandstone blocks
  board33Pipe: 0xb07f3e, // 5.11.38: darker sandstone pipes
  board33Stair: 0xc48f4a, // 5.11.38: sandstone steps
  board33Wall: 0xa8743a, // 5.11.38: sandstone end wall
  board33Mover: 0xd9a862, // 5.11.38: sandstone floating platforms
  board33Terracotta: 0xc05a36, // 5.11.38: terracotta mosaic trim along the top of Board 33 solids
  board33MosaicGold: 0xf0c45a, // 5.11.38: gold mosaic tile accent in the trim
  board33MosaicTeal: 0x3fb0b4, // 5.11.38: turquoise mosaic tile accent in the trim
  board33TrimAlpha: 0.92, // 5.11.38: mosaic trim opacity (0-1)
  magicCarpetsOn: true,  // 5.11.38: hovering oasis carpets (Board 33 only). false (or ?magicCarpetsOn=0) removes them
  magicCarpetW: 52,      // 5.11.38: carpet width (px); half-width 26 px
  magicCarpetH: 10,      // 5.11.38: carpet thickness (px)
  magicCarpetAmpX: 24,   // 5.11.38: smooth horizontal sine-wave glide (px) around the base x
  magicCarpetSpeed: 1.5, // 5.11.38: horizontal glide frequency (rad/s)
  magicCarpetBob: 3,     // 5.11.38: gentle vertical hover bob (px)
  magicCarpetBobSpeed: 2.2, // 5.11.38: vertical hover bob frequency (rad/s)
  magicCarpetBounceVy: -260, // 5.11.38: upward bounce velocity when the falling balloon hits a carpet (px/s, negative = up)
  magicCarpetCooldownMs: 320, // 5.11.38: brief per-carpet debounce so a single bounce counts once (ms)
  magicCarpetFlashMs: 280, // 5.11.38: golden ripple shimmer along the rug after a bounce (ms)
  magicCarpetX1: 9988,   // 5.11.38: carpet 0 base x (px)
  magicCarpetY1: 355,    // 5.11.38: carpet 0 base y (px)
  magicCarpetPhase1: 0,  // 5.11.38: carpet 0 glide phase (rad)
  magicCarpetX2: 10056,  // 5.11.38: carpet 1 base x (px)
  magicCarpetY2: 335,    // 5.11.38: carpet 1 base y (px)
  magicCarpetPhase2: 2.1, // 5.11.38: carpet 1 glide phase (rad)
  magicCarpetX3: 10124,  // 5.11.38: carpet 2 base x (px)
  magicCarpetY3: 355,    // 5.11.38: carpet 2 base y (px)
  magicCarpetPhase3: 4.2, // 5.11.38: carpet 2 glide phase (rad)
  magicCarpetChimeHz: 587, // 5.11.38: carpet bounce chime base frequency (Hz)
  magicCarpetVolume: 0.08, // 5.11.38: carpet bounce chime volume (0-1)
  magicCarpetCrimson: 0xb3212f, // 5.11.38: woven crimson rug body
  magicCarpetCrimsonDark: 0x7c1420, // 5.11.38: crimson rug border and weave shadow
  magicCarpetGold: 0xf2c64b, // 5.11.38: gold woven diamonds, border and tassels
  magicCarpetGlow: 0xffe9a0, // 5.11.38: soft shimmering glow under the rug and bounce ripple
  board33UnlockClearText: 'Board 33 Clear! Board 34 Unlocked!', // 5.11.39: first Board 33 win title
  board34ClearText: 'Board 34 Clear!', // 5.11.39: Board 34 win title
  board34WalkerMul: 2.8, // 5.11.39: Board 34 walkers patrol at walkerSpeed x this
  board34LevelW: 10400,  // 5.11.39: Board 34 width (px)
  board34FlagX: 10260,   // 5.11.39: Board 34 flag pole center x (140 px before levelW, 100 px before end wall at 10360)
  board34CheckpointX: 2680, // 5.11.39: Board 34 mid-board checkpoint post x
  board34KeyX: 1870,     // 5.11.39: Board 34 key x (above high bonus ledge 2)
  board34KeyY: 192,      // 5.11.39: Board 34 key y (30 px above ledge 2 top at 222)
  board34GateX: 7240,    // 5.11.39: Board 34 locked gate center x (on open ground)
  board34SkyTop: 0xd6efe4, // 5.11.39: Board 34 soft jade mist at the top
  board34SkyLow: 0xcfe6f7, // 5.11.39: Board 34 pale sky blue toward the horizon
  board34MistFar: 0xb9d3d8, // 5.11.39: far misty mountain silhouettes
  board34MistNear: 0x9dc0bd, // 5.11.39: near misty mountain silhouettes
  board34MistBand: 0xf4fbf8, // 5.11.39: soft drifting mist bands
  board34BambooFar: 0x5fae78, // 5.11.39: far emerald bamboo stalks
  board34Bamboo: 0x2f8a4c, // 5.11.39: near emerald bamboo stalks
  board34BambooLight: 0x7fd08f, // 5.11.39: bamboo stalk highlight stripe
  board34BambooNode: 0x1f6a38, // 5.11.39: bamboo stalk nodes
  board34Leaf: 0x3f9e55,  // 5.11.39: bamboo leaf clusters
  board34LeafLight: 0x86d48a, // 5.11.39: sunlit bamboo leaf highlight
  board34Roof: 0xc23a2b, // 5.11.39: warm vermilion pagoda roofs
  board34RoofDark: 0x8e261c, // 5.11.39: vermilion roof underside shadow
  board34RoofGold: 0xf0c24a, // 5.11.39: gold pagoda roof trim and finials
  board34PagodaWall: 0xf1e6cf, // 5.11.39: pale pagoda walls
  board34MySkyTop: 0xdff2e6, // 5.11.39: My World painted jade-mist board-game sky top
  board34MySkyLow: 0xd8ecfa, // 5.11.39: My World painted pale-blue lower sky
  board34MyBamboo: 0x3f9c58, // 5.11.39: My World painted bamboo
  board34MyMountain: 0xa9c9c6, // 5.11.39: My World painted misty mountains
  board34Ground: 0xd9d4c6, // 5.11.39: pale-stone temple courtyard floor
  board34Block: 0xcfc9b8, // 5.11.39: pale-stone blocks
  board34Pipe: 0xbdb6a4, // 5.11.39: darker pale-stone pipes
  board34Stair: 0xc9c3b2, // 5.11.39: pale-stone steps
  board34Wall: 0xa9a290, // 5.11.39: pale-stone end wall
  board34Mover: 0xd4cebe, // 5.11.39: pale-stone floating platforms
  board34JadeTrim: 0x3f9a78, // 5.11.39: jade-tile trim along the top of Board 34 solids
  board34JadeLight: 0x7fd0ad, // 5.11.39: light jade tile accent in the trim
  board34TrimAlpha: 0.92, // 5.11.39: jade trim opacity (0-1)
  templeGongsOn: true,   // 5.11.39: temple wind-chime gongs (Board 34 only). false (or ?templeGongsOn=0) removes them
  templeGongR: 20,       // 5.11.39: gong disc radius (px)
  templeGongHitR: 24,    // 5.11.39: trigger distance (px) between balloon center and gong center, plus half the balloon radius
  templeGongWaveR: 220,  // 5.11.39: expanding golden soundwave stun radius (px) (5.11.40: 170 -> 220 so the higher center gong also reaches ground walkers)
  templeGongStunMs: 2500, // 5.11.39: nearby walkers within templeGongWaveR pause harmlessly (ms)
  templeGongLiftVy: -195, // 5.11.39: gentle upward balloon lift when ringing a gong (px/s, negative = up)
  templeGongCooldownMs: 3000, // 5.11.39: each gong re-arms after this (ms)
  templeGongWaveMs: 450, // 5.11.39: expanding golden soundwave ring animation length (ms)
  templeGongX1: 10188,   // 5.11.39: gong 0 center x (px)
  templeGongY1: 330,     // 5.11.39: gong 0 center y (px)
  templeGongX2: 10256,   // 5.11.39: gong 1 center x (px)
  templeGongY2: 295,     // 5.11.39: gong 1 center y (px)
  templeGongX3: 10324,   // 5.11.39: gong 2 center x (px)
  templeGongY3: 330,     // 5.11.39: gong 2 center y (px)
  templeGongHz: 392,     // 5.11.39: gong bell chime base frequency (Hz)
  templeGongVolume: 0.11, // 5.11.39: gong bell chime volume (0-1)
  templeGongBronze: 0xc8923a, // 5.11.39: gleaming bronze-gold gong disc
  templeGongBronzeDark: 0x8a5e1e, // 5.11.39: bronze gong rim and boss shadow
  templeGongGold: 0xf6d878, // 5.11.39: gold highlight and soundwave ring
  templeGongVermilion: 0xc23a2b, // 5.11.39: vermilion hanging arch frame
  templeGongStunTint: 0xffe08a, // 5.11.39: soft golden ring marks over gong-stunned walkers
  board34UnlockClearText: 'Board 34 Clear! Board 35 Unlocked!', // 5.11.40: first Board 34 win title
  board35ClearText: 'Board 35 Clear!', // 5.11.40: Board 35 win title
  board35WalkerMul: 2.85, // 5.11.40: Board 35 walkers patrol at walkerSpeed x this
  board35LevelW: 10600,  // 5.11.40: Board 35 width (px)
  board35FlagX: 10460,   // 5.11.40: Board 35 flag pole center x (140 px before levelW, 100 px before end wall at 10560)
  board35CheckpointX: 2680, // 5.11.40: Board 35 mid-board checkpoint post x
  board35KeyX: 1870,     // 5.11.40: Board 35 key x (above high bonus ledge 2)
  board35KeyY: 192,      // 5.11.40: Board 35 key y (30 px above ledge 2 top at 222)
  board35GateX: 7240,    // 5.11.40: Board 35 locked gate center x (on open ground)
  board35SkyTop: 0x1b1a4a, // 5.11.40: Board 35 twilight indigo at the top
  board35SkyLow: 0x0f4a52, // 5.11.40: Board 35 deep teal toward the horizon
  board35HorizonGlow: 0x2f7d78, // 5.11.40: faint teal glow along the horizon
  board35Star: 0xe8ecff, // 5.11.40: faint early stars
  board35Moon: 0xf3ecc8, // 5.11.40: pale rising moon
  board35CypressFar: 0x17304a, // 5.11.40: far cypress silhouettes
  board35Cypress: 0x0b1d2b, // 5.11.40: near cypress silhouettes
  board35Moss: 0x6f7f6a, // 5.11.40: hanging Spanish moss strands
  board35Water: 0x0c3038, // 5.11.40: dark marsh water behind the boardwalk
  board35WaterLine: 0x3f8a86, // 5.11.40: faint water shimmer lines
  board35Firefly: 0xd6ff6a, // 5.11.40: golden-green firefly glow
  board35FireflyCore: 0xf6ffc8, // 5.11.40: bright firefly core
  board35MySkyTop: 0x2a2a66, // 5.11.40: My World painted indigo board-game sky top
  board35MySkyLow: 0x1c6470, // 5.11.40: My World painted teal lower sky
  board35MyCypress: 0x16324a, // 5.11.40: My World painted cypress silhouettes
  board35Ground: 0x4a3424, // 5.11.40: dark marsh boardwalk planks
  board35Block: 0x543c2a, // 5.11.40: dark plank blocks
  board35Pipe: 0x3e2c1e, // 5.11.40: darker plank pipes
  board35Stair: 0x503826, // 5.11.40: dark plank steps
  board35Wall: 0x342418, // 5.11.40: dark plank end wall
  board35Mover: 0x5a4030, // 5.11.40: dark plank floating platforms
  board35PlankLine: 0x2a1c12, // 5.11.40: plank seams in the boardwalk
  board35LanternTrim: 0xf2a23a, // 5.11.40: warm lantern-lit trim along Board 35 solids
  board35LanternLight: 0xffd98a, // 5.11.40: warm lantern glow dots in the trim
  board35TrimAlpha: 0.9, // 5.11.40: lantern trim opacity (0-1)
  fireflyJarsOn: true,   // 5.11.40: firefly lantern jars (Board 35 only). false (or ?fireflyJarsOn=0) removes them
  fireflySwarmMs: 6000,  // 5.11.40: released firefly swarm orbits the balloon for this long (ms)
  fireflyCoinPullR: 150, // 5.11.40: while the swarm is active, uncollected coins within this distance of the balloon or the guy are pulled in (px)
  fireflyLiftVy: -175,   // 5.11.40: gentle upward balloon nudge when a jar uncorks (px/s, negative = up)
  fireflyCooldownMs: 3500, // 5.11.40: each jar re-arms after this (ms)
  fireflyPullSpeed: 360, // 5.11.40: speed (px/s) at which swarm-pulled coins move toward the guy
  fireflyCollectPad: 6,  // 5.11.40: extra reach (px) for a pulled coin to count as collected
  fireflyJarW: 26,       // 5.11.40: lantern jar width (px)
  fireflyJarH: 34,       // 5.11.40: lantern jar height (px)
  fireflyJarHitR: 26,    // 5.11.40: trigger distance (px) between balloon center and jar center, plus half the balloon radius
  fireflyJarX1: 10388,   // 5.11.40: jar 0 center x (px)
  fireflyJarY1: 335,     // 5.11.40: jar 0 center y (px)
  fireflyJarX2: 10456,   // 5.11.40: jar 1 center x (px)
  fireflyJarY2: 300,     // 5.11.40: jar 1 center y (px)
  fireflyJarX3: 10524,   // 5.11.40: jar 2 center x (px)
  fireflyJarY3: 335,     // 5.11.40: jar 2 center y (px)
  fireflySwarmN: 9,      // 5.11.40: fireflies drawn orbiting the balloon while the swarm is active
  fireflySwarmOrbitR: 40, // 5.11.40: swarm orbit radius around the balloon (px)
  fireflyHz: 880,        // 5.11.40: soft jar chime base frequency (Hz)
  fireflyVolume: 0.07,   // 5.11.40: soft jar chime volume (0-1)
  fireflyGlass: 0xbfe6e0, // 5.11.40: pale glass jar tint
  fireflyCork: 0xa8743e, // 5.11.40: cork stopper
  fireflyTwine: 0xe8c98a, // 5.11.40: twine around the jar neck and hanging cord
  fireflyBadgeHtml: '<span class="ffb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#1d3b2a;border:1.5px solid #d6ff6a;color:#f6ffc8;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="4" cy="7" r="2.2" fill="#d6ff6a"/><circle cx="8.5" cy="4" r="1.6" fill="#f6ffc8"/><circle cx="9" cy="9" r="1.2" fill="#d6ff6a"/></svg></span>', // 5.11.40: small glowing firefly HUD pill while the swarm is active
  board35UnlockClearText: 'Board 35 Clear! Board 36 Unlocked!', // 5.11.41: first Board 35 win title
  board36ClearText: 'Board 36 Clear!', // 5.11.41: Board 36 win title
  board36WalkerMul: 2.9, // 5.11.41: Board 36 walkers patrol at walkerSpeed x this
  board36LevelW: 10800,  // 5.11.41: Board 36 width (px)
  board36FlagX: 10660,   // 5.11.41: Board 36 flag pole center x (140 px before levelW, 100 px before end wall at 10760)
  board36CheckpointX: 2680, // 5.11.41: Board 36 mid-board checkpoint post x
  board36KeyX: 1870,     // 5.11.41: Board 36 key x (above high bonus ledge 2)
  board36KeyY: 192,      // 5.11.41: Board 36 key y (30 px above ledge 2 top at 222)
  board36GateX: 7240,    // 5.11.41: Board 36 locked gate center x (on open ground)
  board36SkyTop: 0x4f8fd6, // 5.11.41: Board 36 golden-hour blue at the top
  board36SkyMid: 0x9cc3e6, // 5.11.41: Board 36 pale blue mid sky
  board36SkyLow: 0xf7b56b, // 5.11.41: Board 36 warm apricot toward the horizon
  board36Sun: 0xffe08a,  // 5.11.41: low golden sun
  board36SunGlow: 0xffd27a, // 5.11.41: soft sun glow
  board36Cloud: 0xfff1dc, // 5.11.41: warm-lit clouds
  board36HillFar: 0x6fb35a, // 5.11.41: far rolling emerald hills
  board36HillNear: 0x4f9a45, // 5.11.41: near rolling emerald hills
  board36MillTower: 0x8a5a34, // 5.11.41: wooden Dutch-style windmill tower
  board36MillTowerDark: 0x5e3a1e, // 5.11.41: windmill tower outline and cap
  board36MillSail: 0xf3e2b8, // 5.11.41: canvas windmill sails
  board36MillFrame: 0x6b4423, // 5.11.41: wooden sail frames and lattice
  board36SunflowerPetal: 0xffc928, // 5.11.41: golden sunflower petals
  board36SunflowerCenter: 0x5a3416, // 5.11.41: dark sunflower seed head
  board36SunflowerStem: 0x3f7f2e, // 5.11.41: sunflower stems and leaves
  board36MySkyTop: 0x5a9be0, // 5.11.41: My World painted blue board-game sky top
  board36MySkyLow: 0xffc27a, // 5.11.41: My World painted apricot lower sky
  board36MyHill: 0x5aa84e, // 5.11.41: My World painted emerald hills
  board36Ground: 0xb5623a, // 5.11.41: warm terracotta cobble ground
  board36Block: 0xc06a40, // 5.11.41: terracotta blocks
  board36Pipe: 0xa3562f, // 5.11.41: darker terracotta pipes
  board36Stair: 0xba643b, // 5.11.41: terracotta steps
  board36Wall: 0x8f4a28, // 5.11.41: terracotta end wall
  board36Mover: 0xc87246, // 5.11.41: terracotta floating platforms
  board36CobbleLine: 0x8a4626, // 5.11.41: cobble seams in the ground
  board36GrassTrim: 0x7cc24a, // 5.11.41: sunlit grass trim along Board 36 solids
  board36GrassLight: 0xb6e36a, // 5.11.41: bright grass blade tips in the trim
  board36TrimAlpha: 0.95, // 5.11.41: grass trim opacity (0-1)
  pinwheelsOn: true,     // 5.11.41: windmill breeze pinwheels (Board 36 only). false (or ?pinwheelsOn=0) removes them
  pinwheelTailwindMs: 4000, // 5.11.41: tailwind lasts this long (ms)
  pinwheelSpeedMul: 1.35, // 5.11.41: during a tailwind the guy's horizontal run speed is scaled by this
  pinwheelBoostVx: 140,  // 5.11.41: forward balloon push when a pinwheel spins up (px/s, added to vx)
  pinwheelLiftVy: -185,  // 5.11.41: upward balloon lift when a pinwheel spins up (px/s, negative = up)
  pinwheelCooldownMs: 3000, // 5.11.41: each pinwheel re-arms after this (ms)
  pinwheelSpinIdle: 1.2, // 5.11.41: idle pinwheel rotation speed (rad/s)
  pinwheelSpinFast: 14,  // 5.11.41: rotation speed right after a pinwheel is triggered (rad/s), easing back to idle
  pinwheelSpinDecayMs: 1600, // 5.11.41: time for the fast spin to ease back to idle (ms)
  pinwheelR: 24,         // 5.11.41: pinwheel blade radius (px)
  pinwheelHitR: 28,      // 5.11.41: trigger distance (px) between balloon center and pinwheel hub, plus half the balloon radius
  pinwheelX1: 10588,     // 5.11.41: pinwheel 0 hub x (px)
  pinwheelY1: 330,       // 5.11.41: pinwheel 0 hub y (px)
  pinwheelX2: 10656,     // 5.11.41: pinwheel 1 hub x (px)
  pinwheelY2: 295,       // 5.11.41: pinwheel 1 hub y (px)
  pinwheelX3: 10724,     // 5.11.41: pinwheel 2 hub x (px)
  pinwheelY3: 330,       // 5.11.41: pinwheel 2 hub y (px)
  pinwheelPost: 0x7a4e2a, // 5.11.41: tall wooden pinwheel post
  pinwheelPostDark: 0x4e3018, // 5.11.41: post outline
  pinwheelBladeA: 0xf6c445, // 5.11.41: golden canvas blade
  pinwheelBladeB: 0xe8703a, // 5.11.41: terracotta canvas blade
  pinwheelBladeC: 0xf7efd8, // 5.11.41: cream canvas blade
  pinwheelBladeD: 0x5aa84e, // 5.11.41: emerald canvas blade
  pinwheelHub: 0x8a2e1e, // 5.11.41: pinwheel hub pin
  pinwheelGust: 0xfff6dc, // 5.11.41: breeze streaks drawn while a tailwind is active
  pinwheelHz: 620,       // 5.11.41: breeze whoosh chime base frequency (Hz)
  pinwheelVolume: 0.07,  // 5.11.41: breeze whoosh chime volume (0-1)
  pinwheelBadgeHtml: '<span class="pwb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#7a4e2a;border:1.5px solid #f6c445;color:#fff6dc;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M6 6 L6 1.2 A2.4 2.4 0 0 1 8.4 3.6 Z" fill="#f6c445"/><path d="M6 6 L10.8 6 A2.4 2.4 0 0 1 8.4 8.4 Z" fill="#e8703a"/><path d="M6 6 L6 10.8 A2.4 2.4 0 0 1 3.6 8.4 Z" fill="#5aa84e"/><path d="M6 6 L1.2 6 A2.4 2.4 0 0 1 3.6 3.6 Z" fill="#f7efd8"/></svg></span>', // 5.11.41: small pinwheel HUD pill with countdown while the tailwind is active
  board36UnlockClearText: 'Board 36 Clear! Board 37 Unlocked!', // 5.11.42: first Board 36 win title
  board37ClearText: 'Board 37 Clear!', // 5.11.42: Board 37 win title
  board37WalkerMul: 2.95, // 5.11.42: Board 37 walkers patrol at walkerSpeed x this
  board37LevelW: 11000,  // 5.11.42: Board 37 width (px)
  board37FlagX: 10860,   // 5.11.42: Board 37 flag pole center x (140 px before levelW, 100 px before end wall at 10960)
  board37CheckpointX: 2680, // 5.11.42: Board 37 mid-board checkpoint post x
  board37KeyX: 1870,     // 5.11.42: Board 37 key x (above high bonus ledge 2)
  board37KeyY: 192,      // 5.11.42: Board 37 key y (30 px above ledge 2 top at 222)
  board37GateX: 7240,    // 5.11.42: Board 37 locked gate center x (on open ground)
  board37SkyTop: 0x0b1f4d, // 5.11.42: deep sapphire at the cavern ceiling
  board37SkyMid: 0x1d4f8f, // 5.11.42: mid cavern blue
  board37SkyLow: 0x5fc8e0, // 5.11.42: glacial cyan toward the cavern floor
  board37Ceiling: 0x081638, // 5.11.42: dark cavern ceiling rock
  board37Icicle: 0xbfeeff, // 5.11.42: translucent hanging icicles
  board37IcicleEdge: 0x7fd4f0, // 5.11.42: icicle edges and inner shine
  board37CrystalCyan: 0x4fe3f2, // 5.11.42: glowing cyan crystal facets
  board37CrystalViolet: 0xa56bff, // 5.11.42: glowing violet crystal facets
  board37CrystalLight: 0xe6fbff, // 5.11.42: bright crystal facet highlights
  board37CrystalGlow: 0x8ad8ff, // 5.11.42: soft glow behind crystal clusters
  board37RockFar: 0x16356e, // 5.11.42: far cavern rock wall
  board37RockNear: 0x102a58, // 5.11.42: near cavern rock wall
  board37MySkyTop: 0x14306a, // 5.11.42: My World painted sapphire cavern top
  board37MySkyLow: 0x6fd2e8, // 5.11.42: My World painted glacial cyan lower cavern
  board37MyRock: 0x1b3d78, // 5.11.42: My World painted cavern rock
  board37Ground: 0x9fd8ee, // 5.11.42: frosted ice-block ground
  board37Block: 0xa8dcf0, // 5.11.42: frosted ice blocks
  board37Pipe: 0x86c6e2, // 5.11.42: deeper frosted ice pipes
  board37Stair: 0xa0d6ec, // 5.11.42: frosted ice steps
  board37Wall: 0x6fb4d4, // 5.11.42: frosted ice end wall
  board37Mover: 0xaee0f2, // 5.11.42: frosted ice floating platforms
  board37IceLine: 0x6fb6d6, // 5.11.42: ice-block seams in the ground
  board37FrostTrim: 0xe8fbff, // 5.11.42: frosted white trim along Board 37 solids
  board37Sparkle: 0xffffff, // 5.11.42: sparkling crystal flecks in the trim
  board37TrimAlpha: 0.95, // 5.11.42: frost trim opacity (0-1)
  prismShardsOn: true,   // 5.11.42: crystal prism shards (Board 37 only). false (or ?prismShardsOn=0) removes them
  prismShieldMs: 5000,   // 5.11.42: crystal frost shield lasts this long (ms) unless consumed by a bare-ground save
  prismSaveVy: -250,     // 5.11.42: upward bounce (px/s) when the frost shield absorbs a bare-ground hit
  prismLiftVy: -180,     // 5.11.42: upward balloon lift when a prism is touched (px/s, negative = up)
  prismCooldownMs: 4000, // 5.11.42: each prism re-arms after this (ms)
  prismR: 22,            // 5.11.42: prism half-height (px)
  prismHitR: 26,         // 5.11.42: trigger distance (px) between balloon center and prism center, plus half the balloon radius
  prismBobPx: 7,         // 5.11.42: gentle bob amplitude (px)
  prismBobHz: 0.6,       // 5.11.42: gentle bob frequency (Hz)
  prismGraceMs: 450,     // 5.11.42: after a frost shield save, quick re-hits of bare ground are ignored for this long (ms)
  prismCyan: 0x4fe3f2,   // 5.11.42: prism cyan facet
  prismViolet: 0xa56bff, // 5.11.42: prism violet facet
  prismLight: 0xeafcff,  // 5.11.42: prism bright facet highlight
  prismEdge: 0x1f3f7a,   // 5.11.42: prism outline
  prismHalo: 0x7fe6ff,   // 5.11.42: frost shield halo cyan
  prismHaloViolet: 0xb98cff, // 5.11.42: frost shield halo violet rim
  prismHz: 1320,         // 5.11.42: crystalline chime base frequency (Hz)
  prismVolume: 0.07,     // 5.11.42: crystalline chime volume (0-1)
  prismSavedText: 'Frost Shield!', // 5.11.42: toast text when the frost shield absorbs a bare-ground hit
  prismToastMs: 900,     // 5.11.42: frost shield save toast duration (ms)
  prismBadgeHtml: '<span class="psb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#12305e;border:1.5px solid #7fe6ff;color:#eafcff;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M6 0.8 L10.6 4 L6 11.2 L1.4 4 Z" fill="#7fe6ff" stroke="#b98cff" stroke-width="0.9"/><path d="M6 0.8 L6 11.2 L1.4 4 Z" fill="#b98cff" opacity="0.7"/></svg></span>', // 5.11.42: small crystal shield HUD pill with countdown while the frost shield is active
  board37UnlockClearText: 'Board 37 Clear! Board 38 Unlocked!', // 5.11.43: first Board 37 win title
  board38ClearText: 'Board 38 Clear!', // 5.11.43: Board 38 win title
  board38WalkerMul: 3.0, // 5.11.43: Board 38 walkers patrol at walkerSpeed x this
  board38LevelW: 11200,  // 5.11.43: Board 38 width (px)
  board38FlagX: 11060,   // 5.11.43: Board 38 flag pole center x (140 px before levelW, 100 px before end wall at 11160)
  board38CheckpointX: 2680, // 5.11.43: Board 38 mid-board checkpoint post x
  board38KeyX: 1870,     // 5.11.43: Board 38 key x (above high bonus ledge 2)
  board38KeyY: 192,      // 5.11.43: Board 38 key y (30 px above ledge 2 top at 222)
  board38GateX: 7240,    // 5.11.43: Board 38 locked gate center x (on open ground)
  board38SkyTop: 0xd98a2b, // 5.11.43: warm amber at the top of the workshop
  board38SkyMid: 0xb8642a, // 5.11.43: copper mid workshop
  board38SkyLow: 0x6e4636, // 5.11.43: copper smoke toward the foundry floor
  board38MySkyTop: 0xe8a24a, // 5.11.43: My World painted amber workshop top
  board38MySkyLow: 0x7d5240, // 5.11.43: My World painted copper-smoke lower workshop
  board38BackWall: 0x5a3a2c, // 5.11.43: dark back wall band of the workshop
  board38Gear: 0xc8922e,   // 5.11.43: giant background brass gear body
  board38GearDark: 0x8a5e1c, // 5.11.43: background brass gear rim and spokes
  board38GearLight: 0xf2cf6a, // 5.11.43: background brass gear highlight
  board38GearHub: 0x4a2e1a, // 5.11.43: background gear hub hole
  board38GearSpin: 0.12,   // 5.11.43: background gear turning speed (radians per second)
  board38Iron: 0x3b3a3e,   // 5.11.43: riveted iron arch
  board38IronLight: 0x5c5a60, // 5.11.43: iron arch highlight edge
  board38Rivet: 0x9a8a70,  // 5.11.43: iron rivets
  board38Furnace: 0xff8a1e, // 5.11.43: glowing furnace alcove fire
  board38FurnaceCore: 0xffe08a, // 5.11.43: bright furnace core
  board38FurnaceGlow: 0xffb347, // 5.11.43: soft furnace glow
  board38Smoke: 0x8a7066,  // 5.11.43: drifting copper smoke puffs
  board38Ground: 0x3e4048, // 5.11.43: dark slate ground
  board38Block: 0x474a52,  // 5.11.43: dark slate blocks
  board38Pipe: 0x8a5e1c,   // 5.11.43: brass pipes
  board38Stair: 0x42454d,  // 5.11.43: dark slate steps
  board38Wall: 0x33353b,   // 5.11.43: dark slate end wall
  board38Mover: 0x5a4a30,  // 5.11.43: brass-plate floating platforms
  board38BrassPlate: 0xb8862c, // 5.11.43: brass plates set into the slate ground
  board38CopperRivet: 0xd97a3a, // 5.11.43: copper rivet trim
  board38PlateLine: 0x23252a, // 5.11.43: seams between slate and brass plates
  board38TrimAlpha: 0.95,  // 5.11.43: brass/copper trim opacity (0-1)
  timeCogsOn: true,      // 5.11.43: clockwork time cogs (Board 38 only). false (or ?timeCogsOn=0) removes them
  timeCogSlowMs: 5000,   // 5.11.43: clockwork slow-time field lasts this long (ms)
  timeCogWalkerMul: 0.45, // 5.11.43: all walkers move at this fraction of their normal speed while slow-time is active
  timeCogLiftVy: -185,   // 5.11.43: upward balloon lift when a time cog is touched (px/s, negative = up)
  timeCogCooldownMs: 4000, // 5.11.43: each time cog re-arms after this (ms)
  timeCogR: 22,          // 5.11.43: time cog outer radius including teeth (px)
  timeCogHitR: 26,       // 5.11.43: trigger distance (px) between balloon center and time cog center, plus half the balloon radius
  timeCogSpin: 0.9,      // 5.11.43: armed time cog rotation speed (radians per second)
  timeCogSlowSpin: 0.18, // 5.11.43: time cog rotation speed while slow-time is active (radians per second)
  timeCogBrass: 0xd9a53a, // 5.11.43: time cog golden-brass body
  timeCogBrassDark: 0x8a5e1c, // 5.11.43: time cog outline and hub
  timeCogLight: 0xffe59a, // 5.11.43: time cog highlight
  timeCogGlow: 0xffb347,  // 5.11.43: amber glow while slow-time is active
  timeCogHz: 880,        // 5.11.43: clockwork chime base frequency (Hz)
  timeCogVolume: 0.07,   // 5.11.43: clockwork chime volume (0-1)
  timeCogBadgeHtml: '<span class="tcb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#5a3a12;border:1.5px solid #f2cf6a;color:#fff3cf;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M6 1 L7 2.4 L8.6 2 L8.9 3.6 L10.4 4.2 L9.7 5.6 L10.6 6.9 L9.2 7.7 L9.2 9.3 L7.6 9.2 L6.6 10.5 L5.4 9.3 L3.8 9.6 L3.6 8 L2.1 7.4 L2.8 5.9 L1.8 4.6 L3.3 3.8 L3.3 2.2 L4.9 2.4 Z" fill="#f2cf6a" stroke="#8a5e1c" stroke-width="0.6"/><circle cx="6" cy="6" r="1.8" fill="#5a3a12"/></svg></span>', // 5.11.43: small golden gear HUD pill with countdown while slow-time is active
  board38UnlockClearText: 'Board 38 Clear! Board 39 Unlocked!', // 5.11.44: first Board 38 win title
  board39ClearText: 'Board 39 Clear!', // 5.11.44: Board 39 win title
  board39WalkerMul: 3.05, // 5.11.44: Board 39 walkers patrol at walkerSpeed x this
  board39LevelW: 11400,  // 5.11.44: Board 39 width (px)
  board39FlagX: 11260,   // 5.11.44: Board 39 flag pole center x (140 px before levelW, 100 px before end wall at 11360)
  board39CheckpointX: 2680, // 5.11.44: Board 39 mid-board checkpoint post x
  board39KeyX: 1870,     // 5.11.44: Board 39 key x (above high bonus ledge 2)
  board39KeyY: 192,      // 5.11.44: Board 39 key y (30 px above ledge 2 top at 222)
  board39GateX: 7240,    // 5.11.44: Board 39 locked gate center x (on open ground)
  board39SkyTop: 0x3b1f4f, // 5.11.44: dusk plum at the top of the sky
  board39SkyMid: 0x8a3f6b, // 5.11.44: plum-rose mid sky
  board39SkyLow: 0xf2a26b, // 5.11.44: rose-gold glow at the horizon
  board39MySkyTop: 0x4a2a63, // 5.11.44: My World painted plum sky top
  board39MySkyLow: 0xf7b27e, // 5.11.44: My World painted rose-gold horizon
  board39Star: 0xfff1d6,   // 5.11.44: first evening stars high in the dusk sky
  board39Sun: 0xffc98a,    // 5.11.44: low setting sun disc on the horizon
  board39Water: 0x0f4a52,  // 5.11.44: shimmering dark-teal harbor water
  board39WaterDeep: 0x0a343b, // 5.11.44: deeper teal toward the dock
  board39WaterGlint: 0xf6c58a, // 5.11.44: rose-gold shimmer streaks on the water
  board39Boat: 0x1a1424,   // 5.11.44: silhouetted sailboat hulls and sails
  board39MastLight: 0xffd36b, // 5.11.44: warm mast lights on the sailboats
  board39PierPost: 0x4a2f1e, // 5.11.44: weathered pier posts
  board39PierPostLight: 0x6b4630, // 5.11.44: pier post highlight edge
  board39LanternRed: 0xe0503a, // 5.11.44: glowing red paper harbor lantern
  board39LanternGold: 0xffb347, // 5.11.44: glowing amber paper harbor lantern
  board39LanternGlow: 0xffd98a, // 5.11.44: soft glow around the paper lanterns
  board39LanternCord: 0x2a1a14, // 5.11.44: cord strung between pier posts
  board39Dock: 0x6e4a2e,   // 5.11.44: weathered timber dock planks
  board39DockDark: 0x4a2f1c, // 5.11.44: dock plank seams and grain
  board39DockLight: 0x8a6240, // 5.11.44: dock plank highlight
  board39Bollard: 0xb08a3a, // 5.11.44: brass bollard trim along the dock edge
  board39BollardLight: 0xe6c46a, // 5.11.44: brass bollard highlight
  board39Ground: 0x6e4a2e, // 5.11.44: timber dock ground
  board39Block: 0x7a5436,  // 5.11.44: timber dock blocks
  board39Pipe: 0x4a2f1e,   // 5.11.44: pier-post pipes
  board39Stair: 0x74502f,  // 5.11.44: timber steps
  board39Wall: 0x5a3a22,   // 5.11.44: timber end wall
  board39Mover: 0x7d5836,  // 5.11.44: floating dock platforms
  board39TrimAlpha: 0.95,  // 5.11.44: plank seam and brass trim opacity (0-1)
  buoyBellsOn: true,     // 5.11.44: harbor buoy bells (Board 39 only). false (or ?buoyBellsOn=0) removes them
  buoyBellMagnetMs: 5000, // 5.11.44: beacon drift lasts this long (ms): the balloon is gently pulled toward the guy's x
  buoyBellPullSpeed: 220, // 5.11.44: fastest sideways speed (px/s) the beacon drift steers the balloon toward the guy
  buoyBellPullGain: 2.5,  // 5.11.44: target sideways speed = horizontal gap to the guy x this (px/s per px), capped at buoyBellPullSpeed
  buoyBellPullSmooth: 4,  // 5.11.44: how quickly (1/s) the balloon's sideways speed eases toward the beacon drift target
  buoyBellLiftVy: -190,   // 5.11.44: upward balloon lift when a buoy bell is touched (px/s, negative = up)
  buoyBellCooldownMs: 3500, // 5.11.44: each buoy bell re-arms after this (ms)
  buoyBellW: 30,         // 5.11.44: buoy bell body width (px)
  buoyBellH: 40,         // 5.11.44: buoy bell body height (px)
  buoyBellHitR: 26,      // 5.11.44: trigger distance (px) between balloon center and buoy bell center, plus half the balloon radius
  buoyBellBobPx: 5,      // 5.11.44: buoy bell bob amplitude (px)
  buoyBellBobHz: 0.6,    // 5.11.44: buoy bell bob frequency (Hz)
  buoyBellRed: 0xd63a2f, // 5.11.44: buoy bell red stripe
  buoyBellWhite: 0xf6f1e6, // 5.11.44: buoy bell white stripe
  buoyBellDark: 0x5a1a14, // 5.11.44: buoy bell outline
  buoyBellGold: 0xe6b84a, // 5.11.44: golden clapper and cap trim
  buoyBellBeacon: 0xffd36b, // 5.11.44: warm lantern beacon on top of the buoy bell
  buoyBellHz: 220,       // 5.11.44: deep harbor bell chime base frequency (Hz)
  buoyBellVolume: 0.09,  // 5.11.44: harbor bell chime volume (0-1)
  buoyBellBadgeHtml: '<span class="bbb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#5a1a14;border:1.5px solid #f6f1e6;color:#fff6e6;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="1.8" r="1.4" fill="#ffd36b"/><path d="M3 4.2 Q6 2.8 9 4.2 L9.6 9.2 Q6 10.6 2.4 9.2 Z" fill="#d63a2f" stroke="#5a1a14" stroke-width="0.6"/><rect x="2.8" y="5.8" width="6.6" height="1.8" fill="#f6f1e6"/><circle cx="6" cy="9.4" r="0.9" fill="#e6b84a"/></svg></span>', // 5.11.44: small red-and-white buoy HUD pill with countdown while beacon drift is active
  board39UnlockClearText: 'Board 39 Clear! Board 40 Unlocked!', // 5.11.45: first Board 39 win title
  board40ClearText: 'Board 40 Clear!', // 5.11.45: Board 40 win title
  board40WalkerMul: 3.1, // 5.11.45: Board 40 walkers patrol at walkerSpeed x this
  board40LevelW: 11600,  // 5.11.45: Board 40 width (px)
  board40FlagX: 11460,   // 5.11.45: Board 40 flag pole center x (140 px before levelW, 100 px before end wall at 11560)
  board40CheckpointX: 2680, // 5.11.45: Board 40 mid-board checkpoint post x
  board40KeyX: 1870,     // 5.11.45: Board 40 key x (above high bonus ledge 2)
  board40KeyY: 192,      // 5.11.45: Board 40 key y (30 px above ledge 2 top at 222)
  board40GateX: 7240,    // 5.11.45: Board 40 locked gate center x (on open ground)
  board40SkyTop: 0x0b0a2e, // 5.11.45: deep midnight indigo at the top of the sky
  board40SkyMid: 0x1b1a55, // 5.11.45: midnight indigo mid sky
  board40SkyLow: 0x2e2a72, // 5.11.45: lighter indigo toward the cloud horizon
  board40MySkyTop: 0x141240, // 5.11.45: My World painted midnight indigo sky top
  board40MySkyLow: 0x3a3486, // 5.11.45: My World painted lighter indigo horizon
  board40Star: 0xf2f0ff,   // 5.11.45: stars in the midnight sky
  board40AuroraGreen: 0x3ff0a0, // 5.11.45: emerald aurora ribbon
  board40AuroraGreenLight: 0xb8ffd9, // 5.11.45: bright emerald aurora edge
  board40AuroraMagenta: 0xf05ad0, // 5.11.45: magenta aurora ribbon
  board40AuroraMagentaLight: 0xffc2f0, // 5.11.45: bright magenta aurora edge
  board40Cloud: 0xd9d4f2,  // 5.11.45: soft cloud bank along the horizon
  board40CloudLight: 0xf4f1ff, // 5.11.45: cloud bank highlight
  board40Ivory: 0xf3ecd9,  // 5.11.45: ivory cloud-palace walls and spires
  board40IvoryShade: 0xcfc4a6, // 5.11.45: ivory wall shade
  board40Gold: 0xe6bf55,   // 5.11.45: gold spire roofs, trim and inlay
  board40GoldLight: 0xffe79a, // 5.11.45: gold highlight
  board40PalaceWindow: 0xffd98a, // 5.11.45: warm lit palace windows
  board40Marble: 0xf1eef6, // 5.11.45: pearl-white marble parapet floor
  board40MarbleShade: 0xd2cde0, // 5.11.45: marble tile seams and veins
  board40MarbleLight: 0xffffff, // 5.11.45: marble highlight
  board40Ground: 0xf1eef6, // 5.11.45: pearl marble ground
  board40Block: 0xe6e1f0,  // 5.11.45: pearl marble blocks
  board40Pipe: 0xd8d0e4,   // 5.11.45: marble column pipes
  board40Stair: 0xece7f2,  // 5.11.45: marble steps
  board40Wall: 0xdcd5ea,   // 5.11.45: marble end wall
  board40Mover: 0xe9e4f1,  // 5.11.45: floating marble platforms
  board40TrimAlpha: 0.95,  // 5.11.45: gold inlay trim opacity (0-1)
  auroraRingsOn: true,     // 5.11.45: aurora star rings (Board 40 only). false (or ?auroraRingsOn=0) removes them
  auroraBurstMs: 5000,     // 5.11.45: aurora trail duration after touching a ring (ms)
  auroraBonusCoins: 3,     // 5.11.45: bonus coins added to the run's coin tally per ring touch
  auroraGravMul: 0.72,     // 5.11.45: balloon falling gravity multiplier while the aurora trail is active
  auroraLiftVy: -210,      // 5.11.45: upward lift given to the balloon when it touches a ring (vy = min(vy, this))
  auroraCooldownMs: 4000,  // 5.11.45: each aurora star ring re-arms after this (ms)
  auroraRingR: 22,         // 5.11.45: aurora star ring outer radius (px)
  auroraRingHitR: 26,      // 5.11.45: trigger distance (px) between balloon center and ring center, plus half the balloon radius
  auroraRingBobPx: 4,      // 5.11.45: ring bob amplitude (px)
  auroraRingBobHz: 0.5,    // 5.11.45: ring bob frequency (Hz)
  auroraRingSpinHz: 0.25,  // 5.11.45: ring orbit spin frequency (Hz)
  auroraGold: 0xf6d365,    // 5.11.45: gold four-point star and gold ring arc
  auroraHz: 1046,          // 5.11.45: shimmering harp chord base frequency (Hz)
  auroraVolume: 0.06,      // 5.11.45: harp chord volume (0-1)
  auroraTrailDots: 9,      // 5.11.45: stardust trail dots behind the balloon while the aurora trail is active
  auroraBadgeHtml: '<span class="arb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#123d2e;border:1.5px solid #f05ad0;color:#eafff4;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="none" stroke="#3ff0a0" stroke-width="1.2"/><path d="M6 1.6 L7.1 4.9 L10.4 6 L7.1 7.1 L6 10.4 L4.9 7.1 L1.6 6 L4.9 4.9 Z" fill="#f6d365" stroke="#f05ad0" stroke-width="0.5"/></svg></span>', // 5.11.45: small emerald-magenta star HUD pill with countdown while the aurora trail is active
  board40UnlockClearText: 'Board 40 Clear! Board 41 Unlocked!', // 5.11.46: first Board 40 win title
  board41ClearText: 'Board 41 Clear!', // 5.11.46: Board 41 win title
  board41WalkerMul: 3.15, // 5.11.46: Board 41 walkers patrol at walkerSpeed x this
  board41LevelW: 11800,  // 5.11.46: Board 41 width (px)
  board41FlagX: 11660,   // 5.11.46: Board 41 flag pole center x (140 px before levelW, 100 px before end wall at 11760)
  board41CheckpointX: 2680, // 5.11.46: Board 41 mid-board checkpoint post x
  board41KeyX: 1870,     // 5.11.46: Board 41 key x (above high bonus ledge 2)
  board41KeyY: 192,      // 5.11.46: Board 41 key y (30 px above ledge 2 top at 222)
  board41GateX: 7240,    // 5.11.46: Board 41 locked gate center x (on open ground)
  board41SkyTop: 0x2fb8c9, // 5.11.46: bright desert turquoise at the top of the sky
  board41SkyMid: 0x8fd6cf, // 5.11.46: pale turquoise mid sky
  board41SkyLow: 0xf2c27a, // 5.11.46: warm ochre toward the canyon horizon
  board41MySkyTop: 0x3cc3cf, // 5.11.46: My World painted turquoise sky top
  board41MySkyLow: 0xf6cb86, // 5.11.46: My World painted warm ochre horizon
  board41Sun: 0xfff1b0,    // 5.11.46: desert sun glow
  board41MesaFar: 0xd98a5c, // 5.11.46: distant hazy terracotta mesa buttes
  board41Mesa: 0xc4613c,   // 5.11.46: terracotta mesa butte bodies
  board41MesaDark: 0x9c3f2e, // 5.11.46: crimson shaded mesa faces
  board41MesaLight: 0xe08a55, // 5.11.46: sunlit mesa tops and ledges
  board41MesaCap: 0xb5503a, // 5.11.46: flat mesa cap rock
  board41Saguaro: 0x3f6b3a, // 5.11.46: saguaro cactus silhouettes
  board41SaguaroLight: 0x5a8a4c, // 5.11.46: saguaro highlight ribs
  board41Ridge: 0xa8503a,  // 5.11.46: canyon ridge along the horizon
  board41Sand: 0xe2b070,   // 5.11.46: sun-baked sandstone ground
  board41SandLight: 0xf0c98c, // 5.11.46: light sandstone stripe
  board41StrataRed: 0xc26a45, // 5.11.46: red canyon-strata stripe
  board41StrataDark: 0x8f4632, // 5.11.46: dark canyon-strata stripe
  board41Ground: 0xe2b070, // 5.11.46: sandstone ground
  board41Block: 0xd9a468,  // 5.11.46: sandstone blocks
  board41Pipe: 0xc98f58,   // 5.11.46: sandstone column pipes
  board41Stair: 0xdead74,  // 5.11.46: sandstone steps
  board41Wall: 0xc99a62,   // 5.11.46: sandstone end wall
  board41Mover: 0xdca96c,  // 5.11.46: floating sandstone platforms
  board41TrimAlpha: 0.9,   // 5.11.46: canyon-strata trim opacity (0-1)
  dustDevilsOn: true,      // 5.11.46: canyon dust devils (Board 41 only). false (or ?dustDevilsOn=0) removes them
  dustDevilLiftVy: -275,   // 5.11.46: upward launch given to the balloon when it touches a dust devil (vy = min(vy, this))
  dustDevilJumpMs: 5000,   // 5.11.46: canyon super-jump duration after touching a dust devil (ms)
  dustDevilJumpMul: 1.35,  // 5.11.46: the guy's jump velocity multiplier while the canyon super-jump is active
  dustDevilCooldownMs: 3500, // 5.11.46: each dust devil re-arms after this (ms)
  dustDevilHitR: 26,       // 5.11.46: trigger distance (px) between balloon center and dust devil center, plus half the balloon radius
  dustDevilH: 64,          // 5.11.46: dust devil funnel height (px)
  dustDevilW: 44,          // 5.11.46: dust devil funnel top width (px)
  dustDevilSpinHz: 1.4,    // 5.11.46: dust devil swirl frequency (Hz)
  dustDevilBobPx: 4,       // 5.11.46: dust devil hover bob amplitude (px)
  dustDevilBobHz: 0.6,     // 5.11.46: dust devil hover bob frequency (Hz)
  dustDevilTerra: 0xc4613c, // 5.11.46: terracotta funnel color
  dustDevilTerraLight: 0xe5955f, // 5.11.46: light terracotta swirl
  dustDevilGold: 0xf0c060, // 5.11.46: gold funnel swirl and sand motes
  dustDevilHz: 180,        // 5.11.46: swirling wind whoosh base frequency (Hz)
  dustDevilVolume: 0.08,   // 5.11.46: wind whoosh volume (0-1)
  dustDevilBadgeHtml: '<span class="ddb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#5a2a16;border:1.5px solid #f0c060;color:#fff1d6;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M1.5 1.8 L10.5 1.8 L7.2 6.4 L6.6 10.4 L5.4 10.4 L4.8 6.4 Z" fill="#d98a5c" stroke="#f0c060" stroke-width="0.6"/><path d="M3 3.6 Q6 4.6 9 3.6 M4.2 5.6 Q6 6.4 7.8 5.6" fill="none" stroke="#f0c060" stroke-width="0.8"/></svg></span>', // 5.11.46: small swirling amber funnel HUD pill with countdown while the canyon super-jump is active
  board41UnlockClearText: 'Board 41 Clear! Board 42 Unlocked!', // 5.11.47: first Board 41 win title
  board42ClearText: 'Board 42 Clear!', // 5.11.47: Board 42 win title
  board42WalkerMul: 3.2, // 5.11.47: Board 42 walkers patrol at walkerSpeed x this
  board42LevelW: 12000,  // 5.11.47: Board 42 width (px), the 12,000 px milestone
  board42FlagX: 11860,   // 5.11.47: Board 42 flag pole center x (140 px before levelW, 100 px before end wall at 11960)
  board42CheckpointX: 2680, // 5.11.47: Board 42 mid-board checkpoint post x
  board42KeyX: 1870,     // 5.11.47: Board 42 key x (above high bonus ledge 2)
  board42KeyY: 192,      // 5.11.47: Board 42 key y (30 px above ledge 2 top at 222)
  board42GateX: 7240,    // 5.11.47: Board 42 locked gate center x (on open ground)
  board42SkyTop: 0x070a2e, // 5.11.47: deep midnight indigo at the top of the trench
  board42SkyMid: 0x0d2a5c, // 5.11.47: deep ocean blue mid water
  board42SkyLow: 0x14a3a8, // 5.11.47: glowing cyan-teal toward the trench floor
  board42MySkyTop: 0x0c1040, // 5.11.47: My World painted midnight indigo top
  board42MySkyLow: 0x1fb5b4, // 5.11.47: My World painted glowing teal floor
  board42PlanktonA: 0x7dfff0, // 5.11.47: bioluminescent plankton mote, aqua
  board42PlanktonB: 0xff8ae2, // 5.11.47: bioluminescent plankton mote, pink
  board42CoralFar: 0x3a2a78, // 5.11.47: distant hazy violet coral silhouettes
  board42CoralMagenta: 0xd63aa8, // 5.11.47: neon-magenta coral fan
  board42CoralMagentaLight: 0xff7ad0, // 5.11.47: neon-magenta coral fan tips
  board42CoralAqua: 0x1fc9c2, // 5.11.47: aqua coral fan
  board42CoralAquaLight: 0x7dfff0, // 5.11.47: aqua coral fan tips
  board42Anemone: 0xff5fc8, // 5.11.47: glowing sea-anemone fronds
  board42AnemoneTip: 0xffc6ee, // 5.11.47: anemone frond tips
  board42Ridge: 0x1b2350,  // 5.11.47: dark reef ridge along the trench floor
  board42Basalt: 0x232a3d, // 5.11.47: dark basalt-reef ground
  board42BasaltLight: 0x343d58, // 5.11.47: lighter basalt flecks
  board42Trim: 0x2ff0d8,   // 5.11.47: shimmering turquoise bioluminescent coral trim
  board42TrimLight: 0xb8fff4, // 5.11.47: bright turquoise trim highlight
  board42Ground: 0x232a3d, // 5.11.47: basalt-reef ground
  board42Block: 0x2c3450,  // 5.11.47: basalt blocks
  board42Pipe: 0x283048,   // 5.11.47: basalt column pipes
  board42Stair: 0x30385a,  // 5.11.47: basalt steps
  board42Wall: 0x262e46,   // 5.11.47: basalt end wall
  board42Mover: 0x2e3656,  // 5.11.47: floating basalt platforms
  board42TrimAlpha: 0.9,   // 5.11.47: bioluminescent coral trim opacity (0-1)
  pearlClamsOn: true,      // 5.11.47: abyssal pearl clams (Board 42 only). false (or ?pearlClamsOn=0) removes them
  pearlClamCoins: 4,       // 5.11.47: bonus coins added to the run coin tally when the balloon touches an armed pearl clam
  pearlClamLiftVy: -240,   // 5.11.47: upward lift given to the balloon when it touches a pearl clam (vy = min(vy, this))
  pearlBubbleMs: 5000,     // 5.11.47: bubble-cushion aura duration after touching a pearl clam (ms)
  pearlBubbleFloorPad: 56, // 5.11.47: while the aura is active, the balloon is puffed upward when its bottom dips within this many px of bare ground
  pearlBubbleLiftVy: -210, // 5.11.47: upward puff given by the bubble cushion (vy = min(vy, this))
  pearlClamCooldownMs: 4000, // 5.11.47: each pearl clam re-arms after this (ms)
  pearlClamHitR: 26,       // 5.11.47: trigger distance (px) between balloon center and pearl clam center, plus half the balloon radius
  pearlClamW: 48,          // 5.11.47: pearl clam shell width (px)
  pearlClamH: 34,          // 5.11.47: pearl clam shell height (px)
  pearlClamBobPx: 4,       // 5.11.47: pearl clam hover bob amplitude (px)
  pearlClamBobHz: 0.5,     // 5.11.47: pearl clam hover bob frequency (Hz)
  pearlClamViolet: 0x8a4fd6, // 5.11.47: iridescent violet clam shell
  pearlClamVioletLight: 0xc39bff, // 5.11.47: light violet shell ridges
  pearlClamTeal: 0x1fb3ad, // 5.11.47: teal clam shell edge and ridges
  pearlClamPearl: 0xfff6ff, // 5.11.47: luminous pearl
  pearlClamPearlGlow: 0xffd8fb, // 5.11.47: pearl glow halo
  pearlBubbleColor: 0x9ff7ff, // 5.11.47: shimmering bubble-cushion aura color
  pearlBubbleAlt: 0xd9b8ff, // 5.11.47: bubble-cushion aura alternate bubble color
  pearlClamHz: 520,        // 5.11.47: watery pearl chime base frequency (Hz)
  pearlClamVolume: 0.08,   // 5.11.47: pearl chime volume (0-1)
  pearlBubbleBadgeHtml: '<span class="pcb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#1d1450;border:1.5px solid #9ff7ff;color:#e8fdff;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="6.4" r="4.6" fill="none" stroke="#9ff7ff" stroke-width="1"/><circle cx="6" cy="6.6" r="2.2" fill="#fff6ff"/><circle cx="4.2" cy="4.2" r="0.9" fill="#ffffff"/></svg></span>', // 5.11.47: small glowing pearl-bubble HUD pill with countdown while the bubble-cushion aura is active
  board42UnlockClearText: 'Board 42 Clear! Board 43 Unlocked!', // 5.11.48: first Board 42 win title
  board43ClearText: 'Board 43 Clear!', // 5.11.48: Board 43 win title
  board43WalkerMul: 3.25, // 5.11.48: Board 43 walkers patrol at walkerSpeed x this
  board43LevelW: 12200,  // 5.11.48: Board 43 width (px)
  board43FlagX: 12060,   // 5.11.48: Board 43 flag pole center x (140 px before levelW, 100 px before end wall at 12160)
  board43CheckpointX: 2680, // 5.11.48: Board 43 mid-board checkpoint post x
  board43KeyX: 1870,     // 5.11.48: Board 43 key x (above high bonus ledge 2)
  board43KeyY: 192,      // 5.11.48: Board 43 key y (30 px above ledge 2 top at 222)
  board43GateX: 7240,    // 5.11.48: Board 43 locked gate center x (on open ground)
  board43SkyTop: 0x1b5fc4, // 5.11.48: crisp cobalt at the top of the alpine sky
  board43SkyLow: 0xcfeeff, // 5.11.48: pale ice blue toward the ridge horizon
  board43MySkyTop: 0x2f74d6, // 5.11.48: My World painted cobalt top
  board43MySkyLow: 0xdff4ff, // 5.11.48: My World painted ice blue horizon
  board43Sun: 0xfff6c8,    // 5.11.48: soft sun glow
  board43Cloud: 0xffffff,  // 5.11.48: soft sunlit ridge clouds
  board43CloudShade: 0xd6e6f5, // 5.11.48: shaded underside of ridge clouds
  board43PeakFar: 0x8aa4c8, // 5.11.48: distant hazy slate-blue peaks
  board43Peak: 0x54698c,   // 5.11.48: slate-blue alpine peak
  board43PeakLight: 0x7188ab, // 5.11.48: sunlit slate-blue peak face
  board43Snow: 0xf7fbff,   // 5.11.48: crisp white snow cap
  board43SnowShade: 0xc9dcf0, // 5.11.48: shaded snow
  board43Pine: 0x0f3d2a,   // 5.11.48: dark emerald pine-tree ridge silhouette
  board43PineLight: 0x1c5a3c, // 5.11.48: lighter pine highlight
  board43Meadow: 0x4f9a3c, // 5.11.48: lush alpine-meadow ground
  board43MeadowDark: 0x3b7a2d, // 5.11.48: meadow grass tufts
  board43Cobble: 0x9a9a96, // 5.11.48: granite cobble in the trim
  board43CobbleLight: 0xc4c4be, // 5.11.48: granite cobble highlight
  board43FlowerA: 0xffe14d, // 5.11.48: wildflower speckle, yellow
  board43FlowerB: 0xe86ad0, // 5.11.48: wildflower speckle, pink
  board43FlowerC: 0xffffff, // 5.11.48: wildflower speckle, white
  board43Ground: 0x4f9a3c, // 5.11.48: alpine-meadow ground
  board43Block: 0x7f8a80,  // 5.11.48: granite blocks
  board43Pipe: 0x74806f,   // 5.11.48: granite column pipes
  board43Stair: 0x87927f,  // 5.11.48: granite steps
  board43Wall: 0x6f7a6c,   // 5.11.48: granite end wall
  board43Mover: 0x8b9584,  // 5.11.48: floating granite platforms
  board43TrimAlpha: 0.95,  // 5.11.48: granite-cobble trim opacity (0-1)
  thermalKitesOn: true,    // 5.11.48: alpine thermal kites (Board 43 only). false (or ?thermalKitesOn=0) removes them
  thermalKiteLiftVy: -255, // 5.11.48: upward lift given to the balloon when it touches a thermal kite (vy = min(vy, this))
  thermalGlideMs: 5000,    // 5.11.48: glider-float aura duration after touching a thermal kite (ms)
  thermalGlideMaxVy: 55,   // 5.11.48: while the glider-float aura is active, the balloon's downward speed is capped at this (px/s)
  thermalKiteCooldownMs: 3500, // 5.11.48: each thermal kite re-arms after this (ms)
  thermalKiteHitR: 26,     // 5.11.48: trigger distance (px) between balloon center and thermal kite center, plus half the balloon radius
  thermalKiteW: 40,        // 5.11.48: thermal kite diamond width (px)
  thermalKiteH: 50,        // 5.11.48: thermal kite diamond height (px)
  thermalKiteBobPx: 5,     // 5.11.48: thermal kite hover bob amplitude (px)
  thermalKiteBobHz: 0.45,  // 5.11.48: thermal kite hover bob frequency (Hz)
  thermalKiteCrimson: 0xd62839, // 5.11.48: crimson kite panels
  thermalKiteGold: 0xf6c343, // 5.11.48: gold kite panels and frame
  thermalKiteTailA: 0xff5a6e, // 5.11.48: ribbon tail, crimson-pink
  thermalKiteTailB: 0xffd86b, // 5.11.48: ribbon tail, gold
  thermalKiteWisp: 0xffffff, // 5.11.48: thermal updraft wisps
  thermalGlideRibbon: 0xffffff, // 5.11.48: crisp white wing-stream ribbon
  thermalGlideRibbonAlt: 0xffe08a, // 5.11.48: gold wing-stream ribbon
  thermalKiteHz: 740,      // 5.11.48: breezy mountain chime base frequency (Hz)
  thermalKiteVolume: 0.08, // 5.11.48: mountain chime volume (0-1)
  thermalKiteBadgeHtml: '<span class="tkb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#7a1220;border:1.5px solid #f6c343;color:#fff4d6;font-weight:700;line-height:15px"><svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M6 0.6 L10.6 5.4 L6 11.4 L1.4 5.4 Z" fill="#d62839" stroke="#f6c343" stroke-width="0.9"/><path d="M6 0.6 L6 11.4 M1.4 5.4 L10.6 5.4" stroke="#f6c343" stroke-width="0.7"/></svg></span>', // 5.11.48: small crimson-gold diamond kite HUD pill with countdown while the glider-float aura is active
  board43UnlockClearText: 'Board 43 Clear! Board 44 Unlocked!', // 5.11.49: first Board 43 win title
  board44ClearText: 'Board 44 Clear!', // 5.11.49: Board 44 win title
  board44WalkerMul: 3.3, // 5.11.49: Board 44 walkers patrol at walkerSpeed x this
  board44LevelW: 12400,  // 5.11.49: Board 44 width (px)
  board44FlagX: 12260,   // 5.11.49: Board 44 flag pole center x (140 px before levelW, 100 px before end wall at 12360)
  board44CheckpointX: 2680, // 5.11.49: Board 44 mid-board checkpoint post x
  board44KeyX: 1870,     // 5.11.49: Board 44 key x (above high bonus ledge 2)
  board44KeyY: 192,      // 5.11.49: Board 44 key y (30 px above ledge 2 top at 222)
  board44GateX: 7240,    // 5.11.49: Board 44 locked gate center x (on open ground)
  board44SkyTop: 0x141216, // 5.11.49: smoldering deep charcoal at the top of the forge sky
  board44SkyLow: 0xb8341a, // 5.11.49: molten crimson-amber glow toward the forge horizon
  board44MySkyTop: 0x241f26, // 5.11.49: My World painted charcoal top
  board44MySkyLow: 0xd04a22, // 5.11.49: My World painted molten crimson-amber horizon
  board44Haze: 0xff6a1e,   // 5.11.49: smoky ember haze band near the horizon
  board44Ember: 0xffb347,  // 5.11.49: glowing rising ember specks
  board44EmberHot: 0xfff1b0, // 5.11.49: hot white-gold ember cores
  board44SpireFar: 0x3a2a2e, // 5.11.49: distant hazy obsidian spires
  board44Spire: 0x1c1a20,  // 5.11.49: jagged obsidian basalt spire
  board44SpireLight: 0x2e2a34, // 5.11.49: faint glassy highlight on obsidian facets
  board44Magma: 0xff6a1a,  // 5.11.49: glowing magma veins in the spires and chimneys
  board44MagmaHot: 0xffc44d, // 5.11.49: hot core of the magma veins
  board44Chimney: 0x262229, // 5.11.49: forge chimney silhouette
  board44Smoke: 0x4a3a3c,  // 5.11.49: forge chimney smoke puffs
  board44Ridge: 0x15131a,  // 5.11.49: dark volcanic ridge silhouette along the horizon
  board44Stone: 0x2b272d,  // 5.11.49: dark volcanic-stone ground
  board44StoneDark: 0x1c191e, // 5.11.49: volcanic-stone cracks and pebbles
  board44Lava: 0xff7a1a,   // 5.11.49: bright molten-orange lava-seam trim
  board44LavaHot: 0xffd166, // 5.11.49: hot gold core of the lava seam
  board44Ground: 0x2b272d, // 5.11.49: dark volcanic-stone ground
  board44Block: 0x3a343c,  // 5.11.49: volcanic basalt blocks
  board44Pipe: 0x343038,   // 5.11.49: volcanic basalt column pipes
  board44Stair: 0x3c3640,  // 5.11.49: volcanic basalt steps
  board44Wall: 0x302b33,   // 5.11.49: volcanic basalt end wall
  board44Mover: 0x443c46,  // 5.11.49: floating volcanic basalt platforms
  board44TrimAlpha: 0.95,  // 5.11.49: lava-seam trim opacity (0-1)
  anvilSpringsOn: true,    // 5.11.49: forge anvil springs (Board 44 only). false (or ?anvilSpringsOn=0) removes them
  anvilSpringLiftVy: -270, // 5.11.49: upward lift given to the balloon when it touches an anvil spring (vy = min(vy, this))
  anvilWaveR: 230,         // 5.11.49: expanding molten-orange shockwave stun radius (px)
  anvilStunMs: 2500,       // 5.11.49: walkers within anvilWaveR pause harmlessly (ms)
  anvilEmberMs: 5000,      // 5.11.49: ember-sprint aura duration after touching an anvil spring (ms)
  anvilSpeedMul: 1.25,     // 5.11.49: while the ember-sprint aura is active, the guy's horizontal run speed x this
  anvilCooldownMs: 3500,   // 5.11.49: each anvil spring re-arms after this (ms)
  anvilWaveMs: 500,        // 5.11.49: expanding molten-orange shockwave ring animation length (ms)
  anvilSpringHitR: 28,     // 5.11.49: trigger distance (px) between balloon center and anvil spring center, plus half the balloon radius
  anvilSpringW: 46,        // 5.11.49: anvil width (px)
  anvilSpringH: 44,        // 5.11.49: anvil spring total height, anvil plus coil (px)
  anvilSpringBobPx: 4,     // 5.11.49: anvil spring hover bob amplitude (px)
  anvilSpringBobHz: 0.5,   // 5.11.49: anvil spring hover bob frequency (Hz)
  anvilIron: 0x3b3d45,     // 5.11.49: dark-iron anvil body
  anvilIronLight: 0x5c606b, // 5.11.49: dark-iron anvil highlight
  anvilIronDark: 0x23252b, // 5.11.49: dark-iron anvil shadow and base
  anvilCoil: 0xffc23a,     // 5.11.49: glowing molten-gold coil spring
  anvilCoilHot: 0xfff0b0,  // 5.11.49: hot highlight on the coil spring
  anvilShimmer: 0xff8a2a,  // 5.11.49: pulsing heat-shimmer arcs
  anvilWave: 0xff7a1a,     // 5.11.49: molten-orange shockwave ring
  anvilEmberA: 0xffa033,   // 5.11.49: ember-sprint trail sparks, amber-orange
  anvilEmberB: 0xffe08a,   // 5.11.49: ember-sprint trail sparks, gold
  anvilStunTint: 0xff9a3c, // 5.11.49: soft molten-orange ring marks over anvil-stunned walkers
  anvilClangHz: 1180,      // 5.11.49: metallic forge clang base frequency (Hz)
  anvilClangVolume: 0.1,   // 5.11.49: forge clang volume (0-1)
  anvilSpringBadgeHtml: '<span class="asb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#5a2208;border:1.5px solid #ffc23a;color:#ffe6b8;font-weight:700;line-height:15px"><svg width="12" height="11" viewBox="0 0 13 12" style="vertical-align:-1px" aria-hidden="true"><path d="M1 1.4 H12 L9.6 3.6 H8.4 V5.2 H10.2 L11 6.4 H2 L2.8 5.2 H4.6 V3.6 H3.2 Z" fill="#5c606b" stroke="#ffc23a" stroke-width="0.6"/><path d="M4 7.4 Q6.5 8.2 9 7.4 Q4 8.8 9 9.4 Q4 10 9 10.8" fill="none" stroke="#ffc23a" stroke-width="0.9"/></svg></span>', // 5.11.49: small orange-gold forge anvil HUD pill with countdown while the ember-sprint aura is active
  board44UnlockClearText: 'Board 44 Clear! Board 45 Unlocked!', // 5.11.50: first Board 44 win title
  board45ClearText: 'Board 45 Clear!', // 5.11.50: Board 45 win title
  board45WalkerMul: 3.35, // 5.11.50: Board 45 walkers patrol at walkerSpeed x this
  board45LevelW: 12600,  // 5.11.50: Board 45 width (px)
  board45FlagX: 12460,   // 5.11.50: Board 45 flag pole center x (140 px before levelW, 100 px before end wall at 12560)
  board45CheckpointX: 2680, // 5.11.50: Board 45 mid-board checkpoint post x
  board45KeyX: 1870,     // 5.11.50: Board 45 key x (above high bonus ledge 2)
  board45KeyY: 192,      // 5.11.50: Board 45 key y (30 px above ledge 2 top at 222)
  board45GateX: 7240,    // 5.11.50: Board 45 locked gate center x (on open ground)
  board45SkyTop: 0x1f7a4a, // 5.11.50: deep sunlit emerald at the top of the canopy sky
  board45SkyLow: 0xf3e3a0, // 5.11.50: golden mist toward the rainforest horizon
  board45MySkyTop: 0x2c8f5a, // 5.11.50: My World painted emerald top
  board45MySkyLow: 0xf8ecb4, // 5.11.50: My World painted golden-mist horizon
  board45SunShaft: 0xfff4c2, // 5.11.50: shafts of dappled sunlight through the canopy
  board45FarCanopy: 0x3f9a5c, // 5.11.50: distant hazy canopy layer
  board45Kapok: 0x6b5440,  // 5.11.50: towering kapok tree trunk bark
  board45KapokLight: 0x8a7055, // 5.11.50: kapok trunk highlight
  board45KapokDark: 0x4a3a2c, // 5.11.50: kapok trunk shadow and buttress roots
  board45CanopyDark: 0x155c2e, // 5.11.50: deep shaded broad-leaf canopy
  board45CanopyMid: 0x23914a, // 5.11.50: mid broad-leaf canopy
  board45CanopyLight: 0x4cbf62, // 5.11.50: sunlit broad-leaf canopy tops
  board45Liana: 0x5d7a34,  // 5.11.50: hanging liana vines
  board45Orchid: 0xf25fa8, // 5.11.50: bright tropical orchid blossoms
  board45OrchidCore: 0xffe066, // 5.11.50: orchid blossom centers
  board45Floor: 0x3d5a2a,  // 5.11.50: rich mossy rainforest floor
  board45FloorDark: 0x2b4220, // 5.11.50: mossy floor shadows
  board45Fern: 0x6fcf5a,   // 5.11.50: vibrant fern fronds in the trim
  board45TrimVine: 0x9ad94f, // 5.11.50: bright vine trim along the top of the floor
  board45Ground: 0x3d5a2a, // 5.11.50: mossy rainforest floor ground
  board45Block: 0x4d6b35,  // 5.11.50: mossy jungle stone blocks
  board45Pipe: 0x46632f,   // 5.11.50: mossy jungle stone column pipes
  board45Stair: 0x52703a,  // 5.11.50: mossy jungle stone steps
  board45Wall: 0x425d2e,   // 5.11.50: mossy jungle stone end wall
  board45Mover: 0x5a7a40,  // 5.11.50: floating mossy jungle platforms
  board45TrimAlpha: 0.95,  // 5.11.50: fern-and-vine trim opacity (0-1)
  vineSlingsOn: true,      // 5.11.50: canopy vine slings (Board 45 only). false (or ?vineSlingsOn=0) removes them
  vineSlingLiftVy: -275,   // 5.11.50: upward catapult given to the balloon when it touches a vine sling (vy = min(vy, this))
  vineSlingPushVx: 95,     // 5.11.50: forward push given to the balloon when it touches a vine sling (vx = max(vx + this, this))
  vineReachMs: 5000,       // 5.11.50: canopy-reach aura duration after touching a vine sling (ms)
  vineReachMul: 1.35,      // 5.11.50: while the canopy-reach aura is active, the guy's balloon-bop reach x this
  vineSlingCooldownMs: 3500, // 5.11.50: each vine sling re-arms after this (ms)
  vineSlingSnapMs: 420,    // 5.11.50: vine band snap-upward animation length after a touch (ms)
  vineSlingHitR: 28,       // 5.11.50: trigger distance (px) between balloon center and vine sling center, plus half the balloon radius
  vineSlingW: 46,          // 5.11.50: vine sling width (px)
  vineSlingH: 48,          // 5.11.50: vine sling height (px)
  vineSlingBobPx: 4,       // 5.11.50: vine sling hover bob amplitude (px)
  vineSlingBobHz: 0.5,     // 5.11.50: vine sling hover bob frequency (Hz)
  vineSlingLeaf: 0x2fae55, // 5.11.50: emerald woven vine of the sling
  vineSlingLeafDark: 0x1c7a38, // 5.11.50: darker woven vine shadow
  vineSlingLeafLight: 0x7fe08a, // 5.11.50: sunlit vine highlight
  vineSlingBand: 0xc8f06a, // 5.11.50: taut elastic vine band
  vineSlingBlossom: 0xffd83d, // 5.11.50: tropical golden-yellow blossoms
  vineSlingBlossomCore: 0xff8c1a, // 5.11.50: blossom centers
  vineReachRing: 0x3fd06a, // 5.11.50: shimmering emerald leaf-ring around the guy
  vineReachLeaf: 0xa6f08a, // 5.11.50: leaves swirling in the reach ring
  vineTwangHz: 330,        // 5.11.50: elastic twang base frequency (Hz)
  vineTwangVolume: 0.1,    // 5.11.50: elastic twang volume (0-1)
  vineSlingBadgeHtml: '<span class="vsb" style="display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;background:#0f4d24;border:1.5px solid #7fe08a;color:#eaffd8;font-weight:700;line-height:15px"><svg width="13" height="11" viewBox="0 0 13 11" style="vertical-align:-1px" aria-hidden="true"><path d="M1.5 1 Q1.5 9.5 6.5 9.5 Q11.5 9.5 11.5 1" fill="none" stroke="#7fe08a" stroke-width="1.6"/><path d="M3 3.2 Q6.5 6.4 10 3.2" fill="none" stroke="#c8f06a" stroke-width="1"/><circle cx="1.6" cy="1.4" r="1.3" fill="#ffd83d"/><circle cx="11.4" cy="1.4" r="1.3" fill="#ffd83d"/></svg></span>', // 5.11.50: small glowing emerald leaf-vine HUD pill with countdown while the canopy-reach aura is active
  gateToastMs: 1200,     // 5.11.15: locked-gate toast duration (ms)
  gateToastCooldownMs: 1400, // 5.11.15: minimum time between locked-gate toasts (ms)
  gateChimeHz: 523,      // 5.11.15: gate open chime base frequency (Hz)
  gateVolume: 0.13,      // 5.11.15: gate open chime volume (0-1)
  jumpFit: 0.85,         // 5.11.1: the tallest obstacle he must clear stays under jump height (jump^2 / 2 gravity) x this, so every obstacle is passable both ways
};
const TUNE = [
  ['riseG', 'Rise strength (pop-up gravity)', 400, 4000, 50],
  ['fallSecs', 'Fall time top to ground (s)', 1.5, 14, 0.1],
  ['drag', 'Air drag', 0.3, 8, 0.1],
  ['sway', 'Sway (px)', 0, 60, 1],
  ['swayHz', 'Sway speed (Hz)', 0, 1.5, 0.05],
  ['follow', 'Follow speed (auto toward him)', 0, 6, 0.1],
  ['hitPushPx', 'Hit push (px/s)', 0, 300, 5],
  ['hDrag', 'Side air drag', 0, 5, 0.1],
  ['followMax', 'Follow max (px/s)', 40, 600, 10],
  ['reach', 'Hit reach (px)', 0, 80, 1],
  ['carry', 'Carry his speed', 0, 1, 0.05],
  ['run', 'Run speed', 120, 500, 10],
  ['jump', 'Jump', 400, 1000, 10],
  ['gravity', 'Guy gravity', 600, 3000, 50],
];
const KEY = 'balloon3.board1.v1';
const DEF = { ...BOARD1 };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const [k] of TUNE) if (typeof s[k] === 'number') BOARD1[k] = s[k]; if (typeof s.popRestarts === 'boolean') BOARD1.popRestarts = s.popRestarts; if (typeof s.popOnObjects === 'boolean') BOARD1.popOnObjects = s.popOnObjects; if (typeof s.coinsOn === 'boolean') BOARD1.coinsOn = s.coinsOn; if (typeof s.walkersOn === 'boolean') BOARD1.walkersOn = s.walkersOn; if (typeof s.flagOn === 'boolean') BOARD1.flagOn = s.flagOn; } catch (e) {}
{ const v = new URLSearchParams(location.search).get('coinSkin'); if (v && /^[a-z]+$/.test(v)) BOARD1.coinSkin = v; }   // 5.11.3: ?coinSkin=money
{ const v = new URLSearchParams(location.search).get('flagSkin'); if (v && /^[a-z]+$/.test(v)) BOARD1.flagSkin = v; }   // 5.11.5: ?flagSkin=door
{ const v = new URLSearchParams(location.search).get('walkerSkin'); if (v && /^[a-z]+$/.test(v)) BOARD1.walkerSkin = v; }   // 5.11.4: ?walkerSkin=stool
// 5.11.7 theme: saved preference, then ?theme= override (not saved), then apply skins unless an explicit ?coinSkin / ?walkerSkin / ?flagSkin is passed
const THEME_KEY = 'balloon3.board1.theme.v1';
const THEME_SKINS = { classic: { coinSkin: 'coin', walkerSkin: 'walker', flagSkin: 'flag' }, myworld: { coinSkin: 'money', walkerSkin: 'stool', flagSkin: 'door' } };
try { const t = localStorage.getItem(THEME_KEY); if (t && THEME_SKINS[t]) BOARD1.theme = t; } catch (e) {}
{ const v = new URLSearchParams(location.search).get('theme'); if (v && THEME_SKINS[v]) BOARD1.theme = v; }
function applyTheme() {
  const sk = THEME_SKINS[BOARD1.theme] || THEME_SKINS.classic, q = new URLSearchParams(location.search);
  for (const k of Object.keys(sk)) { const v = q.get(k); BOARD1[k] = (v && /^[a-z]+$/.test(v)) ? v : sk[k]; }
}
applyTheme();
{ const v = new URLSearchParams(location.search).get('hazardSkin'); if (v && /^[a-z]+$/.test(v)) BOARD1.hazardSkin = v; }   // 5.11.8: ?hazardSkin=cactus
const QS = new URLSearchParams(location.search);
for (const k of Object.keys(BOARD1)) if (QS.has(k) && QS.get(k) !== '' && isFinite(+QS.get(k))) BOARD1[k] = typeof BOARD1[k] === 'boolean' ? +QS.get(k) !== 0 : +QS.get(k);
const AUTO = QS.get('auto');   // test only: auto=1 runs and keeps it up; auto=run runs and never hits; auto=stand stands still

const C = BOARD1, G = C.groundY;
// Plain level: [x, y(top), w, h]. Flat start, floating blocks, pipes of rising height, 3 pits, a stair run, an end wall.
const H = (x, w, h) => [x, G - h, w, h];
const SOLIDS_B1 = [
  [0, G, 1100, 200], [1220, G, 680, 200], [2030, G, 570, 200], [2720, G, 980, 200],   // ground (pits at 1100, 1900, 2600)
  [420, G - 130, 120, 32], [700, G - 130, 40, 32], [1460, G - 140, 120, 32], [2200, G - 130, 80, 32],   // floating blocks
  H(840, 64, 70), H(1010, 64, 105), H(1320, 64, 130), H(1760, 64, 130),   // 5.11.1: pipes 140 -> 130, under the jump height x jumpFit   // pipes
  ...[1, 2, 3].map((i) => H(2860 + i * 40, 40, 36 * i)), H(2980, 240, 108),   // stairs up to a top platform (5.11.1: the 144 and 180 steps were too tall to jump back up)
  ...[2, 1].map((i, k) => H(3220 + k * 40, 40, 36 * i)),   // stairs down on the right side, so he can climb back
  H(C.levelW - 40, 40, 360),   // the end wall (5.11.5: the flag pole at flagX 3560, before the wall, is the finish)
];
// 5.11.3: coin centers [x, y]. Starter line, arcs over the pipes and pits, rows above the floating blocks, up and down the stairs, a finish line.
const COINS_B1 = [
  [200, 440], [260, 440], [320, 440],                      // starter line
  [450, 305], [480, 300], [510, 305],                      // over the first floating block
  [720, 305],                                             // over the small block
  [812, 370], [872, 340], [932, 370],                      // arc over pipe 1
  [985, 340], [1042, 300], [1098, 345],                    // arc over pipe 2
  [1125, 380], [1160, 355], [1195, 380],                   // arc over pit 1
  [1295, 330], [1352, 285], [1410, 330],                   // arc over pipe 3
  [1490, 295], [1520, 290], [1550, 295],                   // over the middle block
  [1735, 330], [1792, 285], [1850, 330],                   // arc over pipe 4
  [1925, 380], [1965, 350], [2005, 380],                   // arc over pit 2
  [2220, 305], [2260, 305],                                // over the last block
  [2625, 380], [2660, 350], [2695, 380],                   // arc over pit 3
  [2920, 400], [2960, 365],                                // stairs up
  [3040, 330], [3100, 325], [3160, 330],                   // top platform
  [3240, 365], [3280, 400],                                // stairs down
  [3400, 440], [3460, 440], [3520, 440],                   // finish line
];
// 5.11.4: walker start spots [x, dir]. Open ground stretches: between the start and pipe 1, between pipe 3 and pipe 4, after pit 2, before pit 3, before the stairs, after the stairs.
const WALKERS_B1 = [
  [560, -1], [690, 1],        // between the start and pipe 1 (spawn 120 is well clear)
  [1560, -1],                 // between pipe 3 and pipe 4
  [2120, -1],                 // after pit 2
  [2450, 1],                  // before pit 3
  [2790, 1],                  // after pit 3, before the stairs
  [3450, -1],                 // after the stairs, before the end wall
];
const CRATES_B1 = [440];   // 5.11.7: one pushable crate on the flat start stretch, before pipe 1 (840), clear of spawn (120) and the walkers (560, 690)
const COLORS_B1 = { sky: 0x6fa8dc, ground: 0x7a5a3a, block: 0xb5763c, pipe: 0x3fa34d, stair: 0x8a6a4a, wall: 0x5a4a3a };
const kindOf1 = (i, S) => i < 4 ? 'ground' : i < 8 ? 'block' : i < 12 ? 'pipe' : i === S.length - 1 ? 'wall' : 'stair';

// 5.11.6 Board 2: a dusk course, 4000 px wide. 4 pits, pipes of varied heights, a two-tier platform pair by the start,
// floating blocks, a stepped sky bridge, a stair run up to a top platform and back down, and the finish flag before the end wall.
const B2W = C.board2LevelW;
const SOLIDS_B2 = [
  [0, G, 880, 200], [990, G, 690, 200], [1790, G, 670, 200], [2570, G, 610, 200], [3290, G, B2W - 3290, 200],   // ground (4 pits: 880, 1680, 2460, 3180; each 110 wide)
  [250, G - 112, 120, 24], [410, G - 130, 130, 24],         // two-tier platforms by the start (tier 1 at 112, tier 2 at 130; bottoms stay above his head so he can walk under and jump back past them)
  [1010, G - 110, 100, 26], [1300, G - 130, 90, 26],        // floating blocks (clear of the pipe at 1180 so he can jump it from the left)
  [1880, G - 112, 100, 22], [2020, G - 122, 100, 22], [2160, G - 130, 120, 22], [2320, G - 112, 100, 22],   // stepped sky bridge
  H(620, 56, 64), H(1180, 60, 90), H(1480, 64, 120),        // pipes
  H(3090, 56, 84), H(3420, 60, 100), H(3600, 64, 126),      // pipes
  H(2640, 40, 36), H(2680, 40, 72), H(2720, 40, 108),       // stairs up
  H(2760, 180, 108),                                       // top platform
  H(2940, 40, 72), H(2980, 40, 36),                        // stairs down
  H(B2W - 40, 40, 360),                                    // end wall
];
const KIND_B2 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'wall'];
// 5.11.6 Board 2 coins: starter line, over the tiers, arcs over pipes and pits, over the blocks and the sky bridge, up and down the stairs, finish line.
const COINS_B2 = [
  [170, 440], [205, 440], [238, 440],                      // starter line (before tier 1 at 250)
  [280, 324], [310, 320], [340, 324],                      // over tier 1
  [440, 306], [475, 302], [510, 306],                      // over tier 2
  [592, 384], [648, 352], [704, 384],                      // arc over pipe 1
  [905, 380], [935, 350], [965, 380],                      // arc over pit 1
  [1030, 326], [1060, 320], [1090, 326],                   // over the first block
  [1152, 356], [1210, 322], [1268, 356],                   // arc over pipe 2
  [1320, 306], [1345, 302], [1370, 306],                   // over the second block
  [1452, 330], [1512, 292], [1572, 330],                   // arc over pipe 3
  [1705, 380], [1735, 350], [1765, 380],                   // arc over pit 2
  [1905, 324], [1955, 324],                                // sky bridge step 1
  [2045, 314], [2095, 314],                                // sky bridge step 2
  [2190, 306], [2220, 302], [2250, 306],                   // sky bridge top
  [2345, 324], [2395, 324],                                // sky bridge step down
  [2485, 380], [2515, 350], [2545, 380],                   // arc over pit 3
  [2660, 402], [2700, 366], [2740, 330],                   // stairs up
  [2800, 330], [2850, 325], [2900, 330],                   // top platform
  [2960, 366], [3000, 402],                                // stairs down
  [3062, 366], [3118, 334], [3174, 366],                   // arc over pipe 4
  [3205, 380], [3235, 350], [3265, 380],                   // arc over pit 4
  [3392, 350], [3450, 318], [3508, 350],                   // arc over pipe 5
  [3572, 326], [3632, 286], [3692, 326],                   // arc over pipe 6
  [3740, 440], [3780, 440], [3820, 440],                   // finish line
];
// 5.11.6 Board 2 walkers: 9, on open ground stretches, none near the start (startX 120).
const WALKERS_B2 = [
  [480, -1], [740, 1],          // start stretch, before and after pipe 1
  [1030, -1], [1420, 1],        // after pit 1, before pit 2
  [1840, -1], [2425, 1],        // after pit 2, before pit 3 (under the sky bridge ends)
  [2600, 1],                    // after pit 3, before the stairs
  [3045, -1],                   // after the stairs, before pipe 4
  [3540, 1],                  // after pit 4, between the last two pipes
];
const CRATES_B2 = [1600, 3330];   // 5.11.7: two crates on open flat stretches: after pipe 3 (before pit 2 at 1680), and after pit 4 before pipe 5
const COLORS_B2 = { sky: C.board2Sky, ground: C.board2Ground, block: C.board2Block, pipe: C.board2Pipe, stair: C.board2Stair, wall: C.board2Wall };


// 5.11.8 Board 3: a warm sunset course, 4200 px wide. 4 pits (110 wide), pipes of varied heights (72-126), elevated platforms by the start and
// along the way (undersides above his head), floating blocks, stairs up to a top platform and back down, 2 crates, and the finish flag before the end wall.
// First dedicated balloon hazards: small hazards on select platform / block tops. They pop the balloon on touch; every regular object top stays safe.
const B3W = C.board3LevelW;
const SOLIDS_B3 = [
  [0, G, 920, 200], [1030, G, 830, 200], [1970, G, 750, 200], [2830, G, 650, 200], [3590, G, B3W - 3590, 200],   // ground (4 pits: 920, 1860, 2720, 3480; each 110 wide)
  [260, G - 116, 120, 22], [430, G - 132, 120, 22],        // elevated platforms by the start (bottoms 94 and 110 above the ground, above his 84 px head)
  [1040, G - 118, 90, 24], [1340, G - 128, 110, 24],        // floating blocks after pit 1
  [2000, G - 116, 110, 22], [2240, G - 130, 120, 22],       // floating blocks after pit 2
  H(600, 56, 72), H(1160, 60, 94), H(1580, 64, 120),       // pipes
  H(2120, 58, 82), H(2500, 64, 126),                       // pipes
  H(3660, 60, 100), H(3880, 64, 124),                      // pipes
  H(3060, 40, 36), H(3100, 40, 72), H(3140, 40, 108),       // stairs up
  H(3180, 180, 108),                                       // top platform
  H(3360, 40, 72), H(3400, 40, 36),                        // stairs down
  H(B3W - 40, 40, 360),                                    // end wall
];
const KIND_B3 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'wall'];
// 5.11.8 Board 3 coins: starter line, over the platforms and blocks, arcs over pipes and pits, up and down the stairs, finish line.
const COINS_B3 = [
  [170, 440], [205, 440], [238, 440],                      // starter line (before the first platform at 260)
  [290, 320], [320, 316], [350, 320],                      // over platform 1
  [460, 304], [490, 300], [520, 304],                      // over platform 2
  [572, 376], [628, 344], [684, 376],                      // arc over pipe 1
  [945, 380], [975, 350], [1005, 380],                     // arc over pit 1
  [1060, 318], [1085, 314], [1110, 318],                   // over block 1
  [1132, 354], [1190, 318], [1248, 354],                   // arc over pipe 2
  [1365, 308], [1395, 304], [1425, 308],                   // over block 2
  [1552, 330], [1612, 292], [1672, 330],                   // arc over pipe 3
  [1885, 380], [1915, 350], [1945, 380],                   // arc over pit 2
  [2025, 320], [2055, 316], [2085, 320],                   // over block 3
  [2092, 326], [2149, 334], [2206, 366],                   // arc over pipe 4
  [2265, 306], [2300, 302], [2335, 306],                   // over block 4
  [2472, 324], [2532, 286], [2592, 324],                   // arc over pipe 5
  [2745, 380], [2775, 350], [2805, 380],                   // arc over pit 3
  [3080, 402], [3120, 366], [3160, 330],                   // stairs up
  [3210, 330], [3270, 325], [3330, 330],                   // top platform
  [3380, 366], [3420, 402],                                // stairs down
  [3505, 380], [3535, 350], [3565, 380],                   // arc over pit 4
  [3632, 350], [3690, 318], [3748, 350],                   // arc over pipe 6
  [3852, 326], [3912, 288], [3972, 326],                   // arc over pipe 7
  [3990, 440], [4020, 440], [4045, 440],                   // finish line
  [760, 440], [800, 440], [845, 440],                      // 5.11.8: extra ground coins after pipe 1
  [1250, 440], [1285, 440], [1480, 440], [1515, 440],       // after pipe 2, before pipe 3
  [1730, 440], [1840, 440],                                // after pipe 3, before pit 2
  [2200, 440], [2400, 440], [2640, 440],                   // after pipe 4, after block 4, after pipe 5
  [2880, 440], [3000, 440],                                // after pit 3, before the stairs
  [3455, 440], [3615, 440],                                // after the stairs, after pit 4
  [3795, 440], [3830, 440],                                // between pipes 6 and 7
];
// 5.11.8 Board 3 walkers: 10, on open ground stretches, none near the start (startX 120).
const WALKERS_B3 = [
  [450, -1], [800, 1],          // start stretch, before and after pipe 1
  [1280, -1], [1460, 1],        // after pit 1, before pipe 3
  [1710, -1],                   // after pipe 3, before the crate at 1780
  [2380, -1],                   // after pipe 4, before pipe 5
  [2640, 1],                    // after pipe 5, before pit 3
  [2870, 1],                    // after pit 3, before the crate at 2920
  [3800, -1],                   // after pit 4, between pipes 6 and 7
  [4010, 1],                    // after pipe 7, before the flag
];
const CRATES_B3 = [1780, 2920];   // 5.11.8: two crates on open flat stretches: after pipe 3 (before pit 2 at 1860), and after pit 3 before the stairs
// 5.11.8 Board 3 hazards: [center x, surface top y]. On select platform / block tops, well away from the spawn (120) and never on a mandatory jump path.
const HAZARDS_B3 = [
  [320, G - 116],    // platform 1
  [490, G - 132],    // platform 2
  [1395, G - 128],   // block 2
  [2055, G - 116],   // block 3
  [2300, G - 130],   // block 4
  [3270, G - 108],   // stairs top platform
];
const COLORS_B3 = { sky: C.board3Sky, ground: C.board3Ground, block: C.board3Block, pipe: C.board3Pipe, stair: C.board3Stair, wall: C.board3Wall };

// 5.11.9 Board 4: a starry night / deep teal course, 4400 px wide. 4 pits (110 wide), pipes of varied heights (74-126), elevated platforms by the start and
// along the way (undersides above his head), stairs up to a top platform and back down, 2 crates, 6 balloon hazards on select non-moving tops,
// 5 moving platforms (3 horizontal shuttles, 2 gentle vertical lifts), and the finish flag before the end wall.
const B4W = C.board4LevelW;
const SOLIDS_B4 = [
  [0, G, 1000, 200], [1110, G, 790, 200], [2010, G, 790, 200], [2910, G, 690, 200], [3710, G, B4W - 3710, 200],   // ground (4 pits: 1000, 1900, 2800, 3600; each 110 wide)
  [250, G - 116, 120, 22], [420, G - 132, 120, 22],        // elevated platforms by the start (bottoms 94 and 110 above the ground, above his 84 px head)
  [1120, G - 118, 90, 24], [1640, G - 128, 110, 24],       // floating blocks after pit 1
  [2040, G - 116, 110, 22], [2380, G - 130, 120, 22],      // floating blocks after pit 2
  H(640, 56, 74), H(1240, 60, 96), H(1760, 64, 122),       // pipes
  H(2180, 58, 84), H(2560, 64, 126),                       // pipes
  H(3760, 60, 100), H(3940, 64, 124),                      // pipes
  H(3120, 40, 36), H(3160, 40, 72), H(3200, 40, 108),      // stairs up
  H(3240, 180, 108),                                      // top platform
  H(3420, 40, 72), H(3460, 40, 36),                       // stairs down
  H(B4W - 40, 40, 360),                                   // end wall
];
const KIND_B4 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'wall'];
// 5.11.9 Board 4 coins: starter line, over the platforms and blocks, arcs over pipes and pits, along the moving platforms' paths, up and down the stairs, finish line.
const COINS_B4 = [
  [170, 440], [205, 440], [238, 440],                      // starter line
  [290, 320], [320, 316], [350, 320],                      // over platform 1
  [450, 304], [480, 300], [510, 304],                      // over platform 2
  [612, 374], [668, 342], [724, 374],                      // arc over pipe 1
  [1025, 380], [1055, 350], [1085, 380],                   // arc over pit 1
  [1140, 318], [1165, 314], [1190, 318],                   // over block 1
  [1212, 352], [1270, 316], [1328, 352],                   // arc over pipe 2
  [1400, 340], [1450, 330], [1500, 340],                   // along shuttle 1's path
  [1665, 308], [1695, 304], [1725, 308],                   // over block 2
  [1742, 322], [1792, 288], [1852, 326],                   // arc over pipe 3
  [1925, 380], [1955, 350], [1985, 380],                   // arc over pit 2
  [2065, 320], [2095, 316], [2125, 320],                   // over block 3
  [2152, 324], [2209, 332], [2252, 372],                   // arc over pipe 4
  [2270, 276], [2300, 270], [2330, 276],                   // along lift 1's upper path
  [2405, 306], [2440, 302], [2475, 306],                   // over block 4
  [2532, 324], [2592, 286], [2652, 324],                   // arc over pipe 5
  [2660, 300], [2705, 294], [2750, 300],                   // along shuttle 2's path
  [2825, 380], [2855, 350], [2885, 380],                   // arc over pit 3
  [3140, 402], [3180, 366], [3220, 330],                   // stairs up
  [3270, 330], [3330, 325], [3390, 330],                   // top platform
  [3440, 366], [3480, 402],                                // stairs down
  [3520, 276], [3550, 270], [3580, 276],                   // along lift 2's upper path
  [3625, 380], [3655, 350], [3685, 380],                   // arc over pit 4
  [3732, 350], [3790, 318], [3848, 350],                   // arc over pipe 6
  [3860, 300], [3890, 294], [3920, 300],                   // along shuttle 3's path
  [3912, 326], [3972, 288], [4032, 326],                   // arc over pipe 7
  [4080, 440], [4120, 440], [4160, 440],                   // finish line
  [760, 440], [800, 440], [850, 440], [900, 440],          // ground coins after pipe 1
  [1330, 440], [1540, 440], [1580, 440], [1840, 440],       // after pipe 2, after block 2, before pit 2
  [2300, 440], [2520, 440], [2740, 440],                   // after pipe 4, after block 4, after pipe 5
  [2950, 440], [3000, 440], [3090, 440],                   // after pit 3, before the stairs
  [3520, 440], [3560, 440], [3730, 440],                   // after the stairs, after pit 4
  [3860, 440], [3900, 440], [4200, 440], [4240, 440],       // between pipes 6 and 7, after the flag line
];
// 5.11.9 Board 4 walkers: 10, on open ground stretches, none near the start (startX 120).
const WALKERS_B4 = [
  [470, -1], [860, 1],          // start stretch, before and after pipe 1
  [1380, -1], [1560, 1],        // after pit 1, before pipe 3
  [2140, -1],                   // after pit 2, before pipe 4
  [2320, -1],                   // after pipe 4, before block 4
  [2740, 1],                    // after pipe 5, before pit 3
  [3060, 1],                    // after the crate at 2960, before the stairs
  [3870, -1],                   // after pit 4, between pipes 6 and 7
  [4180, 1],                    // after pipe 7, before the flag
];
const CRATES_B4 = [1840, 2960];   // 5.11.9: two crates on open flat stretches: after pipe 3 (before pit 2 at 1900), and after pit 3 before the stairs
// 5.11.9 Board 4 hazards: [center x, surface top y]. On select non-moving platform / block tops, away from the spawn (120).
const HAZARDS_B4 = [
  [310, G - 116],    // platform 1
  [480, G - 132],    // platform 2
  [1165, G - 118],   // block 1
  [1695, G - 128],   // block 2
  [2095, G - 116],   // block 3
  [3330, G - 108],   // stairs top platform
];
// 5.11.9 moving platforms: { kind: 'h' shuttle | 'v' lift, x: center x of the travel, y: center top y of the travel, ax/ay: travel half-range, period: seconds per full cycle, phase }
// All over open ground or along the way, clear of pipes, blocks and pit edges; the lowest underside stays above his head so he can walk under.
const MOVERS_B4 = [
  { kind: 'h', x: 1440, y: G - 124, ax: 50, ay: 0, period: 4.4, phase: 0 },     // shuttle 1: after pipe 2, before block 2
  { kind: 'v', x: 2324, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 0 },     // lift 1: after pipe 4, before block 4
  { kind: 'h', x: 2705, y: G - 124, ax: 32, ay: 0, period: 4.0, phase: 1.5 },   // shuttle 2: after pipe 5, before pit 3
  { kind: 'v', x: 3550, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 1.5 },   // lift 2: after the stairs, before pit 4
  { kind: 'h', x: 4110, y: G - 124, ax: 30, ay: 0, period: 3.6, phase: 0.8 },   // shuttle 3: after pipe 7, before the flag
];
const COLORS_B4 = { sky: C.board4Sky, ground: C.board4Ground, block: C.board4Block, pipe: C.board4Pipe, stair: C.board4Stair, wall: C.board4Wall, mover: C.board4Mover };

// 5.11.10 Board 5: a misty dawn / lavender-slate course, 4600 px wide. 4 pits (110 wide), 7 pipes (74-126), elevated platforms and floating blocks
// (undersides above his head), stairs up to a top platform and back down, 2 crates, 6 balloon hazards on select non-moving tops,
// 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 4 floor vents with rising updrafts, and the finish flag before the end wall.
const B5W = C.board5LevelW;
const SOLIDS_B5 = [
  [0, G, 1000, 200], [1110, G, 890, 200], [2110, G, 790, 200], [3010, G, 790, 200], [3910, G, B5W - 3910, 200],   // ground (4 pits: 1000, 2000, 2900, 3800; each 110 wide)
  [250, G - 116, 120, 22], [420, G - 132, 120, 22],        // elevated platforms by the start (bottoms 94 and 110 above the ground, above his 84 px head)
  [1160, G - 118, 90, 24], [1700, G - 128, 110, 24],       // floating blocks after pit 1
  [2140, G - 116, 110, 22], [2560, G - 130, 120, 22],      // floating blocks after pit 2
  H(640, 56, 74), H(1290, 60, 96), H(1840, 64, 122),       // pipes
  H(2300, 58, 84), H(2720, 64, 126),                       // pipes
  H(3960, 60, 100), H(4140, 64, 124),                      // pipes
  H(3220, 40, 36), H(3260, 40, 72), H(3300, 40, 108),      // stairs up
  H(3340, 180, 108),                                      // top platform
  H(3520, 40, 72), H(3560, 40, 36),                       // stairs down
  H(B5W - 40, 40, 360),                                   // end wall
];
const KIND_B5 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'wall'];
// 5.11.10 Board 5 coins: starter line, over platforms and blocks, arcs over pipes and pits, along the moving platforms' paths, up the updraft columns, up and down the stairs, ground lines, finish line.
const COINS_B5 = [
  [170, 440], [205, 440], [238, 440],                      // starter line
  [290, 320], [320, 316], [350, 320],                      // over platform 1
  [450, 304], [480, 300], [510, 304],                      // over platform 2
  [560, 440], [600, 440],                                  // ground before pipe 1
  [612, 374], [668, 342], [724, 374],                      // arc over pipe 1
  [760, 440], [800, 440], [880, 350], [880, 290],          // ground coins, and up the vent 1 column
  [1025, 380], [1055, 350], [1085, 380],                   // arc over pit 1
  [1180, 318], [1205, 314], [1230, 318],                   // over block 1
  [1262, 352], [1320, 316], [1378, 352],                   // arc over pipe 2
  [1370, 440], [1400, 440],                                // ground after pipe 2
  [1450, 340], [1500, 330], [1550, 340],                   // along shuttle 1's path
  [1470, 440], [1560, 440], [1610, 440],                   // ground under and after shuttle 1
  [1660, 440],                                             // ground before block 2
  [1725, 308], [1755, 304], [1785, 308],                   // over block 2
  [1800, 440],                                             // ground before pipe 3
  [1822, 322], [1872, 288], [1932, 326],                   // arc over pipe 3
  [2025, 380], [2055, 350], [2085, 380],                   // arc over pit 2
  [2110, 440],                                             // ground after pit 2
  [2165, 320], [2195, 316], [2225, 320],                   // over block 3
  [2272, 324], [2329, 332], [2372, 372],                   // arc over pipe 4
  [2370, 440], [2400, 440],                                // ground after pipe 4
  [2390, 276], [2420, 270], [2450, 276],                   // along lift 1's upper path
  [2500, 440], [2530, 440],                                // ground before block 4
  [2585, 306], [2620, 302], [2655, 306],                   // over block 4
  [2640, 440], [2700, 440],                                // ground after block 4
  [2692, 324], [2752, 286], [2812, 324],                   // arc over pipe 5
  [2800, 440], [2840, 440], [2875, 440],                   // ground near pipe 5
  [2820, 300], [2865, 294], [2890, 300],                   // along shuttle 2's path
  [2925, 380], [2955, 350], [2985, 380],                   // arc over pit 3
  [3110, 350], [3110, 290],                                // up the vent 2 column
  [3150, 440], [3190, 440],                                // before the stairs
  [3240, 402], [3280, 366], [3320, 330],                   // stairs up
  [3370, 330], [3430, 325], [3490, 330],                   // top platform
  [3540, 366], [3580, 402],                                // stairs down
  [3646, 350], [3646, 290],                                // up the vent 3 column
  [3680, 440],                                             // ground after vent 3
  [3722, 276], [3752, 270], [3782, 276],                   // along lift 2's upper path
  [3720, 440], [3760, 440],                                // ground before pit 4
  [3825, 380], [3855, 350], [3885, 380],                   // arc over pit 4
  [3920, 440],                                             // ground after pit 4
  [3932, 350], [3990, 318], [4048, 350],                   // arc over pipe 6
  [4060, 440], [4070, 400], [4100, 400],                   // between pipes 6 and 7
  [4112, 326], [4172, 288], [4232, 326],                   // arc over pipe 7
  [4250, 440], [4270, 350], [4270, 290],                   // ground, and up the vent 4 column
  [4352, 322], [4392, 316], [4432, 322],                   // along shuttle 2's path
  [4310, 440], [4400, 440], [4430, 440], [4470, 440],      // finish stretch
  [4500, 440], [4530, 440],                                // after the flag
];
// 5.11.10 Board 5 walkers: 11, on open ground stretches, none near the start (startX 120), none on a vent.
const WALKERS_B5 = [
  [500, -1], [790, 1],          // start stretch, before and after pipe 1
  [1430, -1], [1620, 1],        // after pit 1, before block 2
  [2240, -1],                   // after pit 2, before pipe 4
  [2500, -1],                   // after pipe 4, before block 4
  [2870, 1],                    // after pipe 5, before pit 3
  [3170, 1],                    // after vent 2, before the stairs
  [3038, 1],                    // after pit 3, before vent 2

  [4080, -1],                   // after pit 4, between pipes 6 and 7
  [4500, 1],                    // after the flag, before the end wall
];
const CRATES_B5 = [940, 1960];   // 5.11.10: two crates on open flat stretches
// 5.11.10 Board 5 hazards: [center x, surface top y]. On select non-moving platform / block tops, away from the spawn (120).
const HAZARDS_B5 = [
  [310, G - 116],    // platform 1
  [480, G - 132],    // platform 2
  [1205, G - 118],   // block 1
  [1755, G - 128],   // block 2
  [2195, G - 116],   // block 3
  [3430, G - 108],   // stairs top platform
];
// 5.11.10 Board 5 moving platforms: 2 horizontal shuttles and 2 gentle vertical lifts, clear of pipes, blocks, pit edges and vents.
const MOVERS_B5 = [
  { kind: 'h', x: 1500, y: G - 124, ax: 50, ay: 0, period: 4.4, phase: 0 },     // shuttle 1: after pipe 2, before block 2
  { kind: 'v', x: 2440, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 0 },     // lift 1: after pipe 4, before block 4
  { kind: 'h', x: 4392, y: G - 124, ax: 12, ay: 0, period: 4.0, phase: 1.5 },   // shuttle 2: after vent 4, before the flag
  { kind: 'v', x: 3752, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 1.5 },   // lift 2: after vent 3, before pit 4
];
// 5.11.10 Board 5 updrafts: vent center x on open ground. The rising column lifts the balloon; it never pops it.
const UPDRAFTS_B5 = [880, 3110, 3646, 4270];
const COLORS_B5 = { sky: C.board5Sky, ground: C.board5Ground, block: C.board5Block, pipe: C.board5Pipe, stair: C.board5Stair, wall: C.board5Wall, mover: C.board5Mover };

// 5.11.11 Board 6: a crisp forest-glade / emerald-pine course, 4800 px wide. 4 pits (110 wide), 7 pipes (74-126), elevated platforms and floating blocks
// (undersides above his head), 4 high bonus ledges above normal jump reach that the spring pads launch him onto, stairs up to a top platform and back down,
// 2 crates, 6 balloon hazards on select non-moving tops, 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 3 floor vents with rising
// updrafts, 4 spring pads, and the finish flag before the end wall.
const B6W = C.board6LevelW;
const SOLIDS_B6 = [
  [0, G, 1000, 200], [1110, G, 890, 200], [2110, G, 890, 200], [3110, G, 790, 200], [4010, G, B6W - 4010, 200],
  [250, G - 116, 100, 22], [400, G - 132, 100, 22],
  [560, G - 250, 150, 20],
  [1150, G - 118, 90, 24], [1640, G - 128, 110, 24],
  [1800, G - 260, 140, 20],
  [2160, G - 116, 110, 22], [2560, G - 130, 120, 22],
  [3040, G - 250, 150, 20],
  H(660, 56, 74), H(1290, 60, 96), H(1500, 64, 122),
  H(2300, 58, 84), H(2720, 64, 126),
  H(4060, 60, 100), H(4240, 64, 124),
  H(3280, 40, 36), H(3320, 40, 72), H(3360, 40, 108),
  H(3400, 180, 108),
  H(3580, 40, 72), H(3620, 40, 36),
  [4380, G - 255, 150, 20],
  H(B6W - 40, 40, 360),
];
const KIND_B6 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'block', 'wall'];
// 5.11.11 Board 6 coins: starter line, over platforms and blocks, arcs over pipes and pits, along the moving platforms' paths, up the updraft columns,
// arcs above the spring pads and rows on the high bonus ledges, up and down the stairs, ground lines, finish line.
const COINS_B6 = [
  [170, 440], [205, 440], [238, 440],
  [280, 320], [305, 316], [330, 320],
  [425, 304], [450, 300], [475, 304],
  [600, 180], [635, 176], [670, 180],
  [720, 300], [745, 250], [770, 215], [795, 250], [820, 300],
  [632, 354], [688, 322], [744, 354],
  [860, 440], [950, 440],
  [1025, 380], [1055, 350], [1085, 380],
  [1170, 318], [1195, 314], [1220, 318],
  [1262, 352], [1320, 316], [1378, 352],
  [1360, 440], [1400, 440],
  [1472, 322], [1532, 288], [1592, 322],
  [1600, 440],
  [1665, 308], [1695, 304], [1725, 308],
  [1830, 170], [1870, 166], [1910, 170],
  [1905, 290], [1960, 215], [1985, 260],
  [2025, 380], [2055, 350], [2085, 380],
  [2175, 440],
  [2185, 320], [2215, 316], [2245, 320],
  [2272, 324], [2329, 332], [2372, 372],
  [2400, 440], [2430, 440],
  [2400, 276], [2435, 270], [2470, 276],
  [2510, 440], [2540, 440],
  [2585, 306], [2620, 302], [2655, 306],
  [2692, 324], [2752, 286], [2812, 324],
  [2830, 440], [2882, 440],
  [2840, 322], [2875, 318], [2905, 322],
  [2930, 250], [2960, 215], [2990, 250], [3020, 300],
  [3070, 180], [3110, 176], [3150, 180],
  [3025, 380], [3055, 350], [3085, 380],
  [3180, 350], [3180, 290],
  [3220, 440], [3260, 440],
  [3300, 402], [3340, 366], [3380, 330],
  [3430, 330], [3490, 325], [3550, 330],
  [3600, 366], [3640, 402],
  [3740, 350], [3740, 290],
  [3712, 440], [3770, 440],
  [3815, 276], [3850, 270], [3885, 276],
  [3800, 440], [3885, 440],
  [3925, 380], [3955, 350], [3985, 380],
  [4020, 440],
  [4032, 350], [4090, 318], [4148, 350],
  [4160, 440], [4180, 400], [4210, 400],
  [4304, 326],
  [4340, 215], [4370, 250], [4390, 300],
  [4410, 175], [4455, 171], [4500, 175],
  [4400, 440], [4440, 440],
  [4432, 322], [4472, 316], [4512, 322],
  [4560, 440], [4600, 440], [4640, 440], [4680, 440],
  [4710, 440], [4740, 440],
  [560, 440], [600, 440],
  [1120, 440], [1230, 440],
  [1420, 440], [1460, 440],
  [1760, 440], [1790, 440],
  [2450, 440], [2480, 440],
  [2640, 440], [2680, 440],
  [3130, 440], [3160, 440],
  [3210, 400],
  [4140, 440],
  [4520, 440],
  [4180, 440], 
  [2230, 440], [2270, 440],
  [1900, 440], [1860, 440],
  [1620, 440],
];
// 5.11.11 Board 6 walkers: 12, on open ground stretches, none near the start (startX 120), none on a vent, crate or spring pad (walkers turn at spring pads).
const WALKERS_B6 = [[540, -1], [965, 1], [1400, -1], [1432, 1], [1600, 1], [2260, -1], [2500, -1], [3250, 1], [2200, 1], [4180, -1], [4580, 1], [4612, -1]];
const CRATES_B6 = [880, 2120];   // 5.11.11: two crates on open flat stretches
// 5.11.11 Board 6 hazards: [center x, surface top y]. On select non-moving platform / block tops, away from the spawn (120).
const HAZARDS_B6 = [[300, G - 116], [450, G - 132], [1195, G - 118], [1695, G - 128], [2215, G - 116], [3490, G - 108]];
// 5.11.11 Board 6 moving platforms: 2 horizontal shuttles and 2 gentle vertical lifts, clear of pipes, blocks, pit edges, vents and spring pads.
const MOVERS_B6 = [
  { kind: 'v', x: 2435, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 0 },
  { kind: 'h', x: 2858, y: G - 124, ax: 6, ay: 0, period: 4.4, phase: 0 },
  { kind: 'v', x: 3843, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 1.5 },
  { kind: 'h', x: 4472, y: G - 124, ax: 30, ay: 0, period: 4.0, phase: 1.5 },
];
// 5.11.11 Board 6 updrafts: vent center x on open ground.
const UPDRAFTS_B6 = [3180, 3734, 4700];
// 5.11.11 Board 6 spring pads: [center x, surface top y]. On open ground, clear of pits, pipes, crates, hazards, movers and vents.
const SPRINGS_B6 = [[770, G], [1960, G], [2960, G], [4340, G]];
const COLORS_B6 = { sky: C.board6Sky, ground: C.board6Ground, block: C.board6Block, pipe: C.board6Pipe, stair: C.board6Stair, wall: C.board6Wall, mover: C.board6Mover };

// 5.11.12 Board 7: a warm desert-canyon course (sandstone and terracotta) with distant mesa silhouettes, 5000 px wide. 4 pits (110 wide), 7 pipes (76-126),
// elevated platforms and floating blocks (undersides above his head), 4 high bonus ledges reached from the spring pads, stairs up and back down,
// 2 crates, 6 balloon hazards on select non-moving tops, 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 3 floor vents with rising
// updrafts, 4 spring pads, 4 crumble bridges, and the finish flag before the end wall.
const B7W = C.board7LevelW;
const SOLIDS_B7 = [
  [0, G, 1050, 200], [1160, G, 940, 200], [2210, G, 990, 200], [3310, G, 890, 200], [4310, G, B7W - 4310, 200],
  [240, G - 116, 110, 22], [400, G - 132, 110, 22],          // 5-6 elevated platforms by the start
  [560, G - 255, 150, 20],                                    // 7 high bonus ledge 1 (spring 1 at 790)
  [1200, G - 118, 90, 24], [1640, G - 128, 110, 24],          // 8-9 floating blocks
  [1800, G - 258, 140, 20],                                   // 10 high bonus ledge 2 (spring 2 at 1990)
  [2260, G - 116, 110, 22], [2580, G - 130, 120, 22],         // 11-12 floating blocks
  [2960, G - 250, 150, 20],                                   // 13 high bonus ledge 3 (spring 3 at 2910)
  H(670, 56, 76), H(1340, 60, 98), H(1520, 64, 124),          // 14-16 pipes
  H(2360, 58, 86), H(2760, 64, 126),                          // 17-18 pipes
  H(4370, 60, 100), H(4700, 64, 124),                         // 19-20 pipes
  H(3500, 40, 36), H(3540, 40, 72), H(3580, 40, 108),         // 21-23 stairs up
  H(3620, 180, 108),                                          // 24 stairs top platform
  H(3800, 40, 72), H(3840, 40, 36),                           // 25-26 stairs down
  [4460, G - 256, 130, 20],                                   // 27 high bonus ledge 4 (spring 4 at 4620)
  H(B7W - 40, 40, 360),                                       // 28 end wall
];
const KIND_B7 = ['ground', 'ground', 'ground', 'ground', 'ground', 'block', 'block', 'block', 'block', 'block', 'block', 'block', 'block', 'block',
  'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'pipe', 'stair', 'stair', 'stair', 'stair', 'stair', 'stair', 'block', 'wall'];
// 5.11.12 Board 7 coins: starter line, over platforms and blocks, arcs over pipes and pits, above the crumble bridges, along the moving platforms'
// paths, up the updraft columns, arcs above the spring pads and rows on the high bonus ledges, up and down the stairs, ground lines, finish line.
const COINS_B7 = [
  [170, 440], [204, 440], [238, 440], [280, 320], [300, 250], [305, 316], [330, 320], [340, 250],
  [420, 230], [425, 304], [450, 300], [470, 230], [475, 304], [500, 400], [560, 440], [560, 400],
  [600, 180], [600, 440], [635, 176], [638, 364], [640, 440], [670, 180], [698, 330], [730, 300],
  [755, 250], [758, 364], [790, 215], [820, 260], [820, 400], [860, 440], [860, 400], [890, 440],
  [1010, 400], [1040, 392], [1041, 306], [1105, 282], [1169, 306], [1175, 440], [1180, 400], [1210, 250],
  [1220, 318], [1245, 314], [1250, 246], [1270, 318], [1290, 250], [1300, 440], [1300, 400], [1308, 352],
  [1330, 440], [1370, 316], [1425, 296], [1455, 296], [1485, 296], [1488, 322], [1552, 290], [1600, 400],
  [1610, 440], [1616, 322], [1650, 440], [1660, 240], [1665, 308], [1695, 304], [1700, 236], [1725, 308],
  [1740, 240], [1760, 440], [1760, 400], [1800, 440], [1830, 170], [1860, 400], [1870, 166], [1900, 440],
  [1910, 170], [1930, 290], [1940, 440], [1960, 240], [1980, 440], [1990, 215], [2020, 440], [2030, 260],
  [2040, 380], [2060, 440], [2070, 350], [2155, 290], [2225, 340], [2280, 250], [2285, 320], [2315, 316],
  [2320, 246], [2345, 320], [2360, 250], [2389, 330], [2440, 440], [2440, 330], [2480, 440], [2520, 440],
  [2540, 400], [2560, 440], [2600, 240], [2605, 306], [2620, 400], [2640, 302], [2640, 236], [2660, 290],
  [2675, 306], [2680, 240], [2728, 324], [2792, 286], [2840, 440], [2856, 324], [2860, 300], [2860, 440],
  [2885, 250], [2890, 440], [2910, 215], [2940, 260], [2950, 440], [2990, 180], [3000, 400], [3035, 176],
  [3060, 440], [3080, 180], [3080, 400], [3100, 440], [3130, 440], [3130, 380], [3150, 350], [3150, 290],
  [3185, 340], [3255, 290], [3325, 340], [3330, 440], [3330, 400], [3420, 400], [3472, 402], [3500, 366],
  [3536, 330], [3580, 300], [3640, 330], [3700, 260], [3710, 325], [3740, 256], [3770, 330], [3810, 366],
  [3850, 402], [3900, 440], [3900, 400], [3940, 400], [3960, 440], [4000, 440], [4020, 400], [4040, 440],
  [4084, 440], [4100, 350], [4100, 290], [4128, 440], [4160, 400], [4180, 440], [4185, 340], [4255, 290],
  [4325, 340], [4330, 440], [4340, 400], [4400, 318], [4462, 350], [4490, 175], [4500, 400], [4510, 440],
  [4525, 171], [4550, 440], [4560, 175], [4600, 400], [4620, 215], [4640, 440], [4650, 250], [4660, 400],
  [4668, 322], [4680, 440], [4732, 290], [4780, 440], [4796, 322], [4820, 440], [4860, 400], [4880, 440],
  [4900, 400], [4910, 440], [4940, 440],
];
// 5.11.12 Board 7 walkers: 12, on open ground stretches, none near the start, none on a vent, crate or spring pad.
const WALKERS_B7 = [[540, -1], [1000, 1], [1420, -1], [1452, 1], [1700, 1], [2300, -1], [2500, 1], [2560, -1], [3330, 1], [3900, -1], [4930, 1], [4900, -1]];
const CRATES_B7 = [930, 2230];   // 5.11.12: two crates on open flat stretches
// 5.11.12 Board 7 hazards: [center x, surface top y]. On select non-moving platform / block tops.
const HAZARDS_B7 = [[295, G - 116], [455, G - 132], [1245, G - 118], [1695, G - 128], [2315, G - 116], [3710, G - 108]];
// 5.11.12 Board 7 moving platforms: 2 horizontal shuttles and 2 gentle vertical lifts, clear of pipes, blocks, pit edges, vents, springs and crumble bridges.
const MOVERS_B7 = [
  { kind: 'v', x: 2500, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 0 },
  { kind: 'h', x: 3420, y: G - 124, ax: 20, ay: 0, period: 4.4, phase: 0 },
  { kind: 'v', x: 3960, y: G - 146, ax: 0, ay: 28, period: 4.0, phase: 1.5 },
  { kind: 'h', x: 4880, y: G - 124, ax: 30, ay: 0, period: 4.0, phase: 1.5 },
];
// 5.11.12 Board 7 updrafts: vent center x on open ground.
const UPDRAFTS_B7 = [3150, 4100, 2660];
// 5.11.12 Board 7 spring pads: [center x, surface top y]. On open ground, clear of pits, pipes, crates, hazards, movers, vents and crumble bridges.
const SPRINGS_B7 = [[790, G], [1990, G], [2910, G], [4620, G]];
// 5.11.12 Board 7 crumble bridges: [left x, top y], crumbleW x crumbleH. Elevated with undersides above his head: three span pits, one sits in an elevated gap between pipes.
const CRUMBLES_B7 = [[1057, G - 120], [1412, G - 124], [2107, G - 120], [4207, G - 120]];
const COLORS_B7 = { sky: C.board7Sky, ground: C.board7Ground, block: C.board7Block, pipe: C.board7Pipe, stair: C.board7Stair, wall: C.board7Wall, mover: C.board7Mover };

// 5.11.13 Board 8: a crisp coastal-breeze course (ocean blue and warm sand) with soft cloud bands and distant lighthouse and sail
// silhouettes, 5200 px wide. 4 pits (110 wide), 7 pipes (76-126), elevated platforms and floating blocks (undersides above his head),
// 4 high bonus ledges reached from the spring pads, stairs up and back down, 2 crates, 6 balloon hazards on select non-moving tops,
// 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 3 floor vents with rising updrafts, 4 spring pads, 4 crumble
// bridges, 3 crosswind zones, and the finish flag before the end wall.
const B8W = C.board8LevelW;
const SOLIDS_B8 = [
  [0, G, 1050, 200], [1160, G, 940, 200], [2210, G, 990, 200], [3310, G, 890, 200], [4310, G, B8W - 4310, 200],
  [240, G - 116, 110, 22], [400, G - 132, 110, 22],          // 5-6 elevated platforms by the start
  [560, G - 255, 150, 20],                                    // 7 high bonus ledge 1 (spring 1 at 790)
  [1200, G - 118, 90, 24], [1640, G - 128, 110, 24],          // 8-9 floating blocks
  [1800, G - 258, 140, 20],                                   // 10 high bonus ledge 2 (spring 2 at 1990)
  [2260, G - 116, 110, 22], [2580, G - 130, 120, 22],         // 11-12 floating blocks
  [2960, G - 250, 150, 20],                                   // 13 high bonus ledge 3 (spring 3 at 2910)
  H(670, 56, 76), H(1340, 60, 98), H(1520, 64, 124),          // 14-16 pipes
  H(2360, 58, 86), H(2760, 64, 126),                          // 17-18 pipes
  H(4370, 60, 100), H(4700, 64, 124),                         // 19-20 pipes
  H(3500, 40, 36), H(3540, 40, 72), H(3580, 40, 108),         // 21-23 stairs up
  H(3620, 180, 108),                                          // 24 stairs top platform
  H(3800, 40, 72), H(3840, 40, 36),                           // 25-26 stairs down
  [4460, G - 256, 130, 20],                                   // 27 high bonus ledge 4 (spring 4 at 4620)
  H(B8W - 40, 40, 360),                                       // 28 end wall
];
const KIND_B8 = KIND_B7;
const COINS_B8 = COINS_B7.concat([
  [4962, 440], [4986, 400], [5008, 440], [5032, 400], [5056, 440], [5060, 330], [5080, 400], [5104, 440], [5128, 400], [5104, 360],
]);   // 5.11.13: Board 7 coin lines plus a finish stretch of coins on the extended shore
const WALKERS_B8 = WALKERS_B7.concat([[5040, -1]]);   // 5.11.13 Board 8 walkers: 13, on open ground, none on a vent, crate or spring pad
const CRATES_B8 = [930, 2230];
const HAZARDS_B8 = HAZARDS_B7;
const MOVERS_B8 = MOVERS_B7;
const UPDRAFTS_B8 = UPDRAFTS_B7;
const SPRINGS_B8 = SPRINGS_B7;
const CRUMBLES_B8 = CRUMBLES_B7;
// 5.11.13 Board 8 crosswind zones: { x: left edge, w: width, dir: 1 = blows right (tailwind), -1 = blows left (headwind) }.
// The ground marker post stands on the upwind edge, on open ground clear of pits, pipes, crates, hazards, updrafts and spring pads.
const WINDS_B8 = [{ x: 515, w: 135, dir: 1 }, { x: 1760, w: 140, dir: -1 }, { x: 4780, w: 160, dir: 1 }];
const COLORS_B8 = { sky: C.board8Sky, ground: C.board8Ground, block: C.board8Block, pipe: C.board8Pipe, stair: C.board8Stair, wall: C.board8Wall, mover: C.board8Mover };

// 5.11.14 Board 9: a crisp autumn-orchard course (warm golden-amber sky and deep-plum shadows) with distant rolling hills,
// 5400 px wide. Same course bones as Board 8 shifted for the longer finish: 4 pits (110 wide), 7 pipes, elevated platforms and
// floating blocks (undersides above his head), 4 high bonus ledges reached from the spring pads, stairs, 2 crates, 6 balloon hazards,
// 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 3 floor vents, 4 spring pads, 4 crumble bridges, 3 crosswind
// zones, one mid-board checkpoint post on open ground, and the finish flag before the end wall.
const B9W = C.board9LevelW;
const SOLIDS_B9 = SOLIDS_B8.map((r, i) => (i === 4 ? [r[0], r[1], B9W - r[0], r[3]] : i === SOLIDS_B8.length - 1 ? [B9W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B9 = KIND_B8;
const COINS_B9 = COINS_B8.concat([
  [5156, 440], [5180, 400], [5204, 440], [5228, 400], [5252, 440], [5260, 330], [5276, 400], [5300, 440], [5324, 400], [5300, 360],
  [5170, 360], [5230, 360], [5330, 440],
]).filter(([x, y]) => !(Math.abs(x - C.board9CheckpointX) < C.checkpointHitW / 2 + C.coinRadius + 4 && y > G - C.checkpointPostH - C.coinRadius));   // 5.11.14: Board 8 coins plus a finish stretch; none touching the checkpoint post
const WALKERS_B9 = WALKERS_B8.filter(([x]) => Math.abs(x - C.board9CheckpointX) > 60)   // 5.11.14 Board 9 walkers: 13, none starting on the checkpoint post
const CRATES_B9 = CRATES_B8;
const HAZARDS_B9 = HAZARDS_B8;
const MOVERS_B9 = MOVERS_B8;
const UPDRAFTS_B9 = UPDRAFTS_B8.map((u) => (u === 2660 ? C.board9VentX : u));   // 5.11.14: the middle vent moves off the checkpoint spot, onto open ground
const SPRINGS_B9 = SPRINGS_B8;
const CRUMBLES_B9 = CRUMBLES_B8;
const WINDS_B9 = WINDS_B8;
const CHECKPOINTS_B9 = [C.board9CheckpointX];   // 5.11.14: one mid-board checkpoint post (x), on open ground
const COLORS_B9 = { sky: C.board9Sky, ground: C.board9Ground, block: C.board9Block, pipe: C.board9Pipe, stair: C.board9Stair, wall: C.board9Wall, mover: C.board9Mover };

// 5.11.15 Board 10: a winter-snow course (pale blue-gray sky, snowy ground, distant snowy pines, optional falling snow flecks),
// 5600 px wide. Same course bones as Board 9 extended for the locked gate and finish: 4 pits (110 wide), 7 passable pipes,
// elevated platforms and floating blocks (undersides above his head), 4 high bonus ledges reached from the spring pads, stairs,
// 2 crates, 6 balloon hazards, 4 moving platforms (2 horizontal shuttles, 2 gentle vertical lifts), 3 floor vents, 4 spring pads,
// 4 crumble bridges, 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag,
// 220+ coins, 14 walkers at board10WalkerMul 1.6, and the finish flag at 5460 before the end wall at 5560.
const B10W = C.board10LevelW;
const SOLIDS_B10 = SOLIDS_B9.map((r, i) => (i === 4 ? [r[0], r[1], B10W - r[0], r[3]] : i === SOLIDS_B9.length - 1 ? [B10W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B10 = KIND_B9;
const COINS_B10 = COINS_B9.concat([
  [5356, 440], [5380, 400], [5404, 440], [5428, 400], [5452, 440], [5460, 330], [5476, 400], [5500, 440], [5524, 400], [5500, 360],
  [5370, 360], [5424, 360], [5530, 440], [5160, 400], [5184, 440], [5196, 360],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board10KeyX, y - C.board10KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board10GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  return true;
});   // 5.11.15: Board 9 coins plus a snowy finish stretch; none overlapping the key or locked gate
const WALKERS_B10 = WALKERS_B9.concat([[5140, 1]]);   // 5.11.15 Board 10 walkers: 14, on open ground, clear of checkpoint, key and gate
const CRATES_B10 = CRATES_B9;
const HAZARDS_B10 = HAZARDS_B9;
const MOVERS_B10 = MOVERS_B9;
const UPDRAFTS_B10 = UPDRAFTS_B9;
const SPRINGS_B10 = SPRINGS_B9;
const CRUMBLES_B10 = CRUMBLES_B9;
const WINDS_B10 = WINDS_B9;
const CHECKPOINTS_B10 = [C.board10CheckpointX];
const KEYS_B10 = [[C.board10KeyX, C.board10KeyY]];   // 5.11.15: 1 key on high bonus ledge 2 (before the checkpoint)
const GATES_B10 = [C.board10GateX];   // 5.11.15: 1 locked gate on open ground 220 px before the flag
const COLORS_B10 = { sky: C.board10Sky, ground: C.board10Ground, block: C.board10Block, pipe: C.board10Pipe, stair: C.board10Stair, wall: C.board10Wall, mover: C.board10Mover };

// 5.11.16 Board 11: a workshop/factory course (warm brick and amber sky glow, distant silhouette gears and smokestacks),
// 5800 px wide. All earlier mechanics (4 pits, 7 pipes, elevated platforms and floating blocks, 4 high bonus ledges,
// stairs, 2 crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges, 3 crosswind
// zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag) plus 5 conveyor
// belts on ground and raised platforms (including on the key ledge and approach). 235+ coins, 15 walkers at board11WalkerMul 1.65,
// flag at 5660 before the end wall at 5760.
const B11W = C.board11LevelW;
const SOLIDS_B11 = SOLIDS_B10.map((r, i) => (i === 4 ? [r[0], r[1], B11W - r[0], r[3]] : i === SOLIDS_B10.length - 1 ? [B11W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B11 = KIND_B10;
const COINS_B11 = COINS_B10.concat([
  [5556, 440], [5580, 400], [5604, 440], [5628, 400], [5652, 440], [5660, 330], [5676, 400], [5700, 440], [5724, 400], [5700, 360],
  [5570, 360], [5624, 360], [5730, 440], [5340, 400], [5364, 440], [5388, 360], [5280, 400], [5310, 440],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board11KeyX, y - C.board11KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board11GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  return true;
});   // 5.11.16: Board 10 coins plus factory finish stretch; none overlapping the key or locked gate
const WALKERS_B11 = WALKERS_B10.concat([[5340, -1]]);   // 5.11.16 Board 11 walkers: 15, on open ground, clear of checkpoint, key and gate
const CRATES_B11 = CRATES_B10;
const HAZARDS_B11 = HAZARDS_B10;
const MOVERS_B11 = MOVERS_B10;
const UPDRAFTS_B11 = UPDRAFTS_B10;
const SPRINGS_B11 = SPRINGS_B10;
const CRUMBLES_B11 = CRUMBLES_B10;
const WINDS_B11 = WINDS_B10;
const CHECKPOINTS_B11 = [C.board11CheckpointX];
const KEYS_B11 = [[C.board11KeyX, C.board11KeyY]];
const GATES_B11 = [C.board11GateX];
// 5.11.16 Board 11 conveyor belts: { x: left edge, y: surface top, w: width, dir: 1 right / -1 left, speed: optional px/s }.
// Placed on open ground and raised platforms, well clear of pits, pipes, vents, springs, hazards, checkpoint and gate;
// belts 2 & 3 sit on the approach to Spring 2 and directly on the key ledge (High Bonus Ledge 2).
const CONVEYORS_B11 = [
  { x: 300, y: G, w: 180, dir: 1 },          // ground belt near start (pushes right)
  { x: 1610, y: G, w: 140, dir: 1 },         // ground belt approaching Spring 2 / key route (pushes right)
  { x: 1806, y: G - 258, w: 128, dir: -1 },  // raised belt on High Bonus Ledge 2 under the key (pushes left)
  { x: 2584, y: G - 130, w: 112, dir: -1 },  // raised belt on mid-board floating block before checkpoint (pushes left)
  { x: 5060, y: G, w: 180, dir: -1 },        // ground belt in final factory stretch before locked gate (pushes left)
];
const COLORS_B11 = { sky: C.board11Sky, ground: C.board11Ground, block: C.board11Block, pipe: C.board11Pipe, stair: C.board11Stair, wall: C.board11Wall, mover: C.board11Mover };

// 5.11.17 Board 12: a crystal cavern course (deep slate-indigo sky, ceiling stalactites, glowing cyan/amethyst crystal clusters,
// dark stone ground), 6000 px wide. All earlier mechanics (4 pits, 7 pipes, elevated platforms and floating blocks, 4 high bonus ledges,
// stairs, 2 crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges, 3 crosswind zones,
// 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts) plus 3 floor
// switches paired with retractable timed bridges. 250+ coins, 16 walkers at board12WalkerMul 1.7, flag at 5860 before end wall at 5960.
const B12W = C.board12LevelW;
const SOLIDS_B12 = SOLIDS_B11.map((r, i) => (i === 4 ? [r[0], r[1], B12W - r[0], r[3]] : i === SOLIDS_B11.length - 1 ? [B12W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B12 = KIND_B11;
const COINS_B12 = COINS_B11.concat([
  // bonus arcs above the 3 timed bridges
  [1072, 396], [1105, 392], [1138, 396],
  [2122, 396], [2155, 392], [2188, 396],
  [5380, 330], [5415, 324], [5450, 324], [5485, 330],
  // crystal cavern finish stretch past the locked gate
  [5720, 440], [5748, 400], [5776, 440], [5804, 400], [5832, 440], [5860, 330], [5888, 400], [5916, 440], [5930, 400],
  [5776, 356], [5832, 356], [5888, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board12KeyX, y - C.board12KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board12GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  return true;
});   // 5.11.17: Board 11 coins plus timed-bridge arcs and crystal cavern finish stretch; none overlapping the key or locked gate
const WALKERS_B12 = WALKERS_B11.concat([[5500, -1]]);   // 5.11.17 Board 12 walkers: 16, on open ground, clear of switches, checkpoint, key and gate
const CRATES_B12 = CRATES_B11;
const HAZARDS_B12 = HAZARDS_B11;
const MOVERS_B12 = MOVERS_B11;
const UPDRAFTS_B12 = UPDRAFTS_B11;
const SPRINGS_B12 = SPRINGS_B11;
const CRUMBLES_B12 = CRUMBLES_B11;
const WINDS_B12 = WINDS_B11;
const CHECKPOINTS_B12 = [C.board12CheckpointX];
const KEYS_B12 = [[C.board12KeyX, C.board12KeyY]];
const GATES_B12 = [C.board12GateX];
const CONVEYORS_B12 = CONVEYORS_B11;
// 5.11.17 Board 12 floor switches & timed bridges: { sx, sy (surface top), bx, by, bw }.
// Placed safely on solid ground before each bridge, well clear of pits, pipes, vents, springs, hazards, checkpoint, gate and conveyors.
// Switch 1 sits right next to Crate 1 (x 930) so either stepping on it or pushing the crate onto it extends Bridge 1 across Pit 1.
const SWITCHES_B12 = [
  { sx: 1006, sy: G, bx: 1044, by: G - 48, bw: 122 },   // Switch 1 before Pit 1 (crate-friendly) -> low shortcut bridge across Pit 1
  { sx: 2052, sy: G, bx: 2094, by: G - 48, bw: 122 },  // Switch 2 after Spring 2 -> shortcut bridge across Pit 2
  { sx: 5280, sy: G, bx: 5350, by: G - 110, bw: 160 }, // Switch 3 after Conveyor 5 -> high crystal bonus bridge over the final cavern walkers
];
const COLORS_B12 = { sky: C.board12Sky, ground: C.board12Ground, block: C.board12Block, pipe: C.board12Pipe, stair: C.board12Stair, wall: C.board12Wall, mover: C.board12Mover };

// 5.11.18 Board 13: a glacier / aurora course (crisp arctic indigo-teal sky, shimmering aurora ribbons, distant jagged ice peaks,
// frosted glacier ground), 6200 px wide. All earlier mechanics (4 pits, 7 pipes, elevated platforms and floating blocks, 4 high bonus
// ledges, stairs, pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges, 3 crosswind
// zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts, 3 floor
// switches paired with retractable timed bridges) plus 6 slippery ice patches. 265+ coins, 17 walkers at board13WalkerMul 1.75, flag at 6060 before end wall at 6160.
const B13W = C.board13LevelW;
const SOLIDS_B13 = SOLIDS_B12.map((r, i) => (i === 4 ? [r[0], r[1], B13W - r[0], r[3]] : i === SOLIDS_B12.length - 1 ? [B13W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B13 = KIND_B12;
const COINS_B13 = COINS_B12.concat([
  // bonus arcs above the glacier ice patches
  [540, 412], [575, 404], [610, 412],
  [2500, 412], [2535, 404], [2570, 412],
  [5610, 412], [5650, 404], [5690, 412],
  // glacier finish stretch past the locked gate (gate at 5840, flag at 6060, end wall at 6160)
  [5910, 440], [5938, 400], [5966, 440], [5994, 400], [6022, 440], [6060, 330], [6088, 400], [6116, 440], [6130, 400],
  [5966, 356], [6022, 356], [6088, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board13KeyX, y - C.board13KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board13GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  return true;
});   // 5.11.18: Board 12 coins plus ice-patch arcs and glacier finish stretch; none overlapping the key or locked gate
const WALKERS_B13 = WALKERS_B12.concat([[5950, -1]]);   // 5.11.18 Board 13 walkers: 17, on open ground, clear of switches, checkpoint, key and gate
const CRATES_B13 = CRATES_B12.concat([5600]);   // 5.11.18: 3 crates (Crate 3 sits on Ice Patch 6 before the locked gate)
const HAZARDS_B13 = HAZARDS_B12;
const MOVERS_B13 = MOVERS_B12;
const UPDRAFTS_B13 = UPDRAFTS_B12;
const SPRINGS_B13 = SPRINGS_B12;
const CRUMBLES_B13 = CRUMBLES_B12;
const WINDS_B13 = WINDS_B12;
const CHECKPOINTS_B13 = [C.board13CheckpointX];
const KEYS_B13 = [[C.board13KeyX, C.board13KeyY]];
const GATES_B13 = [C.board13GateX];
const CONVEYORS_B13 = CONVEYORS_B12;
const SWITCHES_B13 = SWITCHES_B12;
// 5.11.18 Board 13 slippery ice patches: { x: left edge, y: surface top, w: width }.
// Placed on flat ground strips and elevated platforms, all kept clear of pit edges, hazards, pipes, vents, springs, conveyors, switches, checkpoint and gate.
const ICE_B13 = [
  { x: 500, y: G, w: 150 },          // Ice 1: early ground strip between Conveyor 1 (480) and Pipe 1 (670)
  { x: 572, y: G - 255, w: 126 },    // Ice 2: raised ice on High Bonus Ledge 1
  { x: 2450, y: G, w: 170 },         // Ice 3: mid-board ground strip between Pipe 4 (2418) and Checkpoint (2680)
  { x: 2972, y: G - 250, w: 126 },   // Ice 4: raised ice on High Bonus Ledge 3
  { x: 3900, y: G, w: 150 },         // Ice 5: post-stairs ground strip (3880..4050), 150 px clear of Pit 4 (4200)
  { x: 5550, y: G, w: 200 },         // Ice 6: glacier finish approach before Locked Gate (5840), with Crate 3 at x 5600
];
const COLORS_B13 = { sky: C.board13Sky, ground: C.board13Ground, block: C.board13Block, pipe: C.board13Pipe, stair: C.board13Stair, wall: C.board13Wall, mover: C.board13Mover };

// 5.11.19 Board 14: a cloud temple / sky ruins course (bright sunlit azure sky, layered cumulus clouds, distant floating stone columns
// and arches, ivory-gold temple stone ground), 6400 px wide. All earlier mechanics (4 pits, 7 pipes, elevated platforms and floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches) plus 6 bouncy pinball bumpers suspended in open air.
// 280+ coins, 18 walkers at board14WalkerMul 1.8, flag at 6260 before end wall at 6360.
const B14W = C.board14LevelW;
const SOLIDS_B14 = SOLIDS_B13.map((r, i) => (i === 4 ? [r[0], r[1], B14W - r[0], r[3]] : i === SOLIDS_B13.length - 1 ? [B14W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B14 = KIND_B13;
const BUMPERS_B14 = [
  { x: 560, y: 348 },   // Bumper 1: early cloud-temple arc above Ice Patch 1 (clear of Block 2, Pipe 1, High Bonus Ledge 1)
  { x: 1840, y: 344 },  // Bumper 2: mid-early open air between Block (1640..1750) and Spring 2 (1990), below Key Ledge
  { x: 4460, y: 340 },  // Bumper 3: sky-ruins bounce below High Bonus Ledge 4 (clear of Pit 4 and Spring 4)
  { x: 3960, y: 342 },  // Bumper 4: above Ice Patch 5 (3900..4050) after stairs, clear of Vent 2 (4100) and Pit 4 (4200)
  { x: 4920, y: 342 },  // Bumper 5: open-air temple bounce between Wind 3 and Conveyor 5 (5060)
  { x: 5700, y: 336 },  // Bumper 6: final approach bounce above Ice Patch 6 before Locked Gate (6040)
];
const COINS_B14 = COINS_B13.concat([
  // bonus pinball-arc coins curving over the suspended bumpers
  [524, 300], [560, 290], [596, 300],
  [1804, 296], [1840, 286], [1876, 296],
  [3924, 294], [3960, 284], [3996, 294],
  [5664, 288], [5700, 278], [5736, 288],
  // cloud-temple sanctuary finish stretch past the locked gate (gate at 6040, flag at 6260, end wall at 6360)
  [6110, 440], [6138, 400], [6166, 440], [6194, 400], [6222, 440], [6260, 330], [6288, 400], [6316, 440], [6330, 400],
  [6166, 356], [6222, 356], [6288, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board14KeyX, y - C.board14KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board14GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const bm of BUMPERS_B14) if (Math.hypot(x - bm.x, y - bm.y) < C.bumperR + C.coinRadius + 10) return false;
  return true;
});   // 5.11.19: Board 13 coins plus bumper arcs and temple finish stretch; none overlapping key, gate, or bumpers
const WALKERS_B14 = WALKERS_B13.concat([[6140, -1]]);   // 5.11.19 Board 14 walkers: 18, on open ground, clear of switches, checkpoint, key and gate
const CRATES_B14 = CRATES_B13;
const HAZARDS_B14 = HAZARDS_B13;
const MOVERS_B14 = MOVERS_B13;
const UPDRAFTS_B14 = UPDRAFTS_B13;
const SPRINGS_B14 = SPRINGS_B13;
const CRUMBLES_B14 = CRUMBLES_B13;
const WINDS_B14 = WINDS_B13;
const CHECKPOINTS_B14 = [C.board14CheckpointX];
const KEYS_B14 = [[C.board14KeyX, C.board14KeyY]];
const GATES_B14 = [C.board14GateX];
const CONVEYORS_B14 = CONVEYORS_B13;
const SWITCHES_B14 = SWITCHES_B13;
const ICE_B14 = ICE_B13;
const COLORS_B14 = { sky: C.board14Sky, ground: C.board14Ground, block: C.board14Block, pipe: C.board14Pipe, stair: C.board14Stair, wall: C.board14Wall, mover: C.board14Mover };

// 5.11.20 Board 15: volcano / magma ridge course (6600 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers) plus 2 paired teleport portal sets (4 portals).
// 300+ coins, 19 walkers at board15WalkerMul 1.85, flag at 6460 before end wall at 6560.
const B15W = C.board15LevelW;
const SOLIDS_B15 = SOLIDS_B14.map((r, i) => (i === 4 ? [r[0], r[1], B15W - r[0], r[3]] : i === SOLIDS_B14.length - 1 ? [B15W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B15 = KIND_B14;
const PORTALS_B15 = [
  { x: 1255, y: G - 34, groundY: G, pair: 0, mate: 1 },            // Portal 0 (Pair 0 cyan/gold): open ground past Pit 1, clear of Pipe 2 and Block
  { x: 3425, y: G - 34, groundY: G, pair: 0, mate: 0 },            // Portal 1 (Pair 0 cyan/gold): open ground between Pit 3 (3310) and Stairs (3500)
  { x: 4525, y: G - 256 - 34, groundY: G - 256, pair: 1, mate: 3 },// Portal 2 (Pair 1 violet/amber): elevated on High Bonus Ledge 4 (4460..4590)
  { x: 5835, y: G - 34, groundY: G, pair: 1, mate: 2 },            // Portal 3 (Pair 1 violet/amber): open ground before Locked Gate (6240; never bypasses gate)
];
const COINS_B15 = COINS_B14.concat([
  // portal-approach bonus arcs (kept clear of portal hitboxes)
  [1205, 412], [1305, 412],
  [3375, 412], [3475, 412],
  [4478, 166], [4572, 166],
  [5785, 412], [5885, 412],
  // volcano magma-ridge finish stretch past the locked gate (gate at 6240, flag at 6460, end wall at 6560)
  [6310, 440], [6338, 400], [6366, 440], [6394, 400], [6422, 440], [6460, 330], [6488, 400], [6516, 440], [6530, 400],
  [6366, 356], [6422, 356], [6488, 356],
  [6000, 440], [6040, 400], [6080, 440], [6120, 400],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board15KeyX, y - C.board15KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board15GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const bm of BUMPERS_B14) if (Math.hypot(x - bm.x, y - bm.y) < C.bumperR + C.coinRadius + 10) return false;
  for (const pt of PORTALS_B15) if (Math.hypot(x - pt.x, y - pt.y) < C.portalR + C.coinRadius + 10) return false;
  return true;
});   // 5.11.20: Board 14 coins plus portal arcs and volcano finish stretch; none overlapping key, gate, bumpers, or portals
const WALKERS_B15 = WALKERS_B14.concat([[6340, -1]]);   // 5.11.20 Board 15 walkers: 19, on open ground, clear of portals, switches, checkpoint, key and gate
const CRATES_B15 = CRATES_B14;
const HAZARDS_B15 = HAZARDS_B14;
const MOVERS_B15 = MOVERS_B14;
const UPDRAFTS_B15 = UPDRAFTS_B14;
const SPRINGS_B15 = SPRINGS_B14;
const CRUMBLES_B15 = CRUMBLES_B14;
const WINDS_B15 = WINDS_B14;
const CHECKPOINTS_B15 = [C.board15CheckpointX];
const KEYS_B15 = [[C.board15KeyX, C.board15KeyY]];
const GATES_B15 = [C.board15GateX];
const CONVEYORS_B15 = CONVEYORS_B14;
const SWITCHES_B15 = SWITCHES_B14;
const ICE_B15 = ICE_B14;
const BUMPERS_B15 = BUMPERS_B14;
const COLORS_B15 = { sky: C.board15Sky, ground: C.board15Ground, block: C.board15Block, pipe: C.board15Pipe, stair: C.board15Stair, wall: C.board15Wall, mover: C.board15Mover };

// 5.11.21 Board 16: bamboo garden / lantern courtyard course (6800 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets)
// plus 5 floating boost rings suspended in open air. 320+ coins, 20 walkers at board16WalkerMul 1.9, flag at 6660 before end wall at 6760.
const B16W = C.board16LevelW;
const SOLIDS_B16 = SOLIDS_B15.map((r, i) => (i === 4 ? [r[0], r[1], B16W - r[0], r[3]] : i === SOLIDS_B15.length - 1 ? [B16W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B16 = KIND_B15;
const BOOST_RINGS_B16 = [
  { x: 185, y: 345, dir: 1 },    // Ring 0 (+1): early bamboo courtyard boost right past start
  { x: 1425, y: 345, dir: 1 },   // Ring 1 (+1): mid-early open air between Pipe 2 and Pipe 3
  { x: 3060, y: 345, dir: -1 },  // Ring 2 (-1): mid-board reverse-chevron ring past Spring 3
  { x: 5250, y: 340, dir: 1 },   // Ring 3 (+1): late lantern courtyard open-air boost
  { x: 6150, y: 345, dir: 1 },   // Ring 4 (+1): final surge approaching Locked Gate (6440)
];
const COINS_B16 = COINS_B15.concat([
  // boost-ring approach & exit trail coins (kept clear of ring hitboxes)
  [235, 315], [270, 305],
  [1370, 330], [1480, 315],
  [3005, 315], [3115, 330],
  [5195, 325], [5305, 310],
  [6095, 330], [6205, 315],
  // bamboo garden finish stretch past the locked gate (gate at 6440, flag at 6660, end wall at 6760)
  [6500, 440], [6528, 400], [6556, 440], [6584, 400], [6612, 440], [6660, 330], [6688, 400], [6716, 440], [6730, 400],
  [6556, 356], [6612, 356], [6688, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board16KeyX, y - C.board16KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board16GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const bm of BUMPERS_B15) if (Math.hypot(x - bm.x, y - bm.y) < C.bumperR + C.coinRadius + 10) return false;
  for (const pt of PORTALS_B15) if (Math.hypot(x - pt.x, y - pt.y) < C.portalR + C.coinRadius + 10) return false;
  for (const rg of BOOST_RINGS_B16) if (Math.hypot(x - rg.x, y - rg.y) < C.ringR + C.coinRadius + 10) return false;
  return true;
});   // 5.11.21: Board 15 coins plus boost-ring trails and bamboo finish stretch; none overlapping key, gate, bumpers, portals, or boost rings
const WALKERS_B16 = WALKERS_B15.concat([[6540, -1]]);   // 5.11.21 Board 16 walkers: 20, on open ground, clear of boost rings, portals, switches, checkpoint, key and gate
const CRATES_B16 = CRATES_B15;
const HAZARDS_B16 = HAZARDS_B15;
const MOVERS_B16 = MOVERS_B15;
const UPDRAFTS_B16 = UPDRAFTS_B15;
const SPRINGS_B16 = SPRINGS_B15;
const CRUMBLES_B16 = CRUMBLES_B15;
const WINDS_B16 = WINDS_B15;
const CHECKPOINTS_B16 = [C.board16CheckpointX];
const KEYS_B16 = [[C.board16KeyX, C.board16KeyY]];
const GATES_B16 = [C.board16GateX];
const CONVEYORS_B16 = CONVEYORS_B15;
const SWITCHES_B16 = SWITCHES_B15;
const ICE_B16 = ICE_B15;
const BUMPERS_B16 = BUMPERS_B15;
const PORTALS_B16 = PORTALS_B15;
const COLORS_B16 = { sky: C.board16Sky, ground: C.board16Ground, block: C.board16Block, pipe: C.board16Pipe, stair: C.board16Stair, wall: C.board16Wall, mover: C.board16Mover };

// 5.11.22 Board 17: sunken coral reef / deep ocean course (7000 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets,
// 5 floating boost rings) plus 4 low-gravity float zones over open ground and high coin arcs. 340+ coins, 21 walkers at board17WalkerMul 1.95, flag at 6860 before end wall at 6960.
const B17W = C.board17LevelW;
const SOLIDS_B17 = SOLIDS_B16.map((r, i) => (i === 4 ? [r[0], r[1], B17W - r[0], r[3]] : i === SOLIDS_B16.length - 1 ? [B17W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B17 = KIND_B16;
const LOW_GRAV_B17 = [
  { x: 830, w: 150 },   // Zone 0: early open-ground reef float column before Pit 1 (clear of Spring 1, Wind 0, Switch 1, Pit 1)
  { x: 2430, w: 140 },  // Zone 1: mid-board reef float column between Pipe 4 and Checkpoint (clear of pipes, vents, winds, pits)
  { x: 5900, w: 160 },  // Zone 2: late reef float column between Portal 3 and Boost Ring 4 (open sky, high coin arc)
  { x: 6250, w: 170 },  // Zone 3: final reef float column between Boost Ring 4 and Locked Gate (6640)
];
const COINS_B17 = COINS_B16.concat([
  // high coin arcs inside the 4 low-gravity float zones
  [860, 275], [890, 232], [920, 232], [950, 275],
  [2460, 250], [2500, 215], [2540, 250],
  [5930, 270], [5960, 225], [6000, 225], [6030, 270],
  [6285, 270], [6318, 222], [6352, 222], [6385, 270],
  // sunken coral reef finish stretch past the locked gate (gate at 6640, flag at 6860, end wall at 6960)
  [6700, 440], [6728, 400], [6756, 440], [6784, 400], [6812, 440], [6860, 330], [6888, 400], [6916, 440], [6930, 400],
  [6756, 356], [6812, 356], [6888, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board17KeyX, y - C.board17KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board17GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const bm of BUMPERS_B16) if (Math.hypot(x - bm.x, y - bm.y) < C.bumperR + C.coinRadius + 10) return false;
  for (const pt of PORTALS_B16) if (Math.hypot(x - pt.x, y - pt.y) < C.portalR + C.coinRadius + 10) return false;
  for (const rg of BOOST_RINGS_B16) if (Math.hypot(x - rg.x, y - rg.y) < C.ringR + C.coinRadius + 10) return false;
  return true;
});   // 5.11.22: Board 16 coins plus low-gravity high arcs and coral-reef finish stretch; none overlapping key, gate, bumpers, portals, or boost rings
const WALKERS_B17 = WALKERS_B16.concat([[6740, -1]]);   // 5.11.22 Board 17 walkers: 21, on open ground, clear of boost rings, portals, switches, checkpoint, key and gate
const CRATES_B17 = CRATES_B16;
const HAZARDS_B17 = HAZARDS_B16;
const MOVERS_B17 = MOVERS_B16;
const UPDRAFTS_B17 = UPDRAFTS_B16;
const SPRINGS_B17 = SPRINGS_B16;
const CRUMBLES_B17 = CRUMBLES_B16;
const WINDS_B17 = WINDS_B16;
const CHECKPOINTS_B17 = [C.board17CheckpointX];
const KEYS_B17 = [[C.board17KeyX, C.board17KeyY]];
const GATES_B17 = [C.board17GateX];
const CONVEYORS_B17 = CONVEYORS_B16;
const SWITCHES_B17 = SWITCHES_B16;
const ICE_B17 = ICE_B16;
const BUMPERS_B17 = BUMPERS_B16;
const PORTALS_B17 = PORTALS_B16;
const BOOST_RINGS_B17 = BOOST_RINGS_B16;
const COLORS_B17 = { sky: C.board17Sky, ground: C.board17Ground, block: C.board17Block, pipe: C.board17Pipe, stair: C.board17Stair, wall: C.board17Wall, mover: C.board17Mover };

// 5.11.23 Board 18: sunlit savanna / golden steppe course (7200 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets,
// 5 floating boost rings, 4 low-gravity float zones) plus 3 collectible coin magnets. 360+ coins, 22 walkers at board18WalkerMul 2.0, flag at 7060 before end wall at 7160.
const B18W = C.board18LevelW;
const SOLIDS_B18 = SOLIDS_B17.map((r, i) => (i === 4 ? [r[0], r[1], B18W - r[0], r[3]] : i === SOLIDS_B17.length - 1 ? [B18W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B18 = KIND_B17;
const MAGNETS_B18 = [
  { x: 1460, y: 448 },  // Magnet 0: open ground between Pipe 2 and Pipe 3, beside the coin run at 1425..1488
  { x: 3040, y: 448 },  // Magnet 1: open ground past Boost Ring 2 (3060) and before Vent 1, beside coins at 3000..3115
  { x: 6040, y: 448 },  // Magnet 2: open ground inside Float Zone 3, beside the coin cluster at 6000..6116
];
const COINS_B18 = COINS_B17.concat([
  // coin clusters beside the 3 coin magnets
  [1150, 400], [1218, 400], [1240, 440],
  [2822, 400], [2902, 400], [2822, 356], [2902, 356],
  [6072, 400], [6152, 400], [6072, 356],
  // sunlit savanna finish stretch past the locked gate (gate at 6840, flag at 7060, end wall at 7160)
  [6900, 440], [6928, 400], [6956, 440], [6984, 400], [7012, 440], [7060, 330], [7088, 400], [7116, 440], [7130, 400],
  [6956, 356], [7012, 356], [7088, 356],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board18KeyX, y - C.board18KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board18GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const bm of BUMPERS_B17) if (Math.hypot(x - bm.x, y - bm.y) < C.bumperR + C.coinRadius + 10) return false;
  for (const pt of PORTALS_B17) if (Math.hypot(x - pt.x, y - pt.y) < C.portalR + C.coinRadius + 10) return false;
  for (const rg of BOOST_RINGS_B17) if (Math.hypot(x - rg.x, y - rg.y) < C.ringR + C.coinRadius + 10) return false;
  for (const mg of MAGNETS_B18) if (Math.hypot(x - mg.x, y - mg.y) < C.magnetHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.23: Board 17 coins plus magnet clusters and savanna finish stretch; none overlapping key, gate, bumpers, portals, boost rings or magnets
const WALKERS_B18 = WALKERS_B17.concat([[6940, -1]]);   // 5.11.23 Board 18 walkers: 22, on open ground
const LOW_GRAV_B18 = LOW_GRAV_B17;
const COLORS_B18 = { sky: C.board18Sky, ground: C.board18Ground, block: C.board18Block, pipe: C.board18Pipe, stair: C.board18Stair, wall: C.board18Wall, mover: C.board18Mover };

// 5.11.24 Board 19: moonlit bayou / firefly marsh course (7400 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets,
// 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets) plus 3 balloon shield bubbles. 375+ coins, 23 walkers at board19WalkerMul 2.05, flag at 7260 before end wall at 7360.
const B19W = C.board19LevelW;
const SOLIDS_B19 = SOLIDS_B18.map((r, i) => (i === 4 ? [r[0], r[1], B19W - r[0], r[3]] : i === SOLIDS_B18.length - 1 ? [B19W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B19 = KIND_B18;
const SHIELDS_B19 = [
  { x: 1860, y: C.shieldPickupY },  // Shield 0: open ground under high bonus ledge 2, between Belt 2 and Spring 2
  { x: 5420, y: C.shieldPickupY },  // Shield 1: open ground between Switch 3 (5280) and Ice 6 (5550)
  { x: 6420, y: C.shieldPickupY },  // Shield 2: open ground inside Float Zone 4, before the locked gate
];
const COINS_B19 = COINS_B18.concat([
  // moonlit bayou finish stretch past the locked gate (gate at 7040, flag at 7260, end wall at 7360)
  [7100, 440], [7128, 400], [7156, 440], [7184, 400], [7212, 440], [7260, 330], [7288, 400], [7316, 440], [7330, 400],
  [7156, 356], [7212, 356], [7288, 356],
  [7180, 300], [7240, 290], [7300, 300],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board19KeyX, y - C.board19KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board19GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const sd of SHIELDS_B19) if (Math.hypot(x - sd.x, y - sd.y) < C.shieldHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.24: Board 18 coins plus the bayou finish stretch; none overlapping key, gate or shield orbs
const WALKERS_B19 = WALKERS_B18.concat([[7160, -1]]);   // 5.11.24 Board 19 walkers: 23, on open ground
const COLORS_B19 = { sky: C.board19Sky, ground: C.board19Ground, block: C.board19Block, pipe: C.board19Pipe, stair: C.board19Stair, wall: C.board19Wall, mover: C.board19Mover };

// 5.11.25 Board 20: starlight observatory / cosmic summit course (7600 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate 220 px before the flag, 5 conveyor belts,
// 3 floor switches paired with retractable timed bridges, 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets,
// 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets, 3 balloon shield bubbles) plus 3 time-slow hourglasses. 390+ coins, 24 walkers at board20WalkerMul 2.1, flag at 7460 before end wall at 7560.
const B20W = C.board20LevelW;
const SOLIDS_B20 = SOLIDS_B19.map((r, i) => (i === 4 ? [r[0], r[1], B20W - r[0], r[3]] : i === SOLIDS_B19.length - 1 ? [B20W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B20 = KIND_B19;
const HOURGLASSES_B20 = [
  { x: 6238, y: C.hourglassPickupY },  // Hourglass 0: open ground between Boost Ring 4 (6150) and Float Zone 4 (6250)
  { x: 6628, y: C.hourglassPickupY },  // Hourglass 1: open ground past Float Zone 4 (6250..6420) and Shield 2 (6420)
  { x: 6828, y: C.hourglassPickupY },  // Hourglass 2: open ground before the locked gate (7240)
];
const COINS_B20 = COINS_B19.concat([
  // starlight observatory finish stretch past the locked gate (gate at 7240, flag at 7460, end wall at 7560)
  [7380, 440], [7408, 400], [7436, 440], [7460, 330], [7488, 400], [7516, 440], [7530, 400],
  [7380, 356], [7436, 356], [7488, 356], [7516, 356],
  [7400, 300], [7460, 290], [7520, 300],
  [7422, 250], [7494, 250], [7530, 330],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board20KeyX, y - C.board20KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board20GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const hg of HOURGLASSES_B20) if (Math.hypot(x - hg.x, y - hg.y) < C.hourglassHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.25: Board 19 coins plus the observatory finish stretch; none overlapping key, gate or hourglasses
const WALKERS_B20 = WALKERS_B19.concat([[7360, -1]]);   // 5.11.25 Board 20 walkers: 24, on open ground
const COLORS_B20 = { sky: C.board20Sky, ground: C.board20Ground, block: C.board20Block, pipe: C.board20Pipe, stair: C.board20Stair, wall: C.board20Wall, mover: C.board20Mover };

// 5.11.26 Board 21: desert mirage / golden dunes course (7800 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses) plus 3 double-jump feathers. 405+ coins, 25 walkers at board21WalkerMul 2.15, flag at 7660 before end wall at 7760.
const B21W = C.board21LevelW;
const SOLIDS_B21 = SOLIDS_B20.map((r, i) => (i === 4 ? [r[0], r[1], B21W - r[0], r[3]] : i === SOLIDS_B20.length - 1 ? [B21W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B21 = KIND_B20;
const FEATHERS_B21 = [
  { x: 7578, y: C.featherPickupY },  // Feather 0: open ground in the desert stretch past Board 20's old end wall spot (7560)
  { x: 7624, y: C.featherPickupY },  // Feather 1: open ground before the flag (7660)
  { x: 7702, y: C.featherPickupY },  // Feather 2: open ground past the flag, before the end wall (7760)
];
const COINS_B21 = COINS_B20.concat([
  // desert mirage finish stretch (old end wall spot 7560, flag at 7660, end wall at 7760)
  [7562, 400], [7590, 360], [7612, 320], [7660, 290], [7690, 360], [7726, 400], [7746, 360],
  [7570, 270], [7624, 250], [7660, 230], [7702, 250], [7746, 270],
  [7560, 190], [7612, 180], [7660, 170], [7714, 180], [7746, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board21KeyX, y - C.board21KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board21GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.26: Board 20 coins plus the desert finish stretch; none overlapping key, gate or feathers
const WALKERS_B21 = WALKERS_B20.concat([[7740, -1]]);   // 5.11.26 Board 21 walkers: 25, on open ground
const COLORS_B21 = { sky: C.board21Sky, ground: C.board21Ground, block: C.board21Block, pipe: C.board21Pipe, stair: C.board21Stair, wall: C.board21Wall, mover: C.board21Mover };

// 5.11.27 Board 22: tidal harbor / lighthouse pier course (8000 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers) plus 3 speed-boost dash boots. 425+ coins, 26 walkers at board22WalkerMul 2.2, flag at 7860 before end wall at 7960.
const B22W = C.board22LevelW;
const SOLIDS_B22 = SOLIDS_B21.map((r, i) => (i === 4 ? [r[0], r[1], B22W - r[0], r[3]] : i === SOLIDS_B21.length - 1 ? [B22W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B22 = KIND_B21;
const DASH_BOOTS_B22 = [
  { x: 7778, y: C.dashPickupY },  // Boot 0: open ground in the harbor stretch past Board 21's old end wall spot (7760)
  { x: 7824, y: C.dashPickupY },  // Boot 1: open ground before the flag (7860)
  { x: 7902, y: C.dashPickupY },  // Boot 2: open ground past the flag, before the end wall (7960)
];
const COINS_B22 = COINS_B21.concat([
  // tidal harbor finish stretch (old end wall spot 7760, flag at 7860, end wall at 7960)
  [7762, 400], [7790, 360], [7812, 320], [7860, 290], [7890, 360], [7926, 400], [7946, 360],
  [7770, 270], [7824, 250], [7860, 230], [7902, 250], [7946, 270],
  [7760, 190], [7812, 180], [7860, 170], [7914, 180], [7946, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board22KeyX, y - C.board22KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board22GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.27: Board 21 coins plus the harbor finish stretch; none overlapping key, gate, feathers or boots
const WALKERS_B22 = WALKERS_B21.concat([[7940, -1]]);   // 5.11.27 Board 22 walkers: 26, on open ground
const COLORS_B22 = { sky: C.board22Sky, ground: C.board22Ground, block: C.board22Block, pipe: C.board22Pipe, stair: C.board22Stair, wall: C.board22Wall, mover: C.board22Mover };

// 5.11.28 Board 23: neon skyline / midnight city course (8200 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots) plus 3 2x coin-doubler stars.
// 442 coins, 27 walkers at board23WalkerMul 2.25, flag at 8060 before end wall at 8160.
const B23W = C.board23LevelW;
const SOLIDS_B23 = SOLIDS_B22.map((r, i) => (i === 4 ? [r[0], r[1], B23W - r[0], r[3]] : i === SOLIDS_B22.length - 1 ? [B23W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B23 = KIND_B22;
const STAR_DOUBLERS_B23 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two stars
  { x: 7976, y: C.starPickupY },  // Star 0: open ground in the neon skyline stretch past Board 22's old end wall spot (7960)
  { x: 8040, y: C.starPickupY },  // Star 1: open ground before the flag (8060)
  { x: 8124, y: C.starPickupY },  // Star 2: open ground past the flag, before the end wall (8160)
];
const COINS_B23 = COINS_B22.concat([
  // neon skyline finish stretch (old end wall spot 7960, flag at 8060, end wall at 8160)
  [7962, 400], [7990, 360], [8012, 320], [8060, 290], [8090, 360], [8126, 400], [8146, 360],
  [7970, 270], [8024, 250], [8060, 230], [8102, 250], [8146, 270],
  [7960, 190], [8012, 180], [8060, 170], [8114, 180], [8146, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board23KeyX, y - C.board23KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board23GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.28: Board 22 coins plus the neon skyline finish stretch; none overlapping key, gate, feathers, boots or stars
const WALKERS_B23 = WALKERS_B22.concat([[8140, -1]]);   // 5.11.28 Board 23 walkers: 27, on open ground
const COLORS_B23 = { sky: C.board23Sky, ground: C.board23Ground, block: C.board23Block, pipe: C.board23Pipe, stair: C.board23Stair, wall: C.board23Wall, mover: C.board23Mover };

// 5.11.29 Board 24: emerald jungle / canopy ruins course (8400 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars) plus 3 power-tap gloves.
// 459 coins, 28 walkers at board24WalkerMul 2.3, flag at 8260 before end wall at 8360.
const B24W = C.board24LevelW;
const SOLIDS_B24 = SOLIDS_B23.map((r, i) => (i === 4 ? [r[0], r[1], B24W - r[0], r[3]] : i === SOLIDS_B23.length - 1 ? [B24W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B24 = KIND_B23;
const POWER_GLOVES_B24 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two gloves
  { x: 8188, y: C.powerGlovePickupY },  // Glove 0: open ground in the emerald jungle stretch past Board 23's old end wall spot (8160)
  { x: 8256, y: C.powerGlovePickupY },  // Glove 1: open ground before the flag (8260)
  { x: 8324, y: C.powerGlovePickupY },  // Glove 2: open ground past the flag, before the end wall (8360)
];
const COINS_B24 = COINS_B23.concat([
  // emerald jungle finish stretch (old end wall spot 8160, flag at 8260, end wall at 8360)
  [8162, 400], [8190, 360], [8212, 320], [8260, 290], [8290, 360], [8326, 400], [8346, 360],
  [8170, 270], [8224, 250], [8260, 230], [8302, 250], [8346, 270],
  [8160, 190], [8212, 180], [8260, 170], [8314, 180], [8346, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board24KeyX, y - C.board24KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board24GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.29: Board 23 coins plus the emerald jungle finish stretch; none overlapping key, gate, feathers, boots, stars or gloves
const WALKERS_B24 = WALKERS_B23.concat([[8340, -1]]);   // 5.11.29 Board 24 walkers: 28, on open ground
const COLORS_B24 = { sky: C.board24Sky, ground: C.board24Ground, block: C.board24Block, pipe: C.board24Pipe, stair: C.board24Stair, wall: C.board24Wall, mover: C.board24Mover };

// 5.11.30 Board 25: solar citadel / golden summit course (8600 px, 25/100 milestone), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves) plus 3 walker-freeze crystals.
// 476 coins, 29 walkers at board25WalkerMul 2.35, flag at 8460 before end wall at 8560.
const B25W = C.board25LevelW;
const SOLIDS_B25 = SOLIDS_B24.map((r, i) => (i === 4 ? [r[0], r[1], B25W - r[0], r[3]] : i === SOLIDS_B24.length - 1 ? [B25W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B25 = KIND_B24;
const FREEZE_CRYSTALS_B25 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two crystals
  { x: 8388, y: C.freezeCrystalPickupY },  // Crystal 0: open ground in the golden summit stretch past Board 24's old end wall spot (8360)
  { x: 8456, y: C.freezeCrystalPickupY },  // Crystal 1: open ground before the flag (8460)
  { x: 8524, y: C.freezeCrystalPickupY },  // Crystal 2: open ground past the flag, before the end wall (8560)
];
const COINS_B25 = COINS_B24.concat([
  // golden summit finish stretch (old end wall spot 8360, flag at 8460, end wall at 8560)
  [8362, 400], [8390, 360], [8412, 320], [8460, 290], [8490, 360], [8526, 400], [8546, 360],
  [8370, 270], [8424, 250], [8460, 230], [8502, 250], [8546, 270],
  [8360, 190], [8412, 180], [8460, 170], [8514, 180], [8546, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board25KeyX, y - C.board25KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board25GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.30: Board 24 coins plus the golden summit finish stretch; none overlapping key, gate, feathers, boots, stars, gloves or crystals
const WALKERS_B25 = WALKERS_B24.concat([[8544, -1]]);   // 5.11.30 Board 25 walkers: 29, on open ground
const COLORS_B25 = { sky: C.board25Sky, ground: C.board25Ground, block: C.board25Block, pipe: C.board25Pipe, stair: C.board25Stair, wall: C.board25Wall, mover: C.board25Mover };

// 5.11.31 Board 26: clockwork foundry / brass gears course (8800 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals) plus 3 balloon tether orbs.
// 493 coins, 30 walkers at board26WalkerMul 2.4, flag at 8660 before end wall at 8760.
const B26W = C.board26LevelW;
const SOLIDS_B26 = SOLIDS_B25.map((r, i) => (i === 4 ? [r[0], r[1], B26W - r[0], r[3]] : i === SOLIDS_B25.length - 1 ? [B26W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B26 = KIND_B25;
const TETHER_ORBS_B26 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two orbs
  { x: 8588, y: C.tetherOrbPickupY },  // Orb 0: open ground in the clockwork finish stretch past Board 25's old end wall spot (8560)
  { x: 8656, y: C.tetherOrbPickupY },  // Orb 1: open ground before the flag (8660)
  { x: 8724, y: C.tetherOrbPickupY },  // Orb 2: open ground past the flag, before the end wall (8760)
];
const COINS_B26 = COINS_B25.concat([
  // clockwork finish stretch (old end wall spot 8560, flag at 8660, end wall at 8760)
  [8562, 400], [8590, 360], [8612, 320], [8660, 290], [8690, 360], [8726, 400], [8746, 360],
  [8570, 270], [8624, 250], [8660, 230], [8702, 250], [8746, 270],
  [8560, 190], [8612, 180], [8660, 170], [8714, 180], [8746, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board26KeyX, y - C.board26KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board26GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.31: Board 25 coins plus the clockwork finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals or orbs
const WALKERS_B26 = WALKERS_B25.concat([[8744, -1]]);   // 5.11.31 Board 26 walkers: 30, on open ground
const COLORS_B26 = { sky: C.board26Sky, ground: C.board26Ground, block: C.board26Block, pipe: C.board26Pipe, stair: C.board26Stair, wall: C.board26Wall, mover: C.board26Mover };

// 5.11.32 Board 27: bioluminescent crystal cavern course (9000 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs) plus 3 giant balloon berries.
// 510 coins, 31 walkers at board27WalkerMul 2.45, flag at 8860 before end wall at 8960.
const B27W = C.board27LevelW;
const SOLIDS_B27 = SOLIDS_B26.map((r, i) => (i === 4 ? [r[0], r[1], B27W - r[0], r[3]] : i === SOLIDS_B26.length - 1 ? [B27W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B27 = KIND_B26;
const GIANT_BERRIES_B27 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two berries
  { x: 8788, y: C.giantBerryPickupY },  // Berry 0: open ground in the crystal finish stretch past Board 26's old end wall spot (8760)
  { x: 8856, y: C.giantBerryPickupY },  // Berry 1: open ground before the flag (8860)
  { x: 8924, y: C.giantBerryPickupY },  // Berry 2: open ground past the flag, before the end wall (8960)
];
const COINS_B27 = COINS_B26.concat([
  // crystal finish stretch (old end wall spot 8760, flag at 8860, end wall at 8960)
  [8762, 400], [8790, 360], [8812, 320], [8860, 290], [8890, 360], [8926, 400], [8946, 360],
  [8770, 270], [8824, 250], [8860, 230], [8902, 250], [8946, 270],
  [8760, 190], [8812, 180], [8860, 170], [8914, 180], [8946, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board27KeyX, y - C.board27KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board27GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.32: Board 26 coins plus the crystal finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals, orbs or berries
const WALKERS_B27 = WALKERS_B26.concat([[8944, -1]]);   // 5.11.32 Board 27 walkers: 31, on open ground
const COLORS_B27 = { sky: C.board27Sky, ground: C.board27Ground, block: C.board27Block, pipe: C.board27Pipe, stair: C.board27Stair, wall: C.board27Wall, mover: C.board27Mover };

// 5.11.33 Board 28: alpine ski ridge / snowy glacier peak course (9200 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries) plus 3 balloon hover halos.
// 527 coins, 32 walkers at board28WalkerMul 2.5, flag at 9060 before end wall at 9160.
const B28W = C.board28LevelW;
const SOLIDS_B28 = SOLIDS_B27.map((r, i) => (i === 4 ? [r[0], r[1], B28W - r[0], r[3]] : i === SOLIDS_B27.length - 1 ? [B28W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B28 = KIND_B27;
const HOVER_HALOS_B28 = [   // spaced 64+ px apart so one touch (guy reach 48 px, balloon reach 56 px) never grabs two halos
  { x: 8988, y: C.hoverHaloPickupY },  // Halo 0: open ground in the alpine finish stretch past Board 27's old end wall spot (8960)
  { x: 9056, y: C.hoverHaloPickupY },  // Halo 1: open ground before the flag (9060)
  { x: 9124, y: C.hoverHaloPickupY },  // Halo 2: open ground past the flag, before the end wall (9160)
];
const COINS_B28 = COINS_B27.concat([
  // alpine finish stretch (old end wall spot 8960, flag at 9060, end wall at 9160)
  [8962, 400], [8990, 360], [9012, 320], [9060, 290], [9090, 360], [9126, 400], [9146, 360],
  [8970, 270], [9024, 250], [9060, 230], [9102, 250], [9146, 270],
  [8960, 190], [9012, 180], [9060, 170], [9114, 180], [9146, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board28KeyX, y - C.board28KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board28GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.33: Board 27 coins plus the alpine finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals, orbs, berries or halos
const WALKERS_B28 = WALKERS_B27.concat([[9144, -1]]);   // 5.11.33 Board 28 walkers: 32, on open ground
const COLORS_B28 = { sky: C.board28Sky, ground: C.board28Ground, block: C.board28Block, pipe: C.board28Pipe, stair: C.board28Stair, wall: C.board28Wall, mover: C.board28Mover };


// 5.11.34 Board 29: volcanic caldera course (9400 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos) plus 3 volcanic thermal vents.
// 544 coins, 33 walkers at board29WalkerMul 2.55, flag at 9260 before end wall at 9360.
const B29W = C.board29LevelW;
const SOLIDS_B29 = SOLIDS_B28.map((r, i) => (i === 4 ? [r[0], r[1], B29W - r[0], r[3]] : i === SOLIDS_B28.length - 1 ? [B29W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B29 = KIND_B28;
const THERMAL_VENTS_B29 = [   // spaced 68 px apart; each grate sits on open ground in the caldera finish stretch
  { x: 9188, y: C.thermalVentY },  // Vent 0: open ground past Board 28's old end wall spot (9160)
  { x: 9256, y: C.thermalVentY },  // Vent 1: open ground just before the flag (9260)
  { x: 9324, y: C.thermalVentY },  // Vent 2: open ground past the flag, before the end wall (9360)
];
const COINS_B29 = COINS_B28.concat([
  // caldera finish stretch (old end wall spot 9160, flag at 9260, end wall at 9360)
  [9162, 400], [9190, 360], [9212, 320], [9260, 290], [9290, 360], [9326, 400], [9346, 360],
  [9170, 270], [9224, 250], [9260, 230], [9302, 250], [9346, 270],
  [9160, 190], [9212, 180], [9260, 170], [9314, 180], [9346, 190],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board29KeyX, y - C.board29KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board29GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  return true;
});   // 5.11.34: Board 28 coins plus the caldera finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals, orbs, berries, halos or thermal vents
const WALKERS_B29 = WALKERS_B28.concat([[9168, 1]]);   // 5.11.34 Board 29 walkers: 33, on open ground
const COLORS_B29 = { sky: C.board29Sky, ground: C.board29Ground, block: C.board29Block, pipe: C.board29Pipe, stair: C.board29Stair, wall: C.board29Wall, mover: C.board29Mover };

// 5.11.35 Board 30: sunken coral reef course (9600 px, 30/100 milestone), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents) plus 3 aerial coral current rings.
// 561 coins, 34 walkers at board30WalkerMul 2.6, flag at 9460 before end wall at 9560.
const B30W = C.board30LevelW;
const SOLIDS_B30 = SOLIDS_B29.map((r, i) => (i === 4 ? [r[0], r[1], B30W - r[0], r[3]] : i === SOLIDS_B29.length - 1 ? [B30W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B30 = KIND_B29;
const CURRENT_RINGS_B30 = [   // suspended in mid-air in the reef finish stretch
  { x: C.currentRingX1, y: C.currentRingY1 },  // Ring 1: open air past Board 29's old end wall spot (9360)
  { x: C.currentRingX2, y: C.currentRingY2 },  // Ring 2: higher, open air just before the flag (9460)
  { x: C.currentRingX3, y: C.currentRingY3 },  // Ring 3: open air past the flag, before the end wall (9560)
];
const COINS_B30 = COINS_B29.concat([
  // reef finish stretch (old end wall spot 9360, flag at 9460, end wall at 9560)
  [9364, 410], [9422, 410], [9490, 410], [9548, 410], [9366, 372], [9422, 372], [9490, 372],
  [9366, 220], [9420, 196], [9456, 190], [9494, 196], [9548, 220],
  [9362, 150], [9412, 140], [9456, 136], [9502, 140], [9548, 150],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board30KeyX, y - C.board30KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board30GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  return true;
});   // 5.11.35: Board 29 coins plus the reef finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals, orbs, berries, halos, thermal vents or current rings
const WALKERS_B30 = WALKERS_B29.concat([[9368, 1]]);   // 5.11.35 Board 30 walkers: 34, on open ground
const COLORS_B30 = { sky: C.board30WaterMid, ground: C.board30Ground, block: C.board30Block, pipe: C.board30Pipe, stair: C.board30Stair, wall: C.board30Wall, mover: C.board30Mover };


// 5.11.36 Board 31: golden autumn orchard course (9800 px), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings) plus 3 cradle-and-toss apple baskets.
// 578 coins, 35 walkers at board31WalkerMul 2.65, flag at 9660 before end wall at 9760.
const B31W = C.board31LevelW;
const SOLIDS_B31 = SOLIDS_B30.map((r, i) => (i === 4 ? [r[0], r[1], B31W - r[0], r[3]] : i === SOLIDS_B30.length - 1 ? [B31W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B31 = KIND_B30;
const APPLE_BASKETS_B31 = [   // woven baskets on open ground in the orchard finish stretch
  { x: C.appleBasketX1, y: C.appleBasketY },  // Basket 1: open ground past Board 30's old end wall spot (9560)
  { x: C.appleBasketX2, y: C.appleBasketY },  // Basket 2: open ground just before the flag (9660)
  { x: C.appleBasketX3, y: C.appleBasketY },  // Basket 3: open ground past the flag, before the end wall (9760)
];
const COINS_B31 = COINS_B30.concat([
  // orchard finish stretch (old end wall spot 9560, flag at 9660, end wall at 9760)
  [9564, 410], [9622, 410], [9690, 410], [9748, 410], [9566, 372], [9622, 372], [9690, 372],
  [9566, 220], [9620, 196], [9656, 190], [9694, 196], [9748, 220],
  [9562, 150], [9612, 140], [9656, 136], [9702, 140], [9748, 150],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board31KeyX, y - C.board31KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board31GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  return true;
});   // 5.11.36: Board 30 coins plus the orchard finish stretch; none overlapping key, gate, feathers, boots, stars, gloves, crystals, orbs, berries, halos, thermal vents, current rings or apple baskets
const WALKERS_B31 = WALKERS_B30.concat([[9568, 1]]);   // 5.11.36 Board 31 walkers: 35, on open ground
const COLORS_B31 = { sky: C.board31SkyMid, ground: C.board31Ground, block: C.board31Block, pipe: C.board31Pipe, stair: C.board31Stair, wall: C.board31Wall, mover: C.board31Mover };

// 5.11.37 Board 32: starlit observatory ridge course (10,000 px milestone), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings, 3 cradle-and-toss apple baskets) plus 3 moon-gravity lanterns.
// 595 coins, 36 walkers at board32WalkerMul 2.7, flag at 9860 before end wall at 9960.
const B32W = C.board32LevelW;
const SOLIDS_B32 = SOLIDS_B31.map((r, i) => (i === 4 ? [r[0], r[1], B32W - r[0], r[3]] : i === SOLIDS_B31.length - 1 ? [B32W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B32 = KIND_B31;
const APPLE_BASKETS_B32 = APPLE_BASKETS_B31;   // 5.11.37: Board 31 apple baskets carry forward
const MOON_LANTERNS_B32 = [   // brass-and-silver observatory lanterns on open ground in the observatory finish stretch
  { x: C.moonLanternX1, y: C.moonLanternY },  // Lantern 1: open ground past Board 31's old end wall spot (9760)
  { x: C.moonLanternX2, y: C.moonLanternY },  // Lantern 2: open ground just before the flag (9860)
  { x: C.moonLanternX3, y: C.moonLanternY },  // Lantern 3: open ground past the flag, before the end wall (9960)
];
const COINS_B32 = COINS_B31.concat([
  // observatory finish stretch (old end wall spot 9760, flag at 9860, end wall at 9960)
  [9766, 372], [9822, 372], [9890, 372], [9948, 372],
  [9766, 220], [9820, 196], [9856, 190], [9894, 196], [9948, 220],
  [9762, 150], [9812, 140], [9856, 136], [9902, 140], [9948, 150],
  [9790, 300], [9856, 300], [9922, 300],
]).filter(([x, y]) => {
  if (Math.hypot(x - C.board32KeyX, y - C.board32KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board32GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  return true;
});   // 5.11.37: Board 31 coins plus the observatory finish stretch; none overlapping key, gate, pickups, vents, rings, apple baskets or moon lanterns
const WALKERS_B32 = WALKERS_B31.concat([[9768, 1]]);   // 5.11.37 Board 32 walkers: 36, on open ground
const COLORS_B32 = { sky: C.board32SkyMid, ground: C.board32Ground, block: C.board32Block, pipe: C.board32Pipe, stair: C.board32Stair, wall: C.board32Wall, mover: C.board32Mover };

// 5.11.38 Board 33: desert mirage oasis course, all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings, 3 cradle-and-toss apple baskets,
// 3 moon-gravity lanterns) plus 3 hovering oasis carpets.
// 612 coins, 37 walkers at board33WalkerMul 2.75, flag at 10060 before end wall at 10160.
const B33W = C.board33LevelW;
const SOLIDS_B33 = SOLIDS_B32.map((r, i) => (i === 4 ? [r[0], r[1], B33W - r[0], r[3]] : i === SOLIDS_B32.length - 1 ? [B33W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B33 = KIND_B32;
const APPLE_BASKETS_B33 = APPLE_BASKETS_B32;   // 5.11.38: Board 31 apple baskets carry forward
const MOON_LANTERNS_B33 = MOON_LANTERNS_B32;   // 5.11.38: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B33 = [   // hovering woven crimson-and-gold oasis carpets gliding back and forth at mid-air height in the oasis finish stretch
  { baseX: C.magicCarpetX1, baseY: C.magicCarpetY1, phase: C.magicCarpetPhase1 },  // Carpet 0
  { baseX: C.magicCarpetX2, baseY: C.magicCarpetY2, phase: C.magicCarpetPhase2 },  // Carpet 1
  { baseX: C.magicCarpetX3, baseY: C.magicCarpetY3, phase: C.magicCarpetPhase3 },  // Carpet 2
];
const COINS_B33 = COINS_B32.concat([
  // oasis finish stretch (old end wall spot 9960, flag at 10060, end wall at 10160)
  [9966, 420], [10022, 420], [10090, 420], [10148, 420],
  [9966, 220], [10020, 196], [10056, 190], [10094, 196], [10148, 220],
  [9962, 150], [10012, 140], [10056, 136], [10102, 140], [10148, 150],
  [9990, 255], [10056, 255], [10122, 255],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board33KeyX, y - C.board33KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board33GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  return true;
}));   // 5.11.38: Board 32 coins plus the oasis finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns or carpets
const WALKERS_B33 = WALKERS_B32.concat([[9968, 1]]);   // 5.11.38 Board 33 walkers: 37, on open ground
const COLORS_B33 = { sky: C.board33SkyMid, ground: C.board33Ground, block: C.board33Block, pipe: C.board33Pipe, stair: C.board33Stair, wall: C.board33Wall, mover: C.board33Mover };

// 5.11.39 Board 34: bamboo cloud temple course, all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings, 3 cradle-and-toss apple baskets,
// 3 moon-gravity lanterns, 3 hovering oasis carpets) plus 3 temple wind-chime gongs.
// 629 coins, 38 walkers at board34WalkerMul 2.8, flag at 10260 before end wall at 10360.
const B34W = C.board34LevelW;
const SOLIDS_B34 = SOLIDS_B33.map((r, i) => (i === 4 ? [r[0], r[1], B34W - r[0], r[3]] : i === SOLIDS_B33.length - 1 ? [B34W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B34 = KIND_B33;
const APPLE_BASKETS_B34 = APPLE_BASKETS_B33;   // 5.11.39: Board 31 apple baskets carry forward
const MOON_LANTERNS_B34 = MOON_LANTERNS_B33;   // 5.11.39: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B34 = MAGIC_CARPETS_B33;   // 5.11.39: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B34 = [   // suspended bronze-and-gold temple gongs hanging in mid-air in the bamboo temple finish stretch
  { x: C.templeGongX1, y: C.templeGongY1 },  // Gong 0
  { x: C.templeGongX2, y: C.templeGongY2 },  // Gong 1
  { x: C.templeGongX3, y: C.templeGongY3 },  // Gong 2
];
const COINS_B34 = COINS_B33.concat([
  // bamboo temple finish stretch (old end wall spot 10160, flag at 10260, end wall at 10360)
  [10166, 420], [10222, 420], [10290, 420], [10348, 420],
  [10166, 220], [10220, 196], [10256, 190], [10294, 196], [10348, 220],
  [10162, 150], [10212, 140], [10256, 136], [10302, 140], [10348, 150],
  [10190, 255], [10256, 255], [10322, 255],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board34KeyX, y - C.board34KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board34GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.39: Board 33 coins plus the bamboo temple finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets or gongs
const WALKERS_B34 = WALKERS_B33.concat([[10168, 1]]);   // 5.11.39 Board 34 walkers: 38, on open ground
const COLORS_B34 = { sky: C.board34SkyLow, ground: C.board34Ground, block: C.board34Block, pipe: C.board34Pipe, stair: C.board34Stair, wall: C.board34Wall, mover: C.board34Mover };

// 5.11.40 Board 35: glowing firefly bayou course (35/100 milestone), all earlier mechanics (4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings, 3 cradle-and-toss apple baskets,
// 3 moon-gravity lanterns, 3 hovering oasis carpets, 3 temple wind-chime gongs) plus 3 firefly lantern jars.
// 646 coins, 39 walkers at board35WalkerMul 2.85, flag at 10460 before end wall at 10560.
const B35W = C.board35LevelW;
const SOLIDS_B35 = SOLIDS_B34.map((r, i) => (i === 4 ? [r[0], r[1], B35W - r[0], r[3]] : i === SOLIDS_B34.length - 1 ? [B35W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B35 = KIND_B34;
const APPLE_BASKETS_B35 = APPLE_BASKETS_B34;   // 5.11.40: Board 31 apple baskets carry forward
const MOON_LANTERNS_B35 = MOON_LANTERNS_B34;   // 5.11.40: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B35 = MAGIC_CARPETS_B34;   // 5.11.40: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B35 = TEMPLE_GONGS_B34;     // 5.11.40: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B35 = [   // suspended glass lantern jars glowing with fireflies, hanging in mid-air in the bayou finish stretch
  { x: C.fireflyJarX1, y: C.fireflyJarY1 },  // Jar 0
  { x: C.fireflyJarX2, y: C.fireflyJarY2 },  // Jar 1
  { x: C.fireflyJarX3, y: C.fireflyJarY3 },  // Jar 2
];
const COINS_B35 = COINS_B34.concat([
  // firefly bayou finish stretch (old end wall spot 10360, flag at 10460, end wall at 10560)
  [10366, 420], [10422, 420], [10490, 420], [10548, 420],
  [10366, 220], [10420, 196], [10456, 180], [10494, 196], [10548, 220],
  [10362, 150], [10412, 140], [10456, 136], [10502, 140], [10548, 150],
  [10390, 250], [10456, 240], [10522, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board35KeyX, y - C.board35KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board35GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.40: Board 34 coins plus the firefly bayou finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs or jars
const WALKERS_B35 = WALKERS_B34.concat([[10368, 1]]);   // 5.11.40 Board 35 walkers: 39, on open ground
const COLORS_B35 = { sky: C.board35SkyLow, ground: C.board35Ground, block: C.board35Block, pipe: C.board35Pipe, stair: C.board35Stair, wall: C.board35Wall, mover: C.board35Mover };

// 5.11.41 Board 36: sunlit sunflower windmill valley course, all earlier mechanics (Board 35's set: 4 pits, 7 passable pipes, elevated platforms & floating blocks,
// 4 high bonus ledges, stairs, 3 pushable crates, 6 balloon hazards, 4 moving platforms, 3 floor vents, 4 spring pads, 4 crumble bridges,
// 3 crosswind zones, 1 mid-board checkpoint post, 1 key on high bonus ledge 2, 1 locked gate, 5 conveyor belts, 3 floor switches paired with retractable timed bridges,
// 6 slippery ice patches, 6 bouncy pinball bumpers, 2 paired teleport portal sets, 5 floating boost rings, 4 low-gravity float zones, 3 collectible coin magnets,
// 3 balloon shield bubbles, 3 time-slow hourglasses, 3 double-jump feathers, 3 speed-boost dash boots, 3 2x coin-doubler stars, 3 power-tap gloves, 3 walker-freeze crystals,
// 3 balloon tether orbs, 3 giant balloon berries, 3 balloon hover halos, 3 volcanic thermal vents, 3 aerial coral current rings, 3 cradle-and-toss apple baskets,
// 3 moon-gravity lanterns, 3 hovering oasis carpets, 3 temple wind-chime gongs, 3 firefly lantern jars) plus 3 windmill breeze pinwheels.
// 663 coins, 40 walkers at board36WalkerMul 2.9, flag at 10660 before end wall at 10760.
const B36W = C.board36LevelW;
const SOLIDS_B36 = SOLIDS_B35.map((r, i) => (i === 4 ? [r[0], r[1], B36W - r[0], r[3]] : i === SOLIDS_B35.length - 1 ? [B36W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B36 = KIND_B35;
const APPLE_BASKETS_B36 = APPLE_BASKETS_B35;   // 5.11.41: Board 31 apple baskets carry forward
const MOON_LANTERNS_B36 = MOON_LANTERNS_B35;   // 5.11.41: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B36 = MAGIC_CARPETS_B35;   // 5.11.41: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B36 = TEMPLE_GONGS_B35;     // 5.11.41: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B36 = FIREFLY_JARS_B35;     // 5.11.41: Board 35 firefly lantern jars carry forward
const PINWHEELS_B36 = [   // four-blade canvas pinwheels on tall wooden posts in the windmill valley finish stretch
  { x: C.pinwheelX1, y: C.pinwheelY1 },  // Pinwheel 0
  { x: C.pinwheelX2, y: C.pinwheelY2 },  // Pinwheel 1
  { x: C.pinwheelX3, y: C.pinwheelY3 },  // Pinwheel 2
];
const COINS_B36 = COINS_B35.concat([
  // windmill valley finish stretch (old end wall spot 10560, flag at 10660, end wall at 10760)
  [10566, 420], [10622, 420], [10690, 420], [10748, 420],
  [10566, 220], [10620, 196], [10656, 180], [10694, 196], [10748, 220],
  [10562, 150], [10612, 140], [10656, 136], [10702, 140], [10748, 150],
  [10590, 250], [10656, 240], [10722, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board36KeyX, y - C.board36KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board36GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.41: Board 35 coins plus the windmill valley finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars or pinwheels
const WALKERS_B36 = WALKERS_B35.concat([[10568, 1]]);   // 5.11.41 Board 36 walkers: 40, on open ground
const COLORS_B36 = { sky: C.board36SkyLow, ground: C.board36Ground, block: C.board36Block, pipe: C.board36Pipe, stair: C.board36Stair, wall: C.board36Wall, mover: C.board36Mover };

// 5.11.42 Board 37: crystal ice cavern course (11,000 px milestone), all earlier mechanics (Board 36's set) plus 3 crystal prism shards.
// 680 coins, 41 walkers at board37WalkerMul 2.95, flag at 10860 before end wall at 10960.
const B37W = C.board37LevelW;
const SOLIDS_B37 = SOLIDS_B36.map((r, i) => (i === 4 ? [r[0], r[1], B37W - r[0], r[3]] : i === SOLIDS_B36.length - 1 ? [B37W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B37 = KIND_B36;
const APPLE_BASKETS_B37 = APPLE_BASKETS_B36;   // 5.11.42: Board 31 apple baskets carry forward
const MOON_LANTERNS_B37 = MOON_LANTERNS_B36;   // 5.11.42: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B37 = MAGIC_CARPETS_B36;   // 5.11.42: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B37 = TEMPLE_GONGS_B36;     // 5.11.42: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B37 = FIREFLY_JARS_B36;     // 5.11.42: Board 35 firefly lantern jars carry forward
const PINWHEELS_B37 = PINWHEELS_B36;           // 5.11.42: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B37 = [   // floating faceted cyan-violet crystal prisms in the ice cavern finish stretch
  { x: 10788, y: 330 },  // Prism 0
  { x: 10856, y: 295 },  // Prism 1
  { x: 10924, y: 330 },  // Prism 2
];
const COINS_B37 = COINS_B36.concat([
  // ice cavern finish stretch (old end wall spot 10760, flag at 10860, end wall at 10960)
  [10766, 420], [10822, 420], [10890, 420], [10948, 420],
  [10766, 220], [10820, 196], [10856, 180], [10894, 196], [10948, 220],
  [10762, 150], [10812, 140], [10856, 136], [10902, 140], [10948, 150],
  [10790, 250], [10856, 240], [10922, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board37KeyX, y - C.board37KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board37GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B37) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.42: Board 36 coins plus the ice cavern finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels or prisms
const WALKERS_B37 = WALKERS_B36.concat([[10768, 1]]);   // 5.11.42 Board 37 walkers: 41, on open ground
const COLORS_B37 = { sky: C.board37SkyLow, ground: C.board37Ground, block: C.board37Block, pipe: C.board37Pipe, stair: C.board37Stair, wall: C.board37Wall, mover: C.board37Mover };

// 5.11.43 Board 38: clockwork brass foundry course, all earlier mechanics (Board 37's set, including the 3 crystal prism shards) plus 3 clockwork time cogs.
// 697 coins, 42 walkers at board38WalkerMul 3.0, flag at 11060 before end wall at 11160.
const B38W = C.board38LevelW;
const SOLIDS_B38 = SOLIDS_B37.map((r, i) => (i === 4 ? [r[0], r[1], B38W - r[0], r[3]] : i === SOLIDS_B37.length - 1 ? [B38W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B38 = KIND_B37;
const APPLE_BASKETS_B38 = APPLE_BASKETS_B37;   // 5.11.43: Board 31 apple baskets carry forward
const MOON_LANTERNS_B38 = MOON_LANTERNS_B37;   // 5.11.43: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B38 = MAGIC_CARPETS_B37;   // 5.11.43: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B38 = TEMPLE_GONGS_B37;     // 5.11.43: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B38 = FIREFLY_JARS_B37;     // 5.11.43: Board 35 firefly lantern jars carry forward
const PINWHEELS_B38 = PINWHEELS_B37;           // 5.11.43: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B38 = PRISM_SHARDS_B37;     // 5.11.43: Board 37 crystal prism shards carry forward
const TIME_COGS_B38 = [   // spinning golden-brass clockwork time cogs in the foundry finish stretch
  { x: 10988, y: 330 },  // Time Cog 0
  { x: 11056, y: 295 },  // Time Cog 1
  { x: 11124, y: 330 },  // Time Cog 2
];
const COINS_B38 = COINS_B37.concat([
  // clockwork foundry finish stretch (old end wall spot 10960, flag at 11060, end wall at 11160)
  [10966, 420], [11022, 420], [11090, 420], [11148, 420],
  [10966, 220], [11020, 196], [11056, 180], [11094, 196], [11148, 220],
  [10962, 150], [11012, 140], [11056, 136], [11102, 140], [11148, 150],
  [10990, 250], [11056, 240], [11122, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board38KeyX, y - C.board38KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board38GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B38) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B38) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.43: Board 37 coins plus the clockwork foundry finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms or time cogs
const WALKERS_B38 = WALKERS_B37.concat([[10968, 1]]);   // 5.11.43 Board 38 walkers: 42, on open ground
const COLORS_B38 = { sky: C.board38SkyLow, ground: C.board38Ground, block: C.board38Block, pipe: C.board38Pipe, stair: C.board38Stair, wall: C.board38Wall, mover: C.board38Mover };

// 5.11.44 Board 38: clockwork brass foundry course, all earlier mechanics (Board 37's set, including the 3 crystal prism shards) plus 3 clockwork time cogs.
// 714 coins, 43 walkers at board39WalkerMul 3.05, flag at 11260 before end wall at 11360.
const B39W = C.board39LevelW;
const SOLIDS_B39 = SOLIDS_B38.map((r, i) => (i === 4 ? [r[0], r[1], B39W - r[0], r[3]] : i === SOLIDS_B38.length - 1 ? [B39W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B39 = KIND_B38;
const APPLE_BASKETS_B39 = APPLE_BASKETS_B38;   // 5.11.44: Board 31 apple baskets carry forward
const MOON_LANTERNS_B39 = MOON_LANTERNS_B38;   // 5.11.44: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B39 = MAGIC_CARPETS_B38;   // 5.11.44: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B39 = TEMPLE_GONGS_B38;     // 5.11.44: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B39 = FIREFLY_JARS_B38;     // 5.11.44: Board 35 firefly lantern jars carry forward
const PINWHEELS_B39 = PINWHEELS_B38;           // 5.11.44: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B39 = PRISM_SHARDS_B38;     // 5.11.44: Board 37 crystal prism shards carry forward
const TIME_COGS_B39 = TIME_COGS_B38;           // 5.11.44: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B39 = [   // bobbing red-and-white harbor buoy bells in the lantern harbor finish stretch
  { x: 11188, y: 330 },  // Buoy Bell 0
  { x: 11256, y: 295 },  // Buoy Bell 1
  { x: 11324, y: 330 },  // Buoy Bell 2
];
const COINS_B39 = COINS_B38.concat([
  // lantern harbor finish stretch (old end wall spot 11160, flag at 11260, end wall at 11360)
  [11166, 420], [11222, 420], [11290, 420], [11348, 420],
  [11166, 220], [11220, 196], [11256, 180], [11294, 196], [11348, 220],
  [11162, 150], [11212, 140], [11256, 136], [11302, 140], [11348, 150],
  [11190, 250], [11256, 240], [11322, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board39KeyX, y - C.board39KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board39GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.44: Board 38 coins plus the lantern harbor finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs or buoy bells
const WALKERS_B39 = WALKERS_B38.concat([[11168, 1]]);   // 5.11.44 Board 39 walkers: 43, on open ground
const COLORS_B39 = { sky: C.board39SkyLow, ground: C.board39Ground, block: C.board39Block, pipe: C.board39Pipe, stair: C.board39Stair, wall: C.board39Wall, mover: C.board39Mover };

// 5.11.45 Board 40: grand aurora cloud citadel course, all earlier mechanics (Board 39's set, including the 3 harbor buoy bells) plus 3 aurora star rings.
// 731 coins, 44 walkers at board40WalkerMul 3.1, flag at 11460 before end wall at 11560.
const B40W = C.board40LevelW;
const SOLIDS_B40 = SOLIDS_B39.map((r, i) => (i === 4 ? [r[0], r[1], B40W - r[0], r[3]] : i === SOLIDS_B39.length - 1 ? [B40W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B40 = KIND_B39;
const APPLE_BASKETS_B40 = APPLE_BASKETS_B39;   // 5.11.45: Board 31 apple baskets carry forward
const MOON_LANTERNS_B40 = MOON_LANTERNS_B39;   // 5.11.45: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B40 = MAGIC_CARPETS_B39;   // 5.11.45: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B40 = TEMPLE_GONGS_B39;     // 5.11.45: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B40 = FIREFLY_JARS_B39;     // 5.11.45: Board 35 firefly lantern jars carry forward
const PINWHEELS_B40 = PINWHEELS_B39;           // 5.11.45: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B40 = PRISM_SHARDS_B39;     // 5.11.45: Board 37 crystal prism shards carry forward
const TIME_COGS_B40 = TIME_COGS_B39;           // 5.11.45: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B40 = BUOY_BELLS_B39;         // 5.11.45: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B40 = [   // shimmering emerald-magenta-gold aurora star rings in the cloud citadel finish stretch
  { x: 11388, y: 330 },  // Aurora Ring 0
  { x: 11456, y: 295 },  // Aurora Ring 1
  { x: 11524, y: 330 },  // Aurora Ring 2
];
const COINS_B40 = COINS_B39.concat([
  // aurora citadel finish stretch (old end wall spot 11360, flag at 11460, end wall at 11560)
  [11366, 420], [11422, 420], [11490, 420], [11548, 420],
  [11366, 220], [11420, 196], [11456, 180], [11494, 196], [11548, 220],
  [11362, 150], [11412, 140], [11456, 136], [11502, 140], [11548, 150],
  [11390, 250], [11456, 240], [11522, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board40KeyX, y - C.board40KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board40GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B40) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.45: Board 39 coins plus the aurora citadel finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells or aurora rings
const WALKERS_B40 = WALKERS_B39.concat([[11368, 1]]);   // 5.11.45 Board 40 walkers: 44, on open ground
const COLORS_B40 = { sky: C.board40SkyLow, ground: C.board40Ground, block: C.board40Block, pipe: C.board40Pipe, stair: C.board40Stair, wall: C.board40Wall, mover: C.board40Mover };

// 5.11.46 Board 41: canyon red-rock mesa course, all earlier mechanics (Board 40's set, including the 3 aurora star rings) plus 3 canyon dust devils.
// 748 coins, 45 walkers at board41WalkerMul 3.15, flag at 11660 before end wall at 11760.
const B41W = C.board41LevelW;
const SOLIDS_B41 = SOLIDS_B40.map((r, i) => (i === 4 ? [r[0], r[1], B41W - r[0], r[3]] : i === SOLIDS_B40.length - 1 ? [B41W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B41 = KIND_B40;
const APPLE_BASKETS_B41 = APPLE_BASKETS_B40;   // 5.11.46: Board 31 apple baskets carry forward
const MOON_LANTERNS_B41 = MOON_LANTERNS_B40;   // 5.11.46: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B41 = MAGIC_CARPETS_B40;   // 5.11.46: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B41 = TEMPLE_GONGS_B40;     // 5.11.46: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B41 = FIREFLY_JARS_B40;     // 5.11.46: Board 35 firefly lantern jars carry forward
const PINWHEELS_B41 = PINWHEELS_B40;           // 5.11.46: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B41 = PRISM_SHARDS_B40;     // 5.11.46: Board 37 crystal prism shards carry forward
const TIME_COGS_B41 = TIME_COGS_B40;           // 5.11.46: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B41 = BUOY_BELLS_B40;         // 5.11.46: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B41 = AURORA_RINGS_B40;     // 5.11.46: Board 40 aurora star rings carry forward
const DUST_DEVILS_B41 = [   // spinning terracotta-and-gold dust devil funnels in the canyon mesa finish stretch
  { x: 11588, y: 330 },  // Dust Devil 0
  { x: 11656, y: 295 },  // Dust Devil 1
  { x: 11724, y: 330 },  // Dust Devil 2
];
const COINS_B41 = COINS_B40.concat([
  // canyon mesa finish stretch (old end wall spot 11560, flag at 11660, end wall at 11760)
  [11566, 420], [11622, 420], [11690, 420], [11748, 420],
  [11566, 220], [11620, 196], [11656, 180], [11694, 196], [11748, 220],
  [11562, 150], [11612, 140], [11656, 136], [11702, 140], [11748, 150],
  [11590, 250], [11656, 240], [11722, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board41KeyX, y - C.board41KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board41GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B40) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  for (const dd of DUST_DEVILS_B41) if (Math.hypot(x - dd.x, y - dd.y) < C.dustDevilW / 2 + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.46: Board 40 coins plus the canyon mesa finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells, aurora rings or dust devils
const WALKERS_B41 = WALKERS_B40.concat([[11568, 1]]);   // 5.11.46 Board 41 walkers: 45, on open ground
const COLORS_B41 = { sky: C.board41SkyLow, ground: C.board41Ground, block: C.board41Block, pipe: C.board41Pipe, stair: C.board41Stair, wall: C.board41Wall, mover: C.board41Mover };

// 5.11.47 Board 42: bioluminescent coral trench course (12,000 px milestone), all earlier mechanics (Board 41's set, including the 3 canyon dust devils) plus 3 abyssal pearl clams.
// 765 coins, 46 walkers at board42WalkerMul 3.2, flag at 11860 before end wall at 11960.
const B42W = C.board42LevelW;
const SOLIDS_B42 = SOLIDS_B41.map((r, i) => (i === 4 ? [r[0], r[1], B42W - r[0], r[3]] : i === SOLIDS_B41.length - 1 ? [B42W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B42 = KIND_B41;
const APPLE_BASKETS_B42 = APPLE_BASKETS_B41;   // 5.11.47: Board 31 apple baskets carry forward
const MOON_LANTERNS_B42 = MOON_LANTERNS_B41;   // 5.11.47: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B42 = MAGIC_CARPETS_B41;   // 5.11.47: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B42 = TEMPLE_GONGS_B41;     // 5.11.47: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B42 = FIREFLY_JARS_B41;     // 5.11.47: Board 35 firefly lantern jars carry forward
const PINWHEELS_B42 = PINWHEELS_B41;           // 5.11.47: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B42 = PRISM_SHARDS_B41;     // 5.11.47: Board 37 crystal prism shards carry forward
const TIME_COGS_B42 = TIME_COGS_B41;           // 5.11.47: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B42 = BUOY_BELLS_B41;         // 5.11.47: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B42 = AURORA_RINGS_B41;     // 5.11.47: Board 40 aurora star rings carry forward
const DUST_DEVILS_B42 = DUST_DEVILS_B41;   // 5.11.47: Board 41 canyon dust devils carry forward
const PEARL_CLAMS_B42 = [   // hovering iridescent violet-and-teal giant pearl clams in the coral trench finish stretch, left of the flag pole at 11860
  { x: 11710, y: 335 },  // Pearl Clam 0
  { x: 11775, y: 295 },  // Pearl Clam 1
  { x: 11835, y: 335 },  // Pearl Clam 2
];
const COINS_B42 = COINS_B41.concat([
  // coral trench finish stretch (old end wall spot 11760, flag at 11860, end wall at 11960)
  [11766, 420], [11822, 420], [11890, 420], [11948, 420],
  [11766, 220], [11820, 196], [11856, 180], [11894, 196], [11948, 220],
  [11762, 150], [11812, 140], [11856, 136], [11902, 140], [11948, 150],
  [11790, 250], [11856, 240], [11922, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board42KeyX, y - C.board42KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board42GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B41) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  for (const dd of DUST_DEVILS_B42) if (Math.hypot(x - dd.x, y - dd.y) < C.dustDevilW / 2 + C.coinRadius + 8) return false;
  for (const pc of PEARL_CLAMS_B42) if (Math.hypot(x - pc.x, y - pc.y) < C.pearlClamW / 2 + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.47: Board 41 coins plus the coral trench finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells, aurora rings, dust devils or pearl clams
const WALKERS_B42 = WALKERS_B41.concat([[11768, 1]]);   // 5.11.47 Board 42 walkers: 46, on open ground
const COLORS_B42 = { sky: C.board42SkyLow, ground: C.board42Ground, block: C.board42Block, pipe: C.board42Pipe, stair: C.board42Stair, wall: C.board42Wall, mover: C.board42Mover };

// 5.11.48 Board 43: sunlit alpine glider ridge course, all earlier mechanics (Board 42's set, including the 3 abyssal pearl clams) plus 3 alpine thermal kites.
// 782 coins, 47 walkers at board43WalkerMul 3.25, flag at 12060 before end wall at 12160.
const B43W = C.board43LevelW;
const SOLIDS_B43 = SOLIDS_B42.map((r, i) => (i === 4 ? [r[0], r[1], B43W - r[0], r[3]] : i === SOLIDS_B42.length - 1 ? [B43W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B43 = KIND_B42;
const APPLE_BASKETS_B43 = APPLE_BASKETS_B42;   // 5.11.48: Board 31 apple baskets carry forward
const MOON_LANTERNS_B43 = MOON_LANTERNS_B42;   // 5.11.48: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B43 = MAGIC_CARPETS_B42;   // 5.11.48: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B43 = TEMPLE_GONGS_B42;     // 5.11.48: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B43 = FIREFLY_JARS_B42;     // 5.11.48: Board 35 firefly lantern jars carry forward
const PINWHEELS_B43 = PINWHEELS_B42;           // 5.11.48: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B43 = PRISM_SHARDS_B42;     // 5.11.48: Board 37 crystal prism shards carry forward
const TIME_COGS_B43 = TIME_COGS_B42;           // 5.11.48: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B43 = BUOY_BELLS_B42;         // 5.11.48: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B43 = AURORA_RINGS_B42;     // 5.11.48: Board 40 aurora star rings carry forward
const DUST_DEVILS_B43 = DUST_DEVILS_B42;       // 5.11.48: Board 41 canyon dust devils carry forward
const PEARL_CLAMS_B43 = PEARL_CLAMS_B42;       // 5.11.48: Board 42 abyssal pearl clams carry forward
const THERMAL_KITES_B43 = [   // bright crimson-and-gold diamond alpine kites in the glider ridge finish stretch, left of the flag pole at 12060
  { x: 11910, y: 330 },  // Thermal Kite 0
  { x: 11975, y: 290 },  // Thermal Kite 1
  { x: 12035, y: 330 },  // Thermal Kite 2
];
const COINS_B43 = COINS_B42.concat([
  // alpine glider ridge finish stretch (old end wall spot 11960, flag at 12060, end wall at 12160)
  [11966, 420], [12022, 420], [12090, 420], [12148, 420],
  [11966, 220], [12020, 196], [12056, 180], [12094, 196], [12148, 220],
  [11962, 150], [12012, 140], [12056, 136], [12102, 140], [12148, 150],
  [11945, 245], [12056, 240], [12122, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board43KeyX, y - C.board43KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board43GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B41) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  for (const dd of DUST_DEVILS_B43) if (Math.hypot(x - dd.x, y - dd.y) < C.dustDevilW / 2 + C.coinRadius + 8) return false;
  for (const pc of PEARL_CLAMS_B43) if (Math.hypot(x - pc.x, y - pc.y) < C.pearlClamW / 2 + C.coinRadius + 8) return false;
  for (const tk of THERMAL_KITES_B43) if (Math.hypot(x - tk.x, y - tk.y) < C.thermalKiteH / 2 + C.thermalKiteBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.48: Board 42 coins plus the alpine glider ridge finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells, aurora rings, dust devils, pearl clams or thermal kites
const WALKERS_B43 = WALKERS_B42.concat([[11968, 1]]);   // 5.11.48 Board 43 walkers: 47, on open ground
const COLORS_B43 = { sky: C.board43SkyLow, ground: C.board43Ground, block: C.board43Block, pipe: C.board43Pipe, stair: C.board43Stair, wall: C.board43Wall, mover: C.board43Mover };

// 5.11.49 Board 44: volcanic obsidian forge course, all earlier mechanics (Board 43's set, including the 3 alpine thermal kites) plus 3 forge anvil springs.
// 799 coins, 48 walkers at board44WalkerMul 3.3, flag at 12260 before end wall at 12360.
const B44W = C.board44LevelW;
const SOLIDS_B44 = SOLIDS_B43.map((r, i) => (i === 4 ? [r[0], r[1], B44W - r[0], r[3]] : i === SOLIDS_B43.length - 1 ? [B44W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B44 = KIND_B43;
const APPLE_BASKETS_B44 = APPLE_BASKETS_B43;   // 5.11.48: Board 31 apple baskets carry forward
const MOON_LANTERNS_B44 = MOON_LANTERNS_B43;   // 5.11.48: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B44 = MAGIC_CARPETS_B43;   // 5.11.48: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B44 = TEMPLE_GONGS_B43;     // 5.11.48: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B44 = FIREFLY_JARS_B43;     // 5.11.48: Board 35 firefly lantern jars carry forward
const PINWHEELS_B44 = PINWHEELS_B43;           // 5.11.48: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B44 = PRISM_SHARDS_B43;     // 5.11.48: Board 37 crystal prism shards carry forward
const TIME_COGS_B44 = TIME_COGS_B43;           // 5.11.48: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B44 = BUOY_BELLS_B43;         // 5.11.48: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B44 = AURORA_RINGS_B43;     // 5.11.48: Board 40 aurora star rings carry forward
const DUST_DEVILS_B44 = DUST_DEVILS_B43;       // 5.11.48: Board 41 canyon dust devils carry forward
const PEARL_CLAMS_B44 = PEARL_CLAMS_B43;       // 5.11.48: Board 42 abyssal pearl clams carry forward
const THERMAL_KITES_B44 = THERMAL_KITES_B43;   // 5.11.49: Board 43 alpine thermal kites carry forward
const ANVIL_SPRINGS_B44 = [   // hovering dark-iron forge anvils on glowing molten-gold coil springs in the obsidian forge finish stretch, left of the flag pole at 12260
  { x: 12110, y: 330 },  // Anvil Spring 0
  { x: 12175, y: 290 },  // Anvil Spring 1
  { x: 12235, y: 330 },  // Anvil Spring 2
];
const COINS_B44 = COINS_B43.concat([
  // volcanic obsidian forge finish stretch (old end wall spot 12160, flag at 12260, end wall at 12360)
  [12166, 420], [12222, 420], [12290, 420], [12348, 420],
  [12166, 220], [12220, 196], [12256, 180], [12294, 196], [12348, 220],
  [12162, 150], [12212, 140], [12256, 136], [12302, 140], [12348, 150],
  [12140, 240], [12256, 240], [12322, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board44KeyX, y - C.board44KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board44GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B41) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  for (const dd of DUST_DEVILS_B43) if (Math.hypot(x - dd.x, y - dd.y) < C.dustDevilW / 2 + C.coinRadius + 8) return false;
  for (const pc of PEARL_CLAMS_B43) if (Math.hypot(x - pc.x, y - pc.y) < C.pearlClamW / 2 + C.coinRadius + 8) return false;
  for (const tk of THERMAL_KITES_B44) if (Math.hypot(x - tk.x, y - tk.y) < C.thermalKiteH / 2 + C.thermalKiteBobPx + C.coinRadius + 8) return false;
  for (const av of ANVIL_SPRINGS_B44) if (Math.hypot(x - av.x, y - av.y) < C.anvilSpringH / 2 + C.anvilSpringBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.49: Board 43 coins plus the volcanic obsidian forge finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells, aurora rings, dust devils, pearl clams, thermal kites or anvil springs
const WALKERS_B44 = WALKERS_B43.concat([[12168, 1]]);   // 5.11.49 Board 44 walkers: 48, on open ground
const COLORS_B44 = { sky: C.board44SkyLow, ground: C.board44Ground, block: C.board44Block, pipe: C.board44Pipe, stair: C.board44Stair, wall: C.board44Wall, mover: C.board44Mover };

// 5.11.50 Board 45: emerald rainforest canopy course, all earlier mechanics (Board 44's set, including the 3 forge anvil springs) plus 3 canopy vine slings.
// 816 coins, 49 walkers at board45WalkerMul 3.35, flag at 12460 before end wall at 12560.
const B45W = C.board45LevelW;
const SOLIDS_B45 = SOLIDS_B44.map((r, i) => (i === 4 ? [r[0], r[1], B45W - r[0], r[3]] : i === SOLIDS_B44.length - 1 ? [B45W - 40, r[1], r[2], r[3]] : r.slice()));
const KIND_B45 = KIND_B44;
const APPLE_BASKETS_B45 = APPLE_BASKETS_B44;   // 5.11.50: Board 31 apple baskets carry forward
const MOON_LANTERNS_B45 = MOON_LANTERNS_B44;   // 5.11.50: Board 32 moon-gravity lanterns carry forward
const MAGIC_CARPETS_B45 = MAGIC_CARPETS_B44;   // 5.11.50: Board 33 hovering oasis carpets carry forward
const TEMPLE_GONGS_B45 = TEMPLE_GONGS_B44;     // 5.11.50: Board 34 temple wind-chime gongs carry forward
const FIREFLY_JARS_B45 = FIREFLY_JARS_B44;     // 5.11.50: Board 35 firefly lantern jars carry forward
const PINWHEELS_B45 = PINWHEELS_B44;           // 5.11.50: Board 36 windmill breeze pinwheels carry forward
const PRISM_SHARDS_B45 = PRISM_SHARDS_B44;     // 5.11.50: Board 37 crystal prism shards carry forward
const TIME_COGS_B45 = TIME_COGS_B44;           // 5.11.50: Board 38 clockwork time cogs carry forward
const BUOY_BELLS_B45 = BUOY_BELLS_B44;         // 5.11.50: Board 39 harbor buoy bells carry forward
const AURORA_RINGS_B45 = AURORA_RINGS_B44;     // 5.11.50: Board 40 aurora star rings carry forward
const DUST_DEVILS_B45 = DUST_DEVILS_B44;       // 5.11.50: Board 41 canyon dust devils carry forward
const PEARL_CLAMS_B45 = PEARL_CLAMS_B44;       // 5.11.50: Board 42 abyssal pearl clams carry forward
const THERMAL_KITES_B45 = THERMAL_KITES_B44;   // 5.11.50: Board 43 alpine thermal kites carry forward
const ANVIL_SPRINGS_B45 = ANVIL_SPRINGS_B44;   // 5.11.50: Board 44 forge anvil springs carry forward
const VINE_SLINGS_B45 = [   // hovering woven emerald-vine U-shaped slings in the rainforest canopy finish stretch, left of the flag pole at 12460
  { x: 12310, y: 330 },  // Vine Sling 0
  { x: 12375, y: 290 },  // Vine Sling 1
  { x: 12435, y: 330 },  // Vine Sling 2
];
const COINS_B45 = COINS_B44.concat([
  // emerald rainforest canopy finish stretch (old end wall spot 12360, flag at 12460, end wall at 12560)
  [12366, 420], [12422, 420], [12490, 420], [12548, 420],
  [12366, 220], [12420, 196], [12456, 180], [12494, 196], [12548, 220],
  [12362, 150], [12412, 140], [12456, 136], [12502, 140], [12548, 150],
  [12340, 240], [12456, 240], [12522, 250],
].filter(([x, y]) => {
  if (Math.hypot(x - C.board45KeyX, y - C.board45KeyY) < C.keyHitR + C.coinRadius + 10) return false;
  if (Math.abs(x - C.board45GateX) < C.gateW / 2 + C.coinRadius + 12 && y > G - C.gateH - C.coinRadius) return false;
  for (const ft of FEATHERS_B21) if (Math.hypot(x - ft.x, y - ft.y) < C.featherHitR + C.coinRadius + 6) return false;
  for (const bt of DASH_BOOTS_B22) if (Math.hypot(x - bt.x, y - bt.y) < C.dashHitR + C.coinRadius + 6) return false;
  for (const st of STAR_DOUBLERS_B23) if (Math.hypot(x - st.x, y - st.y) < C.starHitR + C.coinRadius + 6) return false;
  for (const gl of POWER_GLOVES_B24) if (Math.hypot(x - gl.x, y - gl.y) < C.powerGloveHitR + C.coinRadius + 6) return false;
  for (const fc of FREEZE_CRYSTALS_B25) if (Math.hypot(x - fc.x, y - fc.y) < C.freezeCrystalHitR + C.coinRadius + 6) return false;
  for (const tb of TETHER_ORBS_B26) if (Math.hypot(x - tb.x, y - tb.y) < C.tetherOrbHitR + C.coinRadius + 6) return false;
  for (const gb of GIANT_BERRIES_B27) if (Math.hypot(x - gb.x, y - gb.y) < C.giantBerryHitR + C.coinRadius + 6) return false;
  for (const hh of HOVER_HALOS_B28) if (Math.hypot(x - hh.x, y - hh.y) < C.hoverHaloHitR + C.coinRadius + 6) return false;
  for (const tv of THERMAL_VENTS_B29) if (Math.hypot(x - tv.x, y - tv.y) < C.thermalVentHitR + C.coinRadius + 6) return false;
  for (const cr of CURRENT_RINGS_B30) if (Math.hypot(x - cr.x, y - cr.y) < C.currentRingR + C.coinRadius + 8) return false;
  for (const bk of APPLE_BASKETS_B31) if (Math.hypot(x - bk.x, y - bk.y) < C.appleBasketW / 2 + C.coinRadius + 6) return false;
  for (const ml of MOON_LANTERNS_B32) if (Math.hypot(x - ml.x, y - ml.y) < C.moonLanternPickupR + C.coinRadius + 8) return false;
  for (const mc of MAGIC_CARPETS_B33) if (Math.abs(x - mc.baseX) < C.magicCarpetAmpX + C.magicCarpetW / 2 + C.coinRadius + 4 && Math.abs(y - mc.baseY) < C.magicCarpetH / 2 + C.magicCarpetBob + C.coinRadius + 6) return false;
  for (const tg of TEMPLE_GONGS_B34) if (Math.hypot(x - tg.x, y - tg.y) < C.templeGongR + C.coinRadius + 8) return false;
  for (const fj of FIREFLY_JARS_B35) if (Math.hypot(x - fj.x, y - fj.y) < C.fireflyJarH / 2 + C.coinRadius + 8) return false;
  for (const pw of PINWHEELS_B36) if (Math.hypot(x - pw.x, y - pw.y) < C.pinwheelR + C.coinRadius + 8) return false;
  for (const ps of PRISM_SHARDS_B39) if (Math.hypot(x - ps.x, y - ps.y) < C.prismR + C.prismBobPx + C.coinRadius + 8) return false;
  for (const tc of TIME_COGS_B39) if (Math.hypot(x - tc.x, y - tc.y) < C.timeCogR + C.coinRadius + 8) return false;
  for (const bb of BUOY_BELLS_B39) if (Math.hypot(x - bb.x, y - bb.y) < C.buoyBellH / 2 + C.buoyBellBobPx + C.coinRadius + 8) return false;
  for (const ar of AURORA_RINGS_B41) if (Math.hypot(x - ar.x, y - ar.y) < C.auroraRingR + C.auroraRingBobPx + C.coinRadius + 8) return false;
  for (const dd of DUST_DEVILS_B43) if (Math.hypot(x - dd.x, y - dd.y) < C.dustDevilW / 2 + C.coinRadius + 8) return false;
  for (const pc of PEARL_CLAMS_B43) if (Math.hypot(x - pc.x, y - pc.y) < C.pearlClamW / 2 + C.coinRadius + 8) return false;
  for (const tk of THERMAL_KITES_B44) if (Math.hypot(x - tk.x, y - tk.y) < C.thermalKiteH / 2 + C.thermalKiteBobPx + C.coinRadius + 8) return false;
  for (const av of ANVIL_SPRINGS_B44) if (Math.hypot(x - av.x, y - av.y) < C.anvilSpringH / 2 + C.anvilSpringBobPx + C.coinRadius + 8) return false;
  for (const vs of VINE_SLINGS_B45) if (Math.hypot(x - vs.x, y - vs.y) < C.vineSlingH / 2 + C.vineSlingBobPx + C.coinRadius + 8) return false;
  return true;
}));   // 5.11.50: Board 44 coins plus the emerald rainforest canopy finish stretch; none overlapping key, gate, pickups, vents, rings, baskets, lanterns, carpets, gongs, jars, pinwheels, prisms, time cogs, buoy bells, aurora rings, dust devils, pearl clams, thermal kites, anvil springs or vine slings
const WALKERS_B45 = WALKERS_B44.concat([[12368, 1]]);   // 5.11.50 Board 45 walkers: 49, on open ground
const COLORS_B45 = { sky: C.board45SkyLow, ground: C.board45Ground, block: C.board45Block, pipe: C.board45Pipe, stair: C.board45Stair, wall: C.board45Wall, mover: C.board45Mover };

// 5.11.6: data-driven boards. 5.11.8: Board 3 added.
const BOARDS = [
  { n: 1, name: 'Board 1', levelW: C.levelW, flagX: C.flagX, solids: SOLIDS_B1, coins: COINS_B1, walkers: WALKERS_B1, crates: CRATES_B1, hazards: [], colors: COLORS_B1, groundN: 4, kindOf: kindOf1, walkerMul: 1,
    keys: { best: 'balloon3.board1.best.v1', coins: 'balloon3.board1.coins.v1', wins: 'balloon3.board1.wins.v1' } },
  { n: 2, name: 'Board 2', levelW: B2W, flagX: C.board2FlagX, solids: SOLIDS_B2, coins: COINS_B2, walkers: WALKERS_B2, crates: CRATES_B2, hazards: [], colors: COLORS_B2, groundN: 5, kindOf: (i) => KIND_B2[i], walkerMul: C.board2WalkerMul,
    keys: { best: 'balloon3.board2.best.v1', coins: 'balloon3.board2.coins.v1', wins: 'balloon3.board2.wins.v1' } },
  { n: 3, name: 'Board 3', levelW: B3W, flagX: C.board3FlagX, solids: SOLIDS_B3, coins: COINS_B3, walkers: WALKERS_B3, crates: CRATES_B3, hazards: HAZARDS_B3, colors: COLORS_B3, groundN: 5, kindOf: (i) => KIND_B3[i], walkerMul: C.board3WalkerMul,
    keys: { best: 'balloon3.board3.best.v1', coins: 'balloon3.board3.coins.v1', wins: 'balloon3.board3.wins.v1' } },
  { n: 4, name: 'Board 4', levelW: B4W, flagX: C.board4FlagX, solids: SOLIDS_B4, coins: COINS_B4, walkers: WALKERS_B4, crates: CRATES_B4, hazards: HAZARDS_B4, movers: MOVERS_B4, colors: COLORS_B4, groundN: 5, kindOf: (i) => KIND_B4[i], walkerMul: C.board4WalkerMul, stars: true,
    keys: { best: 'balloon3.board4.best.v1', coins: 'balloon3.board4.coins.v1', wins: 'balloon3.board4.wins.v1' } },
  { n: 5, name: 'Board 5', levelW: B5W, flagX: C.board5FlagX, solids: SOLIDS_B5, coins: COINS_B5, walkers: WALKERS_B5, crates: CRATES_B5, hazards: HAZARDS_B5, movers: MOVERS_B5, updrafts: UPDRAFTS_B5, colors: COLORS_B5, groundN: 5, kindOf: (i) => KIND_B5[i], walkerMul: C.board5WalkerMul, dawn: true,
    keys: { best: 'balloon3.board5.best.v1', coins: 'balloon3.board5.coins.v1', wins: 'balloon3.board5.wins.v1' } },
  { n: 6, name: 'Board 6', levelW: B6W, flagX: C.board6FlagX, solids: SOLIDS_B6, coins: COINS_B6, walkers: WALKERS_B6, crates: CRATES_B6, hazards: HAZARDS_B6, movers: MOVERS_B6, updrafts: UPDRAFTS_B6, springs: SPRINGS_B6, colors: COLORS_B6, groundN: 5, kindOf: (i) => KIND_B6[i], walkerMul: C.board6WalkerMul, glade: true,   // 5.11.11
    keys: { best: 'balloon3.board6.best.v1', coins: 'balloon3.board6.coins.v1', wins: 'balloon3.board6.wins.v1' } },
  { n: 7, name: 'Board 7', levelW: B7W, flagX: C.board7FlagX, solids: SOLIDS_B7, coins: COINS_B7, walkers: WALKERS_B7, crates: CRATES_B7, hazards: HAZARDS_B7, movers: MOVERS_B7, updrafts: UPDRAFTS_B7, springs: SPRINGS_B7, crumbles: CRUMBLES_B7, colors: COLORS_B7, groundN: 5, kindOf: (i) => KIND_B7[i], walkerMul: C.board7WalkerMul, canyon: true,   // 5.11.12
    keys: { best: 'balloon3.board7.best.v1', coins: 'balloon3.board7.coins.v1', wins: 'balloon3.board7.wins.v1' } },
  { n: 8, name: 'Board 8', levelW: B8W, flagX: C.board8FlagX, solids: SOLIDS_B8, coins: COINS_B8, walkers: WALKERS_B8, crates: CRATES_B8, hazards: HAZARDS_B8, movers: MOVERS_B8, updrafts: UPDRAFTS_B8, springs: SPRINGS_B8, crumbles: CRUMBLES_B8, winds: WINDS_B8, colors: COLORS_B8, groundN: 5, kindOf: (i) => KIND_B8[i], walkerMul: C.board8WalkerMul, coast: true,   // 5.11.13
    keys: { best: 'balloon3.board8.best.v1', coins: 'balloon3.board8.coins.v1', wins: 'balloon3.board8.wins.v1' } },
  { n: 9, name: 'Board 9', levelW: B9W, flagX: C.board9FlagX, solids: SOLIDS_B9, coins: COINS_B9, walkers: WALKERS_B9, crates: CRATES_B9, hazards: HAZARDS_B9, movers: MOVERS_B9, updrafts: UPDRAFTS_B9, springs: SPRINGS_B9, crumbles: CRUMBLES_B9, winds: WINDS_B9, checkpoints: CHECKPOINTS_B9, colors: COLORS_B9, groundN: 5, kindOf: (i) => KIND_B9[i], walkerMul: C.board9WalkerMul, orchard: true,   // 5.11.14
    keys: { best: 'balloon3.board9.best.v1', coins: 'balloon3.board9.coins.v1', wins: 'balloon3.board9.wins.v1' } },
  { n: 10, name: 'Board 10', levelW: B10W, flagX: C.board10FlagX, solids: SOLIDS_B10, coins: COINS_B10, walkers: WALKERS_B10, crates: CRATES_B10, hazards: HAZARDS_B10, movers: MOVERS_B10, updrafts: UPDRAFTS_B10, springs: SPRINGS_B10, crumbles: CRUMBLES_B10, winds: WINDS_B10, checkpoints: CHECKPOINTS_B10, keyItems: KEYS_B10, gates: GATES_B10, colors: COLORS_B10, groundN: 5, kindOf: (i) => KIND_B10[i], walkerMul: C.board10WalkerMul, winter: true,   // 5.11.15
    keys: { best: 'balloon3.board10.best.v1', coins: 'balloon3.board10.coins.v1', wins: 'balloon3.board10.wins.v1' } },
  { n: 11, name: 'Board 11', levelW: B11W, flagX: C.board11FlagX, solids: SOLIDS_B11, coins: COINS_B11, walkers: WALKERS_B11, crates: CRATES_B11, hazards: HAZARDS_B11, movers: MOVERS_B11, updrafts: UPDRAFTS_B11, springs: SPRINGS_B11, crumbles: CRUMBLES_B11, winds: WINDS_B11, checkpoints: CHECKPOINTS_B11, keyItems: KEYS_B11, gates: GATES_B11, conveyors: CONVEYORS_B11, colors: COLORS_B11, groundN: 5, kindOf: (i) => KIND_B11[i], walkerMul: C.board11WalkerMul, factory: true,   // 5.11.16
    keys: { best: 'balloon3.board11.best.v1', coins: 'balloon3.board11.coins.v1', wins: 'balloon3.board11.wins.v1' } },
  { n: 12, name: 'Board 12', levelW: B12W, flagX: C.board12FlagX, solids: SOLIDS_B12, coins: COINS_B12, walkers: WALKERS_B12, crates: CRATES_B12, hazards: HAZARDS_B12, movers: MOVERS_B12, updrafts: UPDRAFTS_B12, springs: SPRINGS_B12, crumbles: CRUMBLES_B12, winds: WINDS_B12, checkpoints: CHECKPOINTS_B12, keyItems: KEYS_B12, gates: GATES_B12, conveyors: CONVEYORS_B12, switches: SWITCHES_B12, colors: COLORS_B12, groundN: 5, kindOf: (i) => KIND_B12[i], walkerMul: C.board12WalkerMul, cavern: true,   // 5.11.17
    keys: { best: 'balloon3.board12.best.v1', coins: 'balloon3.board12.coins.v1', wins: 'balloon3.board12.wins.v1' } },
  { n: 13, name: 'Board 13', levelW: B13W, flagX: C.board13FlagX, solids: SOLIDS_B13, coins: COINS_B13, walkers: WALKERS_B13, crates: CRATES_B13, hazards: HAZARDS_B13, movers: MOVERS_B13, updrafts: UPDRAFTS_B13, springs: SPRINGS_B13, crumbles: CRUMBLES_B13, winds: WINDS_B13, checkpoints: CHECKPOINTS_B13, keyItems: KEYS_B13, gates: GATES_B13, conveyors: CONVEYORS_B13, switches: SWITCHES_B13, icePatches: ICE_B13, colors: COLORS_B13, groundN: 5, kindOf: (i) => KIND_B13[i], walkerMul: C.board13WalkerMul, glacier: true,   // 5.11.18
    keys: { best: 'balloon3.board13.best.v1', coins: 'balloon3.board13.coins.v1', wins: 'balloon3.board13.wins.v1' } },
  { n: 14, name: 'Board 14', levelW: B14W, flagX: C.board14FlagX, solids: SOLIDS_B14, coins: COINS_B14, walkers: WALKERS_B14, crates: CRATES_B14, hazards: HAZARDS_B14, movers: MOVERS_B14, updrafts: UPDRAFTS_B14, springs: SPRINGS_B14, crumbles: CRUMBLES_B14, winds: WINDS_B14, checkpoints: CHECKPOINTS_B14, keyItems: KEYS_B14, gates: GATES_B14, conveyors: CONVEYORS_B14, switches: SWITCHES_B14, icePatches: ICE_B14, bumpers: BUMPERS_B14, colors: COLORS_B14, groundN: 5, kindOf: (i) => KIND_B14[i], walkerMul: C.board14WalkerMul, temple: true,   // 5.11.19
    keys: { best: 'balloon3.board14.best.v1', coins: 'balloon3.board14.coins.v1', wins: 'balloon3.board14.wins.v1' } },
  { n: 15, name: 'Board 15', levelW: B15W, flagX: C.board15FlagX, solids: SOLIDS_B15, coins: COINS_B15, walkers: WALKERS_B15, crates: CRATES_B15, hazards: HAZARDS_B15, movers: MOVERS_B15, updrafts: UPDRAFTS_B15, springs: SPRINGS_B15, crumbles: CRUMBLES_B15, winds: WINDS_B15, checkpoints: CHECKPOINTS_B15, keyItems: KEYS_B15, gates: GATES_B15, conveyors: CONVEYORS_B15, switches: SWITCHES_B15, icePatches: ICE_B15, bumpers: BUMPERS_B15, portals: PORTALS_B15, colors: COLORS_B15, groundN: 5, kindOf: (i) => KIND_B15[i], walkerMul: C.board15WalkerMul, volcano: true,   // 5.11.20
    keys: { best: 'balloon3.board15.best.v1', coins: 'balloon3.board15.coins.v1', wins: 'balloon3.board15.wins.v1' } },
  { n: 16, name: 'Board 16', levelW: B16W, flagX: C.board16FlagX, solids: SOLIDS_B16, coins: COINS_B16, walkers: WALKERS_B16, crates: CRATES_B16, hazards: HAZARDS_B16, movers: MOVERS_B16, updrafts: UPDRAFTS_B16, springs: SPRINGS_B16, crumbles: CRUMBLES_B16, winds: WINDS_B16, checkpoints: CHECKPOINTS_B16, keyItems: KEYS_B16, gates: GATES_B16, conveyors: CONVEYORS_B16, switches: SWITCHES_B16, icePatches: ICE_B16, bumpers: BUMPERS_B16, portals: PORTALS_B16, boostRings: BOOST_RINGS_B16, colors: COLORS_B16, groundN: 5, kindOf: (i) => KIND_B16[i], walkerMul: C.board16WalkerMul, bamboo: true,   // 5.11.21
    keys: { best: 'balloon3.board16.best.v1', coins: 'balloon3.board16.coins.v1', wins: 'balloon3.board16.wins.v1' } },
  { n: 17, name: 'Board 17', levelW: B17W, flagX: C.board17FlagX, solids: SOLIDS_B17, coins: COINS_B17, walkers: WALKERS_B17, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: CHECKPOINTS_B17, keyItems: KEYS_B17, gates: GATES_B17, conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B17, colors: COLORS_B17, groundN: 5, kindOf: (i) => KIND_B17[i], walkerMul: C.board17WalkerMul, coral: true,   // 5.11.22
    keys: { best: 'balloon3.board17.best.v1', coins: 'balloon3.board17.coins.v1', wins: 'balloon3.board17.wins.v1' } },
  { n: 18, name: 'Board 18', levelW: B18W, flagX: C.board18FlagX, solids: SOLIDS_B18, coins: COINS_B18, walkers: WALKERS_B18, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board18CheckpointX], keyItems: [[C.board18KeyX, C.board18KeyY]], gates: [C.board18GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, colors: COLORS_B18, groundN: 5, kindOf: (i) => KIND_B18[i], walkerMul: C.board18WalkerMul, savanna: true,   // 5.11.23
    keys: { best: 'balloon3.board18.best.v1', coins: 'balloon3.board18.coins.v1', wins: 'balloon3.board18.wins.v1' } },
  { n: 19, name: 'Board 19', levelW: B19W, flagX: C.board19FlagX, solids: SOLIDS_B19, coins: COINS_B19, walkers: WALKERS_B19, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board19CheckpointX], keyItems: [[C.board19KeyX, C.board19KeyY]], gates: [C.board19GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, colors: COLORS_B19, groundN: 5, kindOf: (i) => KIND_B19[i], walkerMul: C.board19WalkerMul, bayou: true,   // 5.11.24
    keys: { best: 'balloon3.board19.best.v1', coins: 'balloon3.board19.coins.v1', wins: 'balloon3.board19.wins.v1' } },
  { n: 20, name: 'Board 20', levelW: B20W, flagX: C.board20FlagX, solids: SOLIDS_B20, coins: COINS_B20, walkers: WALKERS_B20, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board20CheckpointX], keyItems: [[C.board20KeyX, C.board20KeyY]], gates: [C.board20GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, colors: COLORS_B20, groundN: 5, kindOf: (i) => KIND_B20[i], walkerMul: C.board20WalkerMul, observatory: true,   // 5.11.25
    keys: { best: 'balloon3.board20.best.v1', coins: 'balloon3.board20.coins.v1', wins: 'balloon3.board20.wins.v1' } },
  { n: 21, name: 'Board 21', levelW: B21W, flagX: C.board21FlagX, solids: SOLIDS_B21, coins: COINS_B21, walkers: WALKERS_B21, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board21CheckpointX], keyItems: [[C.board21KeyX, C.board21KeyY]], gates: [C.board21GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, colors: COLORS_B21, groundN: 5, kindOf: (i) => KIND_B21[i], walkerMul: C.board21WalkerMul, desert: true,   // 5.11.26
    keys: { best: 'balloon3.board21.best.v1', coins: 'balloon3.board21.coins.v1', wins: 'balloon3.board21.wins.v1' } },
  { n: 22, name: 'Board 22', levelW: B22W, flagX: C.board22FlagX, solids: SOLIDS_B22, coins: COINS_B22, walkers: WALKERS_B22, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board22CheckpointX], keyItems: [[C.board22KeyX, C.board22KeyY]], gates: [C.board22GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, colors: COLORS_B22, groundN: 5, kindOf: (i) => KIND_B22[i], walkerMul: C.board22WalkerMul, harbor: true,   // 5.11.27
    keys: { best: 'balloon3.board22.best.v1', coins: 'balloon3.board22.coins.v1', wins: 'balloon3.board22.wins.v1' } },
  { n: 23, name: 'Board 23', levelW: B23W, flagX: C.board23FlagX, solids: SOLIDS_B23, coins: COINS_B23, walkers: WALKERS_B23, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board23CheckpointX], keyItems: [[C.board23KeyX, C.board23KeyY]], gates: [C.board23GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, colors: COLORS_B23, groundN: 5, kindOf: (i) => KIND_B23[i], walkerMul: C.board23WalkerMul, neon: true,   // 5.11.28
    keys: { best: 'balloon3.board23.best.v1', coins: 'balloon3.board23.coins.v1', wins: 'balloon3.board23.wins.v1' } },
  { n: 24, name: 'Board 24', levelW: B24W, flagX: C.board24FlagX, solids: SOLIDS_B24, coins: COINS_B24, walkers: WALKERS_B24, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board24CheckpointX], keyItems: [[C.board24KeyX, C.board24KeyY]], gates: [C.board24GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, colors: COLORS_B24, groundN: 5, kindOf: (i) => KIND_B24[i], walkerMul: C.board24WalkerMul, jungle: true,   // 5.11.29
    keys: { best: 'balloon3.board24.best.v1', coins: 'balloon3.board24.coins.v1', wins: 'balloon3.board24.wins.v1' } },
  { n: 25, name: 'Board 25', levelW: B25W, flagX: C.board25FlagX, solids: SOLIDS_B25, coins: COINS_B25, walkers: WALKERS_B25, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board25CheckpointX], keyItems: [[C.board25KeyX, C.board25KeyY]], gates: [C.board25GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, colors: COLORS_B25, groundN: 5, kindOf: (i) => KIND_B25[i], walkerMul: C.board25WalkerMul, solar: true,   // 5.11.30
    keys: { best: 'balloon3.board25.best.v1', coins: 'balloon3.board25.coins.v1', wins: 'balloon3.board25.wins.v1' } },
  { n: 26, name: 'Board 26', levelW: B26W, flagX: C.board26FlagX, solids: SOLIDS_B26, coins: COINS_B26, walkers: WALKERS_B26, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board26CheckpointX], keyItems: [[C.board26KeyX, C.board26KeyY]], gates: [C.board26GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, colors: COLORS_B26, groundN: 5, kindOf: (i) => KIND_B26[i], walkerMul: C.board26WalkerMul, foundry: true,   // 5.11.31
    keys: { best: 'balloon3.board26.best.v1', coins: 'balloon3.board26.coins.v1', wins: 'balloon3.board26.wins.v1' } },
  { n: 27, name: 'Board 27', levelW: B27W, flagX: C.board27FlagX, solids: SOLIDS_B27, coins: COINS_B27, walkers: WALKERS_B27, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board27CheckpointX], keyItems: [[C.board27KeyX, C.board27KeyY]], gates: [C.board27GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, colors: COLORS_B27, groundN: 5, kindOf: (i) => KIND_B27[i], walkerMul: C.board27WalkerMul, cavern: true,   // 5.11.32
    keys: { best: 'balloon3.board27.best.v1', coins: 'balloon3.board27.coins.v1', wins: 'balloon3.board27.wins.v1' } },
  { n: 28, name: 'Board 28', levelW: B28W, flagX: C.board28FlagX, solids: SOLIDS_B28, coins: COINS_B28, walkers: WALKERS_B28, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board28CheckpointX], keyItems: [[C.board28KeyX, C.board28KeyY]], gates: [C.board28GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, colors: COLORS_B28, groundN: 5, kindOf: (i) => KIND_B28[i], walkerMul: C.board28WalkerMul, alpine: true,   // 5.11.33
    keys: { best: 'balloon3.board28.best.v1', coins: 'balloon3.board28.coins.v1', wins: 'balloon3.board28.wins.v1' } },
  { n: 29, name: 'Board 29', levelW: B29W, flagX: C.board29FlagX, solids: SOLIDS_B29, coins: COINS_B29, walkers: WALKERS_B29, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board29CheckpointX], keyItems: [[C.board29KeyX, C.board29KeyY]], gates: [C.board29GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, colors: COLORS_B29, groundN: 5, kindOf: (i) => KIND_B29[i], walkerMul: C.board29WalkerMul, caldera: true,   // 5.11.34
    keys: { best: 'balloon3.board29.best.v1', coins: 'balloon3.board29.coins.v1', wins: 'balloon3.board29.wins.v1' } },
  { n: 30, name: 'Board 30', levelW: B30W, flagX: C.board30FlagX, solids: SOLIDS_B30, coins: COINS_B30, walkers: WALKERS_B30, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board30CheckpointX], keyItems: [[C.board30KeyX, C.board30KeyY]], gates: [C.board30GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, colors: COLORS_B30, groundN: 5, kindOf: (i) => KIND_B30[i], walkerMul: C.board30WalkerMul, reef: true,   // 5.11.35
    keys: { best: 'balloon3.board30.best.v1', coins: 'balloon3.board30.coins.v1', wins: 'balloon3.board30.wins.v1' } },

  { n: 31, name: 'Board 31', levelW: B31W, flagX: C.board31FlagX, solids: SOLIDS_B31, coins: COINS_B31, walkers: WALKERS_B31, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board31CheckpointX], keyItems: [[C.board31KeyX, C.board31KeyY]], gates: [C.board31GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B31, colors: COLORS_B31, groundN: 5, kindOf: (i) => KIND_B31[i], walkerMul: C.board31WalkerMul, orchard: true,   // 5.11.36
    keys: { best: 'balloon3.board31.best.v1', coins: 'balloon3.board31.coins.v1', wins: 'balloon3.board31.wins.v1' } },

  { n: 32, name: 'Board 32', levelW: B32W, flagX: C.board32FlagX, solids: SOLIDS_B32, coins: COINS_B32, walkers: WALKERS_B32, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board32CheckpointX], keyItems: [[C.board32KeyX, C.board32KeyY]], gates: [C.board32GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B32, moonLanterns: MOON_LANTERNS_B32, colors: COLORS_B32, groundN: 5, kindOf: (i) => KIND_B32[i], walkerMul: C.board32WalkerMul, starlitObservatory: true,   // 5.11.37 (5.11.39: own flag, was observatory which Board 20 uses)
    keys: { best: 'balloon3.board32.best.v1', coins: 'balloon3.board32.coins.v1', wins: 'balloon3.board32.wins.v1' } },

  { n: 33, name: 'Board 33', levelW: B33W, flagX: C.board33FlagX, solids: SOLIDS_B33, coins: COINS_B33, walkers: WALKERS_B33, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board33CheckpointX], keyItems: [[C.board33KeyX, C.board33KeyY]], gates: [C.board33GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B33, moonLanterns: MOON_LANTERNS_B33, colors: COLORS_B33, groundN: 5, kindOf: (i) => KIND_B33[i], walkerMul: C.board33WalkerMul, oasis: true, magicCarpets: MAGIC_CARPETS_B33,   // 5.11.38
    keys: { best: 'balloon3.board33.best.v1', coins: 'balloon3.board33.coins.v1', wins: 'balloon3.board33.wins.v1' } },

  { n: 34, name: 'Board 34', levelW: B34W, flagX: C.board34FlagX, solids: SOLIDS_B34, coins: COINS_B34, walkers: WALKERS_B34, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board34CheckpointX], keyItems: [[C.board34KeyX, C.board34KeyY]], gates: [C.board34GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B34, moonLanterns: MOON_LANTERNS_B34, colors: COLORS_B34, groundN: 5, kindOf: (i) => KIND_B34[i], walkerMul: C.board34WalkerMul, bambooTemple: true, magicCarpets: MAGIC_CARPETS_B34, templeGongs: TEMPLE_GONGS_B34,   // 5.11.39
    keys: { best: 'balloon3.board34.best.v1', coins: 'balloon3.board34.coins.v1', wins: 'balloon3.board34.wins.v1' } },

  { n: 35, name: 'Board 35', levelW: B35W, flagX: C.board35FlagX, solids: SOLIDS_B35, coins: COINS_B35, walkers: WALKERS_B35, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board35CheckpointX], keyItems: [[C.board35KeyX, C.board35KeyY]], gates: [C.board35GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B35, moonLanterns: MOON_LANTERNS_B35, colors: COLORS_B35, groundN: 5, kindOf: (i) => KIND_B35[i], walkerMul: C.board35WalkerMul, fireflyBayou: true, magicCarpets: MAGIC_CARPETS_B35, templeGongs: TEMPLE_GONGS_B35, fireflyJars: FIREFLY_JARS_B35,   // 5.11.40
    keys: { best: 'balloon3.board35.best.v1', coins: 'balloon3.board35.coins.v1', wins: 'balloon3.board35.wins.v1' } },

  { n: 36, name: 'Board 36', levelW: B36W, flagX: C.board36FlagX, solids: SOLIDS_B36, coins: COINS_B36, walkers: WALKERS_B36, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board36CheckpointX], keyItems: [[C.board36KeyX, C.board36KeyY]], gates: [C.board36GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B36, moonLanterns: MOON_LANTERNS_B36, colors: COLORS_B36, groundN: 5, kindOf: (i) => KIND_B36[i], walkerMul: C.board36WalkerMul, windmillValley: true, magicCarpets: MAGIC_CARPETS_B36, templeGongs: TEMPLE_GONGS_B36, fireflyJars: FIREFLY_JARS_B36, pinwheels: PINWHEELS_B36,   // 5.11.41
    keys: { best: 'balloon3.board36.best.v1', coins: 'balloon3.board36.coins.v1', wins: 'balloon3.board36.wins.v1' } },

  { n: 37, name: 'Board 37', levelW: B37W, flagX: C.board37FlagX, solids: SOLIDS_B37, coins: COINS_B37, walkers: WALKERS_B37, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board37CheckpointX], keyItems: [[C.board37KeyX, C.board37KeyY]], gates: [C.board37GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B37, moonLanterns: MOON_LANTERNS_B37, colors: COLORS_B37, groundN: 5, kindOf: (i) => KIND_B37[i], walkerMul: C.board37WalkerMul, iceCavern: true, magicCarpets: MAGIC_CARPETS_B37, templeGongs: TEMPLE_GONGS_B37, fireflyJars: FIREFLY_JARS_B37, pinwheels: PINWHEELS_B37, prismShards: PRISM_SHARDS_B37,   // 5.11.42
    keys: { best: 'balloon3.board37.best.v1', coins: 'balloon3.board37.coins.v1', wins: 'balloon3.board37.wins.v1' } },

  { n: 38, name: 'Board 38', levelW: B38W, flagX: C.board38FlagX, solids: SOLIDS_B38, coins: COINS_B38, walkers: WALKERS_B38, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board38CheckpointX], keyItems: [[C.board38KeyX, C.board38KeyY]], gates: [C.board38GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B38, moonLanterns: MOON_LANTERNS_B38, colors: COLORS_B38, groundN: 5, kindOf: (i) => KIND_B38[i], walkerMul: C.board38WalkerMul, clockworkFoundry: true, magicCarpets: MAGIC_CARPETS_B38, templeGongs: TEMPLE_GONGS_B38, fireflyJars: FIREFLY_JARS_B38, pinwheels: PINWHEELS_B38, prismShards: PRISM_SHARDS_B38, timeCogs: TIME_COGS_B38,   // 5.11.43
    keys: { best: 'balloon3.board38.best.v1', coins: 'balloon3.board38.coins.v1', wins: 'balloon3.board38.wins.v1' } },

  { n: 39, name: 'Board 39', levelW: B39W, flagX: C.board39FlagX, solids: SOLIDS_B39, coins: COINS_B39, walkers: WALKERS_B39, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board39CheckpointX], keyItems: [[C.board39KeyX, C.board39KeyY]], gates: [C.board39GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B39, moonLanterns: MOON_LANTERNS_B39, colors: COLORS_B39, groundN: 5, kindOf: (i) => KIND_B39[i], walkerMul: C.board39WalkerMul, lanternHarbor: true, magicCarpets: MAGIC_CARPETS_B39, templeGongs: TEMPLE_GONGS_B39, fireflyJars: FIREFLY_JARS_B39, pinwheels: PINWHEELS_B39, prismShards: PRISM_SHARDS_B39, timeCogs: TIME_COGS_B39, buoyBells: BUOY_BELLS_B39,   // 5.11.44
    keys: { best: 'balloon3.board39.best.v1', coins: 'balloon3.board39.coins.v1', wins: 'balloon3.board39.wins.v1' } },

  { n: 40, name: 'Board 40', levelW: B40W, flagX: C.board40FlagX, solids: SOLIDS_B40, coins: COINS_B40, walkers: WALKERS_B40, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board40CheckpointX], keyItems: [[C.board40KeyX, C.board40KeyY]], gates: [C.board40GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B40, moonLanterns: MOON_LANTERNS_B40, colors: COLORS_B40, groundN: 5, kindOf: (i) => KIND_B40[i], walkerMul: C.board40WalkerMul, auroraCitadel: true, magicCarpets: MAGIC_CARPETS_B40, templeGongs: TEMPLE_GONGS_B40, fireflyJars: FIREFLY_JARS_B40, pinwheels: PINWHEELS_B40, prismShards: PRISM_SHARDS_B40, timeCogs: TIME_COGS_B40, buoyBells: BUOY_BELLS_B40, auroraRings: AURORA_RINGS_B40,   // 5.11.45
    keys: { best: 'balloon3.board40.best.v1', coins: 'balloon3.board40.coins.v1', wins: 'balloon3.board40.wins.v1' } },

  { n: 41, name: 'Board 41', levelW: B41W, flagX: C.board41FlagX, solids: SOLIDS_B41, coins: COINS_B41, walkers: WALKERS_B41, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board41CheckpointX], keyItems: [[C.board41KeyX, C.board41KeyY]], gates: [C.board41GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B41, moonLanterns: MOON_LANTERNS_B41, colors: COLORS_B41, groundN: 5, kindOf: (i) => KIND_B41[i], walkerMul: C.board41WalkerMul, redRockMesa: true, magicCarpets: MAGIC_CARPETS_B41, templeGongs: TEMPLE_GONGS_B41, fireflyJars: FIREFLY_JARS_B41, pinwheels: PINWHEELS_B41, prismShards: PRISM_SHARDS_B41, timeCogs: TIME_COGS_B41, buoyBells: BUOY_BELLS_B41, auroraRings: AURORA_RINGS_B41, dustDevils: DUST_DEVILS_B41,   // 5.11.46
    keys: { best: 'balloon3.board41.best.v1', coins: 'balloon3.board41.coins.v1', wins: 'balloon3.board41.wins.v1' } },

  { n: 42, name: 'Board 42', levelW: B42W, flagX: C.board42FlagX, solids: SOLIDS_B42, coins: COINS_B42, walkers: WALKERS_B42, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board42CheckpointX], keyItems: [[C.board42KeyX, C.board42KeyY]], gates: [C.board42GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B42, moonLanterns: MOON_LANTERNS_B42, colors: COLORS_B42, groundN: 5, kindOf: (i) => KIND_B42[i], walkerMul: C.board42WalkerMul, coralTrench: true, magicCarpets: MAGIC_CARPETS_B42, templeGongs: TEMPLE_GONGS_B42, fireflyJars: FIREFLY_JARS_B42, pinwheels: PINWHEELS_B42, prismShards: PRISM_SHARDS_B42, timeCogs: TIME_COGS_B42, buoyBells: BUOY_BELLS_B42, auroraRings: AURORA_RINGS_B42, dustDevils: DUST_DEVILS_B42, pearlClams: PEARL_CLAMS_B42,   // 5.11.47
    keys: { best: 'balloon3.board42.best.v1', coins: 'balloon3.board42.coins.v1', wins: 'balloon3.board42.wins.v1' } },

  { n: 43, name: 'Board 43', levelW: B43W, flagX: C.board43FlagX, solids: SOLIDS_B43, coins: COINS_B43, walkers: WALKERS_B43, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board43CheckpointX], keyItems: [[C.board43KeyX, C.board43KeyY]], gates: [C.board43GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B43, moonLanterns: MOON_LANTERNS_B43, colors: COLORS_B43, groundN: 5, kindOf: (i) => KIND_B43[i], walkerMul: C.board43WalkerMul, alpineRidge: true, magicCarpets: MAGIC_CARPETS_B43, templeGongs: TEMPLE_GONGS_B43, fireflyJars: FIREFLY_JARS_B43, pinwheels: PINWHEELS_B43, prismShards: PRISM_SHARDS_B43, timeCogs: TIME_COGS_B43, buoyBells: BUOY_BELLS_B43, auroraRings: AURORA_RINGS_B43, dustDevils: DUST_DEVILS_B43, pearlClams: PEARL_CLAMS_B43, thermalKites: THERMAL_KITES_B43,   // 5.11.48
    keys: { best: 'balloon3.board43.best.v1', coins: 'balloon3.board43.coins.v1', wins: 'balloon3.board43.wins.v1' } },

  { n: 44, name: 'Board 44', levelW: B44W, flagX: C.board44FlagX, solids: SOLIDS_B44, coins: COINS_B44, walkers: WALKERS_B44, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board44CheckpointX], keyItems: [[C.board44KeyX, C.board44KeyY]], gates: [C.board44GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B44, moonLanterns: MOON_LANTERNS_B44, colors: COLORS_B44, groundN: 5, kindOf: (i) => KIND_B44[i], walkerMul: C.board44WalkerMul, obsidianForge: true, magicCarpets: MAGIC_CARPETS_B44, templeGongs: TEMPLE_GONGS_B44, fireflyJars: FIREFLY_JARS_B44, pinwheels: PINWHEELS_B44, prismShards: PRISM_SHARDS_B44, timeCogs: TIME_COGS_B44, buoyBells: BUOY_BELLS_B44, auroraRings: AURORA_RINGS_B44, dustDevils: DUST_DEVILS_B44, pearlClams: PEARL_CLAMS_B44, thermalKites: THERMAL_KITES_B44, anvilSprings: ANVIL_SPRINGS_B44,   // 5.11.49
    keys: { best: 'balloon3.board44.best.v1', coins: 'balloon3.board44.coins.v1', wins: 'balloon3.board44.wins.v1' } },

  { n: 45, name: 'Board 45', levelW: B45W, flagX: C.board45FlagX, solids: SOLIDS_B45, coins: COINS_B45, walkers: WALKERS_B45, crates: CRATES_B17, hazards: HAZARDS_B17, movers: MOVERS_B17, updrafts: UPDRAFTS_B17, springs: SPRINGS_B17, crumbles: CRUMBLES_B17, winds: WINDS_B17, checkpoints: [C.board45CheckpointX], keyItems: [[C.board45KeyX, C.board45KeyY]], gates: [C.board45GateX], conveyors: CONVEYORS_B17, switches: SWITCHES_B17, icePatches: ICE_B17, bumpers: BUMPERS_B17, portals: PORTALS_B17, boostRings: BOOST_RINGS_B17, lowGravZones: LOW_GRAV_B18, magnets: MAGNETS_B18, shields: SHIELDS_B19, hourglasses: HOURGLASSES_B20, feathers: FEATHERS_B21, dashBoots: DASH_BOOTS_B22, starDoublers: STAR_DOUBLERS_B23, powerGloves: POWER_GLOVES_B24, freezeCrystals: FREEZE_CRYSTALS_B25, tetherOrbs: TETHER_ORBS_B26, giantBerries: GIANT_BERRIES_B27, hoverHalos: HOVER_HALOS_B28, thermalVents: THERMAL_VENTS_B29, currentRings: CURRENT_RINGS_B30, appleBaskets: APPLE_BASKETS_B45, moonLanterns: MOON_LANTERNS_B45, colors: COLORS_B45, groundN: 5, kindOf: (i) => KIND_B45[i], walkerMul: C.board45WalkerMul, rainforestCanopy: true, magicCarpets: MAGIC_CARPETS_B45, templeGongs: TEMPLE_GONGS_B45, fireflyJars: FIREFLY_JARS_B45, pinwheels: PINWHEELS_B45, prismShards: PRISM_SHARDS_B45, timeCogs: TIME_COGS_B45, buoyBells: BUOY_BELLS_B45, auroraRings: AURORA_RINGS_B45, dustDevils: DUST_DEVILS_B45, pearlClams: PEARL_CLAMS_B45, thermalKites: THERMAL_KITES_B45, anvilSprings: ANVIL_SPRINGS_B45, vineSlings: VINE_SLINGS_B45,   // 5.11.50
    keys: { best: 'balloon3.board45.best.v1', coins: 'balloon3.board45.coins.v1', wins: 'balloon3.board45.wins.v1' } },
];
function board1Clears() { try { return +JSON.parse(localStorage.getItem('balloon3.board1.wins.v1') || '{}').clears || 0; } catch (e) { return 0; } }
function board2Clears() { try { return +JSON.parse(localStorage.getItem('balloon3.board2.wins.v1') || '{}').clears || 0; } catch (e) { return 0; } }   // 5.11.8
const UNLOCK_OVERRIDE = QS.get('unlock') === '1';   // 5.11.6: ?unlock=1 opens Board 2 for testing (5.11.8: and Board 3)
function board2Unlocked() { return !C.unlockGate || UNLOCK_OVERRIDE || board1Clears() >= C.unlockClears; }
function boardClears(n) { try { return +JSON.parse(localStorage.getItem('balloon3.board' + n + '.wins.v1') || '{}').clears || 0; } catch (e) { return 0; } }   // 5.11.9
function board3Unlocked() { return !C.unlockGate || UNLOCK_OVERRIDE || board2Clears() >= C.unlockClears; }   // 5.11.8: Board 3 stays locked until Board 2 has been cleared at least once
function board4Unlocked() { return !C.unlockGate || UNLOCK_OVERRIDE || boardClears(3) >= C.unlockClears; }   // 5.11.9: Board 4 stays locked until Board 3 has been cleared at least once
function boardUnlocked(n) { return n <= 1 ? true : (!C.unlockGate || UNLOCK_OVERRIDE || boardClears(n - 1) >= C.unlockClears); }   // 5.11.9: board n unlocks when board n-1 has unlockClears clears (scales to any board count)
const WANT_BOARD = BOARDS.some((b) => b.n === +QS.get('board')) ? +QS.get('board') : 1;   // 5.11.8: ?board=3 (5.11.9: any board in BOARDS)
const LOCKED_AT_LOAD = WANT_BOARD > 1 && !boardUnlocked(WANT_BOARD);
const BD = BOARDS[LOCKED_AT_LOAD ? 0 : WANT_BOARD - 1];
const SOLIDS = BD.solids, COINS = BD.coins, WALKERS = BD.walkers, COLORS = BD.colors, kindOf = (i) => BD.kindOf(i, SOLIDS);
const LW = BD.levelW, FX = BD.flagX;   // current board width and flag x
const HAZARDS = C.hazardsOn ? (BD.hazards || []) : [];   // 5.11.8
const MOVERS = C.moversOn ? (BD.movers || []) : [];   // 5.11.9
const UPDRAFTS = C.updraftsOn ? (BD.updrafts || []) : [];   // 5.11.10
const SPRINGS = C.springsOn ? (BD.springs || []) : [];   // 5.11.11
const CRUMBLES = C.crumblesOn ? (BD.crumbles || []) : [];   // 5.11.12
const WINDS = C.windsOn ? (BD.winds || []) : [];   // 5.11.13
const CHECKPOINTS = C.checkpointsOn ? (BD.checkpoints || []) : [];   // 5.11.14
const KEY_ITEMS = C.keysOn ? (BD.keyItems || []) : [];   // 5.11.15
const GATES = C.keysOn ? (BD.gates || []) : [];   // 5.11.15
const CONVEYORS = C.conveyorsOn ? (BD.conveyors || []) : [];   // 5.11.16
const SWITCHES = C.switchesOn ? (BD.switches || []) : [];   // 5.11.17
const ICE_PATCHES = C.iceOn ? (BD.icePatches || []) : [];   // 5.11.18
const BUMPERS = C.bumpersOn ? (BD.bumpers || []) : [];   // 5.11.19
const PORTALS = C.portalsOn ? (BD.portals || []) : [];   // 5.11.20
const BOOST_RINGS = C.ringsOn ? (BD.boostRings || []) : [];   // 5.11.21
const LOW_GRAV_ZONES = C.lowGravZonesOn ? (BD.lowGravZones || []) : [];   // 5.11.22
const MAGNETS = C.magnetsOn ? (BD.magnets || []) : [];   // 5.11.23
const SHIELDS = C.shieldsOn ? (BD.shields || []) : [];   // 5.11.24
const HOURGLASSES = C.hourglassesOn ? (BD.hourglasses || []) : [];   // 5.11.25
const FEATHERS = C.feathersOn ? (BD.feathers || []) : [];   // 5.11.26
const DASH_BOOTS = C.dashBootsOn ? (BD.dashBoots || []) : [];   // 5.11.27
const STAR_DOUBLERS = C.starDoublersOn ? (BD.starDoublers || []) : [];   // 5.11.28
const POWER_GLOVES = C.powerGlovesOn ? (BD.powerGloves || []) : [];   // 5.11.29
const FREEZE_CRYSTALS = C.freezeCrystalsOn ? (BD.freezeCrystals || []) : [];   // 5.11.30
const TETHER_ORBS = C.tetherOrbsOn ? (BD.tetherOrbs || []) : [];   // 5.11.31
const GIANT_BERRIES = C.giantBerriesOn ? (BD.giantBerries || []) : [];   // 5.11.32
const HOVER_HALOS = C.hoverHalosOn ? (BD.hoverHalos || []) : [];   // 5.11.33
const THERMAL_VENTS = C.thermalVentsOn ? (BD.thermalVents || []) : [];   // 5.11.34
const CURRENT_RINGS = C.currentRingsOn ? (BD.currentRings || []) : [];   // 5.11.35
const APPLE_BASKETS = C.appleBasketsOn ? (BD.appleBaskets || []) : [];   // 5.11.36
const MOON_LANTERNS = C.moonLanternsOn ? (BD.moonLanterns || []) : [];   // 5.11.37
const MAGIC_CARPETS = C.magicCarpetsOn ? (BD.magicCarpets || []) : [];   // 5.11.38
const TEMPLE_GONGS = C.templeGongsOn ? (BD.templeGongs || []) : [];   // 5.11.39
const FIREFLY_JARS = C.fireflyJarsOn ? (BD.fireflyJars || []) : [];   // 5.11.40
const PINWHEELS = C.pinwheelsOn ? (BD.pinwheels || []) : [];   // 5.11.41
const PRISM_SHARDS = C.prismShardsOn ? (BD.prismShards || []) : [];   // 5.11.42
const TIME_COGS = C.timeCogsOn ? (BD.timeCogs || []) : [];   // 5.11.43
const BUOY_BELLS = C.buoyBellsOn ? (BD.buoyBells || []) : [];   // 5.11.44
const AURORA_RINGS = C.auroraRingsOn ? (BD.auroraRings || []) : [];   // 5.11.45
const DUST_DEVILS = C.dustDevilsOn ? (BD.dustDevils || []) : [];   // 5.11.46
const PEARL_CLAMS = C.pearlClamsOn ? (BD.pearlClams || []) : [];   // 5.11.47
const THERMAL_KITES = C.thermalKitesOn ? (BD.thermalKites || []) : [];   // 5.11.48
const ANVIL_SPRINGS = C.anvilSpringsOn ? (BD.anvilSprings || []) : [];   // 5.11.49
const VINE_SLINGS = C.vineSlingsOn ? (BD.vineSlings || []) : [];   // 5.11.50
function lockText(n) { return n === 3 ? C.lockedHint3Text : n === 2 ? C.lockedHintText : 'Clear Board ' + (n - 1) + ' to unlock Board ' + n; }   // 5.11.8 (5.11.9: general form for Board 4 and up)
function goBoard(n) {   // 5.11.6: switch boards by reloading the same page with ?board=n (keeps other URL options)
  const q = new URLSearchParams(location.search); if (n >= 2) q.set('board', String(n)); else q.delete('board');
  location.search = q.toString() ? '?' + q.toString() : '';
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const STEER_DEAD = 6, AIR_NUDGE = 150;   // main.js constants

class Board1 extends Phaser.Scene {
  constructor() { super('board1'); }
  create() {
    this.physics.world.setBounds(0, 0, LW, C.worldH + 400);
    this.physics.world.checkCollision.down = false;
    const solids = this.physics.add.staticGroup();
    SOLIDS.forEach(([x, y, w, h]) => { const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0); solids.add(r); });
    this.solids = solids;
    this.sky = this.add.graphics().setDepth(-2);
    this.lvl = this.add.graphics().setDepth(-1);
    SOLIDS.forEach(([x, y, w, h], i) => { this.lvl.fillStyle(COLORS[kindOf(i)], 1).fillRect(x, y, w, h); this.lvl.lineStyle(2, 0x000000, 0.25).strokeRect(x, y, w, h); });
    if (BD.neon) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.lineStyle(2, C.board23EdgeTrim, C.board23EdgeTrimAlpha).strokeRect(x + 2, y + 2, w - 4, h - 4); });   // 5.11.28: cyan edge trim on Board 23 slate blocks
    if (BD.jungle) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.lineStyle(3, C.board24MossTrim, C.board24MossTrimAlpha).lineBetween(x + 2, y + 2, x + w - 2, y + 2); });   // 5.11.29: moss edge along the top of Board 24 temple blocks
    if (BD.solar) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.lineStyle(3, C.board25GoldTrim, C.board25GoldTrimAlpha).lineBetween(x + 2, y + 2, x + w - 2, y + 2); });   // 5.11.30: gold edge along the top of Board 25 sandstone blocks
    if (BD.foundry) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.lineStyle(3, C.board26BrassTrim, C.board26BrassTrimAlpha).lineBetween(x + 2, y + 2, x + w - 2, y + 2); for (const rx of [x + 7, x + w - 7]) for (const ry of [y + 8, y + Math.min(h, 40) - 6]) this.lvl.fillStyle(C.board26BrassTrim, 0.85).fillCircle(rx, ry, 2); });   // 5.11.31: brass edge and rivets on Board 26 bronze blocks
    if (BD.cavern) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.lineStyle(2.5, C.board27VeinTrim, C.board27VeinTrimAlpha).lineBetween(x + 2, y + 2, x + w - 2, y + 2); for (let vx = x + 10; vx < x + w - 6; vx += 22) this.lvl.lineStyle(1.5, C.board27CrystalMagenta, C.board27VeinTrimAlpha * 0.8).lineBetween(vx, y + 3, vx + 5, y + Math.min(h, 30) - 4); });   // 5.11.32: glowing cyan vein and magenta streaks on Board 27 slate blocks
    if (BD.alpine) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board28SnowTrim, C.board28SnowTrimAlpha).fillRect(x + 1, y, w - 2, 4); for (let vx = x + 8; vx < x + w - 6; vx += 18) this.lvl.fillStyle(C.board28SnowTrim, C.board28SnowTrimAlpha * 0.8).fillTriangle(vx - 3, y + 4, vx + 3, y + 4, vx, y + 8); });   // 5.11.33: snowcap line and little snow drips on Board 28 frosted granite
    if (BD.caldera) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board29EmberTrim, C.board29EmberTrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 12; vx < x + w - 8; vx += 26) { this.lvl.lineStyle(1.5, C.board29Lava, C.board29EmberTrimAlpha * 0.75).lineBetween(vx, y + 4, vx + 4, y + 10); this.lvl.lineBetween(vx + 4, y + 10, vx + 1, y + Math.min(h, 30) - 4); } });   // 5.11.34: warm ember line and glowing magma cracks on Board 29 obsidian
    if (BD.reef) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board30RimTrim, C.board30RimTrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 10; vx < x + w - 6; vx += 24) this.lvl.fillStyle(C.board30CoralAccent, C.board30RimTrimAlpha * 0.8).fillCircle(vx, y + 7, 2); });   // 5.11.35: turquoise-coral rim line and small coral dots on Board 30 solids
    if (BD.orchard) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board31LeafTrim, C.board31LeafTrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 9; vx < x + w - 6; vx += 18) { this.lvl.fillStyle(vx % 36 < 18 ? C.board31LeafOrange : C.board31LeafCrimson, C.board31LeafTrimAlpha * 0.85).fillEllipse(vx, y + 7, 7, 4); } });   // 5.11.36: golden fallen-leaf trim and small autumn leaves on Board 31 solids
    if (BD.starlitObservatory) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board32BrassTrim, C.board32BrassTrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 10; vx < x + w - 6; vx += 22) this.lvl.fillStyle(C.board32BrassTrim, C.board32BrassTrimAlpha * 0.8).fillCircle(vx, y + 7, 1.8); });   // 5.11.37: warm brass rim trim and small brass rivets on Board 32 slate
    if (BD.iceCavern) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board37FrostTrim, C.board37TrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 8, k = 0; vx < x + w - 6; vx += 16, k++) { this.lvl.fillStyle(k % 2 ? C.board37Sparkle : C.board37CrystalCyan, C.board37TrimAlpha * 0.9); this.lvl.fillPoints([{ x: vx, y: y + 4 }, { x: vx + 2.5, y: y + 7 }, { x: vx, y: y + 10 }, { x: vx - 2.5, y: y + 7 }], true); } });   // 5.11.42: frosted white trim and sparkling crystal flecks on Board 37 frosted ice blocks
    if (BD.clockworkFoundry) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board38BrassPlate, C.board38TrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 7; vx < x + w - 5; vx += 14) { this.lvl.fillStyle(C.board38CopperRivet, C.board38TrimAlpha).fillCircle(vx, y + 6, 1.8); } });   // 5.11.43: brass-plate trim and copper rivets on Board 38 slate solids
    if (BD.lanternHarbor) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board39DockLight, 0.35 * C.board39TrimAlpha).fillRect(x + 1, y, w - 2, 2); for (let vx = x + 16; vx < x + w - 4; vx += 32) { this.lvl.fillStyle(C.board39DockDark, C.board39TrimAlpha).fillRect(vx, y + 2, 1.5, Math.max(0, h - 3)); this.lvl.fillStyle(C.board39Bollard, 0.8 * C.board39TrimAlpha).fillCircle(vx + 6, y + 6, 1.6); } });   // 5.11.44: timber plank seams and brass nail trim on Board 39 dock solids
    if (BD.auroraCitadel) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board40Gold, C.board40TrimAlpha).fillRect(x + 1, y, w - 2, 2.5); for (let vx = x + 14; vx < x + w - 4; vx += 28) { this.lvl.fillStyle(C.board40Gold, 0.85 * C.board40TrimAlpha).fillPoints([{ x: vx, y: y + 5 }, { x: vx + 3.5, y: y + 9 }, { x: vx, y: y + 13 }, { x: vx - 3.5, y: y + 9 }], true); } });   // 5.11.45: gold inlay trim and gold inlay diamonds on Board 40 pearl marble solids
    if (BD.redRockMesa) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board41StrataRed, C.board41TrimAlpha).fillRect(x + 1, y, w - 2, 3); this.lvl.fillStyle(C.board41SandLight, 0.8).fillRect(x + 1, y + 4, w - 2, 2); this.lvl.fillStyle(C.board41StrataDark, 0.6 * C.board41TrimAlpha).fillRect(x + 1, y + 9, w - 2, 1.6); });   // 5.11.46: striped canyon-strata trim on Board 41 sandstone solids
    if (BD.coralTrench) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board42Trim, C.board42TrimAlpha).fillRect(x + 1, y, w - 2, 3); this.lvl.fillStyle(C.board42TrimLight, 0.8).fillRect(x + 1, y + 0.5, w - 2, 1.2); for (let vx = x + 10; vx < x + w - 4; vx += 24) this.lvl.fillStyle(C.board42Trim, 0.7 * C.board42TrimAlpha).fillCircle(vx, y + 8, 1.8); });   // 5.11.47: shimmering turquoise bioluminescent coral trim on Board 42 basalt solids
    if (BD.alpineRidge) SOLIDS.forEach(([x, y, w, h]) => { for (let vx = x + 6; vx < x + w - 4; vx += 16) { this.lvl.fillStyle(C.board43Cobble, C.board43TrimAlpha).fillEllipse(vx, y + 4, 9, 5); this.lvl.fillStyle(C.board43CobbleLight, 0.8).fillEllipse(vx - 1, y + 3, 4, 2); } for (let vx = x + 12, k = 0; vx < x + w - 4; vx += 27, k++) this.lvl.fillStyle(k % 3 === 0 ? C.board43FlowerA : k % 3 === 1 ? C.board43FlowerB : C.board43FlowerC, 0.95).fillCircle(vx, y + 11, 2); });   // 5.11.48: granite-cobble and wildflower-speckled trim on Board 43 meadow solids
    if (BD.obsidianForge) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board44Lava, 0.22).fillRect(x + 1, y - 1, w - 2, 5); this.lvl.fillStyle(C.board44Lava, C.board44TrimAlpha).fillRect(x + 1, y, w - 2, 2.5); this.lvl.fillStyle(C.board44LavaHot, 0.85).fillRect(x + 1, y + 0.6, w - 2, 1); for (let vx = x + 8, k = 0; vx < x + w - 4; vx += 22, k++) this.lvl.fillStyle(C.board44StoneDark, 0.7).fillEllipse(vx, y + 9 + (k % 2) * 3, 6, 3); });   // 5.11.49: molten-orange lava-seam trim on Board 44 volcanic-stone solids
    if (BD.rainforestCanopy) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board45TrimVine, C.board45TrimAlpha).fillRect(x + 1, y, w - 2, 2.5); for (let vx = x + 8, k = 0; vx < x + w - 4; vx += 16, k++) { this.lvl.lineStyle(1.3, C.board45Fern, 0.9); this.lvl.beginPath(); this.lvl.moveTo(vx, y + 3); this.lvl.lineTo(vx + (k % 2 ? 3 : -3), y - 4); this.lvl.strokePath(); } for (let vx = x + 6, k = 0; vx < x + w - 4; vx += 24, k++) this.lvl.fillStyle(C.board45FloorDark, 0.7).fillEllipse(vx, y + 10 + (k % 2) * 3, 7, 3); });   // 5.11.50: vibrant fern-and-vine trim on Board 45 mossy rainforest solids
    if (BD.windmillValley) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board36GrassTrim, C.board36TrimAlpha).fillRect(x + 1, y, w - 2, 4); for (let vx = x + 4; vx < x + w - 3; vx += 9) { this.lvl.fillStyle(C.board36GrassLight, 0.8).fillTriangle(vx, y + 1, vx + 3, y + 1, vx + 1.5, y - 4); } for (let vx = x + 8; vx < x + w - 6; vx += 18) { this.lvl.fillStyle(C.board36CobbleLine, 0.55).fillRect(vx, y + 9, 10, 1.4); } });   // 5.11.41: sunlit grass trim with blade tips and cobble seams on Board 36 terracotta
    if (BD.fireflyBayou) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board35LanternTrim, C.board35TrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 6; vx < x + w - 6; vx += 22) { this.lvl.fillStyle(C.board35PlankLine, 0.7).fillRect(vx, y + 6, 1.5, Math.max(0, h - 8)); } for (let vx = x + 12; vx < x + w - 6; vx += 44) { this.lvl.fillStyle(C.board35LanternLight, C.board35TrimAlpha).fillCircle(vx, y + 1.5, 2.2); } });   // 5.11.40: warm lantern-lit trim, plank seams and lantern glow dots on Board 35 dark boardwalk
    if (BD.bambooTemple) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board34JadeTrim, C.board34TrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 7; vx < x + w - 6; vx += 14) { this.lvl.fillStyle(C.board34JadeLight, C.board34TrimAlpha * 0.8).fillRect(vx, y + 5, 6, 5); } });   // 5.11.39: jade-tile trim and small light jade tiles on Board 34 pale stone
    if (BD.oasis) SOLIDS.forEach(([x, y, w, h]) => { this.lvl.fillStyle(C.board33Terracotta, C.board33TrimAlpha).fillRect(x + 1, y, w - 2, 3); for (let vx = x + 8, k = 0; vx < x + w - 6; vx += 12, k++) { this.lvl.fillStyle(k % 3 === 0 ? C.board33MosaicGold : k % 3 === 1 ? C.board33MosaicTeal : C.board33Terracotta, C.board33TrimAlpha * 0.9); this.lvl.fillPoints([{ x: vx, y: y + 4 }, { x: vx + 3, y: y + 7 }, { x: vx, y: y + 10 }, { x: vx - 3, y: y + 7 }], true); } });   // 5.11.38: terracotta mosaic trim with gold and turquoise diamond tiles on Board 33 sandstone
    const g0 = this.add.rectangle(C.startX, G - GUY.height / 2, GUY.width, GUY.height, 0, 0);
    this.physics.add.existing(g0);
    this.guy = g0; this.guy.body.setCollideWorldBounds(true); this.guy.body.setGravityY(0);
    this.physics.add.collider(this.guy, solids);
    this.gg = this.add.graphics().setDepth(2);
    this.bg = this.add.graphics().setDepth(3);
    this.cg = this.add.graphics().setDepth(1);   // 5.11.3: coins
    this.wg = this.add.graphics().setDepth(1);   // 5.11.4: walkers
    this.fg = this.add.graphics().setDepth(0);   // 5.11.5: flag pole, behind the guy
    this.resetWalkers();
    this.resetCoins();
    this.kg = this.add.graphics().setDepth(1);   // 5.11.7: crates
    this.crates = []; this.crateGroup = this.physics.add.staticGroup();
    if (C.cratesOn) for (const x of (BD.crates || [])) {
      const sz = C.crateSize, r = this.add.rectangle(x + sz / 2, G - sz / 2, sz, sz, 0, 0);
      this.crateGroup.add(r);
      this.crates.push({ x, startX: x, w: sz, h: sz, vx: 0, go: r, rect: [x, G - sz, sz, sz] });
    }
    this.physics.add.collider(this.guy, this.crateGroup);
    this.hg = this.add.graphics().setDepth(1);   // 5.11.8: balloon hazards
    this.mg = this.add.graphics().setDepth(1);   // 5.11.9: moving platforms
    this.movers = []; this.moverGroup = this.physics.add.staticGroup(); this.moverT = 0; this.rideOn = null;
    for (const d of MOVERS) {
      const w = C.moverW, h = C.moverH, r = this.add.rectangle(d.x, d.y + h / 2, w, h, 0, 0);
      this.moverGroup.add(r);
      const m = { d, w, h, go: r, rect: [d.x - w / 2, d.y, w, h], dx: 0, dy: 0 };
      this.movers.push(m);
    }
    this.placeMovers(0);
    this.physics.add.collider(this.guy, this.moverGroup);   // 5.11.9: movers are solid; he can stand on top
    this.ug = this.add.graphics().setDepth(0);   // 5.11.10: floor vents / fans and their rising air, behind the guy
    this.updrafts = UPDRAFTS.map((x) => ({ x, w: C.updraftW })); this.updraftT = 0; this.updraftOn = -1;
    this.sg = this.add.graphics().setDepth(1);   // 5.11.11: spring pads
    this.springs = SPRINGS.map(([x, top]) => ({ x, top, bounceAt: -1e9, lastLaunch: -1e9 })); this.springBounces = 0; this.springGuyLaunches = 0; this.springBalloonBounces = 0;
    this.crg = this.add.graphics().setDepth(1);   // 5.11.12: crumble bridges
    this.crumbles = []; this.crumbleGroup = this.physics.add.staticGroup();
    for (const [x, top] of CRUMBLES) {
      const w = C.crumbleW, h = C.crumbleH, r = this.add.rectangle(x + w / 2, top + h / 2, w, h, 0, 0);
      this.crumbleGroup.add(r);
      this.crumbles.push({ x, top, w, h, go: r, rect: [x, top, w, h], state: 'solid', at: 0, backAt: -1e9, drops: 0 });
    }
    this.physics.add.collider(this.guy, this.crumbleGroup);   // 5.11.12: solid or shaking bridges hold him; a gone bridge is disabled
    this.crumbleDrops = 0;
    this.wng = this.add.graphics().setDepth(0);   // 5.11.13: crosswind zones, behind the guy
    this.winds = WINDS.map((z) => ({ x: z.x, w: z.w, dir: z.dir < 0 ? -1 : 1 })); this.windT = 0; this.windOn = -1;
    this.cpg = this.add.graphics().setDepth(0);   // 5.11.14: checkpoint posts, behind the guy
    this.checkpoints = CHECKPOINTS.map((x) => ({ x, active: false, at: -1e9, hadKey: false, keptKeys: null })); this.cpActive = -1; this.cpSparkles = []; this.cpActivations = 0; this.cpRespawns = 0;
    this.kyg = this.add.graphics().setDepth(2);   // 5.11.15: floating keys and locked gates
    this.keyItems = KEY_ITEMS.map(([x, y]) => ({ x, y, got: false })); this.hasKey = false; this.keyPickups = 0; this.keySparkles = [];
    this.gates = []; this.gateGroup = this.physics.add.staticGroup(); this.gateOpens = 0; this.gateBlockedToasts = 0; this.lastGateToast = -1e9;
    for (const x of GATES) {
      const w = C.gateW, h = C.gateH, r = this.add.rectangle(x, G - h / 2, w, h, 0, 0);
      this.gateGroup.add(r);
      this.gates.push({ x, w, h, go: r, rect: [x - w / 2, G - h, w, h], open: false, openAt: -1e9 });
    }
    this.physics.add.collider(this.guy, this.gateGroup);   // 5.11.15: closed gate is a solid wall for the guy
    this.sng = this.add.graphics().setDepth(-1);   // 5.11.15: optional falling winter snow flecks
    this.cvg = this.add.graphics().setDepth(0);   // 5.11.16: conveyor belts (flush on ground and raised platforms)
    this.conveyors = CONVEYORS.map((cv) => ({ x: cv.x, y: cv.y, w: cv.w, dir: cv.dir < 0 ? -1 : 1, speed: Math.min(Math.abs(cv.speed != null ? cv.speed : C.conveyorSpeed), C.run * 0.75), rect: [cv.x, cv.y, cv.w, C.conveyorH] }));
    this.conveyorT = 0; this.conveyorOn = -1;
    this.swg = this.add.graphics().setDepth(1);   // 5.11.17: floor switches and timed bridges
    this.switches = []; this.bridgeGroup = this.physics.add.staticGroup(); this.switchActivations = 0; this.switchSparkles = [];
    for (const sw of SWITCHES) {
      const bh = C.bridgeH, r = this.add.rectangle(sw.bx + sw.bw / 2, sw.by + bh / 2, sw.bw, bh, 0, 0);
      this.bridgeGroup.add(r); r.body.enable = false;
      this.switches.push({ sx: sw.sx, sy: sw.sy, bx: sw.bx, by: sw.by, bw: sw.bw, bh, swRect: [sw.sx - C.switchW / 2, sw.sy - C.switchH, C.switchW, C.switchH], rect: [sw.bx, sw.by, sw.bw, bh], go: r, open: false, openUntil: -1e9, pressed: false, pressAt: -1e9, activations: 0 });
    }
    this.physics.add.collider(this.guy, this.bridgeGroup);   // 5.11.17: extended timed bridges are solid; retracted bridges are disabled
    this.icg = this.add.graphics().setDepth(0);   // 5.11.18: slippery ice patches (flush on ground and raised platforms)
    this.icePatches = ICE_PATCHES.map((ic) => ({ x: ic.x, y: ic.y, w: ic.w, rect: [ic.x, ic.y, ic.w, C.iceH] }));
    this.iceOn = -1; this.iceSparkles = []; this.lastIceSparkle = -1e9;
    this.bmg = this.add.graphics().setDepth(2);   // 5.11.19: bouncy pinball bumpers
    this.bumpers = BUMPERS.map((bm) => ({ x: bm.x, y: bm.y, r: bm.r || C.bumperR, hitAt: -1e9, balloonHitAt: -1e9, guyHitAt: -1e9, hits: 0 }));
    this.bumperHits = 0; this.bumperBalloonHits = 0; this.bumperGuyHits = 0;
    this.resetPortals();   // 5.11.20
    this.portalWarps = 0; this.portalGuyWarps = 0; this.portalBalloonWarps = 0; this.portalToasts = 0; this.bumperSparkles = [];
    this.ptg = this.add.graphics().setDepth(2);   // 5.11.20: paired teleport portals
    this.portals = PORTALS.map((pt, i) => ({ idx: i, x: pt.x, y: pt.y, groundY: pt.groundY != null ? pt.groundY : G, r: pt.r || C.portalR, pair: pt.pair || 0, mate: pt.mate, flashAt: -1e9, uses: 0 }));
    this.guyPortalUntil = 0; this.balloonPortalUntil = 0; this.portalWarps = 0; this.portalGuyWarps = 0; this.portalBalloonWarps = 0; this.portalToasts = 0; this.lastPortalToast = -1e9; this.portalSparkles = [];
    this.brg = this.add.graphics().setDepth(2);   // 5.11.21: floating boost rings
    this.boostRings = BOOST_RINGS.map((rg, i) => ({ idx: i, x: rg.x, y: rg.y, dir: rg.dir < 0 ? -1 : 1, r: rg.r || C.ringR, cooldownUntil: -1e9, flashAt: -1e9, uses: 0 }));
    this.guyRingBoostUntil = 0; this.guyRingBoostDir = 1; this.balloonRingBoostUntil = 0; this.balloonRingBoostDir = 1; this.ringTriggers = 0; this.ringBalloonTriggers = 0; this.ringGuyTriggers = 0; this.ringBonusTotal = 0; this.ringSparkles = []; this.ringTrail = []; this.lastRingTrail = -1e9;
    this.lgg = this.add.graphics().setDepth(0.8);   // 5.11.22: low-gravity float zones
    this.lowGravZones = LOW_GRAV_ZONES.map((z, i) => ({ idx: i, x: z.x, w: z.w, bottom: z.bottom != null ? z.bottom : G, h: z.h != null ? z.h : C.lowGravH }));
    this.guyLowGravOn = -1; this.balloonLowGravOn = -1; this.lowGravGuyEntries = 0; this.lowGravBalloonEntries = 0; this.lastLowGravChimeAt = -1e9;
    this.mgg = this.add.graphics().setDepth(2);   // 5.11.23: collectible coin magnets and the active field ring
    this.magnets = MAGNETS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.shg = this.add.graphics().setDepth(3);   // 5.11.24: balloon shield orbs, the shield bubble and shield sparkles
    this.shields = SHIELDS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.hgg = this.add.graphics().setDepth(3);   // 5.11.25: time-slow hourglasses, slow-motion glow and sand sparkles
    this.hourglasses = HOURGLASSES.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.slowMoUntil = 0; this.hourglassPickups = 0; this.hourglassSparkles = []; this.slowMoPrevNow = null; this.slowMoWasOn = false;   // 5.11.25
    this.ftg = this.add.graphics().setDepth(3);   // 5.11.26: double-jump feathers, sparkles and air-jump puffs
    this.feathers = FEATHERS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.featherUntil = 0; this.featherPickups = 0; this.airJumpUsed = false; this.airJumps = 0; this.featherSparkles = []; this.featherPuffList = [];   // 5.11.26
    this.dbg = this.add.graphics().setDepth(3);   // 5.11.27: speed-boost dash boots, sparkles and speed streaks
    this.dashBoots = DASH_BOOTS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.dashUntil = 0; this.dashPickups = 0; this.dashSparkles = [];   // 5.11.27
    this.sdg = this.add.graphics().setDepth(3);   // 5.11.28: 2x coin-doubler stars and sparkles
    this.starDoublers = STAR_DOUBLERS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.starUntil = 0; this.starPickups = 0; this.starSparkles = [];   // 5.11.28
    this.pgg = this.add.graphics().setDepth(3);   // 5.11.29: power-tap gloves, sparkles, hand aura and tap bursts
    this.powerGloves = POWER_GLOVES.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.powerGloveUntil = 0; this.powerGlovePickups = 0; this.powerGloveSparkles = []; this.powerGloveBursts = [];   // 5.11.29
    this.fcg = this.add.graphics().setDepth(3);   // 5.11.30: walker-freeze crystals and sparkles
    this.freezeCrystals = FREEZE_CRYSTALS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.freezeUntil = 0; this.freezePickups = 0; this.freezeSparkles = [];   // 5.11.30
    this.tog = this.add.graphics().setDepth(3);   // 5.11.31: balloon tether orbs, energy ribbon and sparkles
    this.tetherOrbs = TETHER_ORBS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.tetherUntil = 0; this.tetherPickups = 0; this.tetherSparkles = [];   // 5.11.31
    this.gbg = this.add.graphics().setDepth(3);   // 5.11.32: giant balloon berries, balloon aura and sparkles
    this.giantBerries = GIANT_BERRIES.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.giantUntil = 0; this.giantPickups = 0; this.giantSparkles = [];   // 5.11.32
    this.hhg = this.add.graphics().setDepth(3);   // 5.11.33: balloon hover halos, hovering halo and sparkles
    this.hoverHalos = HOVER_HALOS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.hoverUntil = 0; this.hoverPickups = 0; this.hoverSparkles = [];   // 5.11.33
    this.tvg = this.add.graphics().setDepth(3);   // 5.11.34: volcanic thermal vents and warm-air shimmer ribbons
    this.thermalVents = THERMAL_VENTS.map((m, i) => ({ idx: i, x: m.x, y: m.y }));
    this.thermalVentT = 0; this.thermalVentOn = -1;   // 5.11.34
    this.currg = this.add.graphics().setDepth(3);   // 5.11.35: aerial coral current rings
    this.currentRings = CURRENT_RINGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, firedAt: -1e9 }));
    this.currentRingBoosts = 0;   // 5.11.35
    this.appleBasketG = this.add.graphics().setDepth(1.5);   // 5.11.36: cradle-and-toss apple baskets (own layer, in front of ground objects, behind the guy at depth 2)
    this.appleBaskets = APPLE_BASKETS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9 }));
    this.appleBasketCatches = 0; this.appleBasketTosses = 0; this.appleBasketHeld = -1; this.appleBasketHeldSince = 0; this.appleBasketHeldHit = -1e9;   // 5.11.36
    this.moonLanternG = this.add.graphics().setDepth(1.5);   // 5.11.37: moon-gravity lanterns (own layer, in front of ground objects, behind the guy at depth 2)
    this.moonLanterns = MOON_LANTERNS.map((m, i) => ({ idx: i, x: m.x, y: m.y, got: false }));
    this.moonUntil = 0; this.moonPickups = 0; this.moonSparkles = [];   // 5.11.37
    this.magicCarpetG = this.add.graphics().setDepth(1.5);   // 5.11.38: hovering oasis carpets (own unique layer, in front of ground objects, behind the guy at depth 2)
    this.magicCarpets = MAGIC_CARPETS.map((m, i) => ({ idx: i, baseX: m.baseX, baseY: m.baseY, phase: m.phase, x: m.baseX, y: m.baseY, cooldownUntil: -1e9, flashUntil: -1e9 }));
    this.magicCarpetBounces = 0;   // 5.11.38
    this.templeGongG = this.add.graphics().setDepth(1.5);   // 5.11.39: temple wind-chime gongs (own unique layer, in front of ground objects, behind the guy at depth 2)
    this.templeGongs = TEMPLE_GONGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, rungAt: -1e9 }));
    this.templeGongRings = 0;   // 5.11.39
    this.fireflyJarG = this.add.graphics().setDepth(1.5);   // 5.11.40: firefly lantern jars and swarm (own unique layer, in front of ground objects, behind the guy at depth 2)
    this.fireflyJars = FIREFLY_JARS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, openedAt: -1e9 }));
    this.fireflyPrevNow = null;   // 5.11.40
    this.pinwheelG = this.add.graphics().setDepth(1.5);   // 5.11.41: windmill breeze pinwheels, background mill sails and breeze streaks (own unique layer, in front of ground objects, behind the guy at depth 2)
    this.pinwheels = PINWHEELS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, spunAt: -1e9, angle: i * 0.7 }));
    this.pinwheelSpins = 0; this.pinwheelTailwindUntil = 0; this.pinwheelPrevNow = null;   // 5.11.41
    this.windmillSails = [];   // 5.11.41: background windmill hubs, sails drawn turning each frame
    this.foundryGearG = this.add.graphics().setDepth(-1.9);   // 5.11.43: giant background brass gears turning slowly behind the Board 38 foundry
    this.buoyBellG = this.add.graphics().setDepth(3.1);   // 5.11.44: harbor buoy bells (own unique layer)
    this.auroraRingG = this.add.graphics().setDepth(3.1);   // 5.11.45: aurora star rings and the aurora trail halo (own unique layer)
    this.dustDevilG = this.add.graphics().setDepth(3.1);   // 5.11.46: canyon dust devils (own unique layer)
    this.pearlClamG = this.add.graphics().setDepth(3.1);   // 5.11.47: abyssal pearl clams and the bubble-cushion aura (own unique layer)
    this.thermalKiteG = this.add.graphics().setDepth(3.1);   // 5.11.48: alpine thermal kites and the glider-float wing-stream ribbons (own unique layer)
    this.anvilSpringG = this.add.graphics().setDepth(3.1);   // 5.11.49: forge anvil springs, shockwave rings and the ember-sprint trail (own unique layer)
    this.vineSlingG = this.add.graphics().setDepth(3.1);   // 5.11.50: canopy vine slings and the emerald canopy-reach leaf-ring (own unique layer)
    this.timeCogG = this.add.graphics().setDepth(3.1);   // 5.11.43: clockwork time cogs (own unique layer)
    this.prismShardG = this.add.graphics().setDepth(3.1);   // 5.11.42: crystal prism shards and the frost shield halo (own unique layer, above the balloon layer so the halo shows)
    this.buoyBells = BUOY_BELLS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 1.7 }));
    this.auroraRings = AURORA_RINGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 1.9 }));
    this.dustDevils = DUST_DEVILS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 2.1 }));
    this.pearlClams = PEARL_CLAMS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 2.1 }));
    this.pearlClamTouches = 0; this.pearlBubbleUntil = 0; this.pearlBonusTotal = 0; this.pearlCushionPuffs = 0;
    this.thermalKites = THERMAL_KITES.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 2.1 }));
    this.thermalKiteTouches = 0; this.thermalGlideUntil = 0;
    this.anvilSprings = ANVIL_SPRINGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 2.1 }));
    this.anvilSpringTouches = 0; this.anvilEmberUntil = 0;
    this.vineSlings = VINE_SLINGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, phase: i * 2.1 }));
    this.vineSlingTouches = 0; this.vineReachUntil = 0;
    this.dustDevilTouches = 0; this.dustDevilJumpUntil = 0;
    this.auroraRingTouches = 0; this.auroraTrailUntil = 0; this.auroraBonusTotal = 0; this.auroraTrailPts = [];
    this.buoyBellTouches = 0; this.buoyBellMagnetUntil = 0;
    this.timeCogs = TIME_COGS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9, angle: i * 0.4 }));
    this.timeCogTouches = 0; this.timeCogSlowUntil = 0; this.foundryGears = [];
    this.prismShards = PRISM_SHARDS.map((m, i) => ({ idx: i, x: m.x, y: m.y, cooldownUntil: -1e9, touchedAt: -1e9 }));
    this.prismTouches = 0; this.prismShieldUntil = 0; this.prismGraceUntil = 0; this.prismSaves = 0; this.prismShieldTotal = C.prismShieldMs;   // 5.11.42
    this.balloonShield = 0; this.shieldGraceUntil = 0; this.shieldPickups = 0; this.shieldSaves = 0; this.shieldSparkles = [];
    this.magnetUntil = 0; this.magnetPickups = 0; this.magnetPulled = 0; this.magnetSparkles = []; this.magnetPrevNow = null;
    this.hazards = HAZARDS.map(([x, top]) => ({ x: x - C.hazardW / 2, y: top - C.hazardH, w: C.hazardW, h: C.hazardH, cx: x, top }));   // hitbox [x, y, w, h] sitting on the surface top   // 5.11.7: crates are solid: he can stand on top and is stopped by the sides (then pushes)
    this.input.on('pointerdown', () => this.unlockAudio());
    this.fx = this.add.graphics().setDepth(4);
    this.hits = 0; this.misses = 0; this.frames = 0; this.facing = 1; this.phase = 0; this.swingAt = -1e9; this.lastGround = 0; this.pitFalls = 0; this.run = 1; this.dist = 0; this.ending = false; this.cleared = false; this.flagDrop = 0; this.loadWins(); this.msg = null; try { this.best = +localStorage.getItem(BD.keys.best) || 0; } catch (e) { this.best = 0; } this.pose = null; this.pops = [];
    const cam = this.cameras.main; cam.setBounds(0, 0, LW, C.worldH); cam.startFollow(this.guy, true, 0.15, 0.15);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D', up: 'UP', w: 'W', space: 'SPACE' });
    this.fit(); this.scale.on('resize', () => this.fit());
    this.bindTouch();
    this.spawn();
    this.runStartAt = this.time.now;   // 5.11.5: clear-time clock
  }
  // 5.11.1: the game's established touch controls (main.js bindInput), copied: hold / drag a finger = run toward it; a quick tap = side hop in his running (or last facing) direction; a tap during a hop = air nudge toward that half.
  bindTouch() {
    this.presses = new Map(); this.steer = { id: null, sx: 0 }; this.runDir = 0; this.lastFacing = 1; this.hopping = false; this.hopVx = 0;
    const st = () => getSettings();
    this.input.on('pointerdown', (p) => { this.presses.set(p.id, { x: p.x, y: p.y, lastX: p.x, t: this.time.now }); });
    this.input.on('pointermove', (p) => {
      if (p.id === this.steer.id) { this.steer.sx = p.x; return; }
      const pr = this.presses.get(p.id); if (!pr) return;
      pr.lastX = p.x;
      if (Math.hypot(p.x - pr.x, p.y - pr.y) >= st().tapPx) this.promotePress(p.id);
    });
    const release = (p) => {
      const pr = this.presses.get(p.id);
      if (pr) {
        this.presses.delete(p.id);
        const ms = this.time.now - pr.t, moved = Math.hypot(p.x - pr.x, p.y - pr.y), s = st();
        if (ms < s.tapMs && moved < s.tapPx) {
          const half = pr.x < this.scale.width / 2 ? -1 : 1;
          if (!this.onGround() && this.canAirJump()) { this.hop(this.runDir || this.lastFacing); return; }   // 5.11.26: a tap in the air uses the feather air jump
          if (this.hopping && s.airSteer > 0) { this.hopVx = half > 0 ? Math.max(this.hopVx, Math.min(this.hopVx + AIR_NUDGE, C.run)) : Math.min(this.hopVx, Math.max(this.hopVx - AIR_NUDGE, -C.run)); this.guy.body.setVelocityX(this.hopVx); return; }
          this.hop(this.runDir || this.lastFacing);
        }
        return;
      }
      if (p.id === this.steer.id) this.steer.id = null;
    };
    this.input.on('pointerup', release); this.input.on('pointerupoutside', release);
    this.input.keyboard.on('keydown', (e) => { if (['Space', 'ArrowUp', 'KeyW'].includes(e.code) && !e.repeat) this.hop(this.runDir || this.lastFacing); });   // 5.11.26: W also hops
  }
  promotePress(id) {
    const pr = this.presses.get(id); if (!pr) return;
    this.presses.delete(id);
    if (this.steer.id !== null) return;
    this.steer.id = id; this.steer.sx = pr.lastX;
  }
  hop(dir) {   // side hop: reaches hop height, carries hopDistance sideways (straight up when standing still)
    const s = getSettings(), gb = this.guy.body;
    if (!this.onGround()) return this.airJump();   // 5.11.26: feather air jump (false when no air jump is available)
    if (this.hopping) return false;
    const G = C.gravity, h = C.hopHeight, vy = Math.sqrt(2 * G * h) * (this.moonActive(this.time.now) ? C.moonLanternJumpMul : 1) * (this.dustDevilJumpActive(this.time.now) ? C.dustDevilJumpMul : 1), flight = (2 * vy) / G;   // 5.11.37: Moon Gravity makes his jump floatier
    const moving = Math.abs(gb.velocity.x) > 16;
    const onIce = this.iceAt(gb.center.x, gb.bottom);
    const baseHopVx = moving ? (dir < 0 ? -1 : 1) * s.hopDistance / flight : 0;
    this.hopVx = (onIce && Math.abs(gb.velocity.x) > Math.abs(baseHopVx)) ? gb.velocity.x : baseHopVx;
    gb.setVelocity(this.hopVx, -vy);
    this.hopping = true; this.hopAt = this.time.now;
    return true;
  }
  fit() {
    const cam = this.cameras.main, W = this.scale.width, Hh = this.scale.height;
    const z = Math.min(W / C.viewW, Hh / C.worldH); cam.setZoom(z);
    this.sky.clear().fillStyle(COLORS.sky, 1).fillRect(-2000, -2000, LW + 4000, C.worldH + 2000);
    if (BD.stars && C.board4Stars > 0) {   // 5.11.9: fixed star field on Board 4 (seeded, same every load)
      let seed = 9119; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const n = Math.round(C.board4Stars * LW / C.viewW);
      for (let i = 0; i < n; i++) { const x = rnd() * LW, y = rnd() * (G - 120), rr = 0.8 + rnd() * 1.4; this.sky.fillStyle(0xffffff, 0.35 + rnd() * 0.55).fillCircle(x, y, rr); }
    }
    if (BD.temple) {   // 5.11.19: Board 14 cloud temple / sky ruins: bright sunlit azure sky, layered cumulus clouds, distant floating stone columns and arches (seeded, same every load)
      this.sky.fillStyle(C.board14SkyTop, 0.42).fillRect(-2000, -2000, LW + 4000, 2170);
      this.sky.fillStyle(0xbfe7ff, 0.32).fillRect(-2000, G - 135, LW + 4000, 135);
      let seed = 5119; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // soft sunbeams and distant floating stone temple ruins (columns + arch lintels)
      const nr = Math.round(C.board14Ruins * LW / C.viewW);
      for (let i = 0; i < nr; i++) {
        const rx = (i + 0.38) * LW / Math.max(1, nr) + (rnd() - 0.5) * 44;
        const ry = 215 + rnd() * 95, rw = 74 + rnd() * 34, rh = 58 + rnd() * 36;
        // floating island base under temple ruin
        this.sky.fillStyle(C.board14RuinShade, 0.52).fillPoints([
          { x: rx - rw * 0.56, y: ry + rh }, { x: rx + rw * 0.56, y: ry + rh },
          { x: rx + rw * 0.28, y: ry + rh + 26 }, { x: rx - rw * 0.22, y: ry + rh + 22 },
        ], true);
        // twin stone columns + broken pediment / arch lintel
        this.sky.fillStyle(C.board14Ruin, 0.62).fillRect(rx - rw * 0.48, ry + rh - 6, rw * 0.96, 8);
        this.sky.fillStyle(C.board14Ruin, 0.58).fillRect(rx - rw * 0.36, ry + 10, 12, rh - 14);
        this.sky.fillStyle(C.board14Ruin, 0.58).fillRect(rx + rw * 0.36 - 12, ry + 10, 12, rh - 14);
        this.sky.fillStyle(C.board14RuinShade, 0.42).fillRect(rx - rw * 0.36 + 7, ry + 12, 3, rh - 18);
        this.sky.fillStyle(C.board14RuinShade, 0.42).fillRect(rx + rw * 0.36 - 5, ry + 12, 3, rh - 18);
        this.sky.fillStyle(C.board14Ruin, 0.66).fillRect(rx - rw * 0.46, ry + 2, rw * 0.92, 10);
        this.sky.fillStyle(C.board14Ruin, 0.55).fillTriangle(rx - rw * 0.44, ry + 2, rx + rw * 0.44, ry + 2, rx, ry - 14);
      }
      // layered sunlit cumulus clouds across upper and lower sky
      const nc = Math.round(7 * LW / C.viewW);
      for (let i = 0; i < nc; i++) {
        const cx = (i + 0.25) * LW / Math.max(1, nc) + (rnd() - 0.5) * 48;
        const cy = (i % 2 === 0 ? 78 : 148) + rnd() * 44;
        const cw = 68 + rnd() * 48;
        this.sky.fillStyle(C.board14CloudShade, 0.68).fillEllipse(cx, cy + 8, cw, 28);
        this.sky.fillStyle(C.board14Cloud, 0.88).fillCircle(cx - cw * 0.28, cy + 2, 18 + rnd() * 6);
        this.sky.fillStyle(C.board14Cloud, 0.92).fillCircle(cx, cy - 6, 23 + rnd() * 7);
        this.sky.fillStyle(C.board14Cloud, 0.88).fillCircle(cx + cw * 0.28, cy + 2, 17 + rnd() * 6);
      }
    }
    if (BD.rainforestCanopy) {   // 5.11.50: Board 45 emerald rainforest canopy: sunlit emerald-and-golden-mist jungle canopy sky with shafts of dappled sunlight, towering kapok tree trunks with layered lush broad-leaf canopy silhouettes, hanging liana vines and bright tropical orchid blossoms along the ridge, rich mossy rainforest floor with vibrant fern-and-vine trim (My World: painted jungle board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board45MySkyTop : C.board45SkyTop, low = my ? C.board45MySkyLow : C.board45SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const f = Math.pow(i / (bands - 1), 1.5);   // emerald stays rich up high, golden mist builds toward the horizon
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), 100, Math.round(f * 100));
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 30 + i * (horizon - 30) / bands, LW + 4000, (horizon - 30) / bands + 1);
      }
      // shafts of dappled sunlight slanting down through gaps in the canopy
      for (let x = -120, k = 0; x < LW + 300; x += 190, k++) {
        const w = 26 + (k % 3) * 12, lean = 60 + (k % 2) * 25;
        this.sky.fillStyle(C.board45SunShaft, 0.13 + (k % 2) * 0.05).fillPoints([{ x: x, y: 30 }, { x: x + w, y: 30 }, { x: x + w + lean, y: horizon + 10 }, { x: x + lean - 10, y: horizon + 10 }], true);
      }
      // golden mist drifting low between the trunks
      for (let x = -60, k = 0; x < LW + 300; x += 160, k++) {
        this.sky.fillStyle(C.board45SkyLow, 0.22 + (k % 3) * 0.04).fillEllipse(x, horizon - 26 - (k % 2) * 18, 230, 40);
      }
      // distant hazy canopy layer
      for (let x = -200, k = 0; x < LW + 400; x += 44, k++) {
        this.sky.fillStyle(C.board45FarCanopy, 0.55).fillCircle(x, horizon - 110 - (k % 3) * 14, 40 + (k % 4) * 7);
      }
      // towering kapok tree trunks with buttress roots
      for (let x = -40, k = 0; x < LW + 300; x += 230, k++) {
        const w = 30 + (k % 3) * 8, t = 40 + (k % 2) * 20, base = horizon + 10;
        this.sky.fillStyle(C.board45Kapok, 1).fillPoints([{ x: x - w * 0.55, y: t }, { x: x + w * 0.55, y: t }, { x: x + w * 0.62, y: base - 30 }, { x: x + w * 0.5, y: base }, { x: x - w * 0.5, y: base }, { x: x - w * 0.62, y: base - 30 }], true);
        this.sky.fillStyle(C.board45KapokLight, 0.7).fillRect(x - w * 0.3, t + 6, w * 0.18, base - t - 12);
        this.sky.fillStyle(C.board45KapokDark, 0.9).fillTriangle(x - w * 0.55, base, x - w * 1.25, base, x - w * 0.5, base - 46);   // buttress roots
        this.sky.fillStyle(C.board45KapokDark, 0.9).fillTriangle(x + w * 0.55, base, x + w * 1.25, base, x + w * 0.5, base - 46);
        for (let b = 0; b < 4; b++) { this.sky.lineStyle(1, C.board45KapokDark, 0.5); this.sky.beginPath(); this.sky.moveTo(x - w * 0.4, t + 30 + b * 52); this.sky.lineTo(x + w * 0.35, t + 36 + b * 52); this.sky.strokePath(); }
      }
      // layered lush broad-leaf canopy silhouettes crowning the trunks
      const leafClump = (cx, cy, r, col, a) => {
        this.sky.fillStyle(col, a);
        this.sky.fillEllipse(cx, cy, r * 2.2, r * 1.1);
        this.sky.fillEllipse(cx - r * 0.8, cy + r * 0.25, r * 1.2, r * 0.7);
        this.sky.fillEllipse(cx + r * 0.85, cy + r * 0.2, r * 1.3, r * 0.75);
        this.sky.fillEllipse(cx + r * 0.1, cy - r * 0.4, r * 1.4, r * 0.8);
      };
      for (let x = -60, k = 0; x < LW + 300; x += 115, k++) leafClump(x, 52 + (k % 3) * 16, 58 + (k % 2) * 12, C.board45CanopyDark, 0.95);
      for (let x = -10, k = 0; x < LW + 300; x += 115, k++) leafClump(x, 84 + (k % 2) * 14, 48 + (k % 3) * 8, C.board45CanopyMid, 0.95);
      for (let x = -40, k = 0; x < LW + 300; x += 76, k++) leafClump(x, 36 + (k % 4) * 9, 30 + (k % 3) * 6, C.board45CanopyLight, 0.85);
      // hanging liana vines dropping from the canopy
      for (let x = 20, k = 0; x < LW + 300; x += 68, k++) {
        const len = 60 + ((k * 37) % 120), sway = ((k % 3) - 1) * 10;
        this.sky.lineStyle(2, C.board45Liana, 0.85); this.sky.beginPath(); this.sky.moveTo(x, 70);
        this.sky.lineTo(x + sway * 0.5, 70 + len * 0.5); this.sky.lineTo(x + sway, 70 + len); this.sky.strokePath();
        for (let j = 1; j <= 3; j++) { const ly = 70 + len * j / 4; this.sky.fillStyle(C.board45CanopyLight, 0.8).fillEllipse(x + sway * j / 4 + (j % 2 ? 5 : -5), ly, 9, 4); }
      }
      // lush ridge undergrowth with bright tropical orchid blossoms
      this.sky.fillStyle(C.board45CanopyDark, 1).fillRect(-2000, horizon + 4, LW + 4000, G - 24 - horizon - 4);
      for (let x = -20, k = 0; x < LW + 300; x += 30, k++) {
        const h = 10 + ((k * 5) % 4) * 5;
        this.sky.fillStyle(k % 2 ? C.board45CanopyMid : C.board45CanopyDark, 1).fillEllipse(x + 15, horizon + 6 - h * 0.3, 40, h + 14);
      }
      for (let x = 12, k = 0; x < LW + 300; x += 52, k++) {   // orchid blossoms: five petals around a gold center
        const oy = horizon + 2 - (k % 3) * 4;
        for (let p = 0; p < 5; p++) { const ang = -Math.PI / 2 + p * Math.PI * 2 / 5; this.sky.fillStyle(C.board45Orchid, 0.95).fillEllipse(x + Math.cos(ang) * 4, oy + Math.sin(ang) * 4, 5.5, 3.6); }
        this.sky.fillStyle(C.board45OrchidCore, 1).fillCircle(x, oy, 1.8);
      }
      // rich mossy rainforest floor with vibrant fern-and-vine trim
      this.sky.fillStyle(C.board45Floor, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      this.sky.fillStyle(C.board45TrimVine, C.board45TrimAlpha).fillRect(-2000, G - 23.5, LW + 4000, 3);
      for (let x = -20, k = 0; x < LW + 200; x += 18, k++) {   // fern fronds fanning up from the trim
        const bx = x, by = G - 21;
        for (const d of [-1, 0, 1]) {
          this.sky.lineStyle(1.4, C.board45Fern, 0.9); this.sky.beginPath(); this.sky.moveTo(bx, by); this.sky.lineTo(bx + d * 6, by - 8 - (d === 0 ? 3 : 0) - (k % 2) * 2); this.sky.strokePath();
        }
      }
      for (let x = -30, k = 0; x < LW + 200; x += 40, k++) {   // creeping vines along the floor
        this.sky.lineStyle(1.4, C.board45Liana, 0.8); this.sky.beginPath(); this.sky.moveTo(x, G - 12); this.sky.lineTo(x + 14, G - 9 - (k % 2) * 3); this.sky.lineTo(x + 28, G - 12); this.sky.strokePath();
      }
      for (let x = -30, k = 0; x < LW + 200; x += 15, k++) {   // mossy floor patches
        this.sky.fillStyle(C.board45FloorDark, 0.7).fillEllipse(x, G - 5 + (k % 3) * 2, 7 + (k % 2) * 2, 3);
      }
      return;
    }
    if (BD.obsidianForge) {   // 5.11.49: Board 44 volcanic obsidian forge: smoldering deep-charcoal to molten-crimson-amber sky with rising glowing ember specks, jagged obsidian basalt spires and forge chimney silhouettes with glowing magma veins, dark volcanic-stone ground with a bright molten-orange lava-seam trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board44MySkyTop : C.board44SkyTop, low = my ? C.board44MySkyLow : C.board44SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const f = Math.pow(i / (bands - 1), 1.7);   // charcoal stays deep up high, glow builds toward the horizon
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), 100, Math.round(f * 100));
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 30 + i * (horizon - 30) / bands, LW + 4000, (horizon - 30) / bands + 1);
      }
      // smoky ember haze drifting low over the forge
      for (let x = -60, k = 0; x < LW + 300; x += 170, k++) {
        this.sky.fillStyle(C.board44Haze, 0.10 + (k % 3) * 0.03).fillEllipse(x, horizon - 40 - (k % 2) * 22, 220, 46);
      }
      // rising glowing ember specks scattered through the sky
      for (let i = 0; i < Math.ceil(LW / 26); i++) {
        const ex = -40 + ((i * 97.3) % (LW + 300)), ey = 20 + ((i * 61.7) % (horizon - 30)), rr = 1 + (i % 3) * 0.6;
        this.sky.fillStyle(C.board44Ember, 0.18).fillCircle(ex, ey, rr * 2.4);
        this.sky.fillStyle(i % 4 === 0 ? C.board44EmberHot : C.board44Ember, 0.85).fillCircle(ex, ey, rr);
        if (i % 3 === 0) { this.sky.lineStyle(1, C.board44Ember, 0.35); this.sky.beginPath(); this.sky.moveTo(ex, ey + rr + 1); this.sky.lineTo(ex + 0.5, ey + rr + 7 + (i % 4) * 2); this.sky.strokePath(); }   // short rising streak under some embers
      }
      // distant hazy obsidian spires
      for (let x = -80, k = 0; x < LW + 300; x += 140, k++) {
        const base = horizon - 2, h = 110 + (k % 4) * 22, w = 110 + (k % 2) * 26;
        this.sky.fillStyle(C.board44SpireFar, 0.7).fillPoints([{ x: x, y: base }, { x: x + w * 0.28, y: base - h * 0.55 }, { x: x + w * 0.36, y: base - h * 0.42 }, { x: x + w * 0.52, y: base - h }, { x: x + w * 0.66, y: base - h * 0.48 }, { x: x + w * 0.78, y: base - h * 0.62 }, { x: x + w, y: base }], true);
      }
      // jagged obsidian basalt spires with glowing magma veins
      const spire = (px, base, h, w, k) => {
        const g = this.sky, apex = px + w * 0.48;
        g.fillStyle(C.board44Spire, 1).fillPoints([{ x: px, y: base }, { x: px + w * 0.16, y: base - h * 0.38 }, { x: px + w * 0.24, y: base - h * 0.3 }, { x: px + w * 0.36, y: base - h * 0.7 }, { x: apex, y: base - h }, { x: px + w * 0.6, y: base - h * 0.62 }, { x: px + w * 0.68, y: base - h * 0.74 }, { x: px + w * 0.82, y: base - h * 0.34 }, { x: px + w * 0.9, y: base - h * 0.42 }, { x: px + w, y: base }], true);
        g.fillStyle(C.board44SpireLight, 0.8).fillPoints([{ x: apex, y: base - h }, { x: px + w * 0.6, y: base - h * 0.62 }, { x: px + w * 0.56, y: base - h * 0.3 }, { x: px + w * 0.5, y: base }], true);
        // glowing magma veins cracking down the spire
        g.lineStyle(2.4, C.board44Magma, 0.9); g.beginPath();
        g.moveTo(apex, base - h + 6); g.lineTo(apex - w * 0.04, base - h * 0.7); g.lineTo(apex + w * 0.05, base - h * 0.52); g.lineTo(apex - w * 0.02, base - h * 0.3); g.lineTo(apex + w * 0.03, base - 4); g.strokePath();
        g.lineStyle(1.6, C.board44Magma, 0.8); g.beginPath(); g.moveTo(apex + w * 0.05, base - h * 0.52); g.lineTo(apex + w * 0.18, base - h * 0.36); g.lineTo(apex + w * 0.16, base - h * 0.18); g.strokePath();
        g.lineStyle(1, C.board44MagmaHot, 0.9); g.beginPath(); g.moveTo(apex, base - h + 8); g.lineTo(apex - w * 0.03, base - h * 0.72); g.strokePath();
      };
      for (let x = -50, k = 0; x < LW + 300; x += 250, k++) spire(x, horizon + 8, 180 + (k % 3) * 30, 200 + (k % 2) * 36, k);
      // forge chimney silhouettes with glowing magma mouths and curling smoke
      for (let x = 90, k = 0; x < LW + 300; x += 250, k++) {
        const base = horizon + 8, h = 120 + (k % 2) * 26, w = 30;
        this.sky.fillStyle(C.board44Chimney, 1).fillPoints([{ x: x - w * 0.62, y: base }, { x: x - w * 0.5, y: base - h }, { x: x + w * 0.5, y: base - h }, { x: x + w * 0.62, y: base }], true);
        this.sky.fillStyle(C.board44Chimney, 1).fillRect(x - w * 0.62, base - h - 5, w * 1.24, 6);
        this.sky.fillStyle(C.board44Magma, 0.95).fillEllipse(x, base - h - 5, w * 0.9, 5);
        this.sky.fillStyle(C.board44MagmaHot, 0.9).fillEllipse(x, base - h - 5, w * 0.45, 2.6);
        for (let b = 0; b < 3; b++) {   // brick bands and a magma crack
          this.sky.lineStyle(1, C.board44SpireLight, 0.7); this.sky.beginPath(); this.sky.moveTo(x - w * 0.56, base - 18 - b * 26); this.sky.lineTo(x + w * 0.56, base - 18 - b * 26); this.sky.strokePath();
        }
        this.sky.lineStyle(1.8, C.board44Magma, 0.85); this.sky.beginPath(); this.sky.moveTo(x - 3, base - h + 10); this.sky.lineTo(x + 2, base - h * 0.66); this.sky.lineTo(x - 2, base - h * 0.4); this.sky.lineTo(x + 3, base - 6); this.sky.strokePath();
        for (let s = 0; s < 3; s++) {   // smoke puffs rising from the chimney mouth
          const sy = base - h - 16 - s * 17, sx = x + Math.sin(s * 1.7 + k) * 9;
          this.sky.fillStyle(C.board44Smoke, 0.55 - s * 0.13).fillCircle(sx, sy, 8 + s * 4);
        }
      }
      // dark volcanic ridge silhouette along the horizon
      this.sky.fillStyle(C.board44Ridge, 1).fillRect(-2000, horizon + 4, LW + 4000, G - 24 - horizon - 4);
      for (let x = -20, k = 0; x < LW + 300; x += 34, k++) {
        const h = 8 + ((k * 5) % 4) * 4;
        this.sky.fillStyle(C.board44Ridge, 1).fillTriangle(x, horizon + 5, x + 17, horizon + 5 - h, x + 34, horizon + 5);
      }
      for (let x = 10, k = 0; x < LW + 300; x += 58, k++) {   // faint magma glow cracks along the ridge
        this.sky.lineStyle(1.4, C.board44Magma, 0.6); this.sky.beginPath(); this.sky.moveTo(x, horizon + 8); this.sky.lineTo(x + 6, horizon + 13 + (k % 3)); this.sky.lineTo(x + 3, horizon + 20); this.sky.strokePath();
      }
      // dark volcanic-stone ground with a bright molten-orange lava-seam trim
      this.sky.fillStyle(C.board44Stone, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      this.sky.fillStyle(C.board44Lava, 0.22).fillRect(-2000, G - 25, LW + 4000, 6);
      this.sky.fillStyle(C.board44Lava, C.board44TrimAlpha).fillRect(-2000, G - 23.5, LW + 4000, 3);
      this.sky.fillStyle(C.board44LavaHot, 0.85).fillRect(-2000, G - 22.8, LW + 4000, 1.2);
      for (let x = -20, k = 0; x < LW + 200; x += 22, k++) {   // jagged lava-seam branches dipping into the stone
        const d = 5 + (k % 3) * 2;
        this.sky.lineStyle(1.6, C.board44Lava, 0.85); this.sky.beginPath(); this.sky.moveTo(x, G - 21); this.sky.lineTo(x + 4, G - 21 + d * 0.5); this.sky.lineTo(x + 2, G - 21 + d); this.sky.strokePath();
      }
      for (let x = -30, k = 0; x < LW + 200; x += 15, k++) {   // volcanic-stone pebbles and cracks
        this.sky.fillStyle(C.board44StoneDark, 0.8).fillEllipse(x, G - 9 + (k % 3) * 3, 6 + (k % 2) * 2, 3);
        this.sky.fillStyle(C.board44SpireLight, 0.45).fillEllipse(x + 7, G - 13 + (k % 2) * 4, 3, 1.6);
      }
      return;
    }
    if (BD.alpineRidge) {   // 5.11.48: Board 43 sunlit alpine glider ridge: crisp cobalt-to-ice-blue sunlit mountain sky with soft sunlit ridge clouds, towering snow-capped jagged alpine peaks in layered slate-blue and crisp white, dark emerald pine-tree ridge silhouettes, lush alpine-meadow ground with granite-cobble and wildflower-speckled trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board43MySkyTop : C.board43SkyTop, low = my ? C.board43MySkyLow : C.board43SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 14, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (horizon - 40) / bands, LW + 4000, (horizon - 40) / bands + 1);
      }
      // soft sun glow high in the sky
      for (let x = 150; x < LW + 300; x += 900) {
        this.sky.fillStyle(C.board43Sun, 0.18).fillCircle(x, 96, 62);
        this.sky.fillStyle(C.board43Sun, 0.35).fillCircle(x, 96, 42);
        this.sky.fillStyle(0xfffbe6, 0.95).fillCircle(x, 96, 26);
      }
      // soft sunlit ridge clouds
      for (let x = -30, k = 0; x < LW + 300; x += 210, k++) {
        const cy = 130 + ((k * 53) % 110), w = 46 + (k % 3) * 14;
        this.sky.fillStyle(C.board43CloudShade, 0.7).fillEllipse(x + 2, cy + 5, w * 2.1, 20);
        this.sky.fillStyle(C.board43Cloud, 0.92).fillEllipse(x, cy, w * 2, 22);
        this.sky.fillStyle(C.board43Cloud, 0.92).fillCircle(x - w * 0.35, cy - 9, 15 + (k % 2) * 3);
        this.sky.fillStyle(C.board43Cloud, 0.92).fillCircle(x + w * 0.3, cy - 12, 18);
      }
      // distant hazy peaks
      for (let x = -80, k = 0; x < LW + 300; x += 150, k++) {
        const base = horizon - 4, h = 120 + (k % 3) * 26, w = 120 + (k % 2) * 30;
        this.sky.fillStyle(C.board43PeakFar, 0.55).fillPoints([{ x: x, y: base }, { x: x + w * 0.3, y: base - h * 0.62 }, { x: x + w * 0.42, y: base - h * 0.5 }, { x: x + w * 0.55, y: base - h }, { x: x + w * 0.72, y: base - h * 0.55 }, { x: x + w, y: base }], true);
      }
      // towering snow-capped jagged alpine peaks in layered slate-blue and crisp white
      const peak = (px, base, h, w, k) => {
        const g = this.sky, apex = px + w * 0.5;
        g.fillStyle(C.board43Peak, 1).fillPoints([{ x: px, y: base }, { x: px + w * 0.22, y: base - h * 0.45 }, { x: px + w * 0.3, y: base - h * 0.38 }, { x: apex, y: base - h }, { x: px + w * 0.7, y: base - h * 0.5 }, { x: px + w * 0.8, y: base - h * 0.58 }, { x: px + w, y: base }], true);
        g.fillStyle(C.board43PeakLight, 0.85).fillPoints([{ x: apex, y: base - h }, { x: px + w, y: base }, { x: px + w * 0.62, y: base }], true);
        const sn = h * 0.34;   // snow cap with a jagged lower edge
        g.fillStyle(C.board43Snow, 1).fillPoints([{ x: apex, y: base - h }, { x: apex + sn * 0.62, y: base - h + sn }, { x: apex + sn * 0.34, y: base - h + sn * 0.72 }, { x: apex + sn * 0.08, y: base - h + sn * 1.05 }, { x: apex - sn * 0.2, y: base - h + sn * 0.7 }, { x: apex - sn * 0.5, y: base - h + sn * 0.95 }], true);
        g.fillStyle(C.board43SnowShade, 0.8).fillPoints([{ x: apex, y: base - h }, { x: apex + sn * 0.62, y: base - h + sn }, { x: apex + sn * 0.34, y: base - h + sn * 0.72 }, { x: apex + sn * 0.12, y: base - h + sn * 0.5 }], true);
      };
      for (let x = -60, k = 0; x < LW + 300; x += 230, k++) peak(x, horizon + 6, 190 + (k % 3) * 34, 250 + (k % 2) * 40, k);
      // dark emerald pine-tree ridge silhouettes
      this.sky.fillStyle(C.board43Pine, 1).fillRect(-2000, horizon - 2, LW + 4000, G - 24 - horizon + 2);
      for (let x = -20, k = 0; x < LW + 300; x += 24, k++) {
        const h = 44 + ((k * 7) % 4) * 9, base = horizon + 2, w = 11 + (k % 3) * 2;
        for (let t = 0; t < 3; t++) {
          const ty = base - h + t * h * 0.28, tw = w * (0.55 + t * 0.25);
          this.sky.fillStyle(t === 0 ? C.board43PineLight : C.board43Pine, 1).fillTriangle(x, ty, x - tw, ty + h * 0.36, x + tw, ty + h * 0.36);
        }
        this.sky.fillStyle(C.board43Pine, 1).fillRect(x - 1.5, base - 4, 3, 6);
      }
      // lush alpine-meadow ground with granite-cobble and wildflower-speckled trim
      this.sky.fillStyle(C.board43Meadow, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      for (let x = -40, k = 0; x < LW + 200; x += 18, k++) {   // grass tufts
        this.sky.lineStyle(1.4, C.board43MeadowDark, 0.7); this.sky.beginPath(); this.sky.moveTo(x, G - 2); this.sky.lineTo(x + (k % 2 ? 2 : -2), G - 9 - (k % 3)); this.sky.strokePath();
      }
      this.sky.fillStyle(C.board43MeadowDark, 0.6).fillRect(-2000, G - 25, LW + 4000, 1.5);
      for (let x = -20, k = 0; x < LW + 200; x += 16, k++) {   // granite cobbles along the trim
        this.sky.fillStyle(C.board43Cobble, C.board43TrimAlpha).fillEllipse(x, G - 21.5, 9 + (k % 3), 5.5);
        this.sky.fillStyle(C.board43CobbleLight, 0.8).fillEllipse(x - 1, G - 22.5, 4, 2);
      }
      for (let x = -10, k = 0; x < LW + 200; x += 27, k++) {   // wildflower speckles among the cobbles
        const col = k % 3 === 0 ? C.board43FlowerA : k % 3 === 1 ? C.board43FlowerB : C.board43FlowerC;
        this.sky.fillStyle(col, 0.95).fillCircle(x + 6, G - 14 + (k % 2) * 3, 2.1);
        this.sky.fillStyle(C.board43FlowerA, 0.9).fillCircle(x + 6, G - 14 + (k % 2) * 3, 0.8);
      }
      return;
    }
    if (BD.coralTrench) {   // 5.11.47: Board 42 bioluminescent coral trench: deep midnight-indigo to glowing cyan-teal ocean trench backdrop with drifting bioluminescent plankton motes, towering neon-magenta and aqua coral fan silhouettes, glowing sea-anemone fronds along the ridge, dark basalt-reef ground with a shimmering turquoise bioluminescent coral trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board42MySkyTop : C.board42SkyTop, low = my ? C.board42MySkyLow : C.board42SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 14, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board42SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board42SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (horizon - 40) / bands, LW + 4000, (horizon - 40) / bands + 1);
      }
      // faint light shafts filtering down from the surface
      for (let x = 60; x < LW + 300; x += 260) {
        this.sky.fillStyle(C.board42PlanktonA, 0.05).fillPoints([{ x: x, y: 40 }, { x: x + 34, y: 40 }, { x: x + 110, y: horizon }, { x: x + 40, y: horizon }], true);
      }
      // drifting bioluminescent plankton motes
      for (let k = 0, x = -20; x < LW + 300; x += 23, k++) {
        const y = 50 + ((k * 67) % (horizon - 60));
        const col = k % 3 === 0 ? C.board42PlanktonB : C.board42PlanktonA;
        this.sky.fillStyle(col, 0.12).fillCircle(x + (k % 5) * 3, y, 4 + (k % 3));
        this.sky.fillStyle(col, 0.85).fillCircle(x + (k % 5) * 3, y, 1.2 + (k % 2) * 0.6);
      }
      // distant hazy coral silhouettes
      for (let x = -40, k = 0; x < LW + 300; x += 120, k++) {
        const base = horizon - 6, h = 40 + (k % 4) * 14;
        this.sky.fillStyle(C.board42CoralFar, 0.6).fillPoints([{ x: x, y: base }, { x: x + 10, y: base - h * 0.7 }, { x: x + 26, y: base - h }, { x: x + 42, y: base - h * 0.7 }, { x: x + 52, y: base }], true);
      }
      // trench ridge
      this.sky.fillStyle(C.board42Ridge, 0.9).fillRect(-2000, horizon - 8, LW + 4000, 14);
      // towering neon-magenta and aqua coral fan silhouettes
      const fan = (fx, base, h, w, col, tip, a) => {
        const g = this.sky;
        g.fillStyle(col, a).fillRect(fx - 3, base - h * 0.35, 6, h * 0.35);   // stalk
        const rays = 9;
        for (let r = 0; r < rays; r++) {
          const ang = -Math.PI + (r + 0.5) * Math.PI / rays;
          const rr = h * (0.62 + 0.12 * Math.sin(r * 2.1));
          const cx = fx + Math.cos(ang) * rr * (w / h), cy = base - h * 0.32 + Math.sin(ang) * rr;
          g.fillStyle(col, a).fillPoints([{ x: fx - 2.5, y: base - h * 0.3 }, { x: cx - 3, y: cy + 2 }, { x: cx + 3, y: cy + 2 }, { x: fx + 2.5, y: base - h * 0.3 }], true);
          g.fillStyle(tip, a).fillCircle(cx, cy, 3.2);
        }
        g.lineStyle(1.6, tip, 0.55 * a);
        g.beginPath(); g.arc(fx, base - h * 0.32, h * 0.42, Math.PI * 1.12, Math.PI * 1.88, false); g.strokePath();
      };
      for (let x = 30, k = 0; x < LW + 300; x += 170, k++) {
        const mag = k % 2 === 0;
        fan(x + (k % 3) * 12, horizon + 4, 110 + (k % 3) * 22, 90 + (k % 2) * 16, mag ? C.board42CoralMagenta : C.board42CoralAqua, mag ? C.board42CoralMagentaLight : C.board42CoralAquaLight, 0.95);
        fan(x + 86, horizon + 4, 64 + (k % 2) * 16, 58, mag ? C.board42CoralAqua : C.board42CoralMagenta, mag ? C.board42CoralAquaLight : C.board42CoralMagentaLight, 0.85);
      }
      // glowing sea-anemone fronds along the ridge
      for (let x = 10, k = 0; x < LW + 300; x += 46, k++) {
        const base = horizon + 4, n = 5 + (k % 3);
        this.sky.fillStyle(C.board42Anemone, 0.55).fillEllipse(x, base - 3, 22, 9);
        for (let f = 0; f < n; f++) {
          const t = (f / (n - 1) - 0.5), lean = t * 16 + ((k % 2) ? 2 : -2), h = 16 + ((f + k) % 3) * 5;
          this.sky.lineStyle(2, C.board42Anemone, 0.9);
          this.sky.beginPath(); this.sky.moveTo(x + t * 14, base - 2); this.sky.lineTo(x + t * 14 + lean, base - h); this.sky.strokePath();
          this.sky.fillStyle(C.board42AnemoneTip, 0.95).fillCircle(x + t * 14 + lean, base - h, 1.8);
        }
      }
      // dark basalt-reef ground with a shimmering turquoise bioluminescent coral trim
      this.sky.fillStyle(C.board42Basalt, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      for (let x = -40, k = 0; x < LW + 200; x += 26, k++) {   // basalt facets and flecks
        this.sky.fillStyle(C.board42BasaltLight, 0.55).fillPoints([{ x: x, y: G - 18 }, { x: x + 9, y: G - 21 }, { x: x + 17, y: G - 15 }, { x: x + 8, y: G - 9 }], true);
        this.sky.fillStyle(C.board42BasaltLight, 0.4).fillRect(x + 3, G - 6 + (k % 2), 12, 1.2);
      }
      this.sky.fillStyle(C.board42Trim, 0.25 * C.board42TrimAlpha).fillRect(-2000, G - 30, LW + 4000, 6);
      this.sky.fillStyle(C.board42Trim, C.board42TrimAlpha).fillRect(-2000, G - 25, LW + 4000, 3.5);
      this.sky.fillStyle(C.board42TrimLight, 0.85).fillRect(-2000, G - 25, LW + 4000, 1.2);
      for (let x = -20, k = 0; x < LW + 200; x += 22, k++) {   // glowing coral polyps shimmering along the trim
        this.sky.fillStyle(k % 2 ? C.board42TrimLight : C.board42Trim, 0.8).fillCircle(x, G - 23.5, 1.6 + (k % 3) * 0.4);
      }
      return;
    }

    if (BD.redRockMesa) {   // 5.11.46: Board 41 canyon red-rock mesa: bright desert turquoise-to-warm-ochre sky, layered terracotta-and-crimson flat-topped mesa buttes in the distance, saguaro cactus silhouettes along the canyon ridge, sun-baked sandstone ground with striped canyon-strata trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board41MySkyTop : C.board41SkyTop, low = my ? C.board41MySkyLow : C.board41SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 14, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board41SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board41SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (horizon - 40) / bands, LW + 4000, (horizon - 40) / bands + 1);
      }
      this.sky.fillStyle(C.board41Sun, 0.28).fillCircle(300, 96, 58);   // hazy desert sun
      this.sky.fillStyle(C.board41Sun, 0.9).fillCircle(300, 96, 30);
      // distant hazy mesa buttes
      for (let x = -60, k = 0; x < LW + 300; x += 210, k++) {
        const w = 120 + (k % 3) * 30, h = 46 + (k % 2) * 18, base = horizon - 22;
        this.sky.fillStyle(C.board41MesaFar, 0.55).fillPoints([{ x: x, y: base }, { x: x + 14, y: base - h }, { x: x + w - 14, y: base - h }, { x: x + w, y: base }], true);
      }
      // canyon ridge
      this.sky.fillStyle(C.board41Ridge, 0.85).fillRect(-2000, horizon - 10, LW + 4000, 16);
      // layered terracotta-and-crimson flat-topped mesa buttes
      for (let x = 40, k = 0; x < LW + 300; x += 300, k++) {
        const px = x + (k % 2) * 36, base = horizon + 4, w = 170 + (k % 3) * 24, h = 96 + (k % 2) * 30;
        this.sky.fillStyle(C.board41Mesa, 1).fillPoints([{ x: px - 18, y: base }, { x: px + 4, y: base - h * 0.62 }, { x: px + 16, y: base - h }, { x: px + w - 16, y: base - h }, { x: px + w - 4, y: base - h * 0.58 }, { x: px + w + 18, y: base }], true);
        this.sky.fillStyle(C.board41MesaDark, 0.75).fillPoints([{ x: px + w * 0.62, y: base - h }, { x: px + w - 16, y: base - h }, { x: px + w - 4, y: base - h * 0.58 }, { x: px + w + 18, y: base }, { x: px + w * 0.7, y: base }], true);
        this.sky.fillStyle(C.board41MesaCap, 1).fillRect(px + 16, base - h, w - 32, 7);
        this.sky.fillStyle(C.board41MesaLight, 0.85).fillRect(px + 16, base - h, w - 32, 2.5);
        for (let s = 1; s <= 3; s++) {   // horizontal strata bands
          const yy = base - h + s * (h / 4.2);
          this.sky.fillStyle(s % 2 ? C.board41MesaDark : C.board41MesaLight, 0.45).fillRect(px + 2 + s * 3, yy, w - 4 - s * 4, 4);
        }
        // smaller companion butte
        const cx = px + w + 70, cw = 64, ch = 58 + (k % 2) * 14;
        this.sky.fillStyle(C.board41Mesa, 0.95).fillPoints([{ x: cx - 10, y: base }, { x: cx + 6, y: base - ch }, { x: cx + cw - 6, y: base - ch }, { x: cx + cw + 10, y: base }], true);
        this.sky.fillStyle(C.board41MesaDark, 0.6).fillRect(cx + cw * 0.6, base - ch + 7, cw * 0.4 + 6, ch - 7);
        this.sky.fillStyle(C.board41MesaCap, 1).fillRect(cx + 6, base - ch, cw - 12, 5);
      }
      // saguaro cactus silhouettes along the canyon ridge
      const saguaro = (sx, sc) => {
        const base = horizon + 2, th = 70 * sc, tw = 13 * sc;
        const g = this.sky;
        g.fillStyle(C.board41Saguaro, 1).fillRoundedRect(sx - tw / 2, base - th, tw, th, tw / 2);
        for (const [sgn, ay, ah] of [[-1, 0.42, 0.34], [1, 0.55, 0.3]]) {
          const ax = sx + sgn * (tw * 1.25), aw = tw * 0.72;
          g.fillStyle(C.board41Saguaro, 1).fillRoundedRect(Math.min(sx, ax) - (sgn < 0 ? aw / 2 : 0), base - th * ay - aw * 0.4, Math.abs(ax - sx) + aw / 2 + (sgn < 0 ? 0 : tw / 2), aw, aw / 2);
          g.fillStyle(C.board41Saguaro, 1).fillRoundedRect(ax - aw / 2, base - th * ay - th * ah, aw, th * ah + aw * 0.4, aw / 2);
        }
        g.fillStyle(C.board41SaguaroLight, 0.7).fillRect(sx - tw * 0.18, base - th + tw * 0.6, 1.4 * sc, th - tw);
      };
      for (let x = 150, k = 0; x < LW + 300; x += 190, k++) saguaro(x + (k % 3) * 17, 0.8 + (k % 3) * 0.14);
      // sun-baked sandstone ground with striped canyon-strata trim
      this.sky.fillStyle(C.board41Sand, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      this.sky.fillStyle(C.board41StrataRed, C.board41TrimAlpha).fillRect(-2000, G - 24, LW + 4000, 4);
      this.sky.fillStyle(C.board41SandLight, 0.9).fillRect(-2000, G - 20, LW + 4000, 3);
      this.sky.fillStyle(C.board41StrataDark, 0.7 * C.board41TrimAlpha).fillRect(-2000, G - 12, LW + 4000, 2.5);
      this.sky.fillStyle(C.board41StrataRed, 0.55 * C.board41TrimAlpha).fillRect(-2000, G - 6, LW + 4000, 2);
      for (let x = -40, k = 0; x < LW + 200; x += 34, k++) {   // sandstone cracks and pebbles
        this.sky.fillStyle(C.board41StrataDark, 0.35).fillRect(x + (k % 3) * 6, G - 16, 10, 1.2);
        this.sky.fillStyle(C.board41SandLight, 0.7).fillCircle(x + 20, G - 9 + (k % 2) * 4, 1.6);
      }
      return;
    }
    if (BD.auroraCitadel) {   // 5.11.45: Board 40 grand aurora cloud citadel: deep midnight-indigo sky draped with sweeping emerald-and-magenta aurora ribbons, floating ivory-and-gold cloud-palace spires and colonnades rising behind the horizon, pearl-white marble parapet floor with gold inlay trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board40MySkyTop : C.board40SkyTop, low = my ? C.board40MySkyLow : C.board40SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 14, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board40SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board40SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (horizon - 40) / bands, LW + 4000, (horizon - 40) / bands + 1);
      }
      for (let x = -20, k = 0; x < LW + 300; x += 41, k++) {   // stars
        const y = 44 + ((k * 59) % 120);
        this.sky.fillStyle(C.board40Star, 0.35 + 0.45 * ((k * 7) % 5) / 5).fillCircle(x, y, k % 4 === 0 ? 1.7 : 1.1);
      }
      // sweeping emerald-and-magenta aurora ribbons across the upper sky
      const ribbons = [
        [C.board40AuroraGreen, C.board40AuroraGreenLight, 70, 24, 0.0038, 0.0, 0.34],
        [C.board40AuroraMagenta, C.board40AuroraMagentaLight, 104, 20, 0.0031, 1.9, 0.3],
        [C.board40AuroraGreen, C.board40AuroraGreenLight, 136, 18, 0.0046, 3.6, 0.22],
      ];
      for (const [col, edge, baseY, amp, freq, ph, alpha] of ribbons) {
        const step = 36;
        for (let ax = -120; ax < LW + 160; ax += step) {
          const f = (xx) => baseY + Math.sin(xx * freq + ph) * amp + Math.cos(xx * freq * 0.47 + ph) * (amp * 0.5);
          const y1 = f(ax), y2 = f(ax + step);
          const rh = 30 + Math.sin(ax * 0.006 + ph) * 12;
          this.sky.fillStyle(col, alpha * 0.45).fillPoints([{ x: ax, y: y1 - 10 }, { x: ax + step, y: y2 - 10 }, { x: ax + step, y: y2 + rh + 14 }, { x: ax, y: y1 + rh + 14 }], true);
          this.sky.fillStyle(col, alpha).fillPoints([{ x: ax, y: y1 }, { x: ax + step, y: y2 }, { x: ax + step, y: y2 + rh }, { x: ax, y: y1 + rh }], true);
          for (let s = 0; s < step; s += 9) this.sky.fillStyle(edge, alpha * 0.55).fillRect(ax + s, f(ax + s) + 6, 1.6, rh - 8);   // curtain streaks
          this.sky.lineStyle(2, edge, alpha * 1.2).lineBetween(ax, y1 + 2, ax + step, y2 + 2);
        }
      }
      // soft cloud bank along the horizon
      for (let x = -40, k = 0; x < LW + 300; x += 64, k++) {
        this.sky.fillStyle(C.board40Cloud, 0.55).fillEllipse(x, horizon + 6 + (k % 2) * 5, 110, 34);
        this.sky.fillStyle(C.board40CloudLight, 0.35).fillEllipse(x + 14, horizon - 2 + (k % 2) * 5, 60, 18);
      }
      // floating ivory-and-gold cloud-palace spires and colonnades behind the horizon
      for (let x = 90, k = 0; x < LW + 300; x += 330, k++) {
        const px = x + (k % 2) * 40, base = horizon + 14, sc = 0.9 + (k % 3) * 0.08;
        // colonnade wings
        for (const sgn of [-1, 1]) {
          const wx = px + sgn * 62 * sc, ww = 78 * sc, wh = 46 * sc;
          this.sky.fillStyle(C.board40Ivory, 0.95).fillRect(wx - ww / 2, base - wh, ww, wh);
          this.sky.fillStyle(C.board40IvoryShade, 0.5).fillRect(wx - ww / 2, base - wh, ww, 5);
          this.sky.fillStyle(C.board40Gold, 0.95).fillRect(wx - ww / 2 - 3, base - wh - 5, ww + 6, 5);
          for (let cx = wx - ww / 2 + 7; cx < wx + ww / 2 - 4; cx += 13) {
            this.sky.fillStyle(C.board40IvoryShade, 0.55).fillRect(cx, base - wh + 9, 4, wh - 9);
            this.sky.fillStyle(C.board40GoldLight, 0.8).fillRect(cx - 1, base - wh + 7, 6, 2.5);
          }
        }
        // central keep and spire
        const kw = 52 * sc, kh = 92 * sc;
        this.sky.fillStyle(C.board40Ivory, 1).fillRect(px - kw / 2, base - kh, kw, kh);
        this.sky.fillStyle(C.board40IvoryShade, 0.45).fillRect(px + kw / 2 - 8, base - kh, 8, kh);
        this.sky.fillStyle(C.board40Gold, 1).fillRect(px - kw / 2 - 4, base - kh - 4, kw + 8, 5);
        this.sky.fillStyle(C.board40Gold, 1).fillTriangle(px - kw / 2 - 3, base - kh - 4, px + kw / 2 + 3, base - kh - 4, px, base - kh - 62 * sc);
        this.sky.fillStyle(C.board40GoldLight, 0.7).fillTriangle(px - kw / 2 + 4, base - kh - 4, px, base - kh - 4, px - 2, base - kh - 52 * sc);
        this.sky.lineStyle(1.6, C.board40Gold, 1).lineBetween(px, base - kh - 62 * sc, px, base - kh - 74 * sc);
        this.sky.fillStyle(C.board40GoldLight, 1).fillCircle(px, base - kh - 76 * sc, 2.6);
        for (let r = 0; r < 3; r++) {   // warm lit arched windows
          const wy = base - kh + 18 + r * 24 * sc;
          this.sky.fillStyle(C.board40PalaceWindow, 0.95).fillRect(px - 6, wy, 12, 15);
          this.sky.fillStyle(C.board40PalaceWindow, 0.95).fillCircle(px, wy, 6);
        }
        // side turrets with small gold domes
        for (const sgn of [-1, 1]) {
          const tx = px + sgn * 112 * sc, tw = 20 * sc, th = 66 * sc;
          this.sky.fillStyle(C.board40Ivory, 0.97).fillRect(tx - tw / 2, base - th, tw, th);
          this.sky.fillStyle(C.board40Gold, 1).fillEllipse(tx, base - th - 2, tw + 8, 16);
          this.sky.fillStyle(C.board40GoldLight, 0.7).fillEllipse(tx - 3, base - th - 5, 6, 6);
          this.sky.fillStyle(C.board40PalaceWindow, 0.9).fillRect(tx - 3, base - th + 16, 6, 12);
        }
        // cloud puffs cradling the floating palace
        for (let j = -2; j <= 2; j++) {
          this.sky.fillStyle(C.board40CloudLight, 0.7).fillEllipse(px + j * 46 * sc, base + 8 + Math.abs(j) * 3, 80, 26);
          this.sky.fillStyle(C.board40Cloud, 0.5).fillEllipse(px + j * 46 * sc + 10, base + 16, 60, 16);
        }
      }
      // pearl-white marble parapet floor with gold inlay trim
      this.sky.fillStyle(C.board40Marble, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      for (let x = -40, k = 0; x < LW + 200; x += 30, k++) {
        this.sky.fillStyle(k % 2 ? C.board40MarbleLight : C.board40Marble, 0.6).fillRect(x + 1, G - 19, 28, 17);
        this.sky.fillStyle(C.board40MarbleShade, 0.8).fillRect(x, G - 24, 1.4, 24);
        this.sky.fillStyle(C.board40MarbleShade, 0.45).fillRect(x + 6, G - 13 + (k % 3) * 2, 14, 1);   // faint marble vein
      }
      this.sky.fillStyle(C.board40Gold, 1).fillRect(-2000, G - 26, LW + 4000, 3.5);
      this.sky.fillStyle(C.board40GoldLight, 0.8).fillRect(-2000, G - 26, LW + 4000, 1.2);
      for (let x = -20; x < LW + 200; x += 30) {   // gold inlay diamonds along the parapet edge
        this.sky.fillStyle(C.board40Gold, 0.9 * C.board40TrimAlpha).fillPoints([{ x: x, y: G - 16 }, { x: x + 4, y: G - 11 }, { x: x, y: G - 6 }, { x: x - 4, y: G - 11 }], true);
      }
      for (let x = 70; x < LW + 200; x += 140) {   // low pearl parapet posts with gold caps
        this.sky.fillStyle(C.board40MarbleShade, 1).fillRect(x - 5, G - 40, 10, 15);
        this.sky.fillStyle(C.board40MarbleLight, 0.9).fillRect(x - 5, G - 40, 3, 15);
        this.sky.fillStyle(C.board40Gold, 1).fillRect(x - 7, G - 44, 14, 4.5);
        this.sky.fillStyle(C.board40GoldLight, 0.8).fillRect(x - 6, G - 43.5, 12, 1.4);
      }
      return;
    }
    if (BD.lanternHarbor) {   // 5.11.44: Board 39 twilight lantern harbor: dusk plum-to-rose-gold sky over shimmering dark-teal harbor water, silhouetted sailboats with warm mast lights, glowing paper harbor lanterns strung between pier posts, weathered timber dock-plank ground with brass bollard trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board39MySkyTop : C.board39SkyTop, low = my ? C.board39MySkyLow : C.board39SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, horizon = G - 96;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board39SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board39SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (horizon - 40) / bands, LW + 4000, (horizon - 40) / bands + 1);
      }
      for (let x = -20, k = 0; x < LW + 300; x += 37, k++) {   // first evening stars high in the dusk sky
        const y = 46 + ((k * 53) % 110);
        this.sky.fillStyle(C.board39Star, 0.35 + 0.4 * ((k * 7) % 5) / 5).fillCircle(x, y, k % 3 === 0 ? 1.6 : 1.1);
      }
      for (let x = 260; x < LW + 300; x += 1150) {   // low setting sun on the horizon
        this.sky.fillStyle(C.board39Sun, 0.22).fillCircle(x, horizon - 6, 52);
        this.sky.fillStyle(C.board39Sun, 0.95).fillCircle(x, horizon - 6, 30);
      }
      // shimmering dark-teal harbor water
      this.sky.fillStyle(C.board39Water, 1).fillRect(-2000, horizon, LW + 4000, G - 24 - horizon);
      this.sky.fillStyle(C.board39WaterDeep, 0.7).fillRect(-2000, G - 52, LW + 4000, 28);
      this.sky.fillStyle(low, 0.55).fillRect(-2000, horizon, LW + 4000, 3);
      for (let x = -30, k = 0; x < LW + 300; x += 23, k++) {
        const y = horizon + 8 + ((k * 17) % Math.max(8, G - 40 - horizon));
        this.sky.fillStyle(k % 4 === 0 ? C.board39WaterGlint : 0x9fd8d0, k % 4 === 0 ? 0.55 : 0.22).fillRect(x, y, 8 + (k % 3) * 5, 1.6);
      }
      for (let x = 120, k = 0; x < LW + 300; x += 410, k++) {   // silhouetted sailboats with warm mast lights
        const bx = x + (k % 2) * 60, by = horizon + 22 + (k % 3) * 9, sc = 0.8 + (k % 3) * 0.12;
        this.sky.fillStyle(C.board39Boat, 0.92);
        this.sky.beginPath(); this.sky.moveTo(bx - 34 * sc, by); this.sky.lineTo(bx + 34 * sc, by); this.sky.lineTo(bx + 24 * sc, by + 10 * sc); this.sky.lineTo(bx - 24 * sc, by + 10 * sc); this.sky.closePath(); this.sky.fillPath();
        this.sky.fillRect(bx - 1, by - 62 * sc, 2, 62 * sc);
        this.sky.beginPath(); this.sky.moveTo(bx + 2, by - 60 * sc); this.sky.lineTo(bx + 30 * sc, by - 4 * sc); this.sky.lineTo(bx + 2, by - 4 * sc); this.sky.closePath(); this.sky.fillPath();
        this.sky.beginPath(); this.sky.moveTo(bx - 3, by - 52 * sc); this.sky.lineTo(bx - 24 * sc, by - 4 * sc); this.sky.lineTo(bx - 3, by - 4 * sc); this.sky.closePath(); this.sky.fillPath();
        this.sky.fillStyle(C.board39MastLight, 0.28).fillCircle(bx, by - 64 * sc, 8);
        this.sky.fillStyle(C.board39MastLight, 1).fillCircle(bx, by - 64 * sc, 2.6);
        this.sky.fillStyle(C.board39MastLight, 0.25).fillRect(bx - 3, by + 12 * sc, 6, 10);
      }
      // pier posts with glowing paper harbor lanterns strung between them
      const postGap = 150, ropeY = G - 168;
      for (let x = 20; x < LW + 300; x += postGap) {
        this.sky.fillStyle(C.board39PierPost, 1).fillRect(x - 6, ropeY - 14, 12, G - 24 - ropeY + 14);
        this.sky.fillStyle(C.board39PierPostLight, 0.7).fillRect(x - 5, ropeY - 12, 2.5, G - 26 - ropeY + 12);
        this.sky.fillStyle(C.board39PierPost, 1).fillRect(x - 8, ropeY - 18, 16, 5);
        this.sky.lineStyle(1.6, C.board39LanternCord, 0.9);
        this.sky.beginPath(); this.sky.moveTo(x, ropeY - 12);
        for (let t = 0; t <= 10; t++) { const u = t / 10; this.sky.lineTo(x + u * postGap, ropeY - 12 + Math.sin(u * Math.PI) * 26); }
        this.sky.strokePath();
        for (let j = 1; j <= 4; j++) {
          const u = j / 5, lx = x + u * postGap, ly = ropeY - 12 + Math.sin(u * Math.PI) * 26 + 4;
          const col = (j + Math.round(x / postGap)) % 2 ? C.board39LanternRed : C.board39LanternGold;
          this.sky.lineStyle(1.2, C.board39LanternCord, 0.9); this.sky.lineBetween(lx, ly - 4, lx, ly + 2);
          this.sky.fillStyle(C.board39LanternGlow, 0.2).fillCircle(lx, ly + 11, 17);
          this.sky.fillStyle(col, 0.95).fillEllipse(lx, ly + 11, 15, 19);
          this.sky.fillStyle(C.board39LanternGlow, 0.55).fillEllipse(lx - 2, ly + 9, 5, 9);
          this.sky.fillStyle(C.board39PierPost, 1).fillRect(lx - 4, ly + 1, 8, 2.5); this.sky.fillRect(lx - 4, ly + 19, 8, 2.5);
          this.sky.lineStyle(1, C.board39LanternGold, 0.9); this.sky.lineBetween(lx, ly + 21.5, lx, ly + 26);
        }
      }
      // weathered timber dock-plank ground with brass bollard trim
      this.sky.fillStyle(C.board39Dock, 1).fillRect(-2000, G - 24, LW + 4000, 24);
      for (let x = -40, k = 0; x < LW + 200; x += 28, k++) {
        this.sky.fillStyle(k % 2 ? C.board39DockLight : C.board39Dock, 0.35).fillRect(x + 1, G - 20, 26, 18);
        this.sky.fillStyle(C.board39DockDark, 0.85).fillRect(x, G - 24, 1.6, 24);
        this.sky.fillStyle(C.board39DockDark, 0.5).fillRect(x + 5, G - 12 + (k % 3) * 2, 16, 1);
        this.sky.fillStyle(C.board39Bollard, 0.9).fillCircle(x + 7, G - 18, 1.3); this.sky.fillCircle(x + 21, G - 6, 1.3);
      }
      this.sky.fillStyle(C.board39DockDark, 1).fillRect(-2000, G - 26, LW + 4000, 3);
      for (let x = 60; x < LW + 200; x += 120) {   // brass bollards along the dock edge
        this.sky.fillStyle(C.board39Bollard, 1).fillRect(x - 4, G - 36, 8, 11);
        this.sky.fillStyle(C.board39Bollard, 1).fillEllipse(x, G - 36, 12, 5);
        this.sky.fillStyle(C.board39BollardLight, 0.8).fillRect(x - 2.5, G - 34, 1.8, 8);
        this.sky.fillStyle(C.board39DockDark, 0.8).fillRect(x - 6, G - 26, 12, 2);
      }
      return;
    }
    if (BD.clockworkFoundry) {   // 5.11.43: Board 38 clockwork brass foundry: warm amber-to-copper-smoke workshop backdrop, riveted iron arches with warm glowing furnace alcoves, drifting smoke, dark slate-and-brass-plate ground with copper rivet trim (giant brass gears turn slowly on foundryGearG) (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board38MySkyTop : C.board38SkyTop, low = my ? C.board38MySkyLow : C.board38SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, skyBot = G - 60;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board38SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board38SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (skyBot - 40) / bands, LW + 4000, (skyBot - 40) / bands + 1);
      }
      this.sky.fillStyle(low, 1).fillRect(-2000, skyBot, LW + 4000, G - skyBot + 2);
      this.sky.fillStyle(C.board38BackWall, 0.55).fillRect(-2000, G - 150, LW + 4000, 128);
      for (let x = -40; x < LW + 300; x += 46) {
        this.sky.fillStyle(C.board38PlateLine, 0.35).fillRect(x, G - 150, 1.5, 128);
        for (let y = G - 142; y < G - 24; y += 22) this.sky.fillStyle(C.board38Rivet, 0.45).fillCircle(x + 6, y, 1.4);
      }
      this.foundryGears = [];
      for (let x = 110, k = 0; x < LW + 300; x += 290, k++) {   // giant interlocking background brass gears (drawn turning each frame)
        const big = k % 2 === 0;
        const R = big ? 78 : 54, y = big ? 150 + (k % 3) * 22 : 250 + (k % 3) * 14;
        this.foundryGears.push({ x, y, R, teeth: big ? 14 : 10, dir: big ? 1 : -1, phase: k * 0.37 });
        if (big) this.foundryGears.push({ x: x + R + 40, y: y + R * 0.78, R: 34, teeth: 8, dir: -1, phase: k * 0.21 });
      }
      for (let x = 40; x < LW + 300; x += 330) {   // riveted iron arches
        const w = 230, top0 = 118, foot = G - 22;
        this.sky.fillStyle(C.board38Iron, 1);
        this.sky.fillRect(x, top0 + 40, 22, foot - top0 - 40);
        this.sky.fillRect(x + w - 22, top0 + 40, 22, foot - top0 - 40);
        this.sky.beginPath(); this.sky.arc(x + w / 2, top0 + 40, w / 2, Math.PI, 0, false); this.sky.arc(x + w / 2, top0 + 40, w / 2 - 22, 0, Math.PI, true); this.sky.closePath(); this.sky.fillPath();
        this.sky.lineStyle(2, C.board38IronLight, 0.8);
        this.sky.beginPath(); this.sky.arc(x + w / 2, top0 + 40, w / 2 - 2, Math.PI, 0, false); this.sky.strokePath();
        this.sky.fillStyle(C.board38Rivet, 0.9);
        for (let y = top0 + 56; y < foot - 6; y += 26) { this.sky.fillCircle(x + 11, y, 2.4); this.sky.fillCircle(x + w - 11, y, 2.4); }
        for (let a = Math.PI + 0.25; a < Math.PI * 2 - 0.2; a += 0.32) this.sky.fillCircle(x + w / 2 + Math.cos(a) * (w / 2 - 11), top0 + 40 + Math.sin(a) * (w / 2 - 11), 2.4);
        this.sky.fillStyle(C.board38Iron, 1).fillRect(x - 8, top0 + 34, w + 16, 8);
        const fx = x + w / 2, fw = 74, fh = 92, fb = G - 22;   // warm glowing furnace alcove under the arch
        this.sky.fillStyle(C.board38FurnaceGlow, 0.18).fillEllipse(fx, fb - fh * 0.45, fw * 2.4, fh * 1.9);
        this.sky.fillStyle(C.board38Iron, 1);
        this.sky.beginPath(); this.sky.arc(fx, fb - fh + fw / 2, fw / 2 + 7, Math.PI, 0, false); this.sky.fillRect(fx - fw / 2 - 7, fb - fh + fw / 2, fw + 14, fh - fw / 2); this.sky.fillPath();
        this.sky.fillStyle(C.board38Furnace, 0.95);
        this.sky.beginPath(); this.sky.arc(fx, fb - fh + fw / 2, fw / 2, Math.PI, 0, false); this.sky.fillRect(fx - fw / 2, fb - fh + fw / 2, fw, fh - fw / 2); this.sky.fillPath();
        this.sky.fillStyle(C.board38FurnaceCore, 0.9);
        this.sky.beginPath(); this.sky.arc(fx, fb - 30, 20, Math.PI, 0, false); this.sky.fillRect(fx - 20, fb - 30, 40, 30); this.sky.fillPath();
        this.sky.fillStyle(C.board38Iron, 1);
        for (let gx = fx - fw / 2 + 8; gx < fx + fw / 2 - 4; gx += 14) this.sky.fillRect(gx, fb - fh + 30, 3, fh - 30);
        this.sky.fillStyle(C.board38Smoke, 0.22);
        this.sky.fillCircle(fx + 10, top0 - 6, 16); this.sky.fillCircle(fx + 26, top0 - 26, 12); this.sky.fillCircle(fx - 4, top0 - 34, 9);
      }
      // dark slate-and-brass-plate ground with copper rivet trim
      this.sky.fillStyle(C.board38Ground, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      for (let x = -40, k = 0; x < LW + 200; x += 36, k++) {
        if (k % 3 === 1) { this.sky.fillStyle(C.board38BrassPlate, 0.85).fillRect(x + 1, G - 19, 34, 16); this.sky.fillStyle(C.board38GearLight, 0.35).fillRect(x + 2, G - 18, 32, 2); }
        this.sky.fillStyle(C.board38PlateLine, 0.8).fillRect(x, G - 22, 1.5, 22);
      }
      this.sky.fillStyle(C.board38BrassPlate, 1).fillRect(-2000, G - 25, LW + 4000, 4);
      for (let x = -30; x < LW + 200; x += 18) { this.sky.fillStyle(C.board38CopperRivet, 1).fillCircle(x, G - 23, 1.9); this.sky.fillStyle(C.board38FurnaceCore, 0.6).fillCircle(x - 0.5, G - 23.6, 0.7); }
      return;
    }
    if (BD.iceCavern) {   // 5.11.42: Board 37 crystal ice cavern: deep sapphire-to-glacial-cyan cavern backdrop, dark ceiling rock with hanging translucent icicles, far and near cavern rock walls, glowing faceted violet-and-cyan crystal clusters rising behind the horizon, frosted ice-block ground with sparkling crystal trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board37MySkyTop : C.board37SkyTop, low = my ? C.board37MySkyLow : C.board37SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, skyBot = G - 60;
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board37SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board37SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 40 + i * (skyBot - 40) / bands, LW + 4000, (skyBot - 40) / bands + 1);
      }
      this.sky.fillStyle(low, 1).fillRect(-2000, skyBot, LW + 4000, G - skyBot + 2);
      const rock = (base, amp, period, phase, col) => {   // jagged cavern rock wall band
        const pts = [];
        for (let x = -200; x <= LW + 300; x += 30) pts.push({ x, y: base - amp * (0.5 + 0.5 * Math.sin(x / period + phase)) - amp * 0.35 * Math.abs(Math.sin(x / (period * 0.31) + phase * 2)) });
        this.sky.fillStyle(col, 1);
        this.sky.beginPath(); this.sky.moveTo(-200, G + 20);
        for (const p of pts) this.sky.lineTo(p.x, p.y);
        this.sky.lineTo(LW + 300, G + 20); this.sky.closePath(); this.sky.fillPath();
      };
      rock(G - 120, 110, 190, 0.6, my ? C.board37MyRock : C.board37RockFar);
      const crystal = (cx, base, h, w, col) => {   // faceted crystal shard: pointed tip, two side facets, bright highlight
        const tipY = base - h;
        this.sky.fillStyle(C.board37CrystalGlow, 0.16).fillEllipse(cx, base - h * 0.5, w * 2.6, h * 1.25);
        this.sky.fillStyle(col, 0.92);
        this.sky.fillPoints([{ x: cx, y: tipY }, { x: cx + w * 0.5, y: tipY + h * 0.28 }, { x: cx + w * 0.42, y: base }, { x: cx - w * 0.42, y: base }, { x: cx - w * 0.5, y: tipY + h * 0.28 }], true);
        this.sky.fillStyle(C.board37CrystalLight, 0.55);
        this.sky.fillPoints([{ x: cx, y: tipY }, { x: cx - w * 0.5, y: tipY + h * 0.28 }, { x: cx - w * 0.42, y: base }, { x: cx - w * 0.14, y: base }], true);
        this.sky.lineStyle(1.4, C.board37CrystalLight, 0.7);
        this.sky.lineBetween(cx, tipY, cx, base);
      };
      for (let x = 60; x < LW + 300; x += 150) {   // crystal clusters rising behind the horizon
        const k = Math.floor(x / 150);
        const base = G - 22;
        crystal(x, base, 70 + ((x * 7) % 50), 26 + ((x * 3) % 10), k % 2 ? C.board37CrystalViolet : C.board37CrystalCyan);
        crystal(x + 26, base, 44 + ((x * 5) % 30), 18 + ((x * 2) % 8), k % 2 ? C.board37CrystalCyan : C.board37CrystalViolet);
        crystal(x - 24, base, 36 + ((x * 3) % 26), 16 + ((x * 4) % 6), k % 3 ? C.board37CrystalCyan : C.board37CrystalViolet);
      }
      rock(G - 70, 60, 140, 2.3, my ? C.board37MyRock : C.board37RockNear);
      // dark cavern ceiling with hanging translucent icicles
      this.sky.fillStyle(C.board37Ceiling, 1);
      this.sky.beginPath(); this.sky.moveTo(-2000, -20);
      for (let x = -2000; x <= LW + 2000; x += 40) this.sky.lineTo(x, 26 + 14 * Math.abs(Math.sin(x / 70)) + 8 * Math.abs(Math.sin(x / 23)));
      this.sky.lineTo(LW + 2000, -20); this.sky.closePath(); this.sky.fillPath();
      for (let x = -30, k = 0; x < LW + 300; x += 34, k++) {
        const top0 = 30 + 12 * Math.abs(Math.sin(x / 70));
        const len = 26 + ((x * 7) % 58) + (k % 3) * 8, w = 7 + ((x * 3) % 6);
        this.sky.fillStyle(C.board37Icicle, 0.72);
        this.sky.fillTriangle(x - w / 2, top0, x + w / 2, top0, x, top0 + len);
        this.sky.lineStyle(1, C.board37IcicleEdge, 0.8);
        this.sky.lineBetween(x - w / 2, top0, x, top0 + len); this.sky.lineBetween(x + w / 2, top0, x, top0 + len);
        this.sky.lineStyle(1.2, 0xffffff, 0.6);
        this.sky.lineBetween(x - w * 0.15, top0 + 4, x - w * 0.05, top0 + len * 0.6);
      }
      // frosted ice-block ground with block seams and sparkling crystal trim
      this.sky.fillStyle(C.board37Ground, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board37IceLine, 0.75);
      for (let x = -40; x < LW + 200; x += 24) { this.sky.fillRect(x, G - 18, 1.4, 8); this.sky.fillRect(x + 12, G - 9, 1.4, 8); }
      this.sky.fillRect(-2000, G - 10, LW + 4000, 1.2);
      this.sky.fillStyle(C.board37FrostTrim, 1).fillRect(-2000, G - 25, LW + 4000, 4);
      for (let x = -30, k = 0; x < LW + 200; x += 20, k++) {
        this.sky.fillStyle(k % 2 ? C.board37Sparkle : C.board37CrystalCyan, 0.95);
        this.sky.fillPoints([{ x: x, y: G - 27 }, { x: x + 2.5, y: G - 23.5 }, { x: x, y: G - 20 }, { x: x - 2.5, y: G - 23.5 }], true);
      }
      return;
    }
    if (BD.windmillValley) {   // 5.11.41: Board 36 sunlit sunflower windmill valley: golden-hour blue-to-apricot sky, low golden sun, warm clouds, rolling emerald hills, wooden Dutch-style windmill towers (sails turn on pinwheelG), golden sunflowers along the horizon, terracotta cobble ground with sunlit grass trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board36MySkyTop : C.board36SkyTop, low = my ? C.board36MySkyLow : C.board36SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2060);
      const bands = 16, skyBot = G - 150;   // gradient reaches full apricot just above the hill line so the golden horizon shows
      for (let i = 0; i < bands; i++) {
        const c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(C.board36SkyMid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(C.board36SkyMid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 50 + i * (skyBot - 50) / bands, LW + 4000, (skyBot - 50) / bands + 1);
      }
      this.sky.fillStyle(low, 1).fillRect(-2000, skyBot, LW + 4000, G - skyBot + 2);
      for (let sx = 300; sx < LW + 300; sx += 880) {   // low golden sun repeated along the valley so it shows in every stretch
        this.sky.fillStyle(C.board36SunGlow, 0.22).fillCircle(sx, G - 215, 78);
        this.sky.fillStyle(C.board36SunGlow, 0.35).fillCircle(sx, G - 215, 54);
        this.sky.fillStyle(C.board36Sun, 0.98).fillCircle(sx, G - 215, 34);
      }
      for (let i = 0; i < Math.ceil(LW / 380) + 2; i++) {   // warm-lit clouds
        const cx = i * 380 - 60 + ((i * 53) % 90), cy = 70 + ((i * 37) % 90);
        this.sky.fillStyle(C.board36Cloud, 0.8);
        this.sky.fillEllipse(cx, cy, 110, 30); this.sky.fillEllipse(cx + 30, cy - 12, 64, 34); this.sky.fillEllipse(cx - 34, cy - 6, 56, 28);
      }
      const hill = (base, amp, period, phase, col) => {   // rolling hills as a filled sine band
        const pts = [];
        for (let x = -200; x <= LW + 300; x += 24) pts.push({ x, y: base - amp * (0.5 + 0.5 * Math.sin(x / period + phase)) - amp * 0.3 * Math.sin(x / (period * 0.37) + phase * 2) });
        this.sky.fillStyle(col, 1);
        this.sky.beginPath(); this.sky.moveTo(-200, G + 20);
        for (const p of pts) this.sky.lineTo(p.x, p.y);
        this.sky.lineTo(LW + 300, G + 20); this.sky.closePath(); this.sky.fillPath();
      };
      hill(G - 70, 70, 210, 0.4, my ? C.board36MyHill : C.board36HillFar);
      const mill = (mx, base, h, w) => {   // wooden Dutch-style windmill tower with a cap; sails are drawn turning on pinwheelG
        this.sky.fillStyle(C.board36MillTowerDark, 1).fillTriangle(mx - w * 0.62, base - h, mx + w * 0.62, base - h, mx, base - h - w * 0.55);
        this.sky.fillStyle(C.board36MillTower, 1);
        this.sky.beginPath(); this.sky.moveTo(mx - w * 0.5, base); this.sky.lineTo(mx - w * 0.36, base - h); this.sky.lineTo(mx + w * 0.36, base - h); this.sky.lineTo(mx + w * 0.5, base); this.sky.closePath(); this.sky.fillPath();
        this.sky.lineStyle(2, C.board36MillTowerDark, 0.9);
        this.sky.lineBetween(mx - w * 0.5, base, mx - w * 0.36, base - h); this.sky.lineBetween(mx + w * 0.5, base, mx + w * 0.36, base - h);
        for (let k = 1; k < 4; k++) this.sky.lineBetween(mx - w * 0.5 + k * 0.5, base - h * k / 4, mx + w * 0.5, base - h * k / 4);
        this.sky.fillStyle(C.board36MillTowerDark, 1).fillRect(mx - w * 0.14, base - h * 0.24, w * 0.28, h * 0.24);   // door
        this.sky.fillStyle(0xffe6a8, 0.95).fillRect(mx - w * 0.12, base - h * 0.62, w * 0.24, h * 0.14);   // window
        this.windmillSails.push({ x: mx, y: base - h + 2, len: h * 0.62, phase: mx * 0.01 });
      };
      for (let x = 140; x < LW + 300; x += 520) mill(x + ((x * 7) % 60), G - 118 - ((x * 3) % 20), 120 + ((x * 5) % 30), 58);
      hill(G - 40, 46, 160, 2.1, my ? C.board36MyHill : C.board36HillNear);
      const sunflower = (fx, fy, r) => {   // golden sunflower head on a stem with two leaves
        this.sky.lineStyle(2.2, C.board36SunflowerStem, 1).lineBetween(fx, fy, fx, fy + r * 3.2);
        this.sky.fillStyle(C.board36SunflowerStem, 1).fillEllipse(fx - r * 0.9, fy + r * 1.9, r * 1.6, r * 0.7).fillEllipse(fx + r * 0.9, fy + r * 2.4, r * 1.6, r * 0.7);
        this.sky.fillStyle(C.board36SunflowerPetal, 1);
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; this.sky.fillEllipse(fx + Math.cos(a) * r * 0.95, fy + Math.sin(a) * r * 0.95, r * 0.9, r * 0.45); }
        this.sky.fillStyle(C.board36SunflowerCenter, 1).fillCircle(fx, fy, r * 0.62);
      };
      for (let x = -20; x < LW + 300; x += 46) {   // sunflowers along the horizon
        const r = 9 + ((x * 3) % 5);
        sunflower(x, G - 44 - ((x * 7) % 14), r);
      }
      // terracotta cobble ground with seams and sunlit grass trim
      this.sky.fillStyle(C.board36Ground, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board36CobbleLine, 0.7);
      for (let x = -40; x < LW + 200; x += 22) { this.sky.fillRect(x, G - 17, 1.4, 7); this.sky.fillRect(x + 11, G - 9, 1.4, 7); }
      this.sky.fillRect(-2000, G - 10, LW + 4000, 1.2);
      this.sky.fillStyle(C.board36GrassTrim, 1).fillRect(-2000, G - 25, LW + 4000, 4);
      this.sky.fillStyle(C.board36GrassLight, 0.85);
      for (let x = -40; x < LW + 200; x += 8) this.sky.fillTriangle(x, G - 24, x + 3, G - 24, x + 1.5, G - 29);
      return;
    }
    if (BD.fireflyBayou) {   // 5.11.40: Board 35 glowing firefly bayou: twilight indigo-to-deep-teal sky, faint stars, pale rising moon, cypress tree silhouettes with hanging Spanish moss, dark marsh water, drifting golden-green firefly motes, dark boardwalk with warm lantern-lit trim (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board35MySkyTop : C.board35SkyTop, low = my ? C.board35MySkyLow : C.board35SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 14;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 60 + i * (G - 60) / bands, LW + 4000, (G - 60) / bands + 1);
      }
      for (let i = 0; i < 70; i++) {   // faint early stars
        const sx = ((i * 173) % (LW + 300)) - 100, sy = 20 + ((i * 61) % 190);
        this.sky.fillStyle(C.board35Star, 0.35 + 0.4 * ((i * 7) % 5) / 5).fillCircle(sx, sy, i % 3 === 0 ? 1.6 : 1.1);
      }
      this.sky.fillStyle(C.board35Moon, 0.18).fillCircle(330, 96, 40);
      this.sky.fillStyle(C.board35Moon, 0.92).fillCircle(330, 96, 24);
      this.sky.fillStyle(top, 0.0);
      this.sky.fillStyle(C.board35HorizonGlow, 0.35).fillRect(-2000, G - 150, LW + 4000, 60);
      const farC = my ? C.board35MyCypress : C.board35CypressFar, nearC = my ? C.board35MyCypress : C.board35Cypress;
      const moss = (bx, by, len, sway) => {   // hanging Spanish moss: thin drooping strands
        this.sky.lineStyle(1.3, C.board35Moss, 0.55);
        for (let k = 0; k < 4; k++) {
          const x0 = bx + k * 3 - 4, l = len * (0.6 + 0.4 * ((k * 3) % 4) / 3);
          this.sky.lineBetween(x0, by, x0 + sway, by + l * 0.5);
          this.sky.lineBetween(x0 + sway, by + l * 0.5, x0 + sway * 0.4, by + l);
        }
      };
      const cypress = (cx, base, h, w, col, alpha, withMoss) => {   // cypress silhouette: flared trunk and layered drooping canopy
        this.sky.fillStyle(col, alpha);
        this.sky.fillTriangle(cx - w * 0.9, base, cx + w * 0.9, base, cx, base - h * 0.35);
        this.sky.fillRect(cx - w * 0.22, base - h * 0.6, w * 0.44, h * 0.6);
        for (let k = 0; k < 5; k++) {
          const yy = base - h * (0.35 + k * 0.13), ww = w * (1.25 - k * 0.2);
          this.sky.fillEllipse(cx, yy, ww * 2, h * 0.2);
        }
        this.sky.fillTriangle(cx - w * 0.35, base - h * 0.9, cx + w * 0.35, base - h * 0.9, cx, base - h);
        if (withMoss) { moss(cx - w * 0.9, base - h * 0.5, h * 0.28, 3); moss(cx + w * 0.8, base - h * 0.46, h * 0.24, -3); moss(cx - w * 0.3, base - h * 0.62, h * 0.2, 2); }
      };
      for (let x = -80; x < LW + 300; x += 170) {   // far cypress line
        const h = 190 + ((x * 5) % 60);
        cypress(x, G - 60, h, 26, farC, 0.8, false);
      }
      // dark marsh water band behind the boardwalk
      this.sky.fillStyle(C.board35Water, 1).fillRect(-2000, G - 62, LW + 4000, 42);
      this.sky.lineStyle(1.2, C.board35WaterLine, 0.35);
      for (let x = -60; x < LW + 200; x += 46) this.sky.lineBetween(x, G - 44 + ((x / 46) % 3) * 5, x + 22, G - 44 + ((x / 46) % 3) * 5);
      for (let x = 40; x < LW + 300; x += 260) {   // near cypress trees with hanging moss, rooted at the water edge
        const h = 270 + ((x * 3) % 70);
        cypress(x, G - 58, h, 34, nearC, 1, true);
        cypress(x + 70, G - 58, h * 0.7, 24, nearC, 1, true);
      }
      for (let i = 0; i < 260; i++) {   // drifting golden-green firefly motes with soft glow
        const fx = ((i * 97) % (LW + 200)) - 100, fy = G - 230 + ((i * 53) % 190) - 10;
        this.sky.fillStyle(C.board35Firefly, 0.16).fillCircle(fx, fy, 5.5);
        this.sky.fillStyle(C.board35Firefly, 0.55).fillCircle(fx, fy, 2.6);
        this.sky.fillStyle(C.board35FireflyCore, 0.95).fillCircle(fx, fy, 1.2);
      }
      // dark marsh boardwalk ground with plank seams and warm lantern-lit trim
      this.sky.fillStyle(C.board35Ground, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board35PlankLine, 0.8);
      for (let x = -40; x < LW + 200; x += 26) this.sky.fillRect(x, G - 19, 1.6, 19);
      this.sky.fillStyle(C.board35PlankLine, 0.5).fillRect(-2000, G - 11, LW + 4000, 1.2);
      this.sky.fillStyle(C.board35LanternTrim, 0.85).fillRect(-2000, G - 24, LW + 4000, 3);
      for (let x = -20; x < LW + 200; x += 120) { this.sky.fillStyle(C.board35LanternLight, 0.25).fillCircle(x, G - 22, 9); this.sky.fillStyle(C.board35LanternLight, 0.95).fillCircle(x, G - 22, 2.6); }
      return;
    }
    if (BD.bambooTemple) {   // 5.11.39: Board 34 bamboo cloud temple: soft jade-mist to pale-sky-blue gradient, layered misty mountain silhouettes, warm vermilion-and-gold pagoda roofs perched on the peaks, layered emerald bamboo stalks with leaf clusters, soft mist bands (My World: painted board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board34MySkyTop : C.board34SkyTop, low = my ? C.board34MySkyLow : C.board34SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 12;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 110 + i * (G - 110) / bands, LW + 4000, (G - 110) / bands + 1);
      }
      // soft sun glow behind the mist
      this.sky.fillStyle(0xfffbe6, 0.35).fillCircle(290, 100, 58);
      this.sky.fillStyle(0xfffbe6, 0.6).fillCircle(290, 100, 36);
      const mtnFar = my ? C.board34MyMountain : C.board34MistFar, mtnNear = my ? C.board34MyMountain : C.board34MistNear;
      const peak = (x, base, amp, per, ph) => base - amp * (0.5 + 0.5 * Math.sin(x / per + ph)) - 10 * Math.sin(x / 47 + ph * 2);
      for (let x = -300; x < LW + 400; x += 20) {   // far misty mountains
        const y = peak(x, G - 150, 120, 260, 0.4);
        this.sky.fillStyle(mtnFar, 0.7).fillTriangle(x - 2, y, x + 22, y, x + 10, y - 0.1).fillRect(x, y, 21, G - 20 - y);
      }
      const pagoda = (px, py, sc) => {   // small vermilion-and-gold pagoda with two tiered roofs
        this.sky.fillStyle(C.board34PagodaWall, 1).fillRect(px - 11 * sc, py - 34 * sc, 22 * sc, 34 * sc);
        this.sky.fillStyle(C.board34RoofDark, 1).fillRect(px - 4 * sc, py - 14 * sc, 8 * sc, 14 * sc);
        for (const [ry, rw] of [[-34, 30], [-56, 22]]) {
          const yy = py + ry * sc;
          this.sky.fillStyle(C.board34Roof, 1);
          this.sky.fillTriangle(px - rw * sc, yy + 4 * sc, px + rw * sc, yy + 4 * sc, px, yy - 14 * sc);
          this.sky.fillStyle(C.board34RoofDark, 0.8).fillRect(px - rw * sc, yy + 3 * sc, rw * 2 * sc, 2.5 * sc);
          this.sky.fillStyle(C.board34RoofGold, 1).fillRect(px - rw * sc - 2, yy + 1 * sc, rw * 2 * sc + 4, 2 * sc);
          this.sky.fillStyle(C.board34PagodaWall, 1).fillRect(px - (rw - 12) * sc, yy - 20 * sc, (rw - 12) * 2 * sc, 8 * sc);
        }
        this.sky.fillStyle(C.board34RoofGold, 1).fillRect(px - 1.5 * sc, py - 84 * sc, 3 * sc, 12 * sc).fillCircle(px, py - 84 * sc, 3 * sc);
      };
      for (let x = 120; x < LW + 300; x += 520) {   // pagodas perched on the far peaks
        const y = peak(x, G - 150, 120, 260, 0.4);
        pagoda(x, y + 14, 0.9);
      }
      for (let x = -300; x < LW + 400; x += 20) {   // near misty mountains
        const y = peak(x, G - 96, 80, 190, 2.2);
        this.sky.fillStyle(mtnNear, 0.85).fillRect(x, y, 21, G - 20 - y);
      }
      for (let x = 380; x < LW + 300; x += 520) {   // larger pagodas on the near ridge
        const y = peak(x, G - 96, 80, 190, 2.2);
        pagoda(x, y + 30, 1.15);
      }
      // mist band between mountains and bamboo
      this.sky.fillStyle(C.board34MistBand, 0.45).fillRect(-2000, G - 120, LW + 4000, 26);
      const bamFar = my ? C.board34MyBamboo : C.board34BambooFar, bam = my ? C.board34MyBamboo : C.board34Bamboo;
      const stalk = (bx, topY, w, col, leaves) => {
        this.sky.fillStyle(col, 1).fillRect(bx, topY, w, G - 20 - topY);
        this.sky.fillStyle(C.board34BambooLight, 0.55).fillRect(bx + w * 0.22, topY, Math.max(1.2, w * 0.22), G - 20 - topY);
        this.sky.fillStyle(C.board34BambooNode, 0.8);
        for (let ny = topY + 26; ny < G - 24; ny += 34) this.sky.fillRect(bx - 1, ny, w + 2, 2.4);
        if (leaves) for (let ny = topY + 6, k = 0; ny < G - 90; ny += 46, k++) {
          const sd = k % 2 ? 1 : -1, lx = bx + (sd > 0 ? w : 0), ly = ny;
          for (const a of [-0.9, -0.45, 0.05, 0.5]) {
            const ex = lx + sd * Math.cos(a) * 26, ey = ly + Math.sin(a) * 16 + 6;
            this.sky.lineStyle(3.2, C.board34Leaf, 0.95).lineBetween(lx, ly, ex, ey);
            this.sky.lineStyle(1.4, C.board34LeafLight, 0.8).lineBetween(lx, ly, (lx + ex) / 2, (ly + ey) / 2 - 1);
          }
        }
      };
      for (let x = -60; x < LW + 200; x += 58) {   // far bamboo layer
        const h = 210 + ((x * 7) % 50);
        stalk(x, G - 20 - h, 6, bamFar, false);
      }
      for (let x = -20; x < LW + 200; x += 150) {   // near bamboo clusters
        const h = 280 + ((x * 3) % 60);
        stalk(x, G - 20 - h, 9, bam, true);
        stalk(x + 16, G - 20 - h + 40, 8, bam, true);
        stalk(x + 31, G - 20 - h + 16, 7, bam, false);
      }
      // low mist band drifting across the bamboo bases
      this.sky.fillStyle(C.board34MistBand, 0.5).fillRect(-2000, G - 70, LW + 4000, 22);
      this.sky.fillStyle(C.board34MistBand, 0.35).fillRect(-2000, G - 44, LW + 4000, 16);
      this.sky.fillStyle(C.board34Ground, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board34JadeTrim, 0.75).fillRect(-2000, G - 24, LW + 4000, 3);
      return;
    }
    if (BD.oasis) {   // 5.11.38: Board 33 desert mirage oasis: bright sunlit sky-gold to soft peach horizon, bright sun, rolling golden sand dunes, lush green date-palm clusters and shimmering turquoise oasis pools, faint heat-shimmer mirage bands (My World: painted sunlit board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board33MySkyTop : C.board33SkyTop, low = my ? C.board33MySkyLow : C.board33SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 12;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 110 + i * (G - 110) / bands, LW + 4000, (G - 110) / bands + 1);
      }
      // bright sun high in the sky
      this.sky.fillStyle(C.board33Sun, 0.18).fillCircle(300, 96, 64);
      this.sky.fillStyle(C.board33Sun, 0.35).fillCircle(300, 96, 46);
      this.sky.fillStyle(C.board33Sun, 0.98).fillCircle(300, 96, 30);
      // faint heat-shimmer mirage bands hovering over the horizon
      for (let x = -200; x < LW + 300; x += 90) {
        const yy = G - 118 + Math.sin(x / 140) * 4;
        this.sky.fillStyle(C.board33Mirage, 0.22).fillEllipse(x, yy, 70, 5);
        this.sky.fillStyle(C.board33Mirage, 0.14).fillEllipse(x + 40, yy + 9, 50, 4);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // far dunes
        const h = 70 + Math.sin(x / 230) * 22 + Math.cos(x / 83) * 6;
        this.sky.fillStyle(my ? C.board33MyDune : C.board33DuneFar, 0.85).fillRect(x, G - 22 - h, 41, h + 2);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // near dunes
        const h = 44 + Math.sin(x / 170 + 1.4) * 16 + Math.cos(x / 61) * 5;
        this.sky.fillStyle(my ? C.board33MyDune : C.board33DuneNear, 0.97).fillRect(x, G - 22 - h, 41, h + 2);
      }
      for (let x = 40; x < LW + 300; x += 340) {   // oasis pool + date-palm cluster
        const k = Math.abs(Math.floor(x / 340)), py = G - 30 - (k % 2) * 6;
        // turquoise oasis pool with shimmering highlights
        this.sky.fillStyle(C.board33PoolDeep, 0.95).fillEllipse(x + 150, py + 6, 150, 26);
        this.sky.fillStyle(my ? C.board33MyPool : C.board33Pool, 1).fillEllipse(x + 150, py + 4, 138, 20);
        this.sky.fillStyle(C.board33PoolShine, 0.75).fillEllipse(x + 128, py + 1, 34, 3);
        this.sky.fillStyle(C.board33PoolShine, 0.6).fillEllipse(x + 176, py + 7, 26, 2.5);
        this.sky.fillStyle(C.board33PoolShine, 0.5).fillEllipse(x + 150, py + 11, 40, 2);
        // date-palm cluster: three palms of different heights
        for (const [dx, ph, lean] of [[-10, 78, -6], [16, 100, 4], [44, 66, 8]]) {
          const bx = x + dx, topY = py - ph;
          this.sky.lineStyle(7, C.board33PalmTrunk, 1).lineBetween(bx, py, bx + lean, topY);
          this.sky.lineStyle(1.5, 0x6a4322, 0.7);
          for (let ty = py - 10; ty > topY + 6; ty -= 11) { const f = (py - ty) / ph; const tx = bx + lean * f; this.sky.lineBetween(tx - 3.5, ty, tx + 3.5, ty - 2); }
          const cx = bx + lean, cy = topY;
          const frond = my ? C.board33MyPalm : C.board33PalmFrond;
          for (const a of [-3.0, -2.5, -2.0, -1.5, -1.05, -0.55, -0.1]) {
            const ex = cx + Math.cos(a) * 40, ey = cy + Math.sin(a) * 22 + 12;
            this.sky.lineStyle(6, frond, 1).lineBetween(cx, cy, ex, ey);
            this.sky.lineStyle(2.5, C.board33PalmFrondLight, 0.8).lineBetween(cx, cy - 1, (cx + ex) / 2, (cy + ey) / 2 - 2);
          }
          this.sky.fillStyle(C.board33Date, 1).fillCircle(cx - 5, cy + 7, 3.5).fillCircle(cx + 5, cy + 8, 3.5).fillCircle(cx, cy + 11, 3.5);
        }
      }
      this.sky.fillStyle(C.board33DuneNear, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board33Terracotta, 0.7).fillRect(-2000, G - 24, LW + 4000, 3);
      return;
    }
    if (BD.starlitObservatory) {   // 5.11.37: Board 32 starlit observatory ridge: clear deep-twilight blue-indigo sky, soft pastel stars, delicate constellation lines, glowing pale-gold crescent moon, silver-cream observatory domes and telescope silhouettes along the ridge (My World: painted twilight board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board32MySkyTop : C.board32SkyTop, low = my ? C.board32MySkyLow : C.board32SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 12;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 110 + i * (G - 110) / bands, LW + 4000, (G - 110) / bands + 1);
      }
      let seed = 32371; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let x = -200; x < LW + 300; x += 26) {   // soft pastel stars
        const y = 8 + rnd() * 250, r = 0.8 + rnd() * 1.3;
        this.sky.fillStyle(C.board32Star, 0.45 + rnd() * 0.5).fillCircle(x + rnd() * 14, y, r);
      }
      for (let x = 40; x < LW + 300; x += 620) {   // delicate constellation lines
        const pts = [[x, 70], [x + 34, 52], [x + 70, 66], [x + 96, 40], [x + 128, 58]];
        this.sky.lineStyle(1, C.board32StarLine, 0.55);
        for (let i = 0; i < pts.length - 1; i++) this.sky.lineBetween(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
        for (const [px, py] of pts) this.sky.fillStyle(C.board32Star, 0.95).fillCircle(px, py, 2.2);
      }
      for (let x = 330; x < LW + 300; x += 900) {   // glowing pale-gold crescent moon
        this.sky.fillStyle(C.board32Moon, 0.12).fillCircle(x, 78, 46);
        this.sky.fillStyle(C.board32Moon, 0.25).fillCircle(x, 78, 36);
        this.sky.fillStyle(C.board32Moon, 0.98).fillCircle(x, 78, 24);
        this.sky.fillStyle(top, 1).fillCircle(x + 11, 72, 21);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // far ridge
        const h = 96 + Math.sin(x / 300) * 30 + Math.sin(x / 113) * 9;
        this.sky.fillStyle(my ? C.board32MyRidge : C.board32RidgeFar, 0.8).fillRect(x, G - 22 - h, 41, h + 2);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // near ridge
        const h = 52 + Math.sin(x / 190 + 1.2) * 16 + Math.cos(x / 67) * 5;
        this.sky.fillStyle(my ? C.board32MyRidge : C.board32RidgeNear, 0.95).fillRect(x, G - 22 - h, 41, h + 2);
      }
      for (let x = 60; x < LW + 300; x += 300) {   // silver-cream observatory domes with a slit, on the ridge
        const k = Math.abs(Math.floor(x / 300)), base = G - 70 - (k % 2) * 10, bw = 58, bh = 34;
        const dome = my ? C.board32MyDome : C.board32Dome;
        this.sky.fillStyle(dome, 1).fillRect(x - bw / 2, base - bh, bw, bh);
        this.sky.fillStyle(dome, 1).slice(x, base - bh, bw / 2, Math.PI, Math.PI * 2, false).fillPath();
        this.sky.fillStyle(C.board32DomeShade, 0.85).fillRect(x - 3, base - bh - bw / 2 + 2, 6, bw / 2 + bh - 6);   // dome slit
        this.sky.fillStyle(C.board32BrassTrim, 0.9).fillRect(x - bw / 2 - 3, base - 4, bw + 6, 4);
        this.sky.fillStyle(C.board32Moon, 0.9).fillRect(x - bw / 2 + 9, base - bh + 12, 7, 9).fillRect(x + bw / 2 - 16, base - bh + 12, 7, 9);   // lit windows
        const tx = x + 120, tl = 46;   // telescope silhouette on a small mount
        this.sky.fillStyle(dome, 0.95).fillRect(tx - 3, base - 22, 6, 22);
        this.sky.lineStyle(7, dome, 0.95).lineBetween(tx - 14, base - 14, tx + 22, base - 14 - tl * 0.62);
        this.sky.fillStyle(C.board32BrassTrim, 0.9).fillCircle(tx + 22, base - 14 - tl * 0.62, 4.5);
      }
      this.sky.fillStyle(C.board32RidgeNear, 1).fillRect(-2000, G - 22, LW + 4000, 22);
      this.sky.fillStyle(C.board32BrassTrim, 0.8).fillRect(-2000, G - 24, LW + 4000, 3);
      return;
    }
    if (BD.orchard) {   // 5.11.36: Board 31 golden autumn orchard: crisp pale-gold / amber sky, pale sun, rolling hills, rows of russet, orange and crimson apple/maple trees (My World: painted autumn board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board31MySkyTop : C.board31SkyTop, low = my ? C.board31MySkyLow : C.board31SkyLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 12;
      for (let i = 0; i < bands; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(low), bands, i);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, 110 + i * (G - 110) / bands, LW + 4000, (G - 110) / bands + 1);
      }
      for (let x = 120; x < LW + 300; x += 900) {   // pale autumn sun
        this.sky.fillStyle(C.board31Sun, 0.35).fillCircle(x, 150, 52);
        this.sky.fillStyle(C.board31Sun, 0.9).fillCircle(x, 150, 34);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // far rolling hills
        const h = 70 + Math.sin(x / 260) * 26 + Math.sin(x / 97) * 8;
        this.sky.fillStyle(my ? C.board31MyHill : C.board31HillFar, 0.75).fillRect(x, G - 24 - h, 41, h + 4);
      }
      for (let x = -300; x < LW + 400; x += 40) {   // near rolling hills
        const h = 40 + Math.sin(x / 180 + 1.7) * 18 + Math.cos(x / 71) * 6;
        this.sky.fillStyle(my ? C.board31MyHill : C.board31HillNear, 0.9).fillRect(x, G - 22 - h, 41, h + 4);
      }
      const cols = [C.board31LeafRusset, C.board31LeafOrange, C.board31LeafCrimson, C.board31LeafGold];
      for (let x = -60; x < LW + 300; x += 118) {   // orchard trees: trunk + rounded canopy clumps
        const k = Math.abs(Math.floor(x / 118)), base = G - 20, th = 46 + (k % 3) * 8, cw = 62 + (k % 4) * 8;
        const col = my ? C.board31MyLeaf : cols[k % 4], cy = base - th - cw * 0.32;
        this.sky.fillStyle(C.board31Trunk, 1).fillRect(x - 5, base - th - 6, 10, th + 8);
        this.sky.fillStyle(C.board31Trunk, 1).fillTriangle(x - 4, base - th + 6, x - 20, base - th - 12, x - 16, base - th - 8);
        this.sky.fillStyle(col, 0.96).fillCircle(x, cy, cw * 0.5);
        this.sky.fillStyle(col, 0.96).fillCircle(x - cw * 0.34, cy + cw * 0.12, cw * 0.36);
        this.sky.fillStyle(col, 0.96).fillCircle(x + cw * 0.34, cy + cw * 0.12, cw * 0.36);
        this.sky.fillStyle(col, 0.96).fillCircle(x - cw * 0.16, cy - cw * 0.28, cw * 0.34);
        this.sky.fillStyle(col, 0.96).fillCircle(x + cw * 0.18, cy - cw * 0.26, cw * 0.32);
        this.sky.fillStyle(0xffffff, 0.14).fillCircle(x - cw * 0.14, cy - cw * 0.3, cw * 0.16);   // soft highlight
        this.sky.fillStyle(C.board31Apple, 0.95);
        for (const [ax, ay] of [[-0.28, 0.1], [0.22, 0.2], [0.05, -0.05], [-0.1, 0.32], [0.36, 0.0]]) this.sky.fillCircle(x + ax * cw, cy + ay * cw, 3.2);
      }
      for (let x = -40; x < LW + 300; x += 46) {   // drifting fallen leaves in the air
        const k = Math.abs(Math.floor(x / 46)), yy = 180 + ((k * 53) % 200);
        this.sky.fillStyle(cols[k % 4], 0.7).fillEllipse(x, yy, 8, 4);
      }
      this.sky.fillStyle(C.board31Soil, 1).fillRect(-2000, G - 22, LW + 4000, 22);   // warm orchard soil band
      this.sky.fillStyle(C.board31LeafTrim, 0.8).fillRect(-2000, G - 24, LW + 4000, 3);
      return;
    }
    if (BD.reef) {   // 5.11.35: Board 30 sunken coral reef: clear turquoise underwater gradient, soft sunbeams from the surface, layered coral arches and swaying kelp silhouettes, sandy reef floor (My World: painted reef board-game look)
      const my = C.theme === 'myworld';
      const top = my ? C.board30MyWaterTop : C.board30WaterTop, mid = my ? C.board30MyWaterMid : C.board30WaterMid, low = my ? C.board30MyWaterLow : C.board30WaterLow;
      this.sky.fillStyle(top, 1).fillRect(-2000, -2000, LW + 4000, 2120);
      const bands = 14;
      for (let i = 0; i < bands; i++) {   // smooth top-to-bottom water gradient
        const t0 = i / bands, y0 = 120 + t0 * (G - 120), c = i < bands / 2 ? Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(mid), bands / 2, i) : Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.IntegerToColor(mid), Phaser.Display.Color.IntegerToColor(low), bands / 2, i - bands / 2);
        this.sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(-2000, y0, LW + 4000, (G - 120) / bands + 1);
      }
      this.sky.fillStyle(0xffffff, 0.18).fillRect(-2000, 104, LW + 4000, 5);   // bright surface shimmer line
      for (let x = -160; x < LW + 300; x += 170) {   // soft sunbeams slanting down from the surface
        const w0 = 26 + (Math.abs(Math.floor(x / 170)) % 3) * 12;
        this.sky.fillStyle(C.board30Sunbeam, C.board30SunbeamAlpha);
        this.sky.fillTriangle(x, 100, x + w0, 100, x + w0 + 120, G - 20);
        this.sky.fillTriangle(x, 100, x + w0 + 120, G - 20, x + 120, G - 20);
      }
      for (let x = -100; x < LW + 300; x += 230) {   // far coral arches
        const k = Math.abs(Math.floor(x / 230)), base = G - 26, ah = 120 + (k % 3) * 26, aw = 150;
        this.sky.lineStyle(16, C.board30CoralFar, 0.55);
        this.sky.beginPath(); this.sky.arc(x, base, aw / 2, Math.PI, Math.PI * 2, false); this.sky.strokePath();
        this.sky.fillStyle(C.board30CoralFar, 0.55).fillRect(x - aw / 2 - 8, base - 4, 16, ah * 0.0 + 4);
        this.sky.fillStyle(C.board30CoralFar, 0.5).fillEllipse(x + 90, base - ah * 0.55, 34, 60);
      }
      for (let x = -40; x < LW + 300; x += 150) {   // near coral arches, fans and swaying kelp
        const k = Math.abs(Math.floor(x / 150)), base = G - 20;
        if (k % 3 === 1) {   // kelp: tall wavy blades
          const kh = 130 + (k % 4) * 22;
          this.sky.lineStyle(7, my ? C.board30MyKelp : C.board30Kelp, 0.8);
          for (const off of [-10, 6]) {
            this.sky.beginPath();
            for (let j = 0; j <= 10; j++) { const yy = base - (kh * j) / 10, xx = x + off + Math.sin(j * 0.9 + k) * 12; if (j === 0) this.sky.moveTo(xx, yy); else this.sky.lineTo(xx, yy); }
            this.sky.strokePath();
          }
          continue;
        }
        const ah = 80 + (k % 4) * 14, aw = 110;
        this.sky.lineStyle(13, my ? C.board30MyCoral : C.board30CoralNear, 0.9);
        this.sky.beginPath(); this.sky.arc(x, base - 10, aw / 2, Math.PI, Math.PI * 2, false); this.sky.strokePath();
        this.sky.lineStyle(10, my ? C.board30MyCoral : C.board30CoralNear, 0.9);
        this.sky.lineBetween(x - aw / 2, base - 10, x - aw / 2, base); this.sky.lineBetween(x + aw / 2, base - 10, x + aw / 2, base);
        this.sky.fillStyle(C.board30CoralAccent, 0.85);
        for (let j = 0; j < 5; j++) { const an = Math.PI + (j + 0.5) * Math.PI / 5; this.sky.fillCircle(x + Math.cos(an) * aw / 2, base - 10 + Math.sin(an) * aw / 2, 5); }
        this.sky.fillStyle(my ? C.board30MyCoral : C.board30CoralNear, 0.8).fillEllipse(x + 78, base - 26, 40, 52);   // coral fan
      }
      this.sky.fillStyle(C.board30Sand, 1).fillRect(-2000, G - 22, LW + 4000, 22);   // sandy reef floor band
      this.sky.fillStyle(C.board30RimTrim, 0.7).fillRect(-2000, G - 24, LW + 4000, 3);
      return;
    }
    if (BD.caldera) {   // 5.11.34: Board 29 volcanic caldera: bright warm amber-terracotta sky, slate-basalt peaks with glowing magma veins and lava streams (My World: painted volcano board-game look)
      const my = C.theme === 'myworld';
      this.sky.fillStyle(my ? C.board29MySkyTop : C.board29SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board29MySky : C.board29Sky, 1).fillRect(-2000, 90, LW + 4000, 440);
      this.sky.fillStyle(C.board29Haze, 0.45).fillRect(-2000, G - 150, LW + 4000, 150);
      if (!my) { this.sky.fillStyle(0xfff1b0, 0.95).fillCircle(310, 150, 28); this.sky.fillStyle(0xffd98a, 0.25).fillCircle(310, 150, 48); }
      for (let x = -120; x < LW + 300; x += 250) {   // far caldera rim
        const k = Math.abs(Math.floor(x / 250)), base = G - 30, ph = 170 + (k % 3) * 36, pw = 320;
        this.sky.fillStyle(my ? C.board29MyPeak : C.board29PeakFar, my ? 0.8 : 0.85);
        this.sky.fillTriangle(x - pw / 2, base, x + pw / 2, base, x - 20, base - ph);
        this.sky.fillTriangle(x - 20, base - ph, x + 30, base - ph, x + pw / 2, base);
        this.sky.fillStyle(C.board29Magma, 0.9).fillRect(x - 22, base - ph, 54, 7);
        this.sky.lineStyle(3, C.board29Lava, 0.85); this.sky.lineBetween(x + 2, base - ph + 6, x - 6, base - ph * 0.6); this.sky.lineBetween(x - 6, base - ph * 0.6, x + 8, base - ph * 0.25); this.sky.lineBetween(x + 8, base - ph * 0.25, x + 2, base - 30);
      }
      for (let x = -40; x < LW + 300; x += 180) {   // near basalt peaks
        const k = Math.abs(Math.floor(x / 180)), base = G - 18, ph = 110 + (k % 4) * 24, pw = 220;
        if (my && k % 4 === 1) {   // painted volcano cone with lava pool
          this.sky.fillStyle(C.board29MyCone, 1);
          this.sky.fillTriangle(x - pw / 2, base, x + pw / 2, base, x - 26, base - ph);
          this.sky.fillTriangle(x - 26, base - ph, x + 26, base - ph, x + pw / 2, base);
          this.sky.fillStyle(C.board29Magma, 1).fillEllipse(x, base - ph, 54, 12);
          this.sky.fillStyle(C.board29Lava, 1).fillEllipse(x, base - ph, 34, 7);
          this.sky.lineStyle(5, C.board29Magma, 0.95); this.sky.lineBetween(x + 6, base - ph + 4, x + 14, base - ph * 0.5); this.sky.lineBetween(x + 14, base - ph * 0.5, x + 6, base - 10);
          continue;
        }
        this.sky.fillStyle(my ? C.board29MyPeak : C.board29PeakNear, 0.95);
        this.sky.fillTriangle(x - pw / 2, base, x + pw * 0.1, base, x - pw * 0.12, base - ph);
        this.sky.fillTriangle(x - pw * 0.05, base, x + pw / 2, base, x + pw * 0.18, base - ph * 0.8);
        this.sky.lineStyle(2.5, C.board29Magma, 0.9);
        this.sky.lineBetween(x - pw * 0.12, base - ph + 4, x - pw * 0.12 - 8, base - ph * 0.55); this.sky.lineBetween(x - pw * 0.12 - 8, base - ph * 0.55, x - pw * 0.12 + 4, base - ph * 0.2);
        this.sky.lineStyle(2, C.board29Lava, 0.8); this.sky.lineBetween(x + pw * 0.18, base - ph * 0.8 + 4, x + pw * 0.18 + 6, base - ph * 0.4);
      }
      this.sky.fillStyle(C.board29Magma, 0.55).fillRect(-2000, G - 40, LW + 4000, 8);   // lava stream band at the caldera floor
      this.sky.fillStyle(0x3a2a2c, 1).fillRect(-2000, G - 32, LW + 4000, 32);
      return;
    }
    if (BD.alpine) {   // 5.11.33: Board 28 alpine ski ridge / snowy glacier peak: crisp winter sky, snow-capped jagged peaks and alpine pine silhouettes in parallax (My World: painted alpine-chalet board-game look)
      const my = C.theme === 'myworld';
      this.sky.fillStyle(my ? C.board28MySkyTop : C.board28SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board28MySky : C.board28Sky, 1).fillRect(-2000, 90, LW + 4000, 440);
      if (!my) { this.sky.fillStyle(0xfff6c8, 0.9).fillCircle(300, 150, 26); this.sky.fillStyle(0xfff6c8, 0.18).fillCircle(300, 150, 46); }
      for (let x = -120; x < LW + 300; x += 230) {   // far peaks
        const k = Math.abs(Math.floor(x / 230)), base = G - 30, ph = 190 + (k % 3) * 40, pw = 300;
        this.sky.fillStyle(my ? C.board28MyPeak : C.board28PeakFar, my ? 0.75 : 0.8);
        this.sky.fillTriangle(x - pw / 2, base, x + pw / 2, base, x + 10, base - ph);
        this.sky.fillStyle(C.board28Snow, 0.95);
        this.sky.fillTriangle(x + 10 - pw * 0.13, base - ph * 0.74, x + 10 + pw * 0.13, base - ph * 0.74, x + 10, base - ph);
      }
      for (let x = -40; x < LW + 300; x += 170) {   // near jagged peaks
        const k = Math.abs(Math.floor(x / 170)), base = G - 20, ph = 130 + (k % 4) * 28, pw = 210;
        this.sky.fillStyle(my ? C.board28MyPeak : C.board28PeakNear, my ? 0.9 : 0.95);
        this.sky.fillTriangle(x - pw / 2, base, x + pw * 0.1, base, x - pw * 0.12, base - ph);
        this.sky.fillTriangle(x - pw * 0.05, base, x + pw / 2, base, x + pw * 0.18, base - ph * 0.8);
        this.sky.fillStyle(C.board28Snow, 0.95);
        this.sky.fillTriangle(x - pw * 0.12 - pw * 0.1, base - ph * 0.72, x - pw * 0.12 + pw * 0.1, base - ph * 0.72, x - pw * 0.12, base - ph);
        this.sky.fillTriangle(x + pw * 0.18 - pw * 0.08, base - ph * 0.58, x + pw * 0.18 + pw * 0.08, base - ph * 0.58, x + pw * 0.18, base - ph * 0.8);
      }
      this.sky.fillStyle(C.board28Glacier, my ? 0.85 : 0.9).fillRect(-2000, G - 44, LW + 4000, 44);
      for (let x = -20; x < LW + 200; x += 58) {   // alpine pines
        const k = Math.abs(Math.floor(x / 58)), base = G - 18, ph = 46 + (k % 3) * 16, pw = 26 + (k % 2) * 6;
        if (my && k % 5 === 2) {   // painted chalet
          const cw = 52, ch = 30;
          this.sky.fillStyle(C.board28MyChalet, 1).fillRect(x - cw / 2, base - ch, cw, ch);
          this.sky.fillStyle(C.board28MyChaletRoof, 1).fillTriangle(x - cw / 2 - 6, base - ch, x + cw / 2 + 6, base - ch, x, base - ch - 22);
          this.sky.fillStyle(C.board28Snow, 0.95).fillTriangle(x - cw / 2 - 6, base - ch - 1, x + cw / 2 + 6, base - ch - 1, x, base - ch - 23);
          this.sky.fillStyle(0xf6e2a0, 1).fillRect(x - 6, base - 20, 12, 12);
          this.sky.lineStyle(2, 0x3a2a22, 0.6).strokeRect(x - cw / 2, base - ch, cw, ch);
          continue;
        }
        this.sky.fillStyle(0x5a3b28, 1).fillRect(x - 2, base - 8, 4, 8);
        this.sky.fillStyle(C.board28Pine, my ? 0.95 : 1);
        for (let t = 0; t < 3; t++) { const ty = base - 6 - t * (ph / 3.4), tw = pw * (1 - t * 0.24); this.sky.fillTriangle(x - tw / 2, ty, x + tw / 2, ty, x, ty - ph / 2.4); }
        this.sky.fillStyle(C.board28Snow, 0.85).fillTriangle(x - 5, base - 6 - 2 * (ph / 3.4) - ph / 2.4 + 9, x + 5, base - 6 - 2 * (ph / 3.4) - ph / 2.4 + 9, x, base - 6 - 2 * (ph / 3.4) - ph / 2.4);
      }
      return;
    }
    if (BD.cavern) {   // 5.11.32: Board 27 bioluminescent crystal cavern: deep indigo-teal cavern with dark ceiling, glowing stalactites and luminous cyan-magenta crystal clusters in parallax (My World: painted crystal-grotto board-game look)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board27MySkyTop : C.board27SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board27MySky : C.board27Sky, 1).fillRect(-2000, 90, LW + 4000, 440);
      this.sky.fillStyle(my ? C.board27MySkyTop : C.board27Ceiling, 1).fillRect(-2000, -2000, LW + 4000, 2000 + C.board27CeilingH);
      for (let x = -40; x < LW + 200; x += 64) {
        const k = Math.abs(Math.floor(x / 64)), h = 26 + (k % 4) * 14, w = 12 + (k % 3) * 4, top = C.board27CeilingH - 6;
        this.sky.fillStyle(C.board27Stalactite, 0.95);
        this.sky.fillTriangle(x - w / 2, top, x + w / 2, top, x, top + h);
        const glow = k % 2 ? C.board27CrystalCyan : C.board27CrystalMagenta;
        this.sky.fillStyle(glow, 0.75).fillCircle(x, top + h, 2.6);
        this.sky.fillStyle(glow, 0.18).fillCircle(x, top + h, 8);
      }
      for (let x = -60; x < LW + 200; x += 150) {
        const k = Math.abs(Math.floor(x / 150)), base = G - 40, col = my ? C.board27MyCrystal : (k % 2 ? C.board27CrystalMagenta : C.board27CrystalCyan);
        const alt = my ? 0xf29ae8 : (k % 2 ? C.board27CrystalCyan : C.board27CrystalMagenta);
        this.sky.fillStyle(col, C.board27CrystalGlowAlpha).fillCircle(x + 20, base - 60, 70);
        const shard = (cx, hh, ww, c) => { this.sky.fillStyle(c, my ? 0.9 : 0.85); this.sky.fillTriangle(cx - ww / 2, base, cx + ww / 2, base, cx, base - hh); this.sky.fillStyle(0xffffff, 0.35); this.sky.fillTriangle(cx - ww * 0.12, base - 2, cx + ww * 0.05, base - 2, cx - ww * 0.04, base - hh * 0.8); if (my) this.sky.lineStyle(2, 0x2a2f4a, 0.55).strokeTriangle(cx - ww / 2, base, cx + ww / 2, base, cx, base - hh); };
        shard(x, 70 + (k % 3) * 16, 30, col);
        shard(x + 26, 46 + (k % 2) * 14, 22, alt);
        shard(x - 22, 38 + (k % 3) * 8, 18, alt);
      }
      this.sky.fillStyle(C.board27FarWall, my ? 0.8 : 0.85).fillRect(-2000, G - 40, LW + 4000, 40);
      return;
    }
    if (BD.foundry) {   // 5.11.31: Board 26 clockwork foundry / brass gears: warm copper-and-slate foundry sky, furnace glow, brass gears and foundry arches in parallax (My World: painted clockwork-workshop board-game look)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board26MySkyTop : C.board26SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board26MySky : C.board26Sky, 1).fillRect(-2000, 110, LW + 4000, 420);
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board26GlowX, cy = C.board26GlowY, r = C.board26GlowR;
        this.sky.fillStyle(C.board26Glow, 0.18).fillCircle(cx, cy, r * 2.2);
        this.sky.fillStyle(C.board26Glow, 0.85).fillRoundedRect(cx - r, cy - r * 0.8, r * 2, r * 1.6, 8);   // furnace mouth
        this.sky.fillStyle(0xffe2a0, 0.7).fillRoundedRect(cx - r * 0.55, cy - r * 0.4, r * 1.1, r * 0.9, 5);
        if (my) this.sky.lineStyle(2, 0x5a3a22, 0.6).strokeRoundedRect(cx - r, cy - r * 0.8, r * 2, r * 1.6, 8);
      }
      const nA = Math.max(0, Math.round(C.board26Arches || 0));
      for (let sx = -vw; sx < LW + vw && nA > 0; sx += vw / nA) {
        const x = sx + 30, base = G - 40, col = C.board26Arch;
        this.sky.fillStyle(col, my ? 0.8 : 0.7).fillRect(x, base - 120, 16, 120);
        this.sky.fillRect(x + 150, base - 120, 16, 120);
        this.sky.fillRect(x, base - 132, 166, 14);
        this.sky.fillStyle(C.board26BrassTrim, 0.6).fillRect(x, base - 136, 166, 4);
      }
      const teeth = Math.max(4, Math.round(C.board26GearTeeth || 12));
      for (let x = -60; x < LW + 200; x += 170) {
        const k = Math.abs(Math.floor(x / 170)), R = 34 + (k % 3) * 10, cy = G - 70 - (k % 2) * 60, col = my ? C.board26MyGear : C.board26Gear;
        this.sky.fillStyle(col, 0.85);
        for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; this.sky.fillRect(x + Math.cos(a) * (R + 5) - 5, cy + Math.sin(a) * (R + 5) - 5, 10, 10); }
        this.sky.fillCircle(x, cy, R);
        this.sky.fillStyle(my ? C.board26MySky : C.board26Sky, 1).fillCircle(x, cy, R * 0.38);
        this.sky.fillStyle(col, 0.85).fillCircle(x, cy, R * 0.14);
        if (my) this.sky.lineStyle(2, 0x6a4518, 0.6).strokeCircle(x, cy, R);
      }
      this.sky.fillStyle(C.board26FarWall, my ? 0.8 : 0.7).fillRect(-2000, G - 44, LW + 4000, 44);
      return;
    }
    if (BD.solar) {   // 5.11.30: Board 25 solar citadel / golden summit: radiant golden-amber sun-temple sky, big sun with rays, golden hills, sunlit pillars and stepped citadels in parallax (My World: painted golden-summit board-game look)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board25MySkyTop : C.board25SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board25MySky : C.board25Sky, 1).fillRect(-2000, 110, LW + 4000, 420);
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board25SunX, cy = C.board25SunY, r = C.board25SunR;
        this.sky.fillStyle(C.board25Sun, 0.16).fillCircle(cx, cy, r * 2.2);
        const nr = Math.max(0, Math.round(C.board25SunRays || 0));
        this.sky.lineStyle(3, C.board25Sun, 0.55);
        for (let i = 0; i < nr; i++) { const a = i / nr * Math.PI * 2; this.sky.lineBetween(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), cx + Math.cos(a) * (r + 22), cy + Math.sin(a) * (r + 22)); }
        this.sky.fillStyle(C.board25Sun, 0.98).fillCircle(cx, cy, r);
        if (my) this.sky.lineStyle(2, 0xa8702a, 0.6).strokeCircle(cx, cy, r);
      }
      for (let x = -200; x < LW + 400; x += 120) { const k = Math.abs(Math.floor(x / 120)), h = 60 + (k * 31) % 50; this.sky.fillStyle(C.board25FarHill, my ? 0.85 : 0.7).fillTriangle(x, G - 40, x + 90, G - 40 - h, x + 190, G - 40); }
      const nC = Math.max(0, Math.round(C.board25Citadels || 0));
      for (let sx = -vw; sx < LW + vw && nC > 0; sx += vw / nC) {
        const k = Math.abs(Math.floor(sx / (vw / nC))), x = sx + 40 + (k % 2) * 30, base = G - 40;
        const col = my ? C.board25MyCitadel : C.board25Citadel;
        this.sky.fillStyle(col, 0.9).fillRect(x, base - 50, 120, 50);
        this.sky.fillRect(x + 18, base - 88, 84, 38);
        this.sky.fillRect(x + 38, base - 120, 44, 32);
        this.sky.fillStyle(C.board25GoldTrim, 0.7).fillRect(x + 52, base - 136, 16, 16);   // golden cap
        this.sky.fillStyle(col, 0.9).fillRect(x - 26, base - 104, 16, 104);
        this.sky.fillRect(x + 130, base - 112, 16, 112);
        this.sky.fillStyle(C.board25GoldTrim, 0.7).fillRect(x - 28, base - 110, 20, 6);
        this.sky.fillStyle(C.board25GoldTrim, 0.7).fillRect(x + 128, base - 118, 20, 6);
        this.sky.fillStyle(0x7a4e1c, 0.45);
        for (let i = 0; i < 3; i++) this.sky.fillRect(x + 26 + i * 26, base - 74, 10, 16);
        if (my) { this.sky.lineStyle(2, 0x7a4e1c, 0.6).strokeRect(x, base - 50, 120, 50); this.sky.strokeRect(x + 18, base - 88, 84, 38); this.sky.strokeRect(x + 38, base - 120, 44, 32); }
      }
      for (let x = -100; x < LW + 200; x += 150) { this.sky.fillStyle(C.board25Pillar, my ? 0.8 : 0.65).fillRect(x, G - 130, 14, 90); this.sky.fillRect(x - 4, G - 136, 22, 7); this.sky.fillRect(x - 4, G - 46, 22, 6); }
      this.sky.fillStyle(C.board25FarHill, my ? 0.8 : 0.7).fillRect(-2000, G - 44, LW + 4000, 44);
      return;
    }
    if (BD.jungle) {   // 5.11.29: Board 24 emerald jungle / canopy ruins: sunlit rainforest sky, sun, layered canopy silhouettes, hanging vines and mossy stone ruins in parallax (My World: painted jungle-expedition board-game look)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board24MySkyTop : C.board24SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board24MySky : C.board24Sky, 1).fillRect(-2000, 110, LW + 4000, 420);
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board24SunX, cy = C.board24SunY, r = C.board24SunR;
        this.sky.fillStyle(C.board24Sun, 0.18).fillCircle(cx, cy, r * 2.1);
        this.sky.fillStyle(C.board24Sun, 0.95).fillCircle(cx, cy, r);
        if (my) this.sky.lineStyle(2, 0x2f6f5a, 0.6).strokeCircle(cx, cy, r);
        this.sky.fillStyle(0xffffff, my ? 0.8 : 0.6);
        for (const [ox, oy, cr] of [[-190, 40, 16], [-150, 36, 20], [-110, 42, 14], [120, 170, 14], [150, 166, 18]]) { this.sky.fillCircle(sx + cx + ox, cy + oy, cr); }
      }
      for (let x = -200; x < LW + 400; x += 46) { const k = Math.abs(Math.floor(x / 46)), h = 70 + (k * 29) % 50; this.sky.fillStyle(C.board24CanopyFar, my ? 0.9 : 0.8).fillCircle(x, G - 60 - h, 44 + (k % 3) * 8); }
      this.sky.fillStyle(C.board24CanopyFar, my ? 0.9 : 0.85).fillRect(-2000, G - 90, LW + 4000, 120);
      const nR = Math.max(0, Math.round(C.board24Ruins || 0));
      for (let sx = -vw; sx < LW + vw && nR > 0; sx += vw / nR) {
        const k = Math.abs(Math.floor(sx / (vw / nR))), x = sx + 30 + (k % 2) * 40, top = G - 190 - (k % 3) * 18;
        this.sky.fillStyle(C.board24Ruin, my ? 0.95 : 0.85).fillRect(x, top, 22, G - top);
        this.sky.fillRect(x + 70, top + 14, 22, G - top - 14);
        this.sky.fillRect(x - 6, top - 12, 104, 16);   // lintel
        this.sky.fillStyle(C.board24CanopyNear, 0.7).fillRect(x + 2, top + 6, 18, 8);
        this.sky.fillStyle(C.board24CanopyNear, 0.6).fillRect(x + 72, top + 30, 18, 7);
        if (my) this.sky.lineStyle(2, 0x2b4a2a, 0.7).strokeRect(x, top, 22, G - top);
      }
      for (let x = -200; x < LW + 400; x += 58) { const k = Math.abs(Math.floor(x / 58)), h = 50 + (k * 23) % 60; this.sky.fillStyle(my ? C.board24MyCanopy : C.board24CanopyNear, my ? 0.95 : 0.9).fillCircle(x + 20, G - 40 - h, 40 + (k % 3) * 7); }
      this.sky.fillStyle(my ? C.board24MyCanopy : C.board24CanopyNear, my ? 0.95 : 0.9).fillRect(-2000, G - 70, LW + 4000, 100);
      for (let x = -100; x < LW + 200; x += 73) {
        const k = Math.abs(Math.floor(x / 73)), len = 40 + (k * 31) % 90, top = G - 120 - (k % 2) * 20;
        this.sky.lineStyle(2.5, C.board24Vine, 0.85).lineBetween(x, top, x + ((k % 2) ? 6 : -6), top + len);
        for (let ly = top + 12; ly < top + len; ly += 16) { this.sky.fillStyle(0x5cb04a, 0.9).fillEllipse(x + ((k % 2) ? 8 : -8), ly, 10, 5); }
      }
      return;
    }
    if (BD.neon) {   // 5.11.28: Board 23 neon skyline / midnight city: deep midnight indigo sky, moon, glowing cyan/magenta city towers with neon windows in parallax (My World: painted twilight board-game skyline)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board23MySkyTop : C.board23SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board23MySky : C.board23SkyGlow, my ? 0.7 : 0.55).fillRect(-2000, 170, LW + 4000, 150);
      for (let x = -200; x < LW + 200; x += 37) { const y = 96 + ((Math.floor(x / 37) * 53) % 150); this.sky.fillStyle(C.board23Star, 0.55 + 0.35 * (Math.floor(x / 37) % 2)).fillCircle(x, y, 1.2 + (Math.floor(x / 37) % 3) * 0.4); }
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board23MoonX, cy = C.board23MoonY, r = C.board23MoonR;
        this.sky.fillStyle(C.board23Moon, 0.12).fillCircle(cx, cy, r * 1.9);
        this.sky.fillStyle(C.board23Moon, 0.95).fillCircle(cx, cy, r);
        this.sky.fillStyle(my ? C.board23MySkyTop : C.board23SkyTop, 0.9).fillCircle(cx + r * 0.45, cy - r * 0.2, r * 0.85);
      }
      const nT = Math.max(0, Math.round(C.board23Towers || 0));
      for (let sx = -vw; sx < LW + vw && nT > 0; sx += vw / nT) {
        const k = Math.abs(Math.floor(sx / (vw / nT)));
        const w = 44 + (k % 3) * 12, h = 120 + ((k * 37) % 110), x = sx + 14, top = G - 58 - h, a0 = my ? 0.95 : 0.85;
        this.sky.fillStyle(my ? C.board23MyTower : (k % 2 ? C.board23TowerNear : C.board23Tower), a0).fillRect(x, top, w, h + 58);
        if (k % 3 === 1) this.sky.fillRect(x + w / 2 - 2, top - 22, 4, 22);   // antenna
        const neon = k % 2 ? C.board23NeonMagenta : C.board23NeonCyan;
        this.sky.lineStyle(2, neon, my ? 0.9 : 0.75).lineBetween(x, top, x + w, top);
        for (let wy = top + 10; wy < G - 70; wy += 16) for (let wx = x + 7; wx < x + w - 8; wx += 13) {
          const lit = ((Math.floor(wx) * 7 + Math.floor(wy) * 3 + k) % 4) !== 0;
          this.sky.fillStyle(lit ? (((Math.floor(wx) + Math.floor(wy)) % 5 === 0) ? (neon === C.board23NeonCyan ? C.board23NeonMagenta : C.board23NeonCyan) : neon) : 0x0d0f2a, lit ? 0.85 : 0.6).fillRect(wx, wy, 6, 8);
        }
        if (k % 2 === 0) { this.sky.fillStyle(C.board23NeonMagenta, 0.18).fillRect(x + w + 3, top + 26, 10, 44); this.sky.lineStyle(2, C.board23NeonMagenta, 0.9).strokeRect(x + w + 3, top + 26, 10, 44); }   // vertical neon sign
        if (my) this.sky.lineStyle(2, 0x1b1740, 0.8).strokeRect(x, top, w, h + 58);
      }
      return;
    }
    if (BD.harbor) {   // 5.11.27: Board 22 tidal harbor / lighthouse pier: coastal dawn sky, low rising sun, harbor water, red-and-white striped lighthouses and sailboats in parallax (My World: painted nautical board-game harbor)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board22MySkyTop : C.board22SkyTop, 1).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board22MySky : C.board22SkyMid, 0.6).fillRect(-2000, 180, LW + 4000, 130);
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board22SunX, cy = C.board22SunY, r = C.board22SunR;
        this.sky.fillStyle(C.board22Sun, 0.16).fillCircle(cx, cy, r * 2.1).fillStyle(C.board22Sun, 0.24).fillCircle(cx, cy, r * 1.5);
        this.sky.fillStyle(C.board22Sun, 0.95).fillCircle(cx, cy, r);
        if (my) { this.sky.lineStyle(3, 0xfff0b0, 0.8); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; this.sky.lineBetween(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16)); } }
      }
      this.sky.fillStyle(my ? C.board22MySea : C.board22Sea, my ? 0.8 : 0.55).fillRect(-2000, G - 70, LW + 4000, 70);
      this.sky.lineStyle(2, C.board22SeaFoam, my ? 0.8 : 0.5);
      for (let x = -200; x < LW + 200; x += 46) this.sky.lineBetween(x, G - 52 + (Math.floor(x / 46) % 2) * 6, x + 20, G - 52 + (Math.floor(x / 46) % 2) * 6);
      const nL = Math.max(0, Math.round(C.board22Lighthouses || 0));
      for (let sx = -vw; sx < LW + vw && nL > 0; sx += vw / nL) {   // red-and-white striped lighthouse on a rocky point
        const x = sx + 250, base = G - 62, h = 128, wb = 30, wt = 18, a0 = my ? 0.95 : 0.7;
        const half = (yy) => (wb + (wt - wb) * (base - yy) / h) / 2;
        this.sky.fillStyle(0x7d7568, a0).fillEllipse(x, base + 2, 64, 14);
        this.sky.fillStyle(C.board22Light, a0).fillPoints([{ x: x - wb / 2, y: base }, { x: x - wt / 2, y: base - h }, { x: x + wt / 2, y: base - h }, { x: x + wb / 2, y: base }], true);
        this.sky.fillStyle(C.board22LightStripe, a0);
        for (let k = 0; k < 3; k++) { const y0 = base - 18 - k * 38, y1 = y0 - 18; this.sky.fillPoints([{ x: x - half(y0), y: y0 }, { x: x - half(y1), y: y1 }, { x: x + half(y1), y: y1 }, { x: x + half(y0), y: y0 }], true); }
        this.sky.fillStyle(C.board22LightRoof, a0).fillRect(x - wt / 2 - 4, base - h - 4, wt + 8, 4);
        this.sky.fillStyle(0xffe27a, 0.95).fillRect(x - wt / 2 + 1, base - h - 16, wt - 2, 12);
        this.sky.fillStyle(C.board22LightRoof, a0).fillTriangle(x - wt / 2 - 5, base - h - 16, x + wt / 2 + 5, base - h - 16, x, base - h - 28);
        this.sky.fillStyle(0xfff3b0, my ? 0.35 : 0.22).fillTriangle(x + wt / 2, base - h - 12, x + 120, base - h - 40, x + 120, base - h + 14);   // lamp beam
        if (my) this.sky.lineStyle(2, 0x2b3a4a, 0.8).strokePoints([{ x: x - wb / 2, y: base }, { x: x - wt / 2, y: base - h }, { x: x + wt / 2, y: base - h }, { x: x + wb / 2, y: base }], true);
      }
      const nB = Math.max(0, Math.round(C.board22Boats || 0));
      for (let sx = -vw; sx < LW + vw && nB > 0; sx += vw / nB) {   // sailboat on the harbor water
        const bx = sx + 120 + ((Math.floor(sx / (vw / nB)) % 2) ? 30 : 0), by = G - 58 + ((Math.floor(sx / (vw / nB)) % 2) ? 10 : 0), a0 = my ? 0.95 : 0.7;
        this.sky.fillStyle(C.board22Hull, a0).fillPoints([{ x: bx - 32, y: by - 6 }, { x: bx + 32, y: by - 6 }, { x: bx + 22, y: by }, { x: bx - 22, y: by }], true);
        this.sky.lineStyle(2, 0x3a2a1c, a0).lineBetween(bx, by - 6, bx, by - 66);
        this.sky.fillStyle(C.board22Sail, a0).fillTriangle(bx - 3, by - 10, bx - 3, by - 64, bx - 28, by - 10);
        this.sky.fillStyle(my ? 0xffd36b : C.board22Sail, a0 * 0.9).fillTriangle(bx + 3, by - 10, bx + 3, by - 54, bx + 24, by - 10);
        this.sky.fillStyle(C.board22LightStripe, a0).fillTriangle(bx, by - 66, bx, by - 56, bx + 10, by - 61);
      }
      return;
    }
    if (BD.desert) {   // 5.11.26: Board 21 desert mirage / golden dunes: warm sunset sky, low sun, sandstone mesas and dunes in parallax, shimmering oasis mirages (My World: painted desert-oasis board-game look)
      const my = C.theme === 'myworld', vw = 390;
      this.sky.fillStyle(my ? C.board21MySkyTop : C.board21SkyTop, 0.55).fillRect(-2000, -2000, LW + 4000, 2110);
      this.sky.fillStyle(my ? C.board21MySky : C.board21SkyMid, 0.45).fillRect(-2000, 190, LW + 4000, 120);
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board21SunX, cy = C.board21SunY, r = C.board21SunR;
        this.sky.fillStyle(C.board21Sun, 0.16).fillCircle(cx, cy, r * 2.1).fillStyle(C.board21Sun, 0.22).fillCircle(cx, cy, r * 1.5);
        this.sky.fillStyle(C.board21Sun, 0.95).fillCircle(cx, cy, r);
        if (my) { this.sky.lineStyle(3, 0xffe08a, 0.8); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; this.sky.lineBetween(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16)); } }
      }
      let seed = 5126; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const nM = Math.max(0, Math.round(C.board21Mesas || 0)), cnt = Math.round(nM * LW / vw);
      for (let layer = 0; layer < 2; layer++) {
        const base = G - (layer ? 0 : 14), col = my ? C.board21MyDune : (layer ? C.board21Mesa : C.board21MesaFar);
        for (let i = 0; i < Math.round(cnt * (layer ? 1 : 0.8)); i++) {
          const x = rnd() * LW, w = (layer ? 130 : 190) + rnd() * 90, h = (layer ? 48 : 80) + rnd() * 40;
          this.sky.fillStyle(col, my ? (layer ? 0.6 : 0.4) : (layer ? 0.5 : 0.34));
          if (layer && !my) {   // flat-topped sandstone mesa
            const top = w * 0.5, st = w * 0.1;
            this.sky.fillPoints([{ x: x - w / 2, y: base }, { x: x - w / 2 + st, y: base - h * 0.6 }, { x: x - top / 2, y: base - h }, { x: x + top / 2, y: base - h }, { x: x + w / 2 - st, y: base - h * 0.6 }, { x: x + w / 2, y: base }], true);
          } else {   // rolling dune
            this.sky.fillEllipse(x, base, w, h * 2);
          }
        }
      }
      const nO = Math.max(0, Math.round(C.board21Oases || 0));
      for (let sx = -vw; sx < LW + vw && nO > 0; sx += vw / nO) {   // oasis mirage: shimmering pool with two palms, hovering just above the ridge
        const ox = sx + 120, oy = G - 96;
        this.sky.fillStyle(C.board21Oasis, my ? 0.75 : 0.38).fillEllipse(ox, oy, 120, 16);
        this.sky.fillStyle(0xffffff, my ? 0.5 : 0.28).fillEllipse(ox - 14, oy - 2, 50, 4);
        for (const px of [ox - 62, ox + 58]) {
          this.sky.lineStyle(4, my ? 0x9a6232 : 0x7a4a2a, my ? 0.95 : 0.6).lineBetween(px, oy, px + 4, oy - 40);
          this.sky.fillStyle(C.board21Palm, my ? 0.95 : 0.55);
          for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3]) this.sky.fillEllipse(px + 4 + Math.cos(a) * 16, oy - 40 + Math.sin(a) * 9, 30, 7);
        }
      }
      return;
    }
    if (BD.observatory) {   // 5.11.25: Board 20 starlight observatory / cosmic summit: midnight-violet nebula sky, ringed planet and crescent moon high in the open sky, domed observatory silhouettes along the ridge
      this.sky.fillStyle(C.board20SkyTop, 0.7).fillRect(-2000, -2000, LW + 4000, 2100);
      const vw = 390;
      for (let sx = -vw; sx < LW + vw; sx += vw) {   // soft nebula clouds
        this.sky.fillStyle(C.board20Nebula, 0.22).fillEllipse(sx + 190, 120, 300, 90).fillEllipse(sx + 40, 200, 220, 60);
        this.sky.fillStyle(C.board20Nebula2, 0.16).fillEllipse(sx + 300, 170, 240, 70).fillEllipse(sx + 150, 40, 260, 50);
      }
      this.obsStars = [];
      const nSt = Math.max(0, Math.round(C.board20Stars || 0));
      for (let sx = -vw; sx < LW + vw; sx += vw) for (let i = 0; i < nSt; i++) {
        const x = sx + ((i * 137 + 29) % vw), y = 14 + ((i * 53 + 17) % 250);
        if (Math.abs(x - sx - C.board20PlanetX) < C.board20PlanetR * 2.2 && Math.abs(y - C.board20PlanetY) < C.board20PlanetR * 1.3) continue;
        if (Math.hypot(x - sx - C.board20CrescentX, y - C.board20CrescentY) < C.board20CrescentR + 8) continue;
        this.obsStars.push({ x, y, r: 0.8 + (i % 4) * 0.45, ph: i * 1.7 });
      }
      for (let sx = -vw; sx < LW + vw; sx += vw) {   // ringed planet, high in the open sky
        const cx = sx + C.board20PlanetX, cy = C.board20PlanetY, r = C.board20PlanetR;
        this.sky.fillStyle(C.board20Planet, 0.12).fillCircle(cx, cy, r * 1.5);
        this.sky.lineStyle(3, C.board20PlanetRing, 0.85).strokeEllipse(cx, cy, r * 3.6, r * 1.1);
        this.sky.fillStyle(C.board20Planet, 0.98).fillCircle(cx, cy, r);
        this.sky.fillStyle(C.board20PlanetBand, 0.7).fillEllipse(cx, cy - r * 0.25, r * 1.85, r * 0.28).fillEllipse(cx, cy + r * 0.35, r * 1.6, r * 0.22);
        this.sky.lineStyle(3, C.board20PlanetRing, 0.95).beginPath().arc(cx, cy, r * 1.8, 0.08, Math.PI - 0.08, false).strokePath();
        this.sky.lineStyle(1.2, C.board20PlanetRing, 0.6).beginPath().arc(cx, cy, r * 2.05, 0.1, Math.PI - 0.1, false).strokePath();
        // crescent moon: bright disc with a sky-colored disc offset over it
        const mx = sx + C.board20CrescentX, myy = C.board20CrescentY, mr = C.board20CrescentR;
        this.sky.fillStyle(C.board20Crescent, 0.1).fillCircle(mx, myy, mr * 1.7);
        this.sky.fillStyle(C.board20Crescent, 0.97).fillCircle(mx, myy, mr);
        this.sky.fillStyle(C.board20SkyTop, 1).fillCircle(mx + mr * 0.42, myy - mr * 0.18, mr * 0.9);
      }
      const nOb = Math.max(0, Math.round(C.board20Observatories || 0));
      if (nOb > 0) {
        const step = Math.max(80, Math.round(vw / nOb)), ry = C.board20ObservatoryY;
        this.sky.fillStyle(C.board20Observatory, 0.85);
        for (let x = -40; x < LW + 200; x += step) {   // domed observatory: round dome with a slit on a squat drum, on the ridge
          const dw = 46 + ((Math.abs(x) * 5) % 16), dh = dw * 0.5;
          this.sky.fillRect(x - dw / 2, ry - 22, dw, 22 + 60);
          this.sky.slice(x, ry - 22, dh, Math.PI, 0, false).fillPath();
          this.sky.fillStyle(C.board20Sky, 0.5).fillRect(x - 2, ry - 22 - dh + 3, 4, dh - 3);
          this.sky.fillStyle(C.board20Observatory, 0.85);
        }
        this.sky.fillRect(-2000, ry + 58, LW + 4000, G - ry);
      }
      return;
    }
    if (BD.bayou) {   // 5.11.24: Board 19 moonlit bayou / firefly marsh: deep midnight-teal sky, silver full moon high in the open sky, cypress and weeping-willow silhouettes with hanging moss
      this.sky.fillStyle(C.board19SkyTop, 0.6).fillRect(-2000, -2000, LW + 4000, 2130);
      this.sky.fillStyle(0x143a40, 0.4).fillRect(-2000, G - 150, LW + 4000, 150);
      const vw = 390;
      for (let sx = -vw; sx < LW + vw; sx += vw) {   // full moon with soft halo, high in the sky
        const cx = sx + C.board19MoonX, cy = C.board19MoonY, r = C.board19MoonR;
        this.sky.fillStyle(C.board19MoonGlow, 0.08).fillCircle(cx, cy, r * 2.6);
        this.sky.fillStyle(C.board19MoonGlow, 0.14).fillCircle(cx, cy, r * 1.9);
        this.sky.fillStyle(C.board19MoonGlow, 0.24).fillCircle(cx, cy, r * 1.4);
        this.sky.fillStyle(C.board19Moon, 0.97).fillCircle(cx, cy, r);
        this.sky.fillStyle(0xc9d3df, 0.55).fillCircle(cx - r * 0.3, cy - r * 0.2, r * 0.2).fillCircle(cx + r * 0.35, cy + r * 0.25, r * 0.14).fillCircle(cx + r * 0.1, cy - r * 0.5, r * 0.1);
      }
      for (let i = 0; i < 60; i++) { const x = ((i * 131) % (LW + 200)) - 100, y = 20 + ((i * 47) % 120); if (Math.abs(((x % vw) + vw) % vw - C.board19MoonX) < C.board19MoonR + 10 && Math.abs(y - C.board19MoonY) < C.board19MoonR + 10) continue; this.sky.fillStyle(0xdfe8f0, 0.35 + (i % 3) * 0.15).fillCircle(x, y, 1 + (i % 2) * 0.5); }
      const nCy = Math.max(0, Math.round(C.board19Cypresses || 0));
      if (nCy > 0) {
        const step = Math.max(60, Math.round(vw / nCy));
        for (let x = -30; x < LW + 200; x += step) {   // cypress: tall narrow conical crown on a slim trunk, flared base
          const h = 120 + ((Math.abs(x) * 13) % 60), w = 30 + ((Math.abs(x) * 5) % 14), base = G - 28, top = base - h;
          this.sky.fillStyle(C.board19Cypress, 0.9).fillTriangle(x, top, x - w / 2, base - 18, x + w / 2, base - 18);
          this.sky.fillStyle(C.board19Cypress, 0.9).fillTriangle(x, top + h * 0.3, x - w * 0.62, base - 4, x + w * 0.62, base - 4);
          this.sky.fillRect(x - 4, base - 8, 8, 12).fillTriangle(x - 4, base, x - 10, base + 6, x + 4, base);
        }
      }
      const nWi = Math.max(0, Math.round(C.board19Willows || 0));
      if (nWi > 0) {
        const step = Math.max(90, Math.round(vw / nWi)), strands = Math.max(0, Math.round(C.board19MossStrands || 0));
        for (let x = 120; x < LW + 200; x += step) {   // weeping willow: broad drooping crown with hanging moss strands
          const cw = 90 + ((Math.abs(x) * 7) % 30), cy = G - 150 - ((Math.abs(x) * 3) % 30);
          this.sky.lineStyle(6, C.board19Willow, 0.9).lineBetween(x, G - 26, x + 4, cy + 10);
          this.sky.fillStyle(C.board19Willow, 0.9).fillEllipse(x + 2, cy, cw, 44);
          for (let k = 0; k < strands; k++) { const sx2 = x + 2 - cw / 2 + (k + 0.5) * cw / strands, len = 40 + ((k * 17 + Math.abs(x)) % 36); this.sky.lineStyle(2, C.board19Willow, 0.75).lineBetween(sx2, cy + 12, sx2 + Math.sin(k) * 3, cy + 12 + len); }
        }
      }
      return;
    }
    if (BD.savanna) {   // 5.11.23: Board 18 sunlit savanna / golden steppe: warm golden-apricot sunset sky, low glowing sun, distant flat-topped mesas and acacia silhouettes
      this.sky.fillStyle(C.board18SkyTop, 0.55).fillRect(-2000, -2000, LW + 4000, 2000 + C.board18HorizonY - 90);   // deeper apricot upper sky, down to just above the horizon
      this.sky.fillStyle(C.board18Horizon, 0.35).fillRect(-2000, C.board18HorizonY - 90, LW + 4000, 90 + 400);   // warm horizon glow band
      const vw = 390;
      for (let sx = -vw; sx < LW + vw; sx += vw) {
        const cx = sx + C.board18SunX, cy = C.board18SunY, r = C.board18SunR;
        this.sky.fillStyle(C.board18SunGlow, 0.18).fillCircle(cx, cy, r * 2.1);
        this.sky.fillStyle(C.board18SunGlow, 0.3).fillCircle(cx, cy, r * 1.5);
        this.sky.fillStyle(C.board18Sun, 0.95).fillCircle(cx, cy, r);
      }
      for (let x = -160; x < LW + 320; x += 330) {   // flat-topped mesas
        const mw = 150 + ((Math.abs(x) * 7) % 70), mh = 30 + ((Math.abs(x) * 5) % 22), top = C.board18HorizonY - mh;
        this.sky.fillStyle(C.board18Mesa, 0.55).fillPoints([{ x, y: C.board18HorizonY + 4 }, { x: x + 22, y: top }, { x: x + mw - 22, y: top }, { x: x + mw, y: C.board18HorizonY + 4 }], true);
        this.sky.fillStyle(C.board18Mesa, 0.35).fillRect(x + 30, top + 12, mw - 60, 4);
      }
      const nAc = Math.max(0, Math.round(C.board18Acacias || 0));
      if (nAc > 0) {
        const aStep = Math.max(60, Math.round(vw / nAc));
        for (let x = -40; x < LW + 200; x += aStep) {   // acacia trees: slim trunk, forked limbs, flat umbrella canopy
          const th = 44 + ((Math.abs(x) * 11) % 22), cw = 56 + ((Math.abs(x) * 3) % 24), ty = C.board18HorizonY - th;   // canopy sits in the open sky band above the platforms
          this.sky.lineStyle(4, C.board18Acacia, 0.8).lineBetween(x, C.board18HorizonY + 4, x + 3, ty + 10);
          this.sky.lineStyle(3, C.board18Acacia, 0.8).lineBetween(x + 3, ty + 22, x - cw * 0.32, ty + 4);
          this.sky.lineStyle(3, C.board18Acacia, 0.8).lineBetween(x + 3, ty + 20, x + cw * 0.34, ty + 2);
          this.sky.fillStyle(C.board18Acacia, 0.8).fillEllipse(x + 2, ty, cw, 16);
          this.sky.fillStyle(C.board18Acacia, 0.8).fillEllipse(x + 2, ty - 5, cw * 0.7, 10);
        }
      }
      return;
    }
    if (BD.coral) {   // 5.11.22: Board 17 sunken coral reef / deep ocean: sun-dappled turquoise-cobalt sky, slanting light rays, distant coral silhouettes and swaying kelp fronds
      this.sky.fillStyle(C.board17SkyTop, 0.72).fillRect(-2000, -2000, LW + 4000, 2170);
      this.sky.fillStyle(0x126688, 0.34).fillRect(-2000, G - 190, LW + 4000, 190);
      const nRays = Math.max(0, Math.round(C.board17Rays || 0));
      if (nRays > 0) {
        const step = Math.max(120, Math.round(520 / Math.max(1, nRays)));
        for (let x = -220; x < LW + 440; x += step) {
          const rw = 36 + ((Math.abs(x) * 7) % 34), slant = 95 + ((Math.abs(x) * 3) % 45);
          this.sky.fillStyle(C.board17RayColor, 0.085);
          this.sky.fillPoints([
            { x, y: -120 }, { x: x + rw, y: -120 },
            { x: x + rw + slant, y: G }, { x: x + slant - 12, y: G },
          ], true);
          this.sky.fillStyle(0xdffeff, 0.05);
          this.sky.fillPoints([
            { x: x + rw * 0.25, y: -120 }, { x: x + rw * 0.65, y: -120 },
            { x: x + rw * 0.65 + slant, y: G }, { x: x + rw * 0.25 + slant, y: G },
          ], true);
        }
      }
      // distant layered coral reef silhouettes
      for (let x = -120; x < LW + 320; x += 220) {
        const mh = 54 + ((Math.abs(x) * 13) % 58), mw = 135 + ((Math.abs(x) * 5) % 60);
        this.sky.fillStyle(C.board17Coral, 0.68).fillEllipse(x + mw * 0.5, G, mw, mh * 1.4);
        const fx = x + 38 + ((Math.abs(x) * 3) % 45), fh = 34 + ((Math.abs(x) * 7) % 26);
        this.sky.lineStyle(5, C.board17CoralAccent, 0.42);
        this.sky.lineBetween(fx, G, fx, G - fh);
        this.sky.lineBetween(fx, G - fh * 0.55, fx - 14, G - fh * 0.92);
        this.sky.lineBetween(fx, G - fh * 0.65, fx + 15, G - fh * 0.98);
        this.sky.fillStyle(C.board17CoralAccent, 0.38).fillCircle(fx - 14, G - fh * 0.92, 4.5).fillCircle(fx + 15, G - fh * 0.98, 4.5).fillCircle(fx, G - fh, 4.5);
      }
      // gently curving kelp fronds rising from the sea floor
      const nKelp = Math.max(0, Math.round(C.board17KelpFronds || 0));
      if (nKelp > 0) {
        const kStep = Math.max(58, Math.round(480 / Math.max(1, nKelp)));
        for (let x = -60; x < LW + 200; x += kStep) {
          const kh = 105 + ((Math.abs(x) * 11) % 115);
          this.sky.lineStyle(4, C.board17Kelp, 0.55);
          let px = x, py = G;
          for (let seg = 1; seg <= 6; seg++) {
            const nx = x + Math.sin(seg * 0.95 + x * 0.03) * 11, ny = G - (kh * seg) / 6;
            this.sky.lineBetween(px, py, nx, ny);
            this.sky.fillStyle(C.board17Kelp, 0.48).fillEllipse(nx + (seg % 2 ? 7 : -7), ny, 13, 5);
            px = nx; py = ny;
          }
        }
      }
      return;
    }
    if (BD.bamboo) {   // 5.11.21: Board 16 bamboo garden / lantern courtyard: misty jade-emerald twilight sky, layered pagodas, bamboo stalks, warm glowing paper lanterns (seeded, same every load)
      this.sky.fillStyle(C.board16SkyTop, 0.72).fillRect(-2000, -2000, LW + 4000, 2175);
      this.sky.fillStyle(C.board16Mist, 0.30).fillRect(-2000, G - 185, LW + 4000, 185);
      this.sky.fillStyle(0x4c8a72, 0.14).fillRect(-2000, G - 85, LW + 4000, 85);
      let seed = 5121; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // layered distant pagoda silhouettes
      const npg = Math.round(C.board16Pagodas * LW / C.viewW);
      for (let i = 0; i < npg; i++) {
        const px = (i + 0.45) * LW / Math.max(1, npg) + (rnd() - 0.5) * 60;
        const tiers = 3 + (i % 2), baseW = 68 + rnd() * 24;
        let ty = G;
        for (let k = 0; k < tiers; k++) {
          const tw = baseW * (1 - k * 0.2), th = 28 - k * 3;
          this.sky.fillStyle(C.board16Pagoda, 0.72).fillRect(px - tw * 0.36, ty - th, tw * 0.72, th);
          this.sky.fillStyle(C.board16Pagoda, 0.85).fillPoints([
            { x: px - tw * 0.62, y: ty - th + 3 },
            { x: px - tw * 0.44, y: ty - th - 9 },
            { x: px + tw * 0.44, y: ty - th - 9 },
            { x: px + tw * 0.62, y: ty - th + 3 },
          ], true);
          this.sky.fillStyle(C.board16Lantern, 0.35).fillRect(px - 3, ty - th * 0.65, 6, 8);
          ty -= th + 7;
        }
        this.sky.lineStyle(2, C.board16Pagoda, 0.85).beginPath().moveTo(px, ty).lineTo(px, ty - 18).strokePath();
      }
      // distant bamboo stalks with nodes and leaf tufts
      const nst = Math.round(C.board16Stalks * LW / C.viewW);
      for (let i = 0; i < nst; i++) {
        const bx = (i + 0.3 + rnd() * 0.4) * LW / Math.max(1, nst);
        const bh = 160 + rnd() * 190, lean = (rnd() - 0.5) * 26, bw = 4 + rnd() * 3;
        this.sky.lineStyle(bw, C.board16Bamboo, 0.62).beginPath().moveTo(bx, G).lineTo(bx + lean, G - bh).strokePath();
        for (let s = 1; s <= 4; s++) {
          const f = s / 4.5, sx = bx + lean * f, sy = G - bh * f;
          this.sky.fillStyle(C.board16BambooHi, 0.55).fillRect(sx - bw * 0.7, sy - 1, bw * 1.4, 2);
          if (s >= 2) {
            const side = (i + s) % 2 ? 1 : -1;
            this.sky.fillStyle(C.board16BambooHi, 0.48).fillEllipse(sx + side * 12, sy - 3, 18, 5);
            this.sky.fillStyle(C.board16BambooHi, 0.36).fillEllipse(sx + side * 9, sy + 4, 13, 4);
          }
        }
      }
      // overhead hanging paper lanterns on a scalloped courtyard cord
      const nln = Math.round(C.board16Lanterns * LW / C.viewW);
      const cordY = 76;
      this.sky.lineStyle(1.4, 0x0b1714, 0.65).beginPath().moveTo(-100, cordY);
      for (let i = 0; i < nln; i++) {
        const lx = (i + 0.5) * LW / Math.max(1, nln);
        const ly = cordY + 12 + (i % 2) * 14;
        this.sky.lineTo(lx, ly - 18);
      }
      this.sky.lineTo(LW + 100, cordY).strokePath();
      for (let i = 0; i < nln; i++) {
        const lx = (i + 0.5) * LW / Math.max(1, nln);
        const ly = cordY + 12 + (i % 2) * 14;
        this.sky.lineStyle(1.2, 0x0b1714, 0.7).beginPath().moveTo(lx, ly - 18).lineTo(lx, ly - 10).strokePath();
        this.sky.fillStyle(C.board16Lantern, 0.22).fillCircle(lx, ly, 26);
        this.sky.fillStyle(C.board16Lantern, 0.92).fillEllipse(lx, ly, 18, 22);
        this.sky.fillStyle(C.board16LanternCore, 0.82).fillEllipse(lx, ly, 9, 13);
        this.sky.fillStyle(0x2a1a10, 0.9).fillRect(lx - 5, ly - 12, 10, 3).fillRect(lx - 5, ly + 10, 10, 3);
        this.sky.lineStyle(1.4, 0xe84a36, 0.85).beginPath().moveTo(lx, ly + 13).lineTo(lx, ly + 22).strokePath();
      }
    }
    if (BD.volcano) {   // 5.11.20: Board 15 volcano / magma ridge: smoky twilight crimson-amber sky, magma horizon glow, distant volcanic peaks with warm lava fissures (seeded, same every load)
      this.sky.fillStyle(C.board15SkyTop, 0.72).fillRect(-2000, -2000, LW + 4000, 2175);
      this.sky.fillStyle(C.board15Glow, 0.26).fillRect(-2000, G - 170, LW + 4000, 170);
      this.sky.fillStyle(C.board15PeakLava, 0.16).fillRect(-2000, G - 70, LW + 4000, 70);
      let seed = 5120; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const np = Math.round(C.board15Peaks * LW / C.viewW);
      for (let i = 0; i < np; i++) {
        const px = (i + 0.4) * LW / Math.max(1, np) + (rnd() - 0.5) * 48;
        const pw = 120 + rnd() * 75, ph = 150 + rnd() * 95, craterW = 24 + rnd() * 18;
        // rising smoke plume above crater
        this.sky.fillStyle(C.board15Smoke, 0.34).fillEllipse(px + 10, G - ph - 26, craterW * 2.2, 26);
        this.sky.fillStyle(C.board15Smoke, 0.24).fillEllipse(px + 26, G - ph - 52, craterW * 2.9, 30);
        // volcanic cone silhouette
        this.sky.fillStyle(C.board15Peak, 0.84).fillPoints([
          { x: px - pw / 2, y: G }, { x: px - craterW / 2, y: G - ph },
          { x: px + craterW / 2, y: G - ph }, { x: px + pw / 2, y: G },
        ], true);
        // glowing magma crater rim & lava fissure down the slope
        this.sky.fillStyle(C.board15PeakLava, 0.72).fillEllipse(px, G - ph + 2, craterW + 4, 8);
        this.sky.lineStyle(2.2, C.board15PeakLava, 0.52).beginPath().moveTo(px - 2, G - ph + 4).lineTo(px + (rnd() - 0.5) * 18, G - ph * 0.55).lineTo(px + (rnd() - 0.5) * 28, G - ph * 0.18).strokePath();
      }
    }
    if (BD.glacier) {   // 5.11.18: Board 13 glacier/aurora sky: arctic indigo-teal bands, shimmering aurora ribbons, distant jagged ice peaks, crisp stars (seeded, same every load)
      this.sky.fillStyle(0x0b182b, 0.55).fillRect(-2000, -2000, LW + 4000, 2140);
      this.sky.fillStyle(0x214e6b, 0.30).fillRect(-2000, G - 150, LW + 4000, 150);
      let seed = 5118; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const st = Math.round(28 * LW / C.viewW);
      for (let i = 0; i < st; i++) { const sx = rnd() * LW, sy = rnd() * (G - 220), sr = 0.8 + rnd() * 1.2; this.sky.fillStyle(0xe8fbff, 0.35 + rnd() * 0.5).fillCircle(sx, sy, sr); }
      // shimmering aurora ribbons sweeping across the upper sky
      const bands = [
        [C.board13AuroraA, 76, 26, 0.0042, 0.22],
        [C.board13AuroraB, 108, 22, 0.0033, 0.19],
        [C.board13AuroraC, 58, 18, 0.0051, 0.14],
      ];
      for (const [col, baseY, amp, freq, alpha] of bands) {
        const step = 48;
        for (let ax = -120; ax < LW + 120; ax += step) {
          const y1 = baseY + Math.sin(ax * freq) * amp + Math.cos(ax * freq * 0.55) * (amp * 0.45);
          const y2 = baseY + Math.sin((ax + step) * freq) * amp + Math.cos((ax + step) * freq * 0.55) * (amp * 0.45);
          const rh = 34 + Math.sin(ax * 0.007) * 12;
          this.sky.fillStyle(col, alpha).fillPoints([
            { x: ax, y: y1 }, { x: ax + step, y: y2 },
            { x: ax + step, y: y2 + rh }, { x: ax, y: y1 + rh },
          ], true);
          this.sky.lineStyle(2, 0xd8fff5, alpha * 1.1).lineBetween(ax, y1 + 3, ax + step, y2 + 3);
        }
      }
      // distant jagged ice peaks in two depth layers
      const np = Math.round(C.board13Peaks * LW / C.viewW);
      for (let i = 0; i < np; i++) {
        const px = (i + 0.3) * LW / Math.max(1, np) + (rnd() - 0.5) * 55;
        const pw = 110 + rnd() * 90, ph = 110 + rnd() * 85;
        this.sky.fillStyle(C.board13PeakFar, 0.65).fillTriangle(px - pw / 2, G, px + pw / 2, G, px - pw * 0.08, G - ph);
        this.sky.fillStyle(0x9be2ff, 0.16).fillTriangle(px - pw * 0.08, G - ph, px + pw * 0.14, G - ph * 0.55, px - pw * 0.18, G - ph * 0.52);
      }
      for (let i = 0; i < np; i++) {
        const px = (i + 0.65) * LW / Math.max(1, np) + (rnd() - 0.5) * 55;
        const pw = 85 + rnd() * 75, ph = 70 + rnd() * 68;
        this.sky.fillStyle(C.board13Peak, 0.78).fillTriangle(px - pw / 2, G, px + pw / 2, G, px + pw * 0.05, G - ph);
        this.sky.fillStyle(0xd8f6ff, 0.24).fillTriangle(px + pw * 0.05, G - ph, px + pw * 0.2, G - ph * 0.58, px - pw * 0.1, G - ph * 0.58);
      }
    }
    if (BD.cavern) {   // 5.11.17: Board 12 crystal cavern: deep indigo depth band, ceiling stalactites, glowing cyan/amethyst crystal clusters (seeded, same every load)
      this.sky.fillStyle(0x13162b, 0.55).fillRect(-2000, -2000, LW + 4000, 2120);
      this.sky.fillStyle(0x2a2f57, 0.25).fillRect(-2000, G - 130, LW + 4000, 130);
      let seed = 5117; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const ns = Math.round(C.board12Stalactites * LW / C.viewW);
      for (let i = 0; i < ns; i++) {
        const sx = (i + 0.3) * LW / Math.max(1, ns) + (rnd() - 0.5) * 44;
        const sw = 20 + rnd() * 26, sh = 46 + rnd() * 68;
        this.sky.fillStyle(i % 2 ? C.board12Stalactite : C.board12StalactiteFar, 0.65).fillTriangle(sx - sw / 2, -20, sx + sw / 2, -20, sx + (rnd() - 0.5) * 8, sh);
      }
      const nc = Math.round(C.board12Crystals * LW / C.viewW);
      for (let i = 0; i < nc; i++) {
        const cx = (i + 0.45) * LW / Math.max(1, nc) + (rnd() - 0.5) * 50;
        const col = i % 2 ? C.board12CrystalB : C.board12CrystalA;
        this.sky.fillStyle(col, 0.1).fillCircle(cx, G - 26, 34 + rnd() * 14);
        for (let k = -1; k <= 1; k++) {
          const h = (k === 0 ? 46 : 28) + rnd() * 18, w = k === 0 ? 11 : 8, ox = cx + k * 12, lean = k * 7;
          this.sky.fillStyle(col, 0.38).fillPoints([
            { x: ox - w / 2, y: G }, { x: ox + w / 2, y: G },
            { x: ox + lean + w * 0.25, y: G - h * 0.72 }, { x: ox + lean, y: G - h }, { x: ox + lean - w * 0.25, y: G - h * 0.72 },
          ], true);
          this.sky.lineStyle(1, 0xffffff, 0.24).lineBetween(ox, G - 4, ox + lean, G - h + 3);
        }
      }
    }
    if (BD.factory) {   // 5.11.16: Board 11 workshop/factory: warm brick-amber sky glow, distant smokestacks and silhouetted gears (seeded, same every load)
      this.sky.fillStyle(0xc27a4d, 0.35).fillRect(-2000, -2000, LW + 4000, 2180);
      this.sky.fillStyle(0xf0c286, 0.28).fillRect(-2000, G - 130, LW + 4000, 130);
      let seed = 5116; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const ns = Math.round(C.board11Stacks * LW / C.viewW);
      for (let i = 0; i < ns; i++) {
        const bx = (i + 0.35) * LW / Math.max(1, ns) + (rnd() - 0.5) * 60;
        const bw = 70 + rnd() * 55, bh = 56 + rnd() * 38;
        this.sky.fillStyle(C.board11FactoryFar, 0.36).fillRect(bx - bw / 2, G - bh, bw, bh);
        // sawtooth roof
        for (let s = 0; s < 3; s++) { const sx = bx - bw / 2 + s * (bw / 3); this.sky.fillTriangle(sx, G - bh, sx + bw / 6, G - bh - 16, sx + bw / 3, G - bh); }
        // smokestack + faint rising steam puffs
        const stx = bx + bw * 0.22, sth = bh + 44 + rnd() * 34;
        this.sky.fillStyle(C.board11Factory, 0.42).fillPoints([{ x: stx - 8, y: G - bh }, { x: stx - 5, y: G - sth }, { x: stx + 5, y: G - sth }, { x: stx + 8, y: G - bh }], true);
        this.sky.fillStyle(0xf5e3cf, 0.22);
        for (let p = 0; p < 3; p++) this.sky.fillCircle(stx + 8 + p * 12, G - sth - 10 - p * 11, 7 + p * 3.5);
      }
      const ng = Math.round(C.board11Gears * LW / C.viewW);
      for (let i = 0; i < ng; i++) {
        const gx = (i + 0.5) * LW / Math.max(1, ng) + (rnd() - 0.5) * 55;
        const gy = G - 48 - rnd() * 145, gr = 18 + rnd() * 20, teeth = 8 + (i % 3) * 2;
        this.sky.fillStyle(C.board11Factory, 0.22).fillCircle(gx, gy, gr);
        for (let t = 0; t < teeth; t++) {
          const a = (t / teeth) * Math.PI * 2;
          this.sky.fillCircle(gx + Math.cos(a) * (gr + 3.5), gy + Math.sin(a) * (gr + 3.5), 4.2);
        }
        this.sky.fillStyle(C.board11Sky, 0.55).fillCircle(gx, gy, gr * 0.42);
      }
    }
    if (BD.winter && C.board10Pines > 0) {   // 5.11.15: Board 10 winter snow: distant snowy pines along the ground line (seeded, same every load)
      let seed = 5115; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const np = Math.round(C.board10Pines * LW / C.viewW);
      for (let i = 0; i < np; i++) {
        const x = (i + 0.5) * LW / Math.max(1, np) + (rnd() - 0.5) * 70, ph = 52 + rnd() * 44, pw = 24 + rnd() * 16;
        this.sky.fillStyle(C.board10Pine, 0.55).fillTriangle(x, G - ph, x - pw * 0.6, G, x + pw * 0.6, G);
        this.sky.fillStyle(C.board10Pine, 0.45).fillTriangle(x, G - ph * 1.18, x - pw * 0.45, G - ph * 0.45, x + pw * 0.45, G - ph * 0.45);
        this.sky.fillStyle(C.board10SnowCap, 0.85).fillTriangle(x, G - ph * 1.18, x - pw * 0.22, G - ph * 0.82, x + pw * 0.22, G - ph * 0.82);
      }
    }
    if (BD.orchard) {   // 5.11.14: Board 9 autumn orchard: distant rolling plum hills and rows of round orchard trees along the ground line (seeded, same every load)
      let seed = 5114; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const nh = Math.max(1, Math.round(C.board9Hills * LW / C.viewW));
      for (const [col, a, hgt, lift] of [[C.board9HillFar, 0.35, 120, 40], [C.board9Hill, 0.4, 80, 0]]) {   // far hills, then nearer hills
        const pts = [{ x: 0, y: G }];
        for (let i = 0; i <= nh * 2; i++) pts.push({ x: i * LW / (nh * 2), y: G - lift - hgt * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.3 + (lift ? 0.7 : 0)))) - rnd() * 10 });
        pts.push({ x: LW, y: G });
        this.sky.fillStyle(col, a).fillPoints(pts, true);
      }
      const nt = Math.round(C.board9Trees * LW / C.viewW);
      for (let i = 0; i < nt; i++) {
        const x = (i + 0.5) * LW / Math.max(1, nt) + (rnd() - 0.5) * 90, r = 22 + rnd() * 14, th = 26 + rnd() * 12;
        this.sky.fillStyle(C.board9Tree, 0.42).fillRect(x - 3, G - th - 4, 6, th + 4);
        this.sky.fillStyle(C.board9Tree, 0.42).fillCircle(x, G - th - r * 0.7, r);
        this.sky.fillCircle(x - r * 0.6, G - th - r * 0.3, r * 0.7); this.sky.fillCircle(x + r * 0.6, G - th - r * 0.3, r * 0.7);
      }
    }
    if (BD.coast) {   // 5.11.13: Board 8 coast: soft cloud bands high in the sky, distant lighthouses and sails along the ground line (seeded, same every load)
      let seed = 5113; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const nc = Math.round(C.board8Clouds * LW / C.viewW);
      for (let i = 0; i < nc; i++) {
        const x = rnd() * LW, y = 40 + rnd() * 150, w = 90 + rnd() * 120, h = 12 + rnd() * 10;
        this.sky.fillStyle(C.board8Cloud, 0.42 + rnd() * 0.25);
        this.sky.fillEllipse(x, y, w, h); this.sky.fillEllipse(x - w * 0.22, y - h * 0.35, w * 0.45, h * 1.1); this.sky.fillEllipse(x + w * 0.18, y - h * 0.45, w * 0.5, h * 1.3);
      }
      const nm = Math.round(C.board8Marks * LW / C.viewW), base = G;
      for (let i = 0; i < nm; i++) {
        const x = (i + 0.5) * LW / Math.max(1, nm) + (rnd() - 0.5) * 120;
        if (i % 2 === 0) {   // lighthouse: tapered tower with stripes and a lamp room
          const h = 120 + rnd() * 30, wb = 26, wt = 16;
          this.sky.fillStyle(C.board8Mark, 0.38);
          this.sky.fillPoints([{ x: x - wb / 2, y: base }, { x: x - wt / 2, y: base - h }, { x: x + wt / 2, y: base - h }, { x: x + wb / 2, y: base }], true);
          this.sky.fillRect(x - wt / 2 - 3, base - h - 12, wt + 6, 12);
          this.sky.fillTriangle(x - wt / 2 - 5, base - h - 12, x + wt / 2 + 5, base - h - 12, x, base - h - 24);
        } else {   // sailboat: hull and two sails
          const bx = x + 60;
          this.sky.fillStyle(C.board8Mark, 0.34);
          this.sky.fillPoints([{ x: bx - 34, y: base - 6 }, { x: bx + 34, y: base - 6 }, { x: bx + 24, y: base }, { x: bx - 24, y: base }], true);
          this.sky.fillTriangle(bx - 3, base - 10, bx - 3, base - 70, bx - 30, base - 10);
          this.sky.fillTriangle(bx + 3, base - 10, bx + 3, base - 58, bx + 26, base - 10);
        }
      }
    }
    if (BD.canyon && C.board7Mesas > 0) {   // 5.11.12: Board 7 desert canyon: distant flat-topped mesa silhouettes along the ground line (seeded, same every load)
      let seed = 5112; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const n = Math.round(C.board7Mesas * LW / C.viewW);
      for (let layer = 0; layer < 2; layer++) {
        const cnt = layer ? n : Math.round(n * 0.8), base = G - (layer ? 0 : 10);
        for (let i = 0; i < cnt; i++) {
          const x = rnd() * LW, w = (layer ? 120 : 170) + rnd() * 90, h = (layer ? 60 : 95) + rnd() * 45, top = w * (0.62 + rnd() * 0.2), step = w * 0.08;
          this.sky.fillStyle(layer ? C.board7Mesa : C.board7MesaFar, layer ? 0.42 : 0.3);
          this.sky.fillPoints([{ x: x - w / 2, y: base }, { x: x - w / 2 + step, y: base - h * 0.55 }, { x: x - top / 2 - step, y: base - h * 0.62 }, { x: x - top / 2, y: base - h },
            { x: x + top / 2, y: base - h }, { x: x + top / 2 + step, y: base - h * 0.62 }, { x: x + w / 2 - step, y: base - h * 0.55 }, { x: x + w / 2, y: base }], true);
          if (layer && rnd() > 0.5) { const bx = x + w * 0.75, bw = 34 + rnd() * 20, bh = 40 + rnd() * 30; this.sky.fillPoints([{ x: bx - bw / 2, y: base }, { x: bx - bw * 0.36, y: base - bh }, { x: bx + bw * 0.36, y: base - bh }, { x: bx + bw / 2, y: base }], true); }   // a butte beside some mesas
        }
      }
    }
    if (BD.glade && C.board6Pines > 0) {   // 5.11.11: Board 6 forest glade: rows of distant emerald pines along the ground line (seeded, same every load)
      let seed = 5111; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const n = Math.round(C.board6Pines * LW / C.viewW);
      for (let layer = 0; layer < 2; layer++) {
        const cnt = layer ? n : Math.round(n * 0.7);
        for (let i = 0; i < cnt; i++) {
          const x = rnd() * LW, h = (layer ? 70 : 110) + rnd() * 40, w = h * 0.42, base = G - (layer ? 0 : 6);
          this.sky.fillStyle(C.board6Pine, layer ? 0.28 : 0.16);
          for (let t = 0; t < 3; t++) { const ty = base - h + t * h * 0.26, tw = w * (0.55 + t * 0.22); this.sky.fillTriangle(x, ty, x - tw / 2, ty + h * 0.36, x + tw / 2, ty + h * 0.36); }
          this.sky.fillRect(x - 2, base - h * 0.12, 4, h * 0.12);
        }
      }
    }
    if (BD.dawn) {   // 5.11.10: Board 5 misty dawn: a pale sun low on the left and soft mist bands (seeded, same every load)
      this.sky.fillStyle(C.board5Sun, 0.55).fillCircle(150, G - 250, 46); this.sky.fillStyle(C.board5Sun, 0.22).fillCircle(150, G - 250, 72);
      let seed = 5110; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const n = Math.round(C.board5Mist * LW / C.viewW);
      for (let i = 0; i < n; i++) { const x = rnd() * LW, y = 60 + rnd() * (G - 200), w = 90 + rnd() * 120, h = 10 + rnd() * 12; this.sky.fillStyle(0xffffff, 0.16 + rnd() * 0.14).fillEllipse(x, y, w, h); }
    }
  }
  view() { const cam = this.cameras.main; const w = cam.width / cam.zoom; return { x0: cam.scrollX + (cam.width - w) / 2, w }; }
  topY() { return C.radius + C.topPad; }
  spawn() { const gx = this.guy.body.center.x; this.b = { x: gx, y: this.topY(), vx: 0, vy: 0, mode: 'fall', t: 0, swayT: 0, lastHit: -1e9, alive: true }; }
  onGround() { const b = this.guy.body; return b.blocked.down || b.touching.down; }
  solidTopUnder(x, y0, y1) { for (const [sx, sy, w] of SOLIDS) if (x >= sx && x <= sx + w && sy >= y0 && sy <= y1) return sy; return null; }
  solidTopHit(x, y0, y1) { let best = null; for (const r of (C.cratesOn && this.crates ? this.crates.map((c) => c.rect) : []).concat(this.movers ? this.movers.map((m) => m.rect) : []).concat(this.crumbleRects()).concat(this.bridgeRects()).concat(this.gateRects())) if (x >= r[0] && x <= r[0] + r[2] && r[1] >= y0 && r[1] <= y1 && (!best || r[1] < best[1])) best = r; for (const r of SOLIDS) if (x >= r[0] && x <= r[0] + r[2] && r[1] >= y0 && r[1] <= y1 && (!best || r[1] < best[1])) best = r; return best; }   // 5.11.2: the highest solid top crossed, as the rect
  groundUnder(x) { for (let i = 0; i < BD.groundN; i++) { const [sx, , w] = SOLIDS[i]; if (x >= sx && x <= sx + w) return true; } return false; }   // 5.11.2: is there ground (not a pit) under x
  landOnObject(b, rct, now) {   // 5.11.2: sit on the object top; after objectRestMs slide toward the nearer edge (or the edge away from a wall) and drop off
    const [sx, sy, w] = rct; b.y = sy - C.radius; b.vy = 0; b.vx = 0;
    if (b.mode !== 'rest') { b.mode = 'rest'; b.restAt = now; b.restOn = rct; const dl = b.x - sx, dr = sx + w - b.x; b.slideDir = this.solidAt(sx - 2, sy + 4) && !this.solidAt(sx + w + 2, sy + 4) ? 1 : this.solidAt(sx + w + 2, sy + 4) && !this.solidAt(sx - 2, sy + 4) ? -1 : (dl <= dr ? -1 : 1); }
  }
  solidAt(x, y) { return this.crumbleRects().some((r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) || this.bridgeRects().some((r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) || (this.movers || []).some((m) => x >= m.rect[0] && x <= m.rect[0] + m.rect[2] && y >= m.rect[1] && y <= m.rect[1] + m.rect[3]) || (C.cratesOn && this.crates ? this.crates : []).some((c) => x >= c.rect[0] && x <= c.rect[0] + c.rect[2] && y >= c.rect[1] && y <= c.rect[1] + c.rect[3]) || SOLIDS.some(([sx, sy, w, h]) => x >= sx && x <= sx + w && y >= sy && y <= sy + h); }
  // 5.11.9 moving platforms (Board 4). Smooth sine oscillation from the run clock; reset to the start phase on every restart.
  moverPos(m, t) {
    const d = m.d, a = (t * C.moverSpeedMul / Math.max(0.2, d.period)) * Math.PI * 2 + (d.phase || 0);
    const cx = d.x + (d.kind === 'h' ? Math.sin(a) * d.ax : 0), top = d.y + (d.kind === 'v' ? Math.sin(a) * d.ay : 0);
    return [cx - m.w / 2, top];
  }
  placeMovers(t) {
    for (const m of this.movers) {
      const [nx, ny] = this.moverPos(m, t), [px, py] = this.moverPos(m, t - 1 / 120);
      m.dx = t > 0 ? nx - px : 0; m.dy = t > 0 ? ny - py : 0;
      if (t === 0) { m.dx = 0; m.dy = 0; }
      m.rect[0] = nx; m.rect[1] = ny;
      m.go.setPosition(nx + m.w / 2, ny + m.h / 2); m.go.body.updateFromGameObject();
    }
  }
  onMover(m, gb) {   // standing on this mover: feet at its top, overlapping it, not rising
    const [mx, my, mw] = m.rect, sl = C.moverStandSlack;
    return gb.right > mx + 2 && gb.left < mx + mw - 2 && Math.abs(gb.bottom - my) <= sl && gb.velocity.y >= -1;
  }
  stepMovers(dt) {
    if (!this.movers.length) { this.mg.clear(); this.rideOn = null; return; }
    const gb = this.guy.body;
    let ride = this.rideOn && this.movers.includes(this.rideOn) ? this.rideOn : null;
    if (!ride) ride = this.movers.find((m) => this.onMover(m, gb)) || null;
    if (!this.ending && !this.cleared) this.moverT += dt * (this.slowMoActive(this.time.now) ? C.slowMoWorldMul : 1);   // 5.11.25: slow-motion slows moving platforms
    const prev = this.movers.map((m) => [m.rect[0], m.rect[1]]);
    this.placeMovers(this.moverT);
    if (ride) {
      const i = this.movers.indexOf(ride), dx = ride.rect[0] - prev[i][0], dy = ride.rect[1] - prev[i][1];
      if (this.onMover(ride, gb) || Math.abs(gb.bottom - prev[i][1]) <= C.moverStandSlack + 2) {
        gb.x += dx; gb.y += dy; gb.updateCenter();
        // keep his feet on the top after a vertical move
        if (Math.abs(gb.bottom - ride.rect[1]) <= C.moverStandSlack + 4 && gb.velocity.y >= -1) { gb.y += ride.rect[1] - gb.bottom; gb.updateCenter(); }
        this.rideOn = ride;
      } else this.rideOn = null;
    } else this.rideOn = null;
    // a balloon resting on a mover rides with it
    const b = this.b;
    if (b && b.alive && b.mode === 'rest' && b.restOn) { const m = this.movers.find((mm) => mm.rect === b.restOn); if (m) { const i = this.movers.indexOf(m); b.x += m.rect[0] - prev[i][0]; b.y = m.rect[1] - C.radius; } }
    this.drawMovers();
  }
  resetMovers() { this.moverT = 0; this.rideOn = null; this.placeMovers(0); }   // 5.11.9: back to the starting phase
  drawMovers() {
    const g = this.mg; g.clear();
    for (const m of this.movers) {
      const [x, y, w, h] = m.rect, col = COLORS.mover || 0xc9b27a;
      g.fillStyle(col, 1).fillRoundedRect(x, y, w, h, 5);
      g.lineStyle(2, 0x000000, 0.35).strokeRoundedRect(x, y, w, h, 5);
      g.fillStyle(0xffffff, 0.35); g.fillRect(x + 6, y + 3, w - 12, 3);   // top highlight
      g.fillStyle(0x000000, 0.3); for (const px of [x + 10, x + w - 10]) g.fillCircle(px, y + h - 5, 2);   // rivets
      if (m.d.kind === 'v') { g.lineStyle(1, 0xffffff, 0.18); g.lineBetween(x + w / 2, y + h, x + w / 2, G); }   // faint lift guide down to the ground
    }
  }
  update(time, dms) {
    const dt = Math.min(0.05, dms / 1000); this.frames++;
    const body = this.guy.body, now = this.time.now;
    const lgGuy = this.lowGravAt(body.center.x, body.bottom);   // 5.11.22: inside a low-gravity float zone?
    const prevGuyLg = this.guyLowGravOn;
    this.guyLowGravOn = lgGuy ? lgGuy.idx : -1;
    if (this.guyLowGravOn >= 0 && prevGuyLg < 0) { this.lowGravGuyEntries = (this.lowGravGuyEntries || 0) + 1; this.lowGravChime(now); }
    body.setGravityY(C.gravity * (lgGuy ? C.lowGravGuyMul : 1) - this.physics.world.gravity.y);
    const S = getSettings();
    for (const [id, pr] of [...this.presses]) if (now - pr.t >= S.tapMs) this.promotePress(id);   // a press held past tapMs turns into a run
    const kAxis = (this.keys.right.isDown || this.keys.d.isDown ? 1 : 0) - (this.keys.left.isDown || this.keys.a.isDown ? 1 : 0);
    let want = 0, tv = 0;
    if (this.steer.id !== null) {   // run toward the finger: full speed at fullSpeedPx away
      const dx = this.steer.sx + this.cameras.main.scrollX - body.center.x, adx = Math.abs(dx), span = Math.max(1, (S.fullSpeedPx ?? 150) - STEER_DEAD);
      if (adx > STEER_DEAD) { want = Math.sign(dx); tv = want * C.run * Math.min(1, (adx - STEER_DEAD) / span); }
    }
    if (kAxis !== 0) { want = kAxis; tv = kAxis * C.run; }
    if (tv !== 0 && this.dashActive(now)) tv *= C.dashBoostMul;   // 5.11.27: speed-boost dash boots scale his horizontal run speed
    if (tv !== 0 && this.pinwheelTailwindActive(now)) tv *= C.pinwheelSpeedMul;   // 5.11.41: pinwheel tailwind scales his horizontal run speed
    if (tv !== 0 && this.anvilEmberActive(now)) tv *= C.anvilSpeedMul;   // 5.11.49: ember-sprint aura scales his horizontal run speed
    let AJ = false;
    if (AUTO && !kAxis && this.steer.id === null) { const a = this.autopilot(); want = (a.R ? 1 : 0) - (a.L ? 1 : 0); tv = want * C.run; AJ = a.J; }
    const ground = this.onGround(); if (ground) this.lastGround = now;
    if (this.hopping && ground && now - this.hopAt > 80) this.hopping = false;
    if (this.cleared) { want = 0; tv = 0; AJ = false; this.steer.id = null; }   // 5.11.5: no steering during the win screen
    const cvGuy = (ground && !this.hopping && !this.cleared && !this.ending && now >= (this.stumbleUntil || 0)) ? this.conveyorAt(body.center.x, body.bottom) : null;   // 5.11.16: conveyor belt under his feet
    this.conveyorOn = cvGuy ? this.conveyors.indexOf(cvGuy) : -1;
    const icGuy = (ground && !this.hopping && !this.cleared && !this.ending && now >= (this.stumbleUntil || 0)) ? this.iceAt(body.center.x, body.bottom) : null;   // 5.11.18: slippery ice patch under his feet
    this.iceOn = icGuy ? this.icePatches.indexOf(icGuy) : -1;
    const beltVx = cvGuy ? cvGuy.dir * cvGuy.speed : 0;
    if (now < (this.stumbleUntil || 0)) body.setVelocityX(this.stumbleDir * C.walkerKnockPx);   // 5.11.4: stumble knockback holds for walkerStumbleMs
    else if (this.hopping) body.setVelocityX(this.hopVx);
    else {
      const vx = body.velocity.x;
      const ringBoostActive = now < (this.guyRingBoostUntil || 0);   // 5.11.21: boost ring speed surge
      const boostVx = ringBoostActive ? (want === -this.guyRingBoostDir ? 0 : this.guyRingBoostDir * C.ringBoostVx * (want === 0 ? 0.75 : 1)) : 0;
      const targetVx = (want === this.guyRingBoostDir && ringBoostActive ? Math.sign(tv) * Math.max(Math.abs(tv), C.ringBoostVx) : (want === 0 && ringBoostActive ? boostVx : tv)) + beltVx;
      let rate = want === 0 ? (ringBoostActive ? C.decel * 0.25 : C.decel) : (Math.sign(vx) && Math.sign(vx) !== want ? C.turn : C.accel);
      if (icGuy) {
        rate *= (want === 0 ? C.iceFrictionMul : C.iceAccelMul);
        const skidding = (want === 0 && Math.abs(vx) > 45) || (want !== 0 && Math.sign(vx) === -want && Math.abs(vx) > 35);
        if (skidding && now - (this.lastIceSparkle || -1e9) >= 45) {
          this.lastIceSparkle = now;
          for (let k = 0; k < 2; k++) this.iceSparkles.push({ x: body.center.x + (Math.random() - 0.5) * 14, y: icGuy.y - 2 - Math.random() * 5, vx: -Math.sign(vx) * (22 + Math.random() * 44), vy: -18 - Math.random() * 32, t: now });
        }
      }
      body.setVelocityX(vx < targetVx ? Math.min(targetVx, vx + rate * dt) : Math.max(targetVx, vx - rate * dt));
    }
    this.runDir = this.hopping ? this.runDir : want;
    if (want) { this.facing = want; if (!this.hopping) this.lastFacing = want; }
    this.wantDir = this.ending || this.cleared ? 0 : want;   // 5.11.7: steering direction, used to push crates
    if (AJ && !this.autoJumpHeld && ground) this.hop(want || this.lastFacing);   // test driver hops
    this.autoJumpHeld = AJ;
    if (Math.abs(body.velocity.x) > 8) this.phase += dt * Math.abs(body.velocity.x) / 22;
    this.dist = Math.max(this.dist || 0, body.center.x - C.startX);
    if (body.top > C.worldH + 40) {   // fell in a pit
      this.pitFalls = (this.pitFalls || 0) + 1;
      if (C.popRestarts) this.endRun(now); else body.reset(C.startX, G - GUY.height / 2);
    }
    this.stepHourglasses(dt, now);   // 5.11.25: time-slow hourglasses; pickups start slow-motion before movers, crumbles and walkers step
    this.stepFeathers(dt, now);   // 5.11.26: double-jump feathers
    this.stepDashBoots(dt, now);   // 5.11.27: speed-boost dash boots
    this.stepStarDoublers(dt, now);   // 5.11.28: 2x coin-doubler stars
    this.stepPowerGloves(dt, now);   // 5.11.29: power-tap gloves
    this.stepFreezeCrystals(dt, now);   // 5.11.30: walker-freeze crystals
    this.stepTetherOrbs(dt, now);   // 5.11.31: balloon tether orbs
    this.stepGiantBerries(dt, now);   // 5.11.32: giant balloon berries
    this.stepHoverHalos(dt, now);   // 5.11.33: balloon hover halos
    this.stepThermalVents(dt, now);   // 5.11.34: volcanic thermal vents
    this.stepCurrentRings(dt, now);   // 5.11.35: aerial coral current rings
    this.stepAppleBaskets(dt, now);   // 5.11.36: cradle-and-toss apple baskets
    this.stepMoonLanterns(dt, now);   // 5.11.37: moon-gravity lanterns
    this.stepMagicCarpets(dt, now);   // 5.11.38: hovering oasis carpets
    this.stepTempleGongs(dt, now);   // 5.11.39: temple wind-chime gongs
    this.stepFireflyJars(dt, now);   // 5.11.40: firefly lantern jars and coin-pulling swarm
    this.stepPinwheels(dt, now);   // 5.11.41: windmill breeze pinwheels and turning background mill sails
    this.stepPrismShards(dt, now);   // 5.11.42: crystal prism shards and frost shield halo
    this.stepTimeCogs(dt, now);   // 5.11.43: clockwork time cogs and turning background foundry gears
    this.stepBuoyBells(dt, now);   // 5.11.44: harbor buoy bells bobbing in the lantern harbor
    this.stepAuroraRings(dt, now);   // 5.11.45: aurora star rings and the aurora trail halo
    this.stepDustDevils(dt, now);   // 5.11.46: canyon dust devils swirling in the red-rock mesa
    this.stepPearlClams(dt, now);   // 5.11.47: abyssal pearl clams and the bubble-cushion aura in the coral trench
    this.stepThermalKites(dt, now);   // 5.11.48: alpine thermal kites and the glider-float wing-stream ribbons on the alpine ridge
    this.stepAnvilSprings(dt, now);   // 5.11.49: forge anvil springs, shockwave rings and the ember-sprint trail in the obsidian forge
    this.stepVineSlings(dt, now);   // 5.11.50: canopy vine slings and the emerald canopy-reach leaf-ring in the rainforest canopy
    this.stepMovers(dt);   // 5.11.9: move platforms and carry whoever stands or rests on them
    this.stepUpdrafts(dt, now);   // 5.11.10
    this.stepSprings(now);   // 5.11.11: spring pads launch him when he lands or steps on one
    this.stepCrumbles(now);   // 5.11.12: crumble bridges shake, drop away and come back
    this.stepWinds(dt);   // 5.11.13: crosswind zones drift their breeze streaks
    this.stepCheckpoints(now);   // 5.11.14: checkpoint posts activate when he passes them with the balloon alive
    this.stepKeysGates(now);   // 5.11.15: key pickup and locked gate opening/blocking
    this.stepSnow(now);   // 5.11.15: optional light falling snow flecks on Board 10
    this.stepConveyors(dt);   // 5.11.16: animate and draw conveyor belts
    this.stepSwitches(now);   // 5.11.17: floor switches and retractable timed bridges
    this.stepIce(dt, now);   // 5.11.18: slippery ice patches and frost-sparkle particles
    this.stepBalloon(dt, now);
    this.stepBumpers(dt, now);   // 5.11.19: bouncy pinball bumpers ricochet balloon & guy without popping
    this.stepPortals(dt, now);   // 5.11.20: paired teleport portals warp guy and balloon without popping
    this.stepBoostRings(dt, now);   // 5.11.21: floating boost rings award bonus coins and speed-and-lift surge without popping balloon
    this.stepLowGravZones(dt, now);   // 5.11.22: low-gravity float zones draw rising bubble columns and soften gravity without popping the balloon
    this.stepMagnets(dt, now);   // 5.11.23: collectible coin magnets pull nearby coins to the guy without popping the balloon
    this.stepShields(dt, now);   // 5.11.24: balloon shield bubbles wrap the balloon in a 1-hit barrier
    if (!this.ending && !this.cleared) this.stepCoins(now);   // 5.11.3 (5.11.5: paused on the win screen)
    this.stepFlag(now);   // 5.11.5
    this.stepCrates(dt, now);   // 5.11.7: push crates he is walking into
    this.stepHazards(now);   // 5.11.8
    this.stepWalkers(dt, now);   // 5.11.4
    this.prevGuyBottom = body.bottom;
    this.draw(now);
  }
  stepBalloon(dt, now) {
    const b = this.b; if (!b.alive) return;
    if (this.appleBasketHeldStep(b, now, dt)) return;   // 5.11.36: cradled in an apple basket: stays put until the auto-toss or his tap (never pops)
    const gb = this.guy.body, r = C.radius, top = this.topY();
    if (this.cleared && b.y + r >= G - C.flagCelebrateRise) {   // 5.11.5: win screen celebration: the balloon floats back up before it can reach the ground, so it never pops
      b.vy = -Math.sqrt(2 * C.riseG * Math.max(C.minRise, b.y - top)); b.mode = 'rise'; b.restOn = null; b.restConveyor = null; b.restIce = null;
    }
    // hit: hands (last drawn pose) or head inside reach
    const pts = [[gb.center.x, gb.y + 16]];
    if (this.pose && this.pose.hand) for (const s of ['-1', '1']) { const h = this.pose.hand[s]; if (h) pts.push([h.x, h.y]); }
    const pwr = this.powerGloveActive(now);   // 5.11.29: Power Tap widens his balloon-tap reach
    const vrs = this.vineReachScale(now);   // 5.11.50: canopy-reach aura widens his whole balloon-bop hit radius by vineReachMul
    const gsc = this.giantScale(now);   // 5.11.32: Giant Balloon widens the balloon's tap radius
    const near = pts.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < (r * gsc + C.reach * (pwr ? C.powerGloveReachMul : 1)) * vrs);
    if (near && now - b.lastHit > C.hitCooldownMs && b.vy > -200) {
      b.lastHit = now; this.hits++; this.swingAt = now; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xffffff });
      const rise = Math.max(C.minRise, b.y - top);
      b.vy = -Math.sqrt(2 * C.riseG * rise) * (pwr ? C.powerGloveLiftMul : 1); b.mode = 'rise'; b.restOn = null; b.restConveyor = null; b.restIce = null;   // 5.11.29: Power Tap adds extra upward lift
      if (pwr) { this.powerGloveBursts = this.powerGloveBursts || []; this.powerGloveBursts.push({ x: b.x, y: b.y, t0: now }); }   // 5.11.29: golden-emerald burst on a Power Tap
      const tp = pts.reduce((m, p) => (Math.hypot(b.x - p[0], b.y - p[1]) < Math.hypot(b.x - m[0], b.y - m[1]) ? p : m), pts[0]);   // the hand or head that touched it
      const off = Math.abs(b.x - tp[0]) > 4 ? Math.sign(b.x - tp[0]) : 0, side = Math.abs(tp[0] - gb.center.x) > gb.halfWidth + 6;   // a touch from a hand out to the side pushes it away; a touch from below (under the balloon) only carries his motion
      b.vx = gb.velocity.x * C.carry + (side ? off * C.hitPushPx : 0);   // 5.11.1: carry his motion, plus a nudge away from the side he touched
    }
    // vertical: rise decelerates at riseG and stops at the top; then a light balloon falls with air drag toward a slow terminal speed
    const prevBottom = b.y + r;
    const lgBal = this.lowGravAt(b.x, b.y);   // 5.11.22: balloon inside a low-gravity float zone? Softens downward gravity without ever popping it
    const prevBalLg = this.balloonLowGravOn;
    this.balloonLowGravOn = lgBal ? lgBal.idx : -1;
    if (this.balloonLowGravOn >= 0 && prevBalLg < 0) { this.lowGravBalloonEntries = (this.lowGravBalloonEntries || 0) + 1; this.lowGravChime(now); }
    if (b.mode === 'rise') { b.vy += C.riseG * dt; if (b.vy >= 0 || b.y <= top) { b.vy = 0; b.mode = 'fall'; b.t = 0; } }
    else { const term = ((G - r - top) / Math.max(0.3, C.fallSecs)) * (lgBal ? C.lowGravBalloonMul : 1) * (this.slowMoActive(now) ? C.slowMoBalloonMul : 1) * (this.giantActive(now) ? C.giantBerryFallMul : 1) * (this.moonActive(now) ? C.moonLanternGravMul : 1) * (this.auroraTrailActive(now) ? C.auroraGravMul : 1);   b.vy += (term * C.drag - C.drag * b.vy) * dt; b.t += dt; }   // 5.11.25: slow-motion softens the balloon's fall
    const up = this.updraftAt(b);   // 5.11.10: inside an updraft column?
    if (up) {
      if (b.mode === 'rest') { b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null; }   // an updraft lifts it off an object top
      if (b.vy > -C.updraftMaxVy) b.vy = Math.max(-C.updraftMaxVy, b.vy - C.updraftLift * dt);   // the lift never pushes it up faster than updraftMaxVy (a faster rise from a hit is left alone)
    }
    this.updraftOn = up ? this.updrafts.indexOf(up) : -1;
    const tv = this.thermalVentAt(b);   // 5.11.34: inside a volcanic thermal vent's warm updraft column?
    if (tv) {
      if (b.mode === 'rest') { b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null; }   // the thermal column lifts it off an object top
      if (b.vy > C.thermalVentMaxUpVy) b.vy = Math.max(C.thermalVentMaxUpVy, b.vy - C.thermalVentLiftAccel * dt);   // smooth lift, never faster upward than thermalVentMaxUpVy (a faster rise from a tap is left alone)
    }
    this.thermalVentOn = tv ? this.thermalVents.indexOf(tv) : -1;
    this.applyThermalGlide(b, now);   // 5.11.48: glider-float aura caps the balloon's downward speed before it moves
    b.y = Math.max(top, b.y + b.vy * dt);
    if (tv && b.y + r > G - 2) { b.y = G - r - 2; if (b.vy > 0) b.vy = 0; b.mode = 'fall'; }   // 5.11.34: the column keeps the balloon off the ground inside it
    if (up) {   // gentle centering toward the column, with a soft sway
      b.vx += (up.x - b.x) * C.updraftCenter * dt;
      b.x += Math.sin(this.updraftT * Math.PI * 2 * C.updraftSwayHz) * C.updraftSway * dt;
    }
    // horizontal: 5.11.1 no auto-follow by default; horizontal air drag coasts it to a stop; plus a gentle sway on the way down. Only an optional follow dial pulls it toward him.
    if (!(b.mode === 'rest' && b.restIce)) b.vx -= b.vx * Math.min(1, C.hDrag * dt);
    if (C.follow > 0) { const tvx = clamp((gb.center.x - b.x) * C.follow, -C.followMax, C.followMax); b.vx += (tvx - b.vx) * Math.min(1, 2.5 * dt); }
    const swayV = b.mode === 'fall' ? Math.cos(b.t * Math.PI * 2 * C.swayHz) * C.sway * Math.PI * 2 * C.swayHz * Math.min(1, b.t) : 0;
    const wz = this.windAt(b);   // 5.11.13: inside a crosswind zone? Smooth sideways push, capped at windMaxVx in the wind direction; never pops it
    if (wz) {
      const d = wz.dir, cap = C.windMaxVx;
      if (d > 0) { if (b.vx < cap) b.vx = Math.min(cap, b.vx + C.windAccel * dt); }
      else if (b.vx > -cap) b.vx = Math.max(-cap, b.vx - C.windAccel * dt);
    }
    this.windOn = wz ? this.winds.indexOf(wz) : -1;
    if (this.tetherActive(now) && !(b.mode === 'rest')) {   // 5.11.31: active Tether pulls the balloon horizontally back toward him once the gap passes tetherOrbMaxDist x tetherOrbSoftFrac (full strength past tetherOrbMaxDist)
      const tdx = gb.center.x - b.x, adx = Math.abs(tdx), soft = C.tetherOrbMaxDist * C.tetherOrbSoftFrac;
      if (adx > soft) {
        const k = Math.min(1, (adx - soft) / Math.max(1, C.tetherOrbMaxDist - soft)), dir = Math.sign(tdx);
        b.vx += dir * C.tetherOrbPull * k * dt;
        if (dir > 0 && b.vx > C.tetherOrbMaxVx) b.vx = Math.max(C.tetherOrbMaxVx, b.vx - C.tetherOrbPull * dt);
        if (dir < 0 && b.vx < -C.tetherOrbMaxVx) b.vx = Math.min(-C.tetherOrbMaxVx, b.vx + C.tetherOrbPull * dt);
      }
    }
    if (this.buoyBellMagnetActive(now) && b.mode !== 'rest') {   // 5.11.44: beacon drift gently steers the balloon's sideways speed toward the guy's x (target clamp(gap x buoyBellPullGain, +/- buoyBellPullSpeed)), eased by buoyBellPullSmooth
      const bdx = gb.center.x - b.x, btv = clamp(bdx * C.buoyBellPullGain, -C.buoyBellPullSpeed, C.buoyBellPullSpeed);
      b.vx += (btv - b.vx) * Math.min(1, C.buoyBellPullSmooth * dt);
    }
    b.x += (b.vx + swayV) * dt;
    for (const gt of this.gates || []) {   // 5.11.15: closed gate is a solid wall for the balloon (never pops it)
      if (gt.open) continue;
      if (b.y + r > gt.rect[1] && b.y - r < G) {
        const gl = gt.rect[0], gr = gl + gt.w;
        if (b.x + r > gl && b.x - r < gr) {
          if (b.x < gt.x) { b.x = gl - r; if (b.vx > 0) b.vx = 0; }
          else { b.x = gr + r; if (b.vx < 0) b.vx = 0; }
        }
      }
    }
    const v = this.view(), lo = v.x0 + r + 4, hi = v.x0 + v.w - r - 4;   // 5.11.1: the view edges are soft walls: clamp, drop the outward speed, keep falling
    if (b.x < lo) { b.x = lo; if (b.vx < 0) b.vx = 0; } else if (b.x > hi) { b.x = hi; if (b.vx > 0) b.vx = 0; }
    if (this.balloonHitsHazard(b)) { this.pop(now, 'hazard'); return; }   // 5.11.8: touching a hazard pops the balloon
    // 5.11.2: down a pit pops it. On the ground it pops. On top of an object (block, pipe, stair, wall) it only pops if popOnObjects is on; otherwise it sits and slides off.
    if (b.mode === 'rest' && !C.popOnObjects && this.hoverActive(now) && b.y > this.hoverFloorY()) { b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null; }   // 5.11.33: Hover lifts a balloon resting below the cushion back into the air
    if (b.mode === 'rest' && !C.popOnObjects) {
      const o = b.restOn, cv = b.restConveyor, ic = b.restIce;
      if (!o || b.y + r < o[1] - 1) { b.mode = 'fall'; b.restConveyor = null; b.restIce = null; }
      else if (cv) {   // 5.11.16: resting on a conveyor belt — drifts along it and never pops on the belt
        b.y = cv.y - r;
        b.x += cv.dir * cv.speed * C.conveyorBalloonPush * dt;
        const off = cv.dir < 0 ? b.x < cv.x - C.objectEdge : b.x > cv.x + cv.w + C.objectEdge;
        if (this.balloonHitsHazard(b)) { this.pop(now, 'hazard'); return; }
        if (off) {
          b.mode = 'fall'; b.restOn = null; b.restConveyor = null;
          if (cv.y >= G - 0.5 && !this.conveyorAt(b.x, G) && !this.iceAt(b.x, G)) { this.pop(now, 'ground'); return; }   // drifted off a ground belt onto bare ground -> pops
        }
      }
      else if (ic) {   // 5.11.18: resting/gliding on a slippery ice patch — glides smoothly with low drag and never pops on the ice
        b.y = ic.y - r;
        b.vx *= Math.pow(C.iceBalloonDrag, dt * 60);
        const off = b.x < ic.x - C.objectEdge || b.x > ic.x + ic.w + C.objectEdge;
        if (this.balloonHitsHazard(b)) { this.pop(now, 'hazard'); return; }
        if (off) {
          b.mode = 'fall'; b.restOn = null; b.restIce = null;
          if (ic.y >= G - 0.5 && !this.iceAt(b.x, G) && !this.conveyorAt(b.x, G)) { this.pop(now, 'ground'); return; }   // glided off ground ice onto bare ground -> pops
        }
      }
      else {
        b.y = o[1] - r;
        if (now - b.restAt >= C.objectRestMs) b.x += b.slideDir * C.objectSlide * dt;
        const off = b.slideDir < 0 ? b.x < o[0] - C.objectEdge : b.x > o[0] + o[2] + C.objectEdge;
        if (this.balloonHitsHazard(b)) { this.pop(now, 'hazard'); return; }   // 5.11.8: sliding into a hazard on the same top
        if (off) { b.mode = 'fall'; b.restOn = null; if (!this.groundUnder(b.x) && b.y - r > C.worldH) this.pop(now, 'pit'); }
        else { const nx = this.solidTopHit(b.x, b.y + r - 1, b.y + r + 1); if (nx && nx !== o && nx[1] <= o[1]) { if (nx[1] >= G - 0.5 && nx[1] === G) this.pop(now, 'ground'); else b.restOn = nx; } }
      }
      return;
    }
    if (b.y - r > C.worldH && !this.hoverActive(now)) { this.pop(now, 'pit'); return; }
    this.applyPearlCushion(b, now);   // 5.11.47: bubble-cushion aura puffs the balloon up near bare ground (never pops it)
    this.applyHoverCushion(b, now, dt);   // 5.11.33: Hover holds the balloon on a cushion above bare ground (before any landing check, so it never pops)
    if (this.checkAppleBasketCatch(b, now)) return;   // 5.11.36: an armed apple basket catches a descending balloon at its rim (never pops it)
    if (this.checkMagicCarpetBounce(b, now)) return;   // 5.11.38: a hovering oasis carpet bounces a descending balloon back up (never pops it)
    this.checkTempleGongs(b, now);   // 5.11.39: touching an armed temple gong rings it (lift + soundwave stun); gongs never pop the balloon
    this.checkFireflyJars(b, now);   // 5.11.40: touching an armed firefly jar uncorks a coin-pulling swarm (lift); jars never pop the balloon
    this.checkPinwheels(b, now);   // 5.11.41: touching an armed pinwheel spins it up (tailwind: guy speed boost, balloon push forward and up); pinwheels never pop the balloon
    this.checkVineSlings(b, now);   // 5.11.50: touching an armed canopy vine sling snaps it (catapult up and forward + canopy-reach aura); vine slings never pop the balloon
    this.checkAnvilSprings(b, now);   // 5.11.49: touching an armed forge anvil spring sets it off (lift + shockwave stun + ember-sprint aura); anvil springs never pop the balloon
    this.checkThermalKites(b, now);   // 5.11.48: touching an armed alpine thermal kite sets it off (lift + glider-float aura); thermal kites never pop the balloon
    this.checkPearlClams(b, now);   // 5.11.47: touching an armed abyssal pearl clam sets it off (+4 bonus coins, lift, bubble-cushion aura); pearl clams never pop the balloon
    this.checkDustDevils(b, now);   // 5.11.46: touching an armed canyon dust devil sets it off (high launch + canyon super-jump); dust devils never pop the balloon
    this.checkAuroraRings(b, now);   // 5.11.45: touching an armed aurora star ring sets it off (lift + bonus coins + low-gravity aurora trail); aurora rings never pop the balloon
    this.checkBuoyBells(b, now);   // 5.11.44: touching an armed buoy bell rings it (lift + beacon drift pulling the balloon toward the guy); buoy bells never pop the balloon
    this.checkTimeCogs(b, now);   // 5.11.43: touching an armed time cog starts the clockwork slow-time field (all walkers at timeCogWalkerMul) and lifts the balloon; time cogs never pop the balloon
    this.checkPrismShards(b, now);   // 5.11.42: touching an armed prism grants the crystal frost shield (lift); prisms never pop the balloon
    this.checkCurrentRings(b, now);   // 5.11.35: passing through an armed current ring boosts the balloon forward and up (never pops it)
    if (b.vy > 0) {
      const hitR = this.solidTopHit(b.x, prevBottom - 1, b.y + r);
      if (hitR) {
        const hitCv = this.conveyorAt(b.x, hitR[1]);   // 5.11.16: landing on a conveyor belt (ground or raised) never pops the balloon
        const hitIce = this.iceAt(b.x, hitR[1]);   // 5.11.18: landing on a slippery ice patch (ground or raised) never pops the balloon
        if (hitR[1] >= G - 0.5 && this.springUnder(b.x, b.y + r)) { this.bounceBalloonOnSpring(b, hitR[1], now); }   // 5.11.11: a spring pad bounces the balloon up, never pops it
        else if (hitR[1] >= G - 0.5 && this.ventUnder(b.x)) { b.y = hitR[1] - r - 1; b.vy = Math.min(b.vy, 0); b.mode = 'fall'; }   // 5.11.10: settling on a vent grate: lifted smoothly back up, never pops
        else if (hitR[1] >= G - 0.5 && this.thermalVentUnder(b.x)) { b.y = hitR[1] - r - 1; b.vy = Math.min(b.vy, 0); b.mode = 'fall'; }   // 5.11.34: settling on a thermal vent grate: lifted back up, never pops
        else if (hitCv && !C.popOnObjects) { b.y = hitCv.y - r; b.vy = 0; b.vx = 0; b.mode = 'rest'; b.restAt = now; b.restOn = hitCv.rect; b.restConveyor = hitCv; b.restIce = null; b.slideDir = hitCv.dir; }
        else if (hitIce && !C.popOnObjects) { b.y = hitIce.y - r; b.vy = 0; b.mode = 'rest'; b.restAt = now; b.restOn = hitIce.rect; b.restConveyor = null; b.restIce = hitIce; }
        else if (hitR[1] >= G - 0.5 && this.switchUnder(b.x, hitR[1]) && !C.popOnObjects) { this.landOnObject(b, this.switchUnder(b.x, hitR[1]).swRect, now); }
        else if (C.popOnObjects || hitR[1] >= G - 0.5) this.pop(now, hitR[1] >= G - 0.5 ? 'ground' : 'object');
        else this.landOnObject(b, hitR, now);
      }
    }
    if (b.alive && b.mode === 'rest' && this.balloonHitsHazard(b)) this.pop(now, 'hazard');   // 5.11.8: a hazard on the object it just landed on
  }
  // 5.11.3 coins
  resetCoins() { this.coins = COINS.map(([x, y]) => ({ x, y, got: false })); this.coinCount = 0; if (this.coinBest == null) { try { this.coinBest = +localStorage.getItem(BD.keys.coins) || 0; } catch (e) { this.coinBest = 0; } } }
  coinY(c, now) { return c.y + Math.sin(now / 1000 * Math.PI * 2 * C.coinBobHz + c.x * 0.01) * C.coinBobPx; }
  stepCoins(now) {
    if (!C.coinsOn) return;
    const gb = this.guy.body, pad = C.coinRadius + C.coinReach;
    for (const c of this.coins) {
      if (c.got) continue;
      const cy = this.coinY(c, now);
      const dx = Math.max(gb.left - c.x, 0, c.x - gb.right), dy = Math.max(gb.top - cy, 0, cy - gb.bottom);   // distance from the coin center to his body box
      if (Math.hypot(dx, dy) <= pad) this.collectCoin(c, cy, now);
    }
  }
  collectCoin(c, cy, now) {
    c.got = true; const dbl = this.starActive(now), add = dbl ? Math.max(1, Math.round(C.starCoinMul)) : 1; this.coinCount += add;   // 5.11.28: 2x coin-doubler stars double every collected coin (guy or magnet)
    if (this.coinCount > (this.coinBest || 0)) { this.coinBest = this.coinCount; try { localStorage.setItem(BD.keys.coins, String(this.coinBest)); } catch (e) {} }
    this.coinPops = this.coinPops || []; this.coinPops.push({ x: c.x, y: cy, t: now, v: add, dbl });
    if (getSettings().sound !== false) this.coinChime();
  }
  unlockAudio() { try { if (!this.actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.actx = new AC(); } if (this.actx && this.actx.state === 'suspended') this.actx.resume(); } catch (e) { /* no audio */ } }
  coinChime() {   // 5.11.3: two quick rising notes, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.coinChimeHz;
    [[f, 0, 0.07], [f * 1.5, 0.06, 0.2]].forEach(([hz, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(hz, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.coinVolume), t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawCoin(g, x, y, r) {   // 5.11.3 reskin hook: coinSkin picks the look; placement and pickup stay the same
    if (C.coinSkin === 'money') {
      g.fillStyle(0x3f9d4f, 1).fillRoundedRect(x - r * 1.3, y - r * 0.75, r * 2.6, r * 1.5, 3);
      g.lineStyle(1.5, 0xd9f2d0, 0.9).strokeRoundedRect(x - r * 1.05, y - r * 0.55, r * 2.1, r * 1.1, 2);
      g.fillStyle(0xeafbe4, 1).fillCircle(x, y, r * 0.38);
      return;
    }
    g.fillStyle(0xf2c230, 1).fillCircle(x, y, r);
    g.lineStyle(2, 0xb8860b, 1).strokeCircle(x, y, r);
    g.fillStyle(0xfff1a8, 1).fillEllipse(x - r * 0.15, y, r * 0.45, r * 1.2);
    g.fillStyle(0xffffff, 0.7).fillCircle(x - r * 0.4, y - r * 0.4, r * 0.18);
  }
  drawCoins(now) {
    const g = this.cg; g.clear();
    if (C.coinsOn) for (const c of this.coins) if (!c.got) this.drawCoin(g, c.x, this.coinY(c, now), C.coinRadius);
    this.coinPops = (this.coinPops || []).filter((p) => now - p.t < C.coinPopMs);
    for (const p of this.coinPops) {
      const k = (now - p.t) / C.coinPopMs, y = p.y - k * C.coinPopRise;
      g.lineStyle(2, 0xfff1a8, 1 - k); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineBetween(p.x + Math.cos(a) * (C.coinRadius + k * 14), p.y + Math.sin(a) * (C.coinRadius + k * 14), p.x + Math.cos(a) * (C.coinRadius + 5 + k * 16), p.y + Math.sin(a) * (C.coinRadius + 5 + k * 16)); }
      if (p.dbl) { g.fillStyle(0x7df9ff, 0.8 * (1 - k)).fillCircle(p.x, p.y, C.coinRadius + 6 + k * 18); }   // 5.11.28: bright sparkle on a doubled coin
      let t = p.txt; if (!t) { t = p.txt = this.add.text(0, 0, '+' + (p.v || 1), { font: '800 20px system-ui, sans-serif', color: p.dbl ? C.starPopColor : '#ffffff', stroke: '#5a3d00', strokeThickness: 4 }).setOrigin(0.5).setDepth(5); }
      t.setPosition(p.x, y).setAlpha(1 - k).setVisible(true);
    }
    for (const p of (this._oldPops || [])) if (!this.coinPops.includes(p) && p.txt) { p.txt.destroy(); }
    this._oldPops = [...this.coinPops];
  }
  // 5.11.4 walkers
  resetWalkers() { this.walkers = WALKERS.map(([x, dir]) => ({ x, dir, state: 'walk', squashAt: 0 })); this.walkerFx = []; }
  walkerBlocked(leadX) {   // true if a walker's leading edge at leadX would step into a pit, off the level, or into a solid that stands on the ground (pipe, stair, wall)
    if (leadX < 2 || leadX > LW - 2) return true;
    if (!this.groundUnder(leadX)) return true;
    if (C.cratesOn && this.crates) for (const c of this.crates) if (leadX >= c.x - 1 && leadX <= c.x + c.w + 1) return true;   // 5.11.7: walkers turn at crates
    for (const sp of this.springs || []) if (Math.abs(sp.top - G) < 1 && leadX >= sp.x - C.springW / 2 - 1 && leadX <= sp.x + C.springW / 2 + 1) return true;   // 5.11.11: walkers turn at spring pads
    for (const gt of this.gates || []) if (!gt.open && leadX >= gt.rect[0] - 1 && leadX <= gt.rect[0] + gt.w + 1) return true;   // 5.11.15: walkers turn at closed gates
    const top = G - C.walkerH;
    for (let i = BD.groundN; i < SOLIDS.length; i++) { const [sx, sy, w, h] = SOLIDS[i]; if (leadX >= sx - 1 && leadX <= sx + w + 1 && sy < G - 1 && sy + h > top + 1) return true; }
    return false;
  }
  stepWalkers(dt, now) {
    if (!C.walkersOn) { this.drawWalkers(now); return; }
    const hw = C.walkerW / 2;
    if (!this.ending && !this.cleared) for (const w of this.walkers) {   // 5.11.5: walkers pause on the win screen
      if (w.state !== 'walk') { if (w.state === 'squashed' && now - w.squashAt >= C.walkerSquashMs) w.state = 'gone'; continue; }
      if (this.freezeActive(now)) continue;   // 5.11.30: frozen walkers stay in place
      if (this.gongStunned(w, now)) continue;   // 5.11.39: gong-stunned walkers stay in place
      if (this.anvilStunned(w, now)) continue;   // 5.11.49: anvil-stunned walkers stay in place
      const cvW = this.conveyorAt(w.x, G);   // 5.11.16: walkers on a conveyor belt get pushed along it
      const vxW = (w.dir * C.walkerSpeed * BD.walkerMul + (cvW ? cvW.dir * cvW.speed * C.conveyorWalkerPush : 0)) * (this.slowMoActive(now) ? C.slowMoWorldMul : 1) * (this.timeCogSlowActive(now) ? C.timeCogWalkerMul : 1);   // 5.11.25: slow-motion slows walkers (5.11.43: clockwork slow-time slows all walkers to timeCogWalkerMul)
      const nx = w.x + vxW * dt, mDir = vxW >= 0 ? 1 : -1;
      if (this.walkerBlocked(nx + mDir * hw)) { if (mDir === w.dir) w.dir = -w.dir; } else w.x = nx;
    }
    if (!this.ending && !this.cleared) this.hitWalkers(now);
    this.drawWalkers(now);
  }
  hitWalkers(now) {
    const gb = this.guy.body, hw = C.walkerW / 2, top = G - C.walkerH;
    const prev = this.prevGuyBottom == null ? gb.bottom : this.prevGuyBottom;
    for (const w of this.walkers) {
      if (w.state !== 'walk') continue;
      const frozenW = this.freezeActive(now) || this.gongStunned(w, now) || this.anvilStunned(w, now);   // 5.11.30: frozen walkers never trip or knock him (5.11.39: nor gong-stunned walkers; 5.11.49: nor anvil-stunned walkers)
      if (gb.right <= w.x - hw || gb.left >= w.x + hw || gb.bottom <= top || gb.top >= G) continue;
      const stomp = gb.velocity.y > 0 && prev <= top + C.walkerH * C.walkerStompBand + 1 && gb.bottom <= G - 1;
      if (stomp) {
        w.state = 'squashed'; w.squashAt = now; this.stomps = (this.stomps || 0) + 1;
        this.walkerFx.push({ x: w.x, y: top, t: now });
        gb.setVelocityY(-C.walkerStompBounce); this.hopping = false;
        if (getSettings().sound !== false) this.walkerThump();
      } else if (!frozenW && now >= (this.stumbleUntil || 0)) {
        if (C.walkerRestarts) { this.trips = (this.trips || 0) + 1; this.endRun(now, C.walkerTripText); return; }
        const away = gb.center.x < w.x ? -1 : 1;   // stumble: knock him back away from the walker, no restart
        this.stumbleUntil = now + C.walkerStumbleMs; this.stumbleDir = away; gb.setVelocityX(away * C.walkerKnockPx); this.hopping = false;
      }
    }
  }
  walkerThump() {   // 5.11.4: short low thump, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(C.walkerThumpHz, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, C.walkerThumpHz / 2), t + 0.12);
    g.gain.setValueAtTime(Math.max(0.0002, C.walkerVolume), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.16);
  }
  drawWalker(g, w, now) {   // 5.11.4 reskin hook: walkerSkin picks the look; patrol, stomp and trip stay the same
    const hw = C.walkerW / 2, h = C.walkerH, sq = w.state === 'squashed', hh = sq ? h * 0.35 : h, top = G - hh;
    const step = sq ? 0 : Math.sin(now / 1000 * Math.PI * 2 * C.walkerStepHz + w.x * 0.05);
    if (C.walkerSkin === 'stool') {   // wooden hallway step stool
      g.fillStyle(0xa9713c, 1).fillRoundedRect(w.x - hw, top, C.walkerW, Math.max(4, hh * 0.28), 2);
      g.lineStyle(1.5, 0x6b4420, 1).strokeRoundedRect(w.x - hw, top, C.walkerW, Math.max(4, hh * 0.28), 2);
      if (!sq) {
        g.lineStyle(3, 0x8a5a2b, 1);
        g.lineBetween(w.x - hw + 4, top + hh * 0.28, w.x - hw + 1 + step * 1.5, G);
        g.lineBetween(w.x + hw - 4, top + hh * 0.28, w.x + hw - 1 - step * 1.5, G);
        g.lineBetween(w.x - hw + 2, top + hh * 0.65, w.x + hw - 2, top + hh * 0.65);
      }
      return;
    }
    // little bumper critter: round block body, two eyes, two wobbling feet
    if (!sq) { g.fillStyle(0x3b2a1e, 1); g.fillEllipse(w.x - hw * 0.5 + step * 2, G - 3, hw * 0.8, 6); g.fillEllipse(w.x + hw * 0.5 - step * 2, G - 3, hw * 0.8, 6); }
    g.fillStyle(0xc2622d, 1).fillRoundedRect(w.x - hw, top, C.walkerW, hh - (sq ? 0 : 3), Math.min(9, hh / 2));
    g.lineStyle(1.5, 0x6e3414, 1).strokeRoundedRect(w.x - hw, top, C.walkerW, hh - (sq ? 0 : 3), Math.min(9, hh / 2));
    if (!sq) {
      for (const s of [-1, 1]) { const ex = w.x + s * hw * 0.38 + w.dir * 1.5, ey = top + h * 0.38; g.fillStyle(0xffffff, 1).fillEllipse(ex, ey, 6, 8); g.fillStyle(0x1a1a1a, 1).fillCircle(ex + w.dir * 1.2, ey + 1, 2); }
    } else { g.lineStyle(1.5, 0x1a1a1a, 1); for (const s of [-1, 1]) { const ex = w.x + s * hw * 0.38, ey = top + hh * 0.5; g.lineBetween(ex - 2, ey - 2, ex + 2, ey + 2); g.lineBetween(ex - 2, ey + 2, ex + 2, ey - 2); } }
  }
  drawWalkers(now) {
    const g = this.wg; g.clear();
    if (C.walkersOn) for (const w of this.walkers) if (w.state !== 'gone') this.drawWalker(g, w, now);
    if (C.walkersOn && this.freezeActive(now)) for (const w of this.walkers) if (w.state === 'walk') {   // 5.11.30: crisp ice-blue frost shell over frozen walkers
      const hw = C.walkerW / 2, top = G - C.walkerH;
      g.fillStyle(C.freezeWalkerTint, C.freezeWalkerTintAlpha).fillRoundedRect(w.x - hw - 3, top - 4, C.walkerW + 6, C.walkerH + 5, 8);
      g.lineStyle(1.6, 0xe6fbff, 0.95).strokeRoundedRect(w.x - hw - 3, top - 4, C.walkerW + 6, C.walkerH + 5, 8);
      g.fillStyle(0xffffff, 0.9);
      for (const [ox, oy] of [[-hw + 3, top + 2], [hw - 4, top + 8], [-2, top - 1]]) { g.fillRect(w.x + ox - 2.5, oy - 0.6, 5, 1.2); g.fillRect(w.x + ox - 0.6, oy - 2.5, 1.2, 5); }
    }
    if (C.walkersOn) for (const w of this.walkers) if (w.state === 'walk' && this.gongStunned(w, now) && !this.freezeActive(now)) {   // 5.11.39: soft golden ring marks over gong-stunned walkers
      const hw = C.walkerW / 2, top = G - C.walkerH, p = 0.5 + 0.5 * Math.sin(now / 120);
      g.lineStyle(1.6, C.templeGongStunTint, 0.9).strokeRoundedRect(w.x - hw - 3, top - 4, C.walkerW + 6, C.walkerH + 5, 8);
      g.lineStyle(1.4, C.templeGongGold, 0.5 + 0.4 * p).strokeEllipse(w.x, top - 9, 16 + 3 * p, 5);
    }
    this.walkerFx = (this.walkerFx || []).filter((p) => now - p.t < C.walkerFxMs);
    for (const p of this.walkerFx) { const k = (now - p.t) / C.walkerFxMs; g.lineStyle(2, 0xffe0b0, 1 - k); for (let i = 0; i < 5; i++) { const a = -Math.PI + i * Math.PI / 4; g.lineBetween(p.x + Math.cos(a) * (8 + k * 10), p.y + Math.sin(a) * (8 + k * 10), p.x + Math.cos(a) * (12 + k * 16), p.y + Math.sin(a) * (12 + k * 16)); } }
  }
  // 5.11.7 pushable crates
  syncCrate(c) { c.rect[0] = c.x; c.go.setPosition(c.x + c.w / 2, G - c.h / 2); c.go.body.updateFromGameObject(); }
  resetCrates() { for (const c of this.crates || []) { c.x = c.startX; c.vx = 0; this.syncCrate(c); } }   // 5.11.7: every crate goes back to its start spot on a restart
  crateBlocked(c, nx) {   // would the crate at left nx hit a pipe, stair, wall, another crate, a walker, or (crateStopAtPit) a pit edge or level bound
    const r = nx + c.w;
    if (C.crateStopAtPit && (nx < 0 || r > LW || !this.groundUnder(nx + 1) || !this.groundUnder(r - 1))) return true;
    for (let i = BD.groundN; i < SOLIDS.length; i++) { const [sx, sy, w, h] = SOLIDS[i]; if (sy < G - 1 && sy + h > c.rect[1] + 1 && r > sx && nx < sx + w) return true; }
    for (const o of this.crates) if (o !== c && r > o.x && nx < o.x + o.w) return true;
    if (C.walkersOn) { const hw = C.walkerW / 2; for (const w of this.walkers || []) if (w.state === 'walk' && r > w.x - hw && nx < w.x + hw) return true; }
    return false;
  }
  stepCrates(dt, now) {
    if (!C.cratesOn || !this.crates.length) { this.kg.clear(); return; }
    const gb = this.guy.body, dir = this.wantDir || 0, sl = C.crateSideSlack;
    if (dir && !this.ending && !this.cleared) for (const c of this.crates) {
      const side = dir > 0 ? (gb.right >= c.x - sl && gb.right <= c.x + sl + 2 && gb.left < c.x) : (gb.left <= c.x + c.w + sl && gb.left >= c.x + c.w - sl - 2 && gb.right > c.x + c.w);
      if (!side || gb.bottom <= c.rect[1] + 2 || gb.top >= G - 2) continue;   // only a side touch pushes (standing on top does not)
      let nx = c.x + dir * C.cratePushSpeed * dt;
      if (this.crateBlocked(c, nx)) {   // creep up to the obstacle
        let lo = c.x, hi = nx; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (this.crateBlocked(c, m)) hi = m; else lo = m; }
        nx = lo;
      }
      const moved = nx - c.x;
      if (Math.abs(moved) > 0.001) {
        c.x = nx; this.syncCrate(c); gb.x += moved; gb.updateCenter();
        c.vx = this.iceAt(c.x + c.w / 2, G) ? dir * C.cratePushSpeed : 0;   // 5.11.18: pushed crate keeps momentum on ice
        c._pushedAt = now;
      }
    }
    if (!this.ending && !this.cleared) for (const c of this.crates) {   // 5.11.18: crates slide farther on ice after being pushed
      if (!c.vx || Math.abs(c.vx) < 1) { c.vx = 0; continue; }
      if (c._pushedAt === now) continue;
      const onIce = !!this.iceAt(c.x + c.w / 2, G);
      c.vx *= Math.pow(onIce ? C.iceCrateSlideMul : 0.0005, dt);
      if (Math.abs(c.vx) < 2) { c.vx = 0; continue; }
      let nx = c.x + c.vx * dt;
      if (this.crateBlocked(c, nx)) {
        let lo = c.x, hi = nx; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (this.crateBlocked(c, m)) hi = m; else lo = m; }
        nx = lo;
      }
      const moved = nx - c.x;
      if (Math.abs(moved) > 0.001) {
        c.x = nx; this.syncCrate(c);
        if (Math.abs(gb.bottom - c.rect[1]) <= 4 && gb.right > c.x && gb.left < c.x + c.w) { gb.x += moved; gb.updateCenter(); }
      } else c.vx = 0;
    }
    if (!this.ending && !this.cleared) for (const c of this.crates) {   // 5.11.16: crates on a conveyor belt drift along it
      const cvC = this.conveyorAt(c.x + c.w / 2, G);
      if (!cvC) continue;
      let nx = c.x + cvC.dir * cvC.speed * C.conveyorCratePush * dt;
      if (this.crateBlocked(c, nx)) {
        let lo = c.x, hi = nx; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (this.crateBlocked(c, m)) hi = m; else lo = m; }
        nx = lo;
      }
      const moved = nx - c.x;
      if (Math.abs(moved) > 0.001) {
        c.x = nx; this.syncCrate(c);
        if (Math.abs(gb.bottom - c.rect[1]) <= 4 && gb.right > c.x && gb.left < c.x + c.w) { gb.x += moved; gb.updateCenter(); }
      }
    }
    this.drawCrates();
  }
  drawCrates() {
    const g = this.kg; g.clear();
    if (!C.cratesOn) return;
    for (const c of this.crates) {
      const { x, w, h } = c, y = G - h;
      g.fillStyle(0xc89a5b, 1).fillRect(x, y, w, h);
      g.lineStyle(3, 0x6e4a24, 1).strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      g.lineStyle(2, 0x8a5e30, 1); g.lineBetween(x + 5, y + 5, x + w - 5, y + h - 5); g.lineBetween(x + w - 5, y + 5, x + 5, y + h - 5);
      g.fillStyle(0x5a3a1a, 1); for (const [px, py] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]) g.fillCircle(x + px, y + py, 1.8);
    }
  }
  // 5.11.10 updrafts (Board 5). A floor vent / fan blows a rising air column that lifts the balloon smoothly; it never pops the balloon, and he walks over vents freely.
  ventUnder(x) { return (this.updrafts || []).some((u) => Math.abs(x - u.x) <= u.w / 2 + C.updraftSlack); }
  updraftAt(b) {
    if (!this.updrafts || !this.updrafts.length || !b.alive || this.cleared) return null;
    return this.updrafts.find((u) => Math.abs(b.x - u.x) <= u.w / 2 + C.updraftSlack && b.y >= G - C.updraftColH - C.radius && b.y <= G) || null;
  }
  resetUpdrafts() { this.updraftT = 0; this.updraftOn = -1; }   // 5.11.10
  stepUpdrafts(dt, now) {
    const g = this.ug; g.clear();
    if (!this.updrafts.length) return;
    if (!this.ending && !this.cleared) this.updraftT += dt;
    for (const u of this.updrafts) this.drawUpdraft(g, u, this.updraftT);
  }
  drawUpdraft(g, u, t) {   // reskin hook: Classic = metallic floor grate vent with soft blue-white rising air ribbons; My World = household box fan with gentle white air ribbons
    const w = u.w, x0 = u.x - w / 2, vh = C.updraftVentH, colH = C.updraftColH, my = C.theme === 'myworld';
    const n = Math.max(1, Math.round(C.updraftRibbons)), base = my ? G - 46 : G - vh;
    for (let k = 0; k < n; k++) {   // rising ribbons: short strokes that travel up the column and fade near the top
      const ph = (t * C.updraftRibbonHz + k / n) % 1, yb = base - ph * colH, len = 26 + 10 * Math.sin(k * 2.1);
      const a = 0.9 * Math.sin(Math.PI * Math.min(1, ph * 1.15));
      const cx = u.x + (k - (n - 1) / 2) * (w / (n + 0.6)) + Math.sin((ph * 2 + k) * Math.PI * 2) * 4;
      g.lineStyle(my ? 4 : 5, my ? 0xffffff : 0xdff3ff, Math.max(0, a) * (my ? 0.85 : 1));
      g.beginPath(); g.moveTo(cx, yb); g.lineTo(cx + Math.sin(ph * 9 + k) * 3, yb - len); g.strokePath();
      if (!my) { g.lineStyle(1.5, 0xffffff, Math.max(0, a) * 0.7); g.lineBetween(cx, yb - 4, cx, yb - len + 4); }
    }
    // faint column edges so the lift zone reads at a glance
    g.fillStyle(my ? 0xffffff : 0xdff3ff, 0.10).fillRect(x0, base - colH, w, colH);
    if (my) {   // household box fan standing on the floor
      const fh = 46, fw = w * 0.8, fy = G - fh;
      g.fillStyle(0x5b5e63, 1).fillRect(u.x - fw / 2 - 4, G - 5, fw + 8, 5);   // base
      g.fillStyle(0xf1f1ee, 1).fillRoundedRect(u.x - fw / 2, fy, fw, fh - 4, 5);
      g.lineStyle(2, 0x8d8f93, 1).strokeRoundedRect(u.x - fw / 2, fy, fw, fh - 4, 5);
      const rr = fw * 0.36, cyf = fy + (fh - 4) / 2;
      g.fillStyle(0xd6dbe0, 1).fillCircle(u.x, cyf, rr);
      g.lineStyle(1.5, 0x6b6e73, 1).strokeCircle(u.x, cyf, rr);
      const spin = t * 6;
      g.lineStyle(3, 0x9aa3ab, 0.9);
      for (let bld = 0; bld < 3; bld++) { const an = spin + bld * Math.PI * 2 / 3; g.lineBetween(u.x, cyf, u.x + Math.cos(an) * rr * 0.85, cyf + Math.sin(an) * rr * 0.85); }
      g.fillStyle(0x44474b, 1).fillCircle(u.x, cyf, 3);
      g.lineStyle(1, 0x8d8f93, 0.55); g.strokeCircle(u.x, cyf, rr * 0.55);
      return;
    }
    // metallic floor grate vent, set into the ground line
    g.fillStyle(0x5a616a, 1).fillRect(x0 - 3, G - vh, w + 6, vh);
    g.fillStyle(0xb4bcc4, 1).fillRect(x0, G - vh + 2, w, vh - 3);
    g.lineStyle(1.5, 0x33383e, 1).strokeRect(x0 - 3, G - vh, w + 6, vh);
    g.lineStyle(1.5, 0x4a5058, 0.9);
    for (let sx = x0 + 6; sx < x0 + w - 3; sx += 8) g.lineBetween(sx, G - vh + 3, sx, G - 2);   // grate slots
  }

  // 5.11.11 spring pads (Board 6). A low pad on the ground: landing or stepping on it launches him upward at springJumpVy, higher than a normal hop,
  // so he can reach the high bonus ledges. The balloon bounces off a spring pad and never pops there (ground-only pop unchanged elsewhere).
  springUnder(x, bottom) {
    if (!this.springs || !this.springs.length) return null;
    return this.springs.find((sp) => Math.abs(x - sp.x) <= C.springW / 2 + C.springSlack + C.radius * 0.5 && Math.abs(sp.top - G) < 1) || null;
  }
  bounceBalloonOnSpring(b, top, now) {
    const sp = this.springUnder(b.x); if (sp) sp.bounceAt = now;
    b.y = top - C.springH - C.radius; b.vy = -C.springBalloonVy; b.mode = 'fall'; b.restOn = null;
    this.springBalloonBounces = (this.springBalloonBounces || 0) + 1;
    if (getSettings().sound !== false) this.springBoing(true);
  }
  resetSprings() { for (const sp of this.springs || []) { sp.bounceAt = -1e9; sp.lastLaunch = -1e9; } this.springGuyLaunches = 0; this.springBalloonBounces = 0; }   // 5.11.11
  stepSprings(now) {
    const g = this.sg; g.clear();
    if (!this.springs || !this.springs.length) return;
    const gb = this.guy.body;
    if (!this.ending && !this.cleared) for (const sp of this.springs) {
      const over = gb.right > sp.x - C.springW / 2 - C.springSlack && gb.left < sp.x + C.springW / 2 + C.springSlack;
      const padTop = sp.top - C.springH;
      const onIt = this.onGround() ? gb.bottom >= padTop - 2 && gb.bottom <= sp.top + 2 : (gb.velocity.y > 0 && gb.bottom >= padTop - C.springLandSlack && gb.bottom <= sp.top + 2);
      if (over && onIt && gb.velocity.y >= -1 && now - sp.lastLaunch >= C.springCooldownMs) {
        gb.y += padTop - gb.bottom; gb.updateCenter();
        gb.setVelocityY(-C.springJumpVy); this.hopping = false;
        sp.lastLaunch = now; sp.bounceAt = now; this.springGuyLaunches = (this.springGuyLaunches || 0) + 1;
        if (getSettings().sound !== false) this.springBoing(false);
      }
    }
    for (const sp of this.springs) this.drawSpring(g, sp, now);
  }
  springBoing(soft) {   // 5.11.11: cheerful rising boing, generated (no audio file); the balloon's is softer and shorter
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.springBoingHz, len = soft ? 0.16 : 0.28;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = soft ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(f * (soft ? 1.2 : 0.8), t); o.frequency.exponentialRampToValueAtTime(f * (soft ? 2.2 : 3.2), t + len * 0.6); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + len);
    const v = Math.max(0.0002, C.springVolume * (soft ? 0.55 : 1));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
  }
  drawSpring(g, sp, now) {   // reskin hook: Classic = steel-and-red coil spring pad with a bouncy top cap; My World = backyard mini-trampoline with a dark frame and bouncy mat
    const w = C.springW, k = Math.max(0, 1 - (now - sp.bounceAt) / Math.max(1, C.springBounceMs));
    const squash = Math.sin(k * Math.PI) * 0.6;   // 0 at rest, dips during the bounce, back to 0
    const h = C.springH * (1 - squash), top = sp.top - h, x0 = sp.x - w / 2;
    if (C.theme === 'myworld') {   // backyard mini-trampoline
      const legH = Math.max(3, h * 0.35);
      g.lineStyle(3, 0x2b2d31, 1); g.lineBetween(x0 + 6, sp.top, x0 + 9, sp.top - legH); g.lineBetween(x0 + w - 6, sp.top, x0 + w - 9, sp.top - legH);
      g.fillStyle(0x2b2d31, 1).fillRoundedRect(x0, top, w, Math.max(4, h - legH + 3), 3);
      g.fillStyle(0x3f7fd6, 1).fillRoundedRect(x0 + 5, top + 1, w - 10, Math.max(2, (h - legH) * 0.55), 2);   // bouncy mat
      g.lineStyle(1.5, 0xdfe8f5, 0.8); g.lineBetween(x0 + 7, top + 2, x0 + w - 7, top + 2);
      return;
    }
    // steel-and-red coil spring pad
    g.fillStyle(0x6d747c, 1).fillRect(x0 + 2, sp.top - 4, w - 4, 4);   // steel base plate
    g.lineStyle(2.5, 0xc9ced4, 1);   // coil
    const coils = 3, ch = Math.max(2, h - 9);
    g.beginPath(); g.moveTo(sp.x - w * 0.22, sp.top - 4);
    for (let i = 0; i <= coils * 2; i++) { const yy = sp.top - 4 - (i / (coils * 2)) * ch; g.lineTo(sp.x + (i % 2 ? w * 0.22 : -w * 0.22), yy); }
    g.strokePath();
    g.fillStyle(0xd23b3b, 1).fillRoundedRect(x0, top, w, 6, 3);   // bouncy red top cap
    g.lineStyle(1.5, 0x7a1d1d, 1).strokeRoundedRect(x0, top, w, 6, 3);
    g.fillStyle(0xffffff, 0.45); g.fillRect(x0 + 6, top + 1.5, w - 12, 1.5);
  }

  // 5.11.14 mid-board checkpoint posts (Board 9). Passing a post (guy x >= post x - checkpointHitW / 2) while the balloon is alive
  // activates it: chime, golden sparkles, "Checkpoint!" toast, and the post switches from lowered/unlit to raised/lit. After that, a pop,
  // pit fall or walker trip restarts the run at the post instead of x 0 (coins kept when checkpointKeepCoins). Play Again resets it.
  activeCheckpoint() {
    if (!this.checkpoints || this.cpActive < 0) return null;
    return this.checkpoints[this.cpActive] || null;
  }
  resetCheckpoints() { for (const c of this.checkpoints || []) { c.active = false; c.at = -1e9; c.hadKey = false; c.keptKeys = null; } this.cpActive = -1; this.cpSparkles = []; }
  restoreCoins(kept) {   // 5.11.14: put back the coins collected before the restart
    if (!this.coins || !kept) return;
    this.coins.forEach((c, i) => { c.got = !!kept[i]; }); this.coinCount = this.coins.filter((c) => c.got).length;
  }
  stepCheckpoints(now) {
    const g = this.cpg; g.clear();
    if (!this.checkpoints || !this.checkpoints.length) return;
    const gx = this.guy.body.center.x;
    if (!this.ending && !this.cleared && this.b && this.b.alive) {
      this.checkpoints.forEach((c, i) => {
        if (!c.active && gx >= c.x - C.checkpointHitW / 2) this.activateCheckpoint(c, i, now);
      });
    }
    for (const c of this.checkpoints) this.drawCheckpoint(g, c, now);
    this.cpSparkles = this.cpSparkles.filter((p) => now - p.t0 < C.checkpointSparkleMs);
    for (const p of this.cpSparkles) {
      const t = (now - p.t0) / Math.max(1, C.checkpointSparkleMs);
      g.fillStyle(0xffd84a, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 40 * t * t, 3.5 * (1 - t * 0.6));
    }
  }
  activateCheckpoint(c, i, now) {
    c.active = true; c.at = now; c.hadKey = !!this.hasKey; c.keptKeys = (this.keyItems || []).map((k) => !!k.got); this.cpActive = i; this.cpActivations++;
    this.msg = { text: C.checkpointToastText, until: now + C.checkpointToastMs };
    const n = Math.max(0, Math.round(C.checkpointSparkles));
    for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k / Math.max(1, n) - 0.5) * Math.PI * 1.2, sp = 50 + (k % 3) * 25; this.cpSparkles.push({ x: c.x, y: G - C.checkpointPostH, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: now }); }
    if (getSettings().sound !== false) this.checkpointChime();
  }
  checkpointChime() {   // 5.11.14: cheerful rising three-note chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.checkpointChimeHz;
    [[1, 0, 0.1], [1.25, 0.09, 0.1], [1.5, 0.18, 0.28]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * m, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.checkpointVolume), t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawCheckpoint(g, c, now) {   // reskin hook: Classic = brass-and-gold pennant post whose pennant raises and glows gold when active; My World = front-yard mailbox on a wooden post whose red flag flips upright when active
    const my = C.theme === 'myworld', H = C.checkpointPostH, x = c.x;
    const r = c.active ? Math.min(1, (now - c.at) / Math.max(1, C.checkpointRaiseMs)) : 0;   // 0 = lowered/unlit, 1 = raised/lit
    if (!my) {
      if (c.active) { g.fillStyle(0xffd84a, 0.22 * r).fillCircle(x, G - H + 10, 34); g.fillStyle(0xfff1a8, 0.25 * r).fillCircle(x, G - H + 10, 20); }
      g.fillStyle(0x8a6a2a, 1).fillRect(x - 3, G - H, 6, H);
      g.fillStyle(0xb08a3a, 1).fillRect(x - 2, G - H, 2, H);
      g.fillStyle(0x6e5320, 1).fillRect(x - 10, G - 5, 20, 5);
      g.fillStyle(c.active ? 0xffe27a : 0xc9a24a, 1).fillCircle(x, G - H - 3, 5);
      const topY = G - H + 4 + (1 - r) * (H * 0.55), pw = 34, ph = 18;   // pennant slides up the post as it activates
      g.fillStyle(c.active ? 0xffc928 : 0x9a8452, 1);
      g.fillPoints([{ x: x + 3, y: topY }, { x: x + 3 + pw, y: topY + ph / 2 }, { x: x + 3, y: topY + ph }], true);
      g.lineStyle(1.5, c.active ? 0xfff4c2 : 0x6e5320, 0.9); g.strokePoints([{ x: x + 3, y: topY }, { x: x + 3 + pw, y: topY + ph / 2 }, { x: x + 3, y: topY + ph }], true);
    } else {
      g.fillStyle(0x7a5230, 1).fillRect(x - 3.5, G - H + 22, 7, H - 22);
      g.fillStyle(0x3b5f8a, 1).fillRoundedRect(x - 17, G - H + 2, 34, 24, 9);
      g.fillStyle(0x2b4768, 1).fillRect(x - 17, G - H + 20, 34, 3);
      g.fillStyle(0x1d2f45, 1).fillRect(x - 10, G - H + 11, 12, 3);
      const ang = (1 - r) * Math.PI / 2;   // flag: hanging down when inactive, upright when active
      const fx = x + 17, fy = G - H + 20, L = 20;
      const tx = fx + Math.sin(ang) * L, ty = fy - Math.cos(ang) * L;
      g.lineStyle(3, 0xdddddd, 1).lineBetween(fx, fy, tx, ty);
      g.fillStyle(0xd8322a, 1);
      const nx = Math.cos(ang), ny = Math.sin(ang);
      g.fillPoints([{ x: tx, y: ty }, { x: tx + nx * 0 + Math.sin(ang) * -0 , y: ty }, { x: tx + 10 * Math.cos(ang) * 0 + 9 * Math.sin(ang + Math.PI / 2) * 0, y: ty }], true);
      g.fillRect(Math.min(tx, tx + 9 * Math.cos(ang)) - (r < 0.5 ? 0 : 0), ty, r < 0.5 ? 12 : 9, r < 0.5 ? 9 : 12);
    }
  }

  // 5.11.15 key and locked gate (Board 10). Key bobs above a high bonus ledge; touching it collects it (chime, sparkle, HUD icon, toast).
  // Closed gate is a solid wall for both guy and balloon (never pops the balloon). Touching it with the key slides it open; without it, shows a throttled toast.
  gateRects() { return (this.gates || []).filter((gt) => !gt.open).map((gt) => gt.rect); }
  resetKeysGates(keepFromCp) {
    if (keepFromCp && C.keyKeepAtCheckpoint && keepFromCp.hadKey && keepFromCp.keptKeys) {
      (this.keyItems || []).forEach((k, i) => { k.got = !!keepFromCp.keptKeys[i]; });
      this.hasKey = (this.keyItems || []).some((k) => k.got);
    } else {
      for (const k of this.keyItems || []) k.got = false;
      this.hasKey = false;
    }
    this.keySparkles = [];
    for (const gt of this.gates || []) {
      gt.open = false; gt.openAt = -1e9;
      gt.go.body.enable = true;
      gt.go.setPosition(gt.x, G - gt.h / 2);
      gt.go.body.updateFromGameObject();
    }
  }
  keyY(k, now) { return k.y + Math.sin(now / 1000 * Math.PI * 2 * C.keyBobHz) * C.keyBobPx; }
  stepKeysGates(now) {
    const g = this.kyg; g.clear();
    if ((!this.keyItems || !this.keyItems.length) && (!this.gates || !this.gates.length)) return;
    const gb = this.guy.body;
    if (!this.ending && !this.cleared) {
      for (const k of this.keyItems || []) {
        if (k.got) continue;
        const ky = this.keyY(k, now);
        const dx = Math.max(gb.left - k.x, 0, k.x - gb.right), dy = Math.max(gb.top - ky, 0, ky - gb.bottom);
        if (Math.hypot(dx, dy) <= C.keyHitR) this.collectKey(k, ky, now);
      }
      for (const gt of this.gates || []) {
        if (gt.open) continue;
        const gl = gt.rect[0], gr = gl + gt.w;
        const nearX = gb.right >= gl - C.gateTouchPad && gb.left <= gr + C.gateTouchPad;
        const nearY = gb.bottom > G - gt.h && gb.top < G;
        if (nearX && nearY) {
          if (this.hasKey) this.openGate(gt, now);
          else if (now - this.lastGateToast >= C.gateToastCooldownMs) {
            this.lastGateToast = now; this.gateBlockedToasts++;
            this.msg = { text: C.gateLockedText, until: now + C.gateToastMs };
          }
        }
      }
    }
    for (const k of this.keyItems || []) if (!k.got) this.drawKey(g, k, now);
    for (const gt of this.gates || []) this.drawGate(g, gt, now);
    this.keySparkles = this.keySparkles.filter((p) => now - p.t0 < C.keySparkleMs);
    for (const p of this.keySparkles) {
      const t = (now - p.t0) / Math.max(1, C.keySparkleMs);
      g.fillStyle(0xffe066, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 32 * t * t, 3.5 * (1 - t * 0.5));
    }
  }
  collectKey(k, ky, now) {
    k.got = true; this.hasKey = true; this.keyPickups++;
    this.msg = { text: C.keyToastText, until: now + C.keyToastMs };
    const n = Math.max(0, Math.round(C.keySparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 42 + (i % 3) * 20; this.keySparkles.push({ x: k.x, y: ky, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now }); }
    if (getSettings().sound !== false) this.keyChime();
  }
  openGate(gt, now) {
    gt.open = true; gt.openAt = now; this.gateOpens++;
    gt.go.body.enable = false;
    if (getSettings().sound !== false) this.gateChime();
  }
  keyChime() {   // 5.11.15: bright rising sparkle chime on key pickup, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.keyChimeHz;
    [[1, 0, 0.08], [1.25, 0.07, 0.08], [1.5, 0.14, 0.24]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * m, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.keyVolume), t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  gateChime() {   // 5.11.15: warm unlocking chord when the gate slides up, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.gateChimeHz;
    [[1, 0, 0.16], [1.25, 0.08, 0.18], [1.5, 0.16, 0.3], [2, 0.24, 0.34]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * m, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.gateVolume), t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawKey(g, k, now) {   // 5.11.15 reskin hook: Classic = ornate gold key; My World = brass house key on a silver split keyring
    const my = C.theme === 'myworld', x = k.x, y = this.keyY(k, now);
    g.fillStyle(0xffe985, 0.24).fillCircle(x, y, 22);
    if (!my) {
      // Classic ornate gold key (horizontal: bow on left, shaft + 2 teeth on right)
      g.fillStyle(0xd99b18, 1).fillCircle(x - 10, y, 9);
      g.fillStyle(0xffd645, 1).fillCircle(x - 10, y, 7.5);
      g.fillStyle(C.board10Sky, 1).fillCircle(x - 10, y, 3.2);
      g.fillStyle(0xd99b18, 1).fillRoundedRect(x - 3, y - 3, 21, 6, 2);
      g.fillStyle(0xffd645, 1).fillRect(x - 2, y - 2, 19, 3);
      g.fillStyle(0xd99b18, 1).fillRect(x + 8, y + 2, 4, 7).fillRect(x + 14, y + 2, 4, 9);
      g.fillStyle(0xfff4b8, 0.9).fillCircle(x - 12, y - 3, 1.8);
    } else {
      // My World: silver split keyring + brass house key
      g.lineStyle(2.5, 0xd8dee4, 1).strokeCircle(x - 13, y, 7);
      g.lineStyle(1, 0x7c8894, 0.8).strokeCircle(x - 13, y, 5.5);
      g.fillStyle(0xc89a3b, 1).fillRoundedRect(x - 7, y - 7, 11, 14, 4);
      g.fillStyle(0xe8be5a, 1).fillRoundedRect(x - 6, y - 6, 9, 12, 3);
      g.fillStyle(0x6b5320, 1).fillCircle(x - 4, y, 2);
      g.fillStyle(0xc89a3b, 1).fillRect(x + 4, y - 2.5, 15, 5);
      g.fillStyle(0xe8be5a, 1).fillRect(x + 4, y - 1.5, 14, 2.5);
      g.fillStyle(0xc89a3b, 1).fillRect(x + 9, y + 2, 3, 4).fillRect(x + 14, y + 2, 3, 5);
    }
  }
  drawGate(g, gt, now) {   // 5.11.15 reskin hook: Classic = iron-bar gate with padlock; My World = white wooden garden gate
    const my = C.theme === 'myworld', w = gt.w, h = gt.h, x0 = gt.rect[0];
    const p = gt.open ? Math.min(1, (now - gt.openAt) / Math.max(1, C.gateOpenMs)) : 0;
    const lift = p * (h + 20);
    const top = G - h - lift, bot = G - lift;
    if (bot <= 0) return;
    if (!my) {
      // Classic iron-bar gate
      g.fillStyle(0x1f252b, 1).fillRect(x0, top, 4, h).fillRect(x0 + w - 4, top, 4, h);
      g.fillStyle(0x3a434d, 1).fillRect(x0 + 8, top + 6, 3, h - 6).fillRect(x0 + w - 11, top + 6, 3, h - 6);
      g.fillStyle(0x283038, 1);
      for (let ry = top + 24; ry < bot - 10; ry += 56) g.fillRect(x0, ry, w, 6);
      // Spear finials at top
      g.fillStyle(0x4c5866, 1);
      for (const sx of [x0 + 2, x0 + 9.5, x0 + w - 9.5, x0 + w - 2]) g.fillTriangle(sx, top - 8, sx - 3, top + 2, sx + 3, top + 2);
      // Golden padlock badge when locked
      if (!gt.open) {
        const py = G - 56;
        g.lineStyle(2.5, 0xd8dee4, 1).strokeCircle(gt.x, py - 5, 5);
        g.fillStyle(0xe8b82e, 1).fillRoundedRect(gt.x - 7, py - 4, 14, 13, 3);
        g.fillStyle(0x4a3408, 1).fillCircle(gt.x, py + 1.5, 2.2);
      }
    } else {
      // My World: white wooden garden gate
      g.fillStyle(0xd8e0e6, 1).fillRect(x0, top, w, h);
      g.fillStyle(0xffffff, 1).fillRect(x0 + 2, top + 4, 6, h - 4).fillRect(x0 + 10, top + 4, 5, h - 4).fillRect(x0 + 17, top + 4, 5, h - 4);
      g.fillStyle(0xffffff, 1);
      for (const sx of [x0 + 5, x0 + 12.5, x0 + 19.5]) g.fillTriangle(sx, top - 6, sx - 3, top + 4, sx + 3, top + 4);
      g.fillStyle(0xe3eaef, 1);
      for (let ry = top + 36; ry < bot - 16; ry += 72) g.fillRect(x0, ry, w, 8);
      g.lineStyle(1, 0xb6c2cc, 0.9).strokeRect(x0, top, w, h);
      if (!gt.open) {
        const py = G - 56;
        g.fillStyle(0xc89a3b, 1).fillRoundedRect(gt.x - 7, py - 4, 14, 12, 3);
        g.fillStyle(0x5a4010, 1).fillCircle(gt.x, py + 1, 2);
      }
    }
  }
  stepSnow(now) {   // 5.11.15: optional light falling snow flecks on Board 10 (5.11.20: also warm rising ember flecks on Board 15)
    const g = this.sng; g.clear();
    if (BD.observatory && this.obsStars) {   // 5.11.25: twinkling starfield (redrawn each frame)
      const t = now / 1000, v = this.view();
      for (const st of this.obsStars) {
        if (st.x < v.x0 - 10 || st.x > v.x0 + v.w + 10) continue;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 2 * C.board20StarTwinkleHz * 0.5 + st.ph));
        g.fillStyle(C.board20StarColor, tw).fillCircle(st.x, st.y, st.r);
        if (st.r > 1.8) { g.fillStyle(C.board20StarColor, tw * 0.5); g.fillRect(st.x - st.r * 2.4, st.y - 0.4, st.r * 4.8, 0.8); g.fillRect(st.x - 0.4, st.y - st.r * 2.4, 0.8, st.r * 4.8); }
      }
    }
    if (BD.bayou && C.board19Fireflies > 0) {
      const v = this.view(), n = Math.min(80, Math.round(C.board19Fireflies)), t = now / 1000;
      for (let i = 0; i < n; i++) {
        const rx = (((i * 89.7 + t * C.board19FireflySpeed * (0.5 + (i % 3) * 0.35) + Math.sin(t * 0.7 + i) * 14) % v.w) + v.w) % v.w;
        const ry = 60 + (((i * 61.3 + Math.sin(t * 1.1 + i * 1.7) * 18) % (G - 90)) + (G - 90)) % (G - 90);
        const glow = 0.35 + 0.6 * Math.max(0, Math.sin(t * (1.6 + (i % 4) * 0.4) + i * 2.1));
        g.fillStyle(C.board19FireflyColor, glow * 0.22).fillCircle(v.x0 + rx, ry, 5.5);
        g.fillStyle(C.board19FireflyColor, glow).fillCircle(v.x0 + rx, ry, 1.8);
      }
      return;
    }
    if (BD.savanna && C.board18Dust > 0) {
      const v = this.view(), n = Math.min(80, Math.round(C.board18Dust)), t = now / 1000;
      for (let i = 0; i < n; i++) {
        const rx = (((i * 97.3 + t * C.board18DustSpeed * (0.6 + (i % 3) * 0.3)) % v.w) + v.w) % v.w;
        const ry = 40 + (((i * 53.1 + Math.sin(t * 0.9 + i) * 10) % (G - 70)) + (G - 70)) % (G - 70);
        g.fillStyle(C.board18DustColor, 0.55).fillCircle(v.x0 + rx, ry, 1.2 + (i % 3) * 0.6);
      }
      return;
    }
    if (BD.coral && C.board17Bubbles > 0) {
      const v = this.view(), n = Math.min(80, Math.round(C.board17Bubbles)), t = now / 1000;
      for (let i = 0; i < n; i++) {
        const rx = ((i * 107.3 + Math.sin(t * 1.15 + i * 1.8) * 14) % v.w + v.w) % v.w;
        const ry = G - (((i * 59.7 + t * C.board17BubbleSpeed * (0.65 + (i % 3) * 0.25)) % (G - 30) + (G - 30)) % (G - 30));
        const br = 2.2 + (i % 4) * 1.1;
        g.lineStyle(1.1, C.board17BubbleColor, 0.55).strokeCircle(v.x0 + rx, ry, br);
        g.fillStyle(0xffffff, 0.55).fillCircle(v.x0 + rx - br * 0.32, ry - br * 0.32, Math.max(0.8, br * 0.28));
      }
      return;
    }
    if (BD.bamboo && C.board16Fireflies > 0) {
      const v = this.view(), n = Math.min(80, Math.round(C.board16Fireflies)), t = now / 1000;
      for (let i = 0; i < n; i++) {
        const rx = ((i * 113.7 + Math.sin(t * 0.75 + i * 2.1) * 26) % v.w + v.w) % v.w;
        const ry = 85 + (((i * 67.3 + Math.cos(t * 0.65 + i * 1.4) * 22 + t * C.board16FireflySpeed * (0.4 + (i % 3) * 0.2)) % (G - 110) + (G - 110)) % (G - 110));
        const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.9));
        g.fillStyle(C.board16FireflyColor, pulse * 0.35).fillCircle(v.x0 + rx, ry, 5.2);
        g.fillStyle(0xfffbe0, pulse).fillCircle(v.x0 + rx, ry, 1.8);
      }
      return;
    }
    if (BD.volcano && C.board15Embers > 0) {
      const v = this.view(), n = Math.min(80, Math.round(C.board15Embers)), t = now / 1000;
      for (let i = 0; i < n; i++) {
        const rx = ((i * 89.3 + Math.sin(t * 1.1 + i * 1.7) * 18) % v.w + v.w) % v.w;
        const ry = G - (((i * 43.1 + t * C.board15EmberSpeed * (0.65 + (i % 3) * 0.28)) % G + G) % G);
        const a = 0.35 + 0.45 * (ry / G);
        g.fillStyle(i % 3 === 0 ? 0xffe07d : C.board15EmberColor, a).fillCircle(v.x0 + rx, ry, 1.4 + (i % 3) * 0.55);
      }
      return;
    }
    if (!BD.winter || C.board10Snow <= 0) return;
    const v = this.view(), n = Math.min(80, Math.round(C.board10Snow)), t = now / 1000;
    g.fillStyle(C.board10SnowColor, 0.7);
    for (let i = 0; i < n; i++) {
      const rx = ((i * 73.1 + Math.sin(t * 0.7 + i) * 14) % v.w + v.w) % v.w;
      const ry = ((i * 37.7 + t * C.board10SnowSpeed * (0.7 + (i % 3) * 0.25)) % G + G) % G;
      g.fillCircle(v.x0 + rx, ry, 1.3 + (i % 3) * 0.55);
    }
  }

  // 5.11.13 crosswind gust zones (Board 8). A zone spans [x, x + w] horizontally and windH px up from the ground. Inside it the balloon
  // gets a smooth sideways push in the zone's direction, never faster than windMaxVx (a faster drift from a hit is left alone). The wind
  // never pops the balloon (ground-only pop unchanged). The guy feels windGuyAccel (0 by default, so his controls stay crisp).
  windAt(b) {
    if (!this.winds || !this.winds.length || !b.alive || this.cleared) return null;
    return this.winds.find((z) => b.x >= z.x && b.x <= z.x + z.w && b.y >= G - C.windH && b.y <= G) || null;
  }
  // 5.11.16 conveyor belts (Board 11). Animated belts on ground and raised platforms push the guy, walkers, crates, and resting balloons.
  conveyorAt(x, y) {
    if (!this.conveyors || !this.conveyors.length) return null;
    return this.conveyors.find((cv) => x >= cv.x && x <= cv.x + cv.w && Math.abs(y - cv.y) <= 4) || null;
  }
  resetConveyors() { this.conveyorT = 0; this.conveyorOn = -1; }
  stepConveyors(dt) {
    if (!this.conveyors || !this.conveyors.length) { if (this.cvg) this.cvg.clear(); return; }
    if (!this.cleared) this.conveyorT += dt;
    this.cvg.clear();
    for (const cv of this.conveyors) this.drawConveyor(this.cvg, cv, this.conveyorT);
  }
  drawConveyor(g, cv, t) {   // 5.11.16 reskin hook: Classic = dark rubber belt with steel rollers; My World = wooden moving walkway with rope edges
    const { x, y, w, dir, speed } = cv, h = C.conveyorH, top = y - 2;
    const step = Math.max(8, C.conveyorStripePx), off = (((dir * speed * t) % step) + step) % step;
    if (C.theme === 'myworld') {
      // wooden moving walkway with braided rope edges and painted arrows
      g.fillStyle(0x9e6b3e, 1).fillRoundedRect(x, top, w, h, 4);
      g.lineStyle(1.5, 0x5c3a1d, 0.85);
      for (let sx = x + off; sx < x + w - 2; sx += step) g.lineBetween(sx, top + 2, sx, top + h - 2);
      // braided rope top and bottom edges
      g.lineStyle(2.5, 0xd8c394, 1);
      g.lineBetween(x + 3, top + 1, x + w - 3, top + 1);
      g.lineBetween(x + 3, top + h - 1, x + w - 3, top + h - 1);
      g.lineStyle(1, 0x8f7245, 0.8);
      for (let rx = x + 6; rx < x + w - 6; rx += 8) { g.lineBetween(rx, top, rx + 3, top + 2); g.lineBetween(rx, top + h - 2, rx + 3, top + h); }
      // wooden end rollers
      g.fillStyle(0x704624, 1).fillCircle(x + 4, top + h / 2, h / 2 - 1).fillCircle(x + w - 4, top + h / 2, h / 2 - 1);
      g.fillStyle(0xd8c394, 1).fillCircle(x + 4, top + h / 2, 2).fillCircle(x + w - 4, top + h / 2, 2);
      // end arrows
      g.fillStyle(0xf5f0d8, 0.95);
      for (const ax of [x + 16, x + w / 2, x + w - 16]) {
        g.fillTriangle(ax + dir * 5, top + h / 2, ax - dir * 4, top + 2.5, ax - dir * 4, top + h - 2.5);
      }
      return;
    }
    // Classic: dark rubber belt with steel frame, rotating steel rollers, scrolling tread stripes, and brass end arrows
    g.fillStyle(0x26292e, 1).fillRoundedRect(x, top, w, h, 5);
    g.fillStyle(0x1b1d21, 1).fillRect(x + 6, top + 2, w - 12, h - 4);
    g.lineStyle(2, 0x7d8a96, 0.95).strokeRoundedRect(x, top, w, h, 5);
    // scrolling rubber tread chevrons
    g.lineStyle(2, 0x505a64, 0.9);
    for (let sx = x + 8 + off; sx < x + w - 8; sx += step) {
      g.lineBetween(sx - dir * 3, top + 2.5, sx + dir * 2, top + h / 2);
      g.lineBetween(sx + dir * 2, top + h / 2, sx - dir * 3, top + h - 2.5);
    }
    // steel rollers along the underside + rotating end drums
    const rot = dir * speed * t * 0.08;
    for (const rx of [x + 5, x + w - 5]) {
      g.fillStyle(0x9aa6b2, 1).fillCircle(rx, top + h / 2, h / 2 - 1);
      g.lineStyle(1.5, 0x363d45, 0.9).strokeCircle(rx, top + h / 2, h / 2 - 1);
      g.lineBetween(rx + Math.cos(rot) * 3, top + h / 2 + Math.sin(rot) * 3, rx - Math.cos(rot) * 3, top + h / 2 - Math.sin(rot) * 3);
    }
    g.fillStyle(0x6c7782, 0.9);
    for (let rx = x + 24; rx < x + w - 20; rx += 28) g.fillCircle(rx, top + h - 2.5, 2.2);
    // amber directional arrows at ends and center
    g.fillStyle(0xf2c14e, 0.95);
    for (const ax of [x + 17, x + w / 2, x + w - 17]) {
      g.fillTriangle(ax + dir * 5, top + h / 2, ax - dir * 4, top + 2.5, ax - dir * 4, top + h - 2.5);
    }
  }
  // 5.11.17 floor switches & timed bridges (Board 12). Stepping on a switch (or pushing a crate onto it) extends its paired
  // bridge into a solid platform for switchDurationMs, refreshing on re-step, blinking during switchWarnMs, then retracting.
  bridgeRects() { return (this.switches || []).filter((sw) => sw.open).map((sw) => sw.rect); }
  switchUnder(x, y) {
    if (!this.switches || !this.switches.length) return null;
    return this.switches.find((sw) => Math.abs(x - sw.sx) <= C.switchW / 2 + 4 && Math.abs(y - sw.sy) <= 6) || null;
  }
  setBridgeSolid(sw, on) { sw.go.body.enable = !!on; }
  // 5.11.18 slippery ice patches (Board 13 only): low friction for guy, crates, and balloon; balloon never pops on ice
  iceAt(x, bottomY) {
    if (!C.iceOn || !this.icePatches || !this.icePatches.length) return null;
    for (const ic of this.icePatches) if (x >= ic.x && x <= ic.x + ic.w && Math.abs(bottomY - ic.y) <= 6) return ic;
    return null;
  }
  resetIce() { this.iceOn = -1; this.iceSparkles = []; this.lastIceSparkle = -1e9; }
  stepIce(dt, now) {
    const g = this.icg; g.clear();
    if (!C.iceOn || !this.icePatches || !this.icePatches.length) return;
    for (const ic of this.icePatches) this.drawIcePatch(g, ic);
    this.iceSparkles = (this.iceSparkles || []).filter((p) => now - p.t < C.iceSparkleMs);
    for (const p of this.iceSparkles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt;
      const a = Math.max(0, 1 - (now - p.t) / Math.max(1, C.iceSparkleMs));
      g.fillStyle(0xe8fcff, a * 0.95).fillCircle(p.x, p.y, 2.2);
      g.lineStyle(1, 0x8ae8ff, a * 0.85).lineBetween(p.x - 3, p.y, p.x + 3, p.y).lineBetween(p.x, p.y - 3, p.x, p.y + 3);
    }
  }
  drawIcePatch(g, ic) {   // 5.11.18 reskin hook: Classic = glossy cyan-white ice slab with diagonal specular shine & frost crystals; My World = frosted frozen driveway puddle with snowy edges & scuff lines
    const { x, y, w } = ic, h = C.iceH;
    if (C.theme === 'myworld') {
      g.fillStyle(0xf0f8ff, 0.92).fillRoundedRect(x - 3, y - 2, w + 6, h + 3, 5);
      g.fillStyle(0xaad4e6, 0.95).fillRoundedRect(x + 1, y, w - 2, h - 1, 4);
      g.fillStyle(0xdaf1fa, 0.72).fillRoundedRect(x + 4, y + 1, w - 8, 3, 2);
      // skate / shoe scuff lines across the frozen puddle
      g.lineStyle(1, 0x6f9cb3, 0.65);
      for (let sx = x + 14; sx < x + w - 16; sx += 26) {
        g.lineBetween(sx, y + 4, sx + 12, y + h - 3);
        g.lineBetween(sx + 6, y + 3, sx + 16, y + 6);
      }
      g.lineStyle(1.5, 0xffffff, 0.85).strokeRoundedRect(x, y, w, h, 4);
      return;
    }
    // Classic: glossy cyan-white ice slab with diagonal specular shine streaks and frost crystals along the rim
    g.fillStyle(0xbef3ff, 0.96).fillRoundedRect(x, y, w, h, 3);
    g.fillStyle(0xe8fcff, 0.92).fillRect(x + 2, y + 1, w - 4, 3);
    g.lineStyle(1.5, 0x59b8d8, 0.95).strokeRoundedRect(x + 0.5, y + 0.5, w - 1, h - 1, 3);
    g.lineStyle(2, 0xffffff, 0.75);
    for (let sx = x + 12; sx < x + w - 10; sx += 24) g.lineBetween(sx, y + h - 2, sx + 7, y + 2);
    g.fillStyle(0xffffff, 0.9);
    for (let cx = x + 10; cx < x + w - 8; cx += 28) {
      g.fillPoints([{ x: cx, y: y - 3 }, { x: cx + 2.5, y: y }, { x: cx, y: y + 2.5 }, { x: cx - 2.5, y: y }], true);
    }
  }
  // 5.11.19 bouncy pinball bumpers (Board 14 only): ricochet balloon & guy with cooldown, chime, pulse ring, and sparkles; never pops balloon
  resetBumpers() {
    for (const bm of this.bumpers || []) { bm.hitAt = -1e9; bm.balloonHitAt = -1e9; bm.guyHitAt = -1e9; bm.hits = 0; }
    this.bumperSparkles = [];
  }
  bumperChime(pitchMul = 1) {   // 5.11.19: bright musical pinball chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.bumperChimeHz * pitchMul;
    [[1, 0, 0.08], [1.25, 0.04, 0.14], [1.5, 0.08, 0.18]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * m, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.bumperVolume), t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  spawnBumperSparkles(x, y, now) {
    this.bumperSparkles = this.bumperSparkles || [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + (now % 17) * 0.1, sp = 75 + (i % 3) * 35;
      this.bumperSparkles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: now, c: i % 2 ? 0xfff2a6 : 0xff6b88 });
    }
  }
  stepBumpers(dt, now) {
    const g = this.bmg; g.clear();
    if (!C.bumpersOn || !this.bumpers || !this.bumpers.length) return;
    if (!this.ending && !this.cleared) {
      const b = this.b, r = C.radius, gb = this.guy.body;
      for (const bm of this.bumpers) {
        // Balloon vs bumper: ricochet cleanly along contact normal (upward-biased near horizontal), NEVER pops
        if (b && b.alive) {
          const dx = b.x - bm.x, dy = b.y - bm.y, d = Math.hypot(dx, dy), minD = bm.r + r;
          if (d < minD) {
            let nx = d > 0.001 ? dx / d : 0, ny = d > 0.001 ? dy / d : -1;
            b.x = bm.x + nx * (minD + 1.5);
            b.y = Math.max(this.topY(), bm.y + ny * (minD + 1.5));
            if (now - bm.balloonHitAt >= C.bumperCooldownMs) {
              if (ny > -0.35 && ny < 0.35) { ny = Math.min(ny, -0.45); const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; }
              b.vx = nx * C.bumperBalloonBounce; b.vy = ny * C.bumperBalloonBounce;
              b.mode = b.vy < 0 ? 'rise' : 'fall'; b.t = 0; b.restOn = null; b.restConveyor = null; b.restIce = null;
              bm.balloonHitAt = now; bm.hitAt = now; bm.hits++; this.bumperHits++; this.bumperBalloonHits++;
              this.spawnBumperSparkles(bm.x + nx * bm.r, bm.y + ny * bm.r, now);
              if (getSettings().sound !== false) this.bumperChime(1.15);
            }
          }
        }
        // Guy vs bumper: lively radial bounce (upward-biased on top-half contact)
        const cx = clamp(bm.x, gb.left, gb.right), cy = clamp(bm.y, gb.top, gb.bottom);
        const gdx = cx - bm.x, gdy = cy - bm.y, gd = Math.hypot(gdx, gdy);
        if (gd < bm.r) {
          const rx = gb.center.x - bm.x, ry = gb.center.y - bm.y, rd = Math.hypot(rx, ry) || 1;
          let nx = rx / rd, ny = ry / rd;
          const push = bm.r - gd + 2;
          gb.position.x += nx * push; gb.position.y += ny * push;
          if (now - bm.guyHitAt >= C.bumperCooldownMs) {
            if (ry <= 4) { ny = Math.min(ny, -0.68); const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; }
            gb.setVelocity(nx * C.bumperGuyBounce, ny * C.bumperGuyBounce);
            this.hopping = false;
            bm.guyHitAt = now; bm.hitAt = now; bm.hits++; this.bumperHits++; this.bumperGuyHits++;
            this.spawnBumperSparkles(cx, cy, now);
            if (getSettings().sound !== false) this.bumperChime(1.0);
          }
        }
      }
    }
    for (const bm of this.bumpers) this.drawBumper(g, bm, now);
    this.bumperSparkles = (this.bumperSparkles || []).filter((p) => now - p.t < 340);
    for (const p of this.bumperSparkles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
      const a = Math.max(0, 1 - (now - p.t) / 340);
      g.fillStyle(p.c, a).fillCircle(p.x, p.y, 2.6);
      g.lineStyle(1, 0xffffff, a * 0.9).lineBetween(p.x - 3.5, p.y, p.x + 3.5, p.y).lineBetween(p.x, p.y - 3.5, p.x, p.y + 3.5);
    }
  }
  drawBumper(g, bm, now) {   // 5.11.19 reskin hook: Classic = brass-and-ruby pinball ring bumper with concentric glow rings; My World = striped beach-ball / rubber buoy on a thin string
    const { x, y } = bm;
    const p = (now - bm.hitAt) / Math.max(1, C.bumperPulseMs);
    const pulsing = p >= 0 && p < 1, flash = pulsing ? 1 - p : 0;
    const r = bm.r * (1 + flash * 0.18);
    if (pulsing) {
      g.lineStyle(3, C.theme === 'myworld' ? 0xffe066 : 0xffd56b, flash * 0.88).strokeCircle(x, y, bm.r + p * 18);
      g.lineStyle(1.5, 0xffffff, flash * 0.7).strokeCircle(x, y, bm.r + p * 10);
    }
    if (C.theme === 'myworld') {
      // thin string suspending the colorful beach-ball / rubber buoy
      g.lineStyle(1.5, 0xfff8e6, 0.75).lineBetween(x, y - r, x, Math.max(18, y - r - 64));
      g.fillStyle(0xffffff, 0.95).fillCircle(x, y, r);
      const segs = [0xff5964, 0x35a7ff, 0xffd166, 0x3ddc97];
      for (let i = 0; i < 4; i++) {
        const a0 = i * Math.PI / 2 - Math.PI / 4, a1 = a0 + Math.PI / 3;
        g.fillStyle(segs[i], 0.95).slice(x, y, r - 1, a0, a1, false).fillPath();
      }
      g.lineStyle(2, 0x2a4d69, 0.85).strokeCircle(x, y, r);
      g.fillStyle(flash > 0.2 ? 0xffffff : 0xfff3b0, 1).fillCircle(x, y, r * 0.28);
      g.lineStyle(1.5, 0x2a4d69, 0.8).strokeCircle(x, y, r * 0.28);
      g.fillStyle(0xffffff, 0.6).fillCircle(x - r * 0.34, y - r * 0.34, r * 0.18);
      return;
    }
    // Classic: brass-and-ruby pinball ring bumper with concentric glow rings that flash on hit
    g.fillStyle(0x7c5316, 0.95).fillCircle(x, y, r + 2);
    g.fillStyle(flash > 0.15 ? 0xffe885 : 0xf0c24b, 1).fillCircle(x, y, r);
    g.lineStyle(2, 0xfff4c2, 0.9).strokeCircle(x, y, r - 2.5);
    g.fillStyle(flash > 0.15 ? 0xff6b7a : 0xd92638, 1).fillCircle(x, y, r * 0.68);
    g.lineStyle(1.5, 0xffd56b, 0.95).strokeCircle(x, y, r * 0.68);
    g.fillStyle(0xfff6d6, 0.95).fillCircle(x, y, r * 0.28);
    g.fillStyle(0xffffff, 0.75).fillCircle(x - r * 0.25, y - r * 0.25, r * 0.14);
  }
  resetSwitches() {
    for (const sw of this.switches || []) { sw.open = false; sw.openUntil = -1e9; sw.pressed = false; sw.pressAt = -1e9; this.setBridgeSolid(sw, false); }
    this.switchSparkles = [];
  }
  switchChime() {   // 5.11.17: crisp two-tone activation chime (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.switchChimeHz;
    [[f, 0, 0.09], [f * 1.335, 0.07, 0.18]].forEach(([hz, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.switchVolume), t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  stepSwitches(now) {
    const g = this.swg; if (!g) return;
    g.clear();
    if (!this.switches || !this.switches.length) return;
    const gb = this.guy.body, b = this.b, hw = C.switchW / 2;
    const crates = C.cratesOn && this.crates ? this.crates : [];
    for (const sw of this.switches) {
      const guyOn = !this.ending && !this.cleared && gb.right >= sw.sx - hw && gb.left <= sw.sx + hw && Math.abs(gb.bottom - sw.sy) <= 6 && gb.velocity.y >= -20;
      const crateOn = !this.ending && !this.cleared && crates.some((cr) => cr.rect[0] + cr.rect[2] >= sw.sx - hw && cr.rect[0] <= sw.sx + hw && Math.abs((cr.rect[1] + cr.rect[3]) - sw.sy) <= 6);
      const onSwitch = guyOn || crateOn;
      if (onSwitch) {
        if (!sw.open) {
          sw.open = true; sw.activations++; this.switchActivations++;
          this.setBridgeSolid(sw, true);
          if (getSettings().sound !== false) this.switchChime();
          this.msg = { text: C.switchOpenText, until: now + C.switchToastMs };
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * Math.PI * 2;
            this.switchSparkles.push({ x: sw.sx, y: sw.sy - C.switchH, vx: Math.cos(a) * 58, vy: Math.sin(a) * 52 - 30, t: now, c: C.theme === 'myworld' ? 0x6ee787 : 0x45e3ff });
          }
          for (let k = 0; k < 5; k++) {
            this.switchSparkles.push({ x: sw.bx + (k + 0.5) * sw.bw / 5, y: sw.by + sw.bh / 2, vx: (k - 2) * 14, vy: -36 - (k % 2) * 18, t: now, c: C.theme === 'myworld' ? 0xf2d36b : 0xb76bff });
          }
        }
        sw.openUntil = now + C.switchDurationMs;
        sw.pressed = true; sw.pressAt = now;
      } else {
        sw.pressed = false;
        if (sw.open && now >= sw.openUntil) {
          sw.open = false; this.setBridgeSolid(sw, false);
          if (b && b.alive && b.mode === 'rest' && b.restOn === sw.rect) { b.mode = 'fall'; b.restOn = null; }
        }
      }
      this.drawTimedBridge(g, sw, now);
      this.drawSwitch(g, sw, now);
    }
    this.switchSparkles = (this.switchSparkles || []).filter((p) => now - p.t < 420);
    for (const p of this.switchSparkles) {
      const k = (now - p.t) / 420;
      g.fillStyle(p.c, 1 - k).fillCircle(p.x + p.vx * k * 0.42, p.y + p.vy * k * 0.42, 3.2 * (1 - k * 0.5));
    }
  }
  drawSwitch(g, sw, now) {   // 5.11.17 reskin hook: Classic = stone pressure plate with glowing cyan gem; My World = garden stepping pad with green button
    const w = C.switchW, h = C.switchH, x = sw.sx - w / 2, y = sw.sy, dep = sw.pressed ? Math.round(h * 0.45) : 0;
    const pulse = 0.72 + 0.28 * Math.sin(now / 220);
    if (C.theme === 'myworld') {
      // warm stone garden stepping pad + green push button
      g.fillStyle(0xb5a68e, 1).fillRoundedRect(x - 3, y - 5, w + 6, 6, 3);
      g.lineStyle(1.5, 0x6f624e, 0.9).strokeRoundedRect(x - 3, y - 5, w + 6, 6, 3);
      const bh = Math.max(3, h - 3 - dep);
      g.fillStyle(sw.open ? 0x45d168 : 0x2f8f4a, 1).fillRoundedRect(x + 4, y - 4 - bh, w - 8, bh, 3);
      g.fillStyle(0xbff7cc, sw.open ? 0.85 * pulse : 0.35).fillRect(x + 8, y - 3 - bh, w - 16, 2);
      return;
    }
    // Classic: beveled dark stone pressure plate + glowing cyan crystal gem
    g.fillStyle(0x464b6b, 1).fillRoundedRect(x - 2, y - 5, w + 4, 6, 2);
    g.lineStyle(1.5, 0x8088b3, 0.85).strokeRoundedRect(x - 2, y - 5, w + 4, 6, 2);
    const bh = Math.max(3, h - 3 - dep);
    g.fillStyle(0x2f3452, 1).fillRoundedRect(x + 3, y - 4 - bh, w - 6, bh, 2);
    if (sw.open) g.fillStyle(0x45e3ff, 0.22 * pulse).fillCircle(sw.sx, y - 4 - bh / 2, 15);
    g.fillStyle(sw.open ? 0x45e3ff : 0x3b7a94, 1).fillPoints([
      { x: sw.sx, y: y - 4 - bh - 2 }, { x: sw.sx + 7, y: y - 4 - bh / 2 },
      { x: sw.sx, y: y - 3 }, { x: sw.sx - 7, y: y - 4 - bh / 2 },
    ], true);
    g.fillStyle(0xe8fdff, sw.open ? 0.9 * pulse : 0.4).fillCircle(sw.sx - 1.5, y - 4 - bh * 0.65, 1.8);
  }
  drawTimedBridge(g, sw, now) {   // 5.11.17 reskin hook: Classic = glowing crystal-beam bridge; My World = fold-out wooden plank bridge
    const { bx, by, bw, bh } = sw, my = C.theme === 'myworld';
    if (!sw.open) {
      // faint dashed outline + end anchors showing where the bridge will extend
      g.lineStyle(2, my ? 0xc9b48a : 0x45e3ff, 0.35);
      for (let dx = bx + 6; dx < bx + bw - 6; dx += 14) g.lineBetween(dx, by + 3, Math.min(dx + 8, bx + bw - 6), by + 3);
      for (let dx = bx + 6; dx < bx + bw - 6; dx += 14) g.lineBetween(dx, by + bh - 3, Math.min(dx + 8, bx + bw - 6), by + bh - 3);
      g.fillStyle(my ? 0x8f6b47 : 0x4f5680, 0.75).fillRect(bx, by, 6, bh).fillRect(bx + bw - 6, by, 6, bh);
      return;
    }
    const rem = Math.max(0, sw.openUntil - now);
    const frac = Math.min(1, rem / Math.max(1, C.switchDurationMs));
    const warn = rem <= C.switchWarnMs;
    const alpha = warn ? (Math.sin(now / 55) > 0 ? 0.98 : 0.38) : 0.96;
    if (my) {
      // fold-out wooden plank bridge with iron hinges and a countdown bar
      g.fillStyle(0xa87442, alpha).fillRoundedRect(bx, by, bw, bh, 3);
      g.lineStyle(1.5, 0x5c3b1c, alpha).strokeRoundedRect(bx, by, bw, bh, 3);
      for (let px = bx + 18; px < bx + bw - 8; px += 18) g.lineBetween(px, by + 1, px, by + bh - 1);
      g.fillStyle(0x4b525c, alpha).fillRect(bx + 2, by + 2, 5, bh - 4).fillRect(bx + bw - 7, by + 2, 5, bh - 4);
      // countdown progress bar along front edge
      const pw = Math.max(2, Math.round((bw - 14) * frac));
      g.fillStyle(0x2a1c0e, 0.65 * alpha).fillRect(bx + 7, by + bh - 5, bw - 14, 3);
      g.fillStyle(warn ? 0xf2a63b : 0x5ee07b, alpha).fillRect(bx + 7, by + bh - 5, pw, 3);
      return;
    }
    // Classic: glowing crystal-beam bridge with end pylons and shrinking glowing energy segments
    g.fillStyle(0x45e3ff, 0.16 * alpha).fillRoundedRect(bx - 3, by - 3, bw + 6, bh + 6, 5);
    g.fillStyle(0x29406b, alpha).fillRoundedRect(bx, by, bw, bh, 4);
    g.lineStyle(2, warn ? 0xffb85c : 0x45e3ff, alpha).strokeRoundedRect(bx, by, bw, bh, 4);
    // end pylons
    g.fillStyle(0x636b99, alpha).fillRect(bx, by - 1, 7, bh + 2).fillRect(bx + bw - 7, by - 1, 7, bh + 2);
    // glowing crystal energy bar that shrinks smoothly with remaining time
    const innerW = bw - 18, fillW = Math.max(2, Math.round(innerW * frac));
    g.fillStyle(0x16223d, 0.75 * alpha).fillRect(bx + 9, by + 5, innerW, bh - 10);
    g.fillStyle(warn ? 0xffc86b : 0x6ef2ff, alpha).fillRect(bx + 9, by + 5, fillW, bh - 10);
    g.lineStyle(1, 0xb76bff, 0.55 * alpha);
    for (let sx = bx + 24; sx < bx + 9 + fillW; sx += 16) g.lineBetween(sx, by + 5, sx, by + bh - 5);
  }
  resetWinds() { this.windT = 0; this.windOn = -1; }   // 5.11.13
  stepWinds(dt) {
    const g = this.wng; g.clear();
    if (!this.winds || !this.winds.length) return;
    if (!this.ending && !this.cleared) this.windT += dt;
    if (C.windGuyAccel && !this.ending && !this.cleared) {   // optional push on the guy (off by default)
      const gb = this.guy.body, z = this.winds.find((z) => gb.center.x >= z.x && gb.center.x <= z.x + z.w && gb.bottom > G - C.windH);
      if (z) gb.velocity.x += z.dir * C.windGuyAccel * dt;
    }
    for (const z of this.winds) this.drawWind(g, z, this.windT);
  }
  drawWind(g, z, t) {   // reskin hook: Classic = coastal windsock post (striped red/white windsock streaming in dir) + soft white-blue breeze streaks; My World = standing oscillating pedestal fan facing dir + soft breeze streaks
    const my = C.theme === 'myworld', d = z.dir, H = C.windH, top = G - H;
    g.fillStyle(my ? 0xffffff : 0xeaf7ff, 0.13).fillRect(z.x, top, z.w, H);   // subtle translucent air band
    const n = Math.max(1, Math.round(C.windStreaks));
    for (let k = 0; k < n; k++) {   // breeze streaks drift across the zone in dir and fade at the edges
      const ph = (t * C.windStreakHz + k / n) % 1, prog = d > 0 ? ph : 1 - ph;
      const sx = z.x + prog * z.w, len = Math.min(34 + 12 * Math.sin(k * 1.7), z.w * 0.3);
      const y = top + 30 + ((k * 0.618) % 1) * (H - 80) + Math.sin(t * 2 + k) * 3;
      const a = 0.75 * Math.sin(Math.PI * ph);
      const x1 = d > 0 ? sx - len : sx, x2 = d > 0 ? sx : sx + len;
      if (x2 < z.x || x1 > z.x + z.w) continue;
      g.lineStyle(my ? 3 : 3.5, my ? 0xffffff : 0xf4fbff, Math.max(0, a));
      g.beginPath(); g.moveTo(Math.max(z.x, x1), y); g.lineTo(Math.min(z.x + z.w, x2), y + Math.sin(ph * 6 + k) * 2); g.strokePath();
      g.lineStyle(1.5, 0xbfe3f5, Math.max(0, a) * 0.8); g.lineBetween(Math.max(z.x, x1), y + 5, Math.min(z.x + z.w, x2 - len * 0.3), y + 5);
    }
    const px = d > 0 ? z.x : z.x + z.w;   // marker post on the upwind edge
    if (!my) {   // coastal windsock post
      g.fillStyle(0x6b6f75, 1).fillRect(px - 2.5, G - 92, 5, 92);
      g.fillStyle(0x3e4247, 1).fillRect(px - 8, G - 4, 16, 4);
      g.fillStyle(0xd9dde2, 1).fillCircle(px, G - 94, 3.5);
      const flut = Math.sin(t * Math.PI * 2 * 1.6) * 2.5, L = 46, segs = 5;
      for (let i = 0; i < segs; i++) {
        const a0 = i / segs, a1 = (i + 1) / segs;
        const x0 = px + d * (4 + a0 * L), x1 = px + d * (4 + a1 * L);
        const h0 = 11 - a0 * 5, h1 = 11 - a1 * 5, cy0 = G - 88 + flut * a0, cy1 = G - 88 + flut * a1;
        g.fillStyle(i % 2 ? 0xffffff : 0xe2453b, 0.95);
        g.fillPoints([{ x: x0, y: cy0 - h0 }, { x: x1, y: cy1 - h1 }, { x: x1, y: cy1 + h1 }, { x: x0, y: cy0 + h0 }], true);
      }
    } else {   // standing oscillating pedestal fan facing dir
      const osc = Math.sin(t * Math.PI * 2 * 0.35) * 3;
      g.fillStyle(0x5b5e63, 1).fillEllipse(px, G - 3, 30, 7);
      g.fillStyle(0x8d8f93, 1).fillRect(px - 2, G - 58, 4, 56);
      const hx = px + d * 4, hy = G - 70 + osc * 0.3, rr = 17;
      g.fillStyle(0xd6dbe0, 1).fillCircle(hx, hy, rr);
      g.lineStyle(2.5, 0x5b5e63, 1).strokeCircle(hx, hy, rr);
      const spin = t * Math.PI * 2 * 3;
      g.lineStyle(3, 0x8d8f93, 0.9);
      for (let i = 0; i < 3; i++) { const an = spin + i * Math.PI * 2 / 3; g.lineBetween(hx, hy, hx + Math.cos(an) * (rr - 3), hy + Math.sin(an) * (rr - 3)); }
      g.fillStyle(0x5b5e63, 1).fillCircle(hx, hy, 3);
    }
  }

  // 5.11.12 crumble / drop-away bridges (Board 7). States: solid -> shaking (he stands on it; crumbleWarnMs of tremor) -> gone (no collision for
  // crumbleRespawnMs) -> solid. While solid or shaking the bridge holds him, and a balloon landing on it sits and slides off without popping (it is an
  // object top, never the ground). While gone he and the balloon pass through. Reset to solid on every restart.
  crumbleRects() { return (this.crumbles || []).filter((c) => c.state !== 'gone').map((c) => c.rect); }
  setCrumbleSolid(c, on) { c.go.body.enable = !!on; }
  resetCrumbles() {   // 5.11.12
    for (const c of this.crumbles || []) { c.state = 'solid'; c.at = 0; c.backAt = -1e9; this.setCrumbleSolid(c, true); }
    this.crumbleDrops = 0;
  }
  stepCrumbles(now) {
    const g = this.crg; g.clear();
    this.slowCrumbles(now);   // 5.11.25: slow-motion stretches crumble-bridge timers
    if (!this.crumbles || !this.crumbles.length) return;
    const gb = this.guy.body, b = this.b, sl = C.crumbleStandSlack;
    for (const c of this.crumbles) {
      const [x, top, w] = c.rect;
      if (c.state === 'solid' && !this.ending && !this.cleared) {
        const on = gb.right > x + 2 && gb.left < x + w - 2 && Math.abs(gb.bottom - top) <= sl && gb.velocity.y >= -1 && (gb.blocked.down || gb.touching.down);
        if (on) { c.state = 'shaking'; c.at = now; if (getSettings().sound !== false) this.crumbleCreak(); }
      } else if (c.state === 'shaking' && now - c.at >= C.crumbleWarnMs) {
        c.state = 'gone'; c.at = now; c.drops = (c.drops || 0) + 1; this.crumbleDrops = (this.crumbleDrops || 0) + 1; this.setCrumbleSolid(c, false);
        if (b && b.alive && b.mode === 'rest' && b.restOn === c.rect) { b.mode = 'fall'; b.restOn = null; }   // a balloon sitting on it falls through
      } else if (c.state === 'gone' && now - c.at >= C.crumbleRespawnMs) {
        c.state = 'solid'; c.backAt = now; this.setCrumbleSolid(c, true);
      }
      this.drawCrumble(g, c, now);
    }
  }
  crumbleCreak(soft) {   // 5.11.12: soft generated creak / rumble (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, len = Math.max(0.1, C.crumbleWarnMs / 1000), f = C.crumbleCreakHz;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 1.3, t); o.frequency.linearRampToValueAtTime(f * 0.7, t + len);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(420, t);
    const v = Math.max(0.0002, C.crumbleVolume);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp).connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
  }
  drawCrumble(g, c, now) {   // reskin hook: Classic = cracked sandstone slab with dark fracture lines; My World = creaky wooden porch boards with visible plank seams
    const [x0, top, w, h] = c.rect;
    let dx = 0, dy = 0, alpha = 1;
    if (c.state === 'shaking') dx = Math.round(Math.sin((now - c.at) / 1000 * Math.PI * 2 * C.crumbleShakeHz) * C.crumbleShakePx);
    if (c.state === 'gone') { const k = Math.min(1, (now - c.at) / 220); if (k >= 1) return; dy = k * C.crumbleDropPx; alpha = 1 - k; }
    else { const kb = (now - c.backAt) / Math.max(1, C.crumblePopMs); if (kb < 1) dy = -(1 - kb) * 6; }
    const x = x0 + dx, y = top + dy, warn = c.state === 'shaking';
    if (C.theme === 'myworld') {   // creaky wooden porch boards with plank seams
      g.fillStyle(warn ? 0xb98a55 : 0xa9763f, alpha).fillRect(x, y, w, h);
      g.lineStyle(2, 0x5a3a1c, 0.9 * alpha).strokeRect(x, y, w, h);
      g.lineStyle(1.5, 0x5a3a1c, 0.7 * alpha);
      for (let px = x + w / 4; px < x + w - 1; px += w / 4) g.lineBetween(px, y + 1, px, y + h - 1);   // plank seams
      g.lineStyle(1, 0xd9b27c, 0.55 * alpha); for (let px = x + 4; px < x + w - 6; px += w / 4) g.lineBetween(px, y + h * 0.35, px + w / 4 - 8, y + h * 0.35);   // wood grain
      g.fillStyle(0x3b2a1a, 0.8 * alpha); for (const nx of [x + 5, x + w - 5]) { g.fillCircle(nx, y + 4, 1.6); g.fillCircle(nx, y + h - 4, 1.6); }   // nail heads
      if (warn) { g.lineStyle(2, 0x3b220f, 0.9); g.lineBetween(x + w * 0.5, y, x + w * 0.46, y + h * 0.5); g.lineBetween(x + w * 0.46, y + h * 0.5, x + w * 0.53, y + h); }
      return;
    }
    // cracked sandstone slab with dark fracture lines
    g.fillStyle(warn ? 0xe2a86a : 0xd39a62, alpha).fillRect(x, y, w, h);
    g.lineStyle(2, 0x6e3d22, 0.85 * alpha).strokeRect(x, y, w, h);
    g.fillStyle(0xf3cf9c, 0.55 * alpha); g.fillRect(x + 3, y + 2, w - 6, 2.5);   // sunlit top edge
    g.lineStyle(warn ? 2.2 : 1.4, 0x4a2714, (warn ? 0.95 : 0.7) * alpha);
    g.beginPath(); g.moveTo(x + w * 0.22, y + 1); g.lineTo(x + w * 0.27, y + h * 0.45); g.lineTo(x + w * 0.2, y + h - 1); g.strokePath();
    g.beginPath(); g.moveTo(x + w * 0.55, y + 1); g.lineTo(x + w * 0.5, y + h * 0.4); g.lineTo(x + w * 0.58, y + h * 0.7); g.lineTo(x + w * 0.54, y + h - 1); g.strokePath();
    g.beginPath(); g.moveTo(x + w * 0.8, y + 2); g.lineTo(x + w * 0.76, y + h * 0.55); g.lineTo(x + w * 0.82, y + h - 1); g.strokePath();
    if (warn) { g.lineStyle(1.2, 0x4a2714, 0.8); g.beginPath(); g.moveTo(x + w * 0.27, y + h * 0.45); g.lineTo(x + w * 0.4, y + h * 0.6); g.strokePath(); g.beginPath(); g.moveTo(x + w * 0.5, y + h * 0.4); g.lineTo(x + w * 0.38, y + h * 0.25); g.strokePath(); }
  }

  // 5.11.8 balloon hazards (Board 3). A hazard pops the balloon on touch; regular object tops stay safe.
  hazardSkinNow() { const k = C.hazardSkin; return k === 'cactus' || k === 'spikes' ? k : (C.theme === 'myworld' ? 'cactus' : 'spikes'); }
  balloonHitsHazard(b) {
    if (!this.hazards || !this.hazards.length || !C.hazardPopsBalloon || this.cleared) return false;
    const r = C.radius;
    return this.hazards.some((h) => { const px = clamp(b.x, h.x, h.x + h.w), py = clamp(b.y, h.y, h.y + h.h); return (b.x - px) ** 2 + (b.y - py) ** 2 < r * r; });
  }
  resetPortals() {   // 5.11.20: reset portal cooldowns, flashes, and sparkles on restart / Play Again
    this.guyPortalUntil = 0; this.balloonPortalUntil = 0;
    this.lastPortalToast = -1e9; this.portalSparkles = [];
    for (const pt of this.portals || []) { pt.flashAt = -1e9; pt.uses = 0; }
  }
  portalChime(pitchMul = 1) {   // 5.11.20: cheerful upward warp chime
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(C.portalChimeHz * pitchMul, t);
      o.frequency.exponentialRampToValueAtTime(C.portalChimeHz * pitchMul * 1.9, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(C.portalVolume, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.24);
    } catch (_) {}
  }
  spawnPortalSparkles(x, y, pair, now) {   // 5.11.20: swirling sparkle burst at portal entry and exit
    const c1 = pair === 0 ? 0x29e3ff : 0xc77dff;
    const c2 = pair === 0 ? 0xffd95a : 0xff9e3d;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (now % 97) * 0.03, sp = 55 + (i % 3) * 38;
      this.portalSparkles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24, t: now, c: i % 2 ? c1 : c2 });
    }
  }
  stepPortals(dt, now) {
    const g = this.ptg; g.clear();
    if (!C.portalsOn || !this.portals || !this.portals.length) return;
    if (!this.ending && !this.cleared) {
      const b = this.b, r = C.radius, gb = this.guy.body;
      // 1. Guy vs portal: teleports guy to paired exit portal, keeping balloon safely alive right above him
      if (now >= this.guyPortalUntil) {
        for (const pt of this.portals) {
          const cx = clamp(pt.x, gb.left, gb.right), cy = clamp(pt.y, gb.top, gb.bottom);
          if (Math.hypot(cx - pt.x, cy - pt.y) < pt.r) {
            const mate = this.portals[pt.mate]; if (!mate) break;
            const prevVx = gb.velocity.x;
            const landY = Math.min(G, mate.groundY) - GUY.height / 2;
            gb.reset(mate.x, landY);
            gb.setVelocity(Math.sign(prevVx) * Math.min(Math.abs(prevVx), 120), 0);
            this.hopping = false;
            if (b && b.alive) {
              b.x = clamp(mate.x, r + 4, LW - r - 4);
              b.y = clamp(Math.min(G, mate.groundY) - GUY.height - r - 28, this.topY() + 8, G - r - 40);
              b.vx = 0; b.vy = -C.portalExitLift; b.mode = 'rise'; b.t = 0;
              b.restOn = null; b.restConveyor = null; b.restIce = null;
            }
            this.guyPortalUntil = now + C.portalCooldownMs;
            this.balloonPortalUntil = now + C.portalCooldownMs;
            pt.flashAt = now; mate.flashAt = now; pt.uses++; mate.uses++;
            this.portalWarps++; this.portalGuyWarps++;
            this.spawnPortalSparkles(pt.x, pt.y, pt.pair, now);
            this.spawnPortalSparkles(mate.x, mate.y, mate.pair, now);
            if (now - this.lastPortalToast >= C.portalToastCooldownMs) {
              this.lastPortalToast = now; this.portalToasts++;
              this.msg = { text: C.portalToastText, until: now + C.portalToastMs };
            }
            if (getSettings().sound !== false) this.portalChime(1.0);
            break;
          }
        }
      }
      // 2. Balloon alone vs portal: warps cleanly to paired exit portal with gentle upward float, NEVER pops
      if (b && b.alive && now >= this.balloonPortalUntil) {
        for (const pt of this.portals) {
          if (Math.hypot(b.x - pt.x, b.y - pt.y) < pt.r + r) {
            const mate = this.portals[pt.mate]; if (!mate) break;
            b.x = clamp(mate.x, r + 4, LW - r - 4);
            b.y = clamp(mate.y - 10, this.topY() + 8, G - r - 24);
            b.vx = clamp(b.vx * 0.5, -90, 90); b.vy = -C.portalExitLift;
            b.mode = 'rise'; b.t = 0; b.restOn = null; b.restConveyor = null; b.restIce = null;
            this.balloonPortalUntil = now + C.portalCooldownMs;
            pt.flashAt = now; mate.flashAt = now; pt.uses++; mate.uses++;
            this.portalWarps++; this.portalBalloonWarps++;
            this.spawnPortalSparkles(pt.x, pt.y, pt.pair, now);
            this.spawnPortalSparkles(mate.x, mate.y, mate.pair, now);
            if (getSettings().sound !== false) this.portalChime(1.22);
            break;
          }
        }
      }
    }
    for (const pt of this.portals) this.drawPortal(g, pt, now);
    this.portalSparkles = (this.portalSparkles || []).filter((p) => now - p.t < 380);
    for (const p of this.portalSparkles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt;
      const a = Math.max(0, 1 - (now - p.t) / 380);
      g.fillStyle(p.c, a).fillCircle(p.x, p.y, 2.7);
      g.lineStyle(1, 0xffffff, a * 0.85).lineBetween(p.x - 3.5, p.y, p.x + 3.5, p.y).lineBetween(p.x, p.y - 3.5, p.x, p.y + 3.5);
    }
  }
  drawPortal(g, pt, now) {   // 5.11.20 reskin hook: Classic = swirling glowing vortex ring with orbiting runes; My World = glowing garden hoop / trellis arch with swirling fireflies
    const { x, y, pair } = pt;
    const t = now / 1000;
    const p = (now - pt.flashAt) / Math.max(1, C.portalFlashMs);
    const pulsing = p >= 0 && p < 1, flash = pulsing ? 1 - p : 0;
    const r = pt.r * (1 + flash * 0.22);
    const cMain = pair === 0 ? 0x29e3ff : 0xc77dff;
    const cAccent = pair === 0 ? 0xffd95a : 0xff9e3d;
    if (pulsing) {
      g.lineStyle(3.2 * flash + 1, cAccent, flash * 0.9).strokeCircle(x, y, pt.r + p * 26);
    }
    if (C.theme === 'myworld') {   // My World: glowing wooden garden hoop / trellis arch with leafy accents and swirling fireflies
      const baseY = Math.min(G, pt.groundY);
      g.fillStyle(0x6d4c41, 0.95).fillRect(x - r - 4, baseY - 6, r * 2 + 8, 6);
      g.fillStyle(cMain, 0.22 + flash * 0.24).fillCircle(x, y, r - 3);
      g.fillStyle(cAccent, 0.16 + 0.08 * Math.sin(t * 4 + pair)).fillCircle(x, y, r * 0.62);
      g.lineStyle(4.5, 0x795548, 1).strokeCircle(x, y, r);
      g.lineStyle(2, cMain, 0.85).strokeCircle(x, y, r - 3.5);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.4;
        g.fillStyle(0x43a047, 0.95).fillEllipse(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), 9, 5);
      }
      for (let i = 0; i < 5; i++) {
        const a = t * 2.4 + i * (Math.PI * 2 / 5) + pair;
        const fr = r * (0.45 + 0.28 * Math.sin(t * 3 + i));
        g.fillStyle(cAccent, 0.92).fillCircle(x + Math.cos(a) * fr, y + Math.sin(a) * fr, 2.3);
      }
      return;
    }
    // Classic: swirling glowing arcane vortex ring with orbiting runes and pair-color tint
    g.fillStyle(cMain, 0.18 + flash * 0.22).fillCircle(x, y, r + 6);
    g.fillStyle(0x0b0a18, 0.72).fillCircle(x, y, r - 3);
    g.fillStyle(cMain, 0.34 + 0.1 * Math.sin(t * 5 + pair)).fillCircle(x, y, r * 0.74);
    g.fillStyle(cAccent, 0.32 + flash * 0.3).fillCircle(x, y, r * 0.4);
    for (let k = 0; k < 2; k++) {
      const a0 = t * (3.2 + k * 1.1) + k * Math.PI + pair;
      g.lineStyle(2.2, k === 0 ? cMain : cAccent, 0.9)
        .beginPath().arc(x, y, r * (0.58 - k * 0.18), a0, a0 + 1.8).strokePath();
    }
    g.lineStyle(3.2, cMain, 1).strokeCircle(x, y, r);
    g.lineStyle(1.4, 0xffffff, 0.75 + flash * 0.25).strokeCircle(x, y, r - 2.5);
    for (let i = 0; i < 4; i++) {
      const a = -t * 1.8 + i * (Math.PI / 2) + pair * 0.7;
      const rx = x + Math.cos(a) * (r + 3.5), ry = y + Math.sin(a) * (r + 3.5);
      g.fillStyle(cAccent, 0.95).fillCircle(rx, ry, 2.4);
    }
  }
  // 5.11.23 coin magnets (Board 18 only): touching a bobbing magnet with the guy or the balloon starts a timed magnetic field around the guy
  // that pulls nearby uncollected coins straight to him. Magnets are not solid and never pop the balloon (ground-only pop rule).
  magnetActive(now) { return !!C.magnetsOn && !!this.magnets && this.magnets.length > 0 && now < (this.magnetUntil || 0); }
  magnetY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.magnetBobHz + m.idx) * C.magnetBobPx; }
  resetMagnets() { for (const m of this.magnets || []) m.got = false; this.magnetUntil = 0; this.magnetSparkles = []; this.magnetPrevNow = null; }
  stepMagnets(dt, now) {
    const g = this.mgg; g.clear();
    if (!this.magnets || !this.magnets.length) return;
    const gb = this.guy.body, b = this.b, reach = C.magnetHitR + C.magnetPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.magnets) {
        if (m.got) continue;
        const my = this.magnetY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectMagnet(m, my, now);
      }
      const pdt = this.magnetPrevNow == null ? 0 : Math.min(0.05, Math.max(0, (now - this.magnetPrevNow) / 1000));
      if (this.magnetActive(now) && C.coinsOn) {
        const gx = gb.center.x, gy = gb.center.y, pad = C.coinRadius + C.coinReach + C.magnetCollectPad;
        for (const c of this.coins) {
          if (c.got) continue;
          const cy = this.coinY(c, now), vx = gx - c.x, vy = gy - cy, d = Math.hypot(vx, vy);
          if (d > C.magnetRadius) continue;
          const ddx = Math.max(gb.left - c.x, 0, c.x - gb.right), ddy = Math.max(gb.top - cy, 0, cy - gb.bottom);
          if (Math.hypot(ddx, ddy) <= pad) { this.collectCoin(c, cy, now); continue; }
          const step = Math.min(C.magnetPullSpeed * pdt, Math.max(0, d - 1));
          if (d > 0.001) { c.x += vx / d * step; c.y += vy / d * step; }
          this.magnetPulled++;
        }
      }
    }
    this.magnetPrevNow = now;
    for (const m of this.magnets) if (!m.got) this.drawMagnet(g, m, now);
    if (this.magnetActive(now)) {   // subtle shimmering field ring around the guy
      const left = this.magnetUntil - now, fade = Math.min(1, left / Math.max(1, C.magnetFadeMs || 1));
      const cx = gb.center.x, cy = gb.center.y, R = C.magnetRingR + Math.sin(now / 140) * 2.5, my = C.theme === 'myworld';
      g.lineStyle(2, my ? 0xffd76a : 0x5cc8ff, 0.55 * fade).strokeEllipse(cx, cy, R * 2, R * 2.5);
      g.lineStyle(1, my ? 0xfff1b8 : 0xb8ecff, 0.35 * fade).strokeEllipse(cx, cy, R * 2 + 9, R * 2.5 + 9);
      for (let i = 0; i < 5; i++) { const a = now / 500 + i * Math.PI * 2 / 5; g.fillStyle(my ? 0xffe89a : 0x9fe3ff, 0.8 * fade).fillCircle(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.25, 2.2); }
    }
    this.magnetSparkles = this.magnetSparkles.filter((p) => now - p.t0 < C.magnetSparkleMs);
    for (const p of this.magnetSparkles) {
      const t = (now - p.t0) / Math.max(1, C.magnetSparkleMs);
      g.fillStyle(C.theme === 'myworld' ? 0xffdf7a : 0x8fdcff, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.4 * (1 - t * 0.5));
    }
  }
  collectMagnet(m, my, now) {
    m.got = true; this.magnetPickups++; this.magnetUntil = now + C.magnetDurationMs;   // another magnet refreshes the timer
    this.msg = { text: C.magnetToastText, until: now + C.magnetToastMs };
    const n = Math.max(0, Math.round(C.magnetSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.magnetSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now }); }
    if (getSettings().sound !== false) this.magnetChime();
  }
  magnetChime() {   // 5.11.23: bright magnetic chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.magnetChimeHz;
    [[1, 0, 0.07], [1.5, 0.06, 0.07], [2, 0.12, 0.1], [2.5, 0.19, 0.22]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.magnetVolume), t + d + 0.008); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawMagnet(g, m, now) {   // 5.11.23 reskin hook: Classic = glowing red-and-silver horseshoe magnet with shimmering electric-blue field arcs; My World = bright painted toy fridge magnet with soft golden shimmer rings
    const my = C.theme === 'myworld', x = m.x, y = this.magnetY(m, now), t = now / 1000;
    if (!my) {
      const sh = 0.35 + 0.25 * Math.sin(t * 5 + m.idx);
      g.lineStyle(1.6, 0x5cc8ff, sh).beginPath().arc(x, y + 4, 19, Math.PI * 0.15, Math.PI * 0.85, false).strokePath();
      g.lineStyle(1.4, 0x9fe3ff, sh * 0.8).beginPath().arc(x, y + 4, 24, Math.PI * 0.25, Math.PI * 0.75, false).strokePath();
      g.fillStyle(0xff6b6b, 0.14).fillCircle(x, y, 20);
      g.lineStyle(9, 0xc8262c, 1).beginPath().arc(x, y - 2, 10, Math.PI, Math.PI * 2, false).strokePath();
      g.fillStyle(0xc8262c, 1).fillRect(x - 14.5, y - 2, 9, 12).fillRect(x + 5.5, y - 2, 9, 12);
      g.lineStyle(2, 0xe8454b, 0.9).beginPath().arc(x, y - 2, 12.5, Math.PI * 1.1, Math.PI * 1.6, false).strokePath();
      g.fillStyle(0xd9dde3, 1).fillRect(x - 14.5, y + 10, 9, 6).fillRect(x + 5.5, y + 10, 9, 6);
      g.fillStyle(0xf4f6f8, 0.9).fillRect(x - 13.5, y + 11, 2.5, 4).fillRect(x + 6.5, y + 11, 2.5, 4);
    } else {
      const sh = 0.3 + 0.2 * Math.sin(t * 4 + m.idx);
      g.lineStyle(2, 0xffd76a, sh).strokeCircle(x, y, 19);
      g.lineStyle(1.4, 0xffe9a8, sh * 0.7).strokeCircle(x, y, 24);
      g.fillStyle(0x3a2a1a, 0.18).fillRoundedRect(x - 12, y - 12, 27, 27, 5);
      g.fillStyle(0xff5f8a, 1).fillRoundedRect(x - 13, y - 13, 26, 26, 5);
      g.fillStyle(0xffd23f, 1).fillCircle(x, y, 8);
      g.fillStyle(0x4fb3e8, 1).fillTriangle(x, y - 6, x - 5.5, y + 4, x + 5.5, y + 4);
      g.fillStyle(0xffffff, 0.75).fillCircle(x - 8, y - 8, 2.4);
    }
  }
  // 5.11.24 balloon shield bubbles (Board 19 only): touching a bobbing shield orb wraps the balloon in a shimmering 1-hit bubble.
  // While shielded, one bare-ground or hazard hit bursts the bubble instead of popping the balloon, bouncing it safely upward with brief grace.
  // Pit falls still pop. Shield orbs are not solid and never pop the balloon.
  shieldY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.shieldBobHz + m.idx * 1.3) * C.shieldBobPx; }
  resetShields() { for (const m of this.shields || []) m.got = false; this.balloonShield = 0; this.shieldGraceUntil = 0; this.shieldSparkles = []; }
  shieldLift(now) {   // during grace: keep the balloon alive and moving up, off the surface
    const b = this.b; b.alive = true; b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
    if (b.vy > C.shieldSaveVy * 0.5) b.vy = C.shieldSaveVy * 0.5;
    if (b.y + C.radius > G - 1 && this.groundUnder(b.x)) b.y = G - C.radius - 1;
  }
  shieldSave(now) {
    this.balloonShield = 0; this.shieldSaves = (this.shieldSaves || 0) + 1; this.shieldGraceUntil = now + C.shieldGraceMs;
    const b = this.b; this.shieldLift(now); b.vy = C.shieldSaveVy;
    this.msg = { text: C.shieldSavedText, until: now + C.shieldToastMs };
    const n = Math.max(0, Math.round(C.shieldBurstSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 50 + (i % 3) * 26; this.shieldSparkles.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: now, hue: i % 4, burst: true }); }
    if (getSettings().sound !== false) this.shieldChime(true);
  }
  stepShields(dt, now) {
    const g = this.shg; g.clear();
    if (!this.shields || !this.shields.length) return;
    const gb = this.guy.body, b = this.b, reach = C.shieldHitR + C.shieldPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.shields) {
        if (m.got) continue;
        const my = this.shieldY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectShield(m, my, now);
      }
    }
    for (const m of this.shields) if (!m.got) this.drawShieldPickup(g, m, now);
    if (b && b.alive && (this.balloonShield > 0 || now < (this.shieldGraceUntil || 0))) this.drawBalloonShield(g, b, now);
    const iris = [0x9fd4ff, 0xffb3f0, 0xb8ffd9, 0xfff1a8];
    this.shieldSparkles = (this.shieldSparkles || []).filter((p) => now - p.t0 < C.shieldSparkleMs);
    for (const p of this.shieldSparkles) {
      const t = (now - p.t0) / Math.max(1, C.shieldSparkleMs);
      g.fillStyle(p.burst ? iris[p.hue] : (C.theme === 'myworld' ? iris[p.hue] : 0xbfe3ff), 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 26 * t * t, (p.burst ? 3.8 : 3.2) * (1 - t * 0.5));
    }
  }
  collectShield(m, my, now) {
    m.got = true; this.shieldPickups = (this.shieldPickups || 0) + 1; this.balloonShield = 1;   // refreshes to 1 if already shielded
    this.msg = { text: C.shieldToastText, until: now + C.shieldToastMs };
    const n = Math.max(0, Math.round(C.shieldSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.shieldSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 4 }); }
    if (getSettings().sound !== false) this.shieldChime(false);
  }
  shieldChime(burst) {   // 5.11.24: bright crystalline pickup chime, or a soft bubble-pop chime on a save; generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime;
    const notes = burst ? [[1, 0, 0.09], [0.75, 0.07, 0.16]] : [[1, 0, 0.07], [1.26, 0.05, 0.07], [1.5, 0.1, 0.08], [2, 0.16, 0.26]];
    const f = burst ? C.shieldPopChimeHz : C.shieldChimeHz;
    notes.forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = burst ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.shieldVolume), t + d + 0.008); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawShieldPickup(g, m, now) {   // 5.11.24 reskin hook: Classic = glowing sapphire-and-pearl arcane barrier orb; My World = giant iridescent backyard soap bubble
    const my = C.theme === 'myworld', x = m.x, y = this.shieldY(m, now), t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * 3 + m.idx);
    if (!my) {
      g.fillStyle(0x3f7fe0, 0.12 + 0.08 * p).fillCircle(x, y, 24);
      g.fillStyle(0x1f4fa8, 0.85).fillCircle(x, y, 13);
      g.fillStyle(0x4f8ff0, 0.9).fillCircle(x, y - 1, 10);
      g.fillStyle(0xf4f7fb, 0.95).fillCircle(x + 1, y, 5);
      g.fillStyle(0xffffff, 0.9).fillCircle(x - 4, y - 5, 2.6);
      g.lineStyle(2, 0xbcd8ff, 0.55 + 0.35 * p).strokeCircle(x, y, 17);
      g.lineStyle(1.2, 0xe6efff, 0.4 + 0.3 * p).beginPath().arc(x, y, 21, t * 1.5, t * 1.5 + 1.6, false).strokePath();
      g.lineStyle(1.2, 0xe6efff, 0.4 + 0.3 * p).beginPath().arc(x, y, 21, t * 1.5 + Math.PI, t * 1.5 + Math.PI + 1.6, false).strokePath();
    } else {
      const cols = [0xff9ad5, 0x9ad8ff, 0xb6ffb0, 0xfff09a, 0xd0a8ff];
      g.fillStyle(0xffffff, 0.16).fillCircle(x, y, 17);
      for (let k = 0; k < cols.length; k++) { g.lineStyle(1.6, cols[k], 0.75).beginPath().arc(x, y, 16 + k * 0.2, t * 0.8 + k * 1.25, t * 0.8 + k * 1.25 + 1.2, false).strokePath(); }
      g.lineStyle(1.4, 0xffffff, 0.7).strokeCircle(x, y, 17);
      g.fillStyle(0xffffff, 0.85).fillEllipse(x - 6, y - 7, 6, 3.5);
    }
  }
  drawBalloonShield(g, b, now) {   // 5.11.24 reskin hook: Classic = shimmering translucent sapphire aura around the balloon; My World = rainbow soap-bubble shell around the balloon
    const my = C.theme === 'myworld', t = now / 1000, R = C.radius + C.shieldBubblePad + Math.sin(t * 4) * 1.2;
    const grace = this.balloonShield <= 0, a = grace ? 0.25 + 0.2 * Math.abs(Math.sin(t * 14)) : 1;
    if (!my) {
      g.fillStyle(0x4f8ff0, 0.16 * a).fillCircle(b.x, b.y, R);
      g.lineStyle(2.2, 0x9cc6ff, 0.8 * a).strokeCircle(b.x, b.y, R);
      g.lineStyle(1.2, 0xf0f6ff, 0.55 * a).strokeCircle(b.x, b.y, R - 3);
      for (let i = 0; i < 4; i++) { const an = t * 1.8 + i * Math.PI / 2; g.fillStyle(0xffffff, 0.85 * a).fillCircle(b.x + Math.cos(an) * R, b.y + Math.sin(an) * R, 1.8); }
      g.fillStyle(0xffffff, 0.6 * a).fillEllipse(b.x - R * 0.45, b.y - R * 0.55, 8, 4);
    } else {
      const cols = [0xff9ad5, 0x9ad8ff, 0xb6ffb0, 0xfff09a, 0xd0a8ff, 0xffc59a];
      g.fillStyle(0xffffff, 0.1 * a).fillCircle(b.x, b.y, R);
      for (let k = 0; k < cols.length; k++) { g.lineStyle(2, cols[k], 0.8 * a).beginPath().arc(b.x, b.y, R, t * 0.9 + k * Math.PI / 3, t * 0.9 + k * Math.PI / 3 + Math.PI / 3, false).strokePath(); }
      g.fillStyle(0xffffff, 0.7 * a).fillEllipse(b.x - R * 0.45, b.y - R * 0.55, 8, 4);
    }
  }

  // 5.11.25 time-slow hourglasses (Board 20 only): touching a bobbing hourglass starts slow-motion. Walkers, moving platforms and
  // crumble-bridge timers run at slowMoWorldMul, the balloon falls at slowMoBalloonMul, and the guy keeps full speed. Never pops the balloon.
  slowMoActive(now) { return !!C.hourglassesOn && !!this.hourglasses && this.hourglasses.length > 0 && now < (this.slowMoUntil || 0); }
  hourglassY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.hourglassBobHz + m.idx * 1.3) * C.hourglassBobPx; }
  resetHourglasses() { for (const m of this.hourglasses || []) m.got = false; this.slowMoUntil = 0; this.hourglassSparkles = []; this.slowMoPrevNow = null; this.slowMoWasOn = false; }
  slowCrumbles(now) {   // while slow-motion is active, push each running crumble timer's start forward so its elapsed time grows at slowMoWorldMul
    const prev = this.slowMoPrevNow, on = this.slowMoActive(now);
    this.slowMoPrevNow = now;
    if (prev == null || !on || !this.crumbles) return;
    const dms = Math.max(0, Math.min(100, now - prev)) * (1 - Math.max(0, Math.min(1, C.slowMoWorldMul)));
    for (const c of this.crumbles) if (c.state === 'shaking' || c.state === 'gone') c.at += dms;
  }
  stepHourglasses(dt, now) {
    const g = this.hgg; g.clear();
    if (!this.hourglasses || !this.hourglasses.length) return;
    const gb = this.guy.body, b = this.b, reach = C.hourglassHitR + C.hourglassPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.hourglasses) {
        if (m.got) continue;
        const my = this.hourglassY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectHourglass(m, my, now);
      }
    }
    for (const m of this.hourglasses) if (!m.got) this.drawHourglass(g, m, now);
    const on = this.slowMoActive(now);
    if (on) {   // subtle golden rim glow around the view edges and drifting sand sparkles around the guy
      const v = this.view(), t = now / 1000, pulse = 0.75 + 0.25 * Math.sin(t * 3);
      for (let k = 0; k < 4; k++) {
        const a = C.slowMoRimAlpha * pulse * (1 - k / 4) * 0.5, e = k * 5;
        g.fillStyle(0xffd36b, a).fillRect(v.x0, 0, v.w, 5).fillRect(v.x0, 0, 5 + e * 0.4, C.worldH).fillRect(v.x0 + v.w - 5 - e * 0.4, 0, 5 + e * 0.4, C.worldH);
      }
      const n = Math.max(0, Math.round(C.slowMoAuraParticles)), cx = gb.center.x, cy = gb.center.y;
      for (let i = 0; i < n; i++) {
        const an = t * 0.9 + i * Math.PI * 2 / Math.max(1, n), rr = C.slowMoAuraR + Math.sin(t * 1.7 + i) * 6;
        const px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr * 1.25 + ((t * 18 + i * 9) % 30) - 15;
        g.fillStyle(0xffe08a, 0.55 + 0.35 * Math.sin(t * 4 + i)).fillCircle(px, py, 1.4 + (i % 3) * 0.5);
      }
    }
    this.hourglassSparkles = (this.hourglassSparkles || []).filter((p) => now - p.t0 < C.hourglassSparkleMs);
    for (const p of this.hourglassSparkles) {
      const t = (now - p.t0) / Math.max(1, C.hourglassSparkleMs);
      g.fillStyle(p.hue ? 0xfff1b8 : 0xf2b63c, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 40 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectHourglass(m, my, now) {
    m.got = true; this.hourglassPickups = (this.hourglassPickups || 0) + 1; this.slowMoUntil = now + C.slowMoDurationMs;   // refreshes the timer
    this.msg = { text: C.hourglassToastText, until: now + C.hourglassToastMs };
    const n = Math.max(0, Math.round(C.hourglassSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.hourglassSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.hourglassChime();
  }
  hourglassChime() {   // 5.11.25: deep resonant chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.hourglassChimeHz;
    [[1, 0, 0.5], [1.5, 0.08, 0.42], [2, 0.16, 0.5], [0.5, 0, 0.6]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.hourglassVolume), t + d + 0.012); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawHourglass(g, m, now) {   // 5.11.25 reskin hook: Classic = ornate brass-and-gold celestial hourglass with glowing amber sand; My World = painted board-game sand timer with colorful wooden end caps
    const my = C.theme === 'myworld', x = m.x, y = this.hourglassY(m, now), t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * 2.4 + m.idx);
    const top = [[x - 8, y - 12], [x + 8, y - 12], [x, y]], bot = [[x - 8, y + 12], [x + 8, y + 12], [x, y]];
    if (!my) {
      g.fillStyle(0xffc94d, 0.1 + 0.08 * p).fillCircle(x, y, 22);
      g.lineStyle(1.2, 0xffe08a, 0.35 + 0.25 * p).strokeCircle(x, y, 17);
      g.fillStyle(0xfff3c4, 0.35).fillTriangle(top[0][0], top[0][1], top[1][0], top[1][1], x, y).fillTriangle(bot[0][0], bot[0][1], bot[1][0], bot[1][1], x, y);
      g.fillStyle(0xffb12e, 0.95).fillTriangle(x - 6.5, y - 11 + 4, x + 6.5, y - 11 + 4, x, y - 1);   // sand left in the top bulb
      g.fillStyle(0xffb12e, 0.95).fillTriangle(x - 6, y + 11, x + 6, y + 11, x, y + 5);   // sand gathered in the bottom bulb
      g.lineStyle(1, 0xffd36b, 0.9).lineBetween(x, y, x, y + 6);
      g.lineStyle(2, 0xd9a53a, 1).strokeTriangle(top[0][0], top[0][1], top[1][0], top[1][1], x, y).strokeTriangle(bot[0][0], bot[0][1], bot[1][0], bot[1][1], x, y);
      g.fillStyle(0xc8912f, 1).fillRoundedRect(x - 11, y - 16, 22, 4, 1.5).fillRoundedRect(x - 11, y + 12, 22, 4, 1.5);
      g.fillStyle(0xf3cf6e, 0.9).fillRect(x - 9, y - 15.2, 18, 1.2).fillRect(x - 9, y + 12.8, 18, 1.2);
      g.lineStyle(2, 0xb8862b, 1).lineBetween(x - 10, y - 13, x - 10, y + 13).lineBetween(x + 10, y - 13, x + 10, y + 13);
      g.fillStyle(0xfff6d0, 0.9).fillCircle(x, y - 18.5, 1.8);
    } else {
      g.fillStyle(0xffffff, 0.45).fillTriangle(top[0][0], top[0][1], top[1][0], top[1][1], x, y).fillTriangle(bot[0][0], bot[0][1], bot[1][0], bot[1][1], x, y);
      g.fillStyle(0x6fc3ff, 0.95).fillTriangle(x - 6, y - 7, x + 6, y - 7, x, y - 1);
      g.fillStyle(0xff7fb0, 0.95).fillTriangle(x - 6, y + 11, x + 6, y + 11, x, y + 5);
      g.lineStyle(1.6, 0x8a8f9c, 0.9).strokeTriangle(top[0][0], top[0][1], top[1][0], top[1][1], x, y).strokeTriangle(bot[0][0], bot[0][1], bot[1][0], bot[1][1], x, y);
      g.fillStyle(0xe8553e, 1).fillRoundedRect(x - 11, y - 17, 22, 5, 2);
      g.fillStyle(0x3fae5a, 1).fillRoundedRect(x - 11, y + 12, 22, 5, 2);
      g.fillStyle(0xffffff, 0.7).fillCircle(x - 4, y - 8, 1.6);
    }
  }

  // 5.11.26 double-jump feathers (Board 21 only): touching a bobbing feather lets him jump once more in mid-air for featherDurationMs.
  // The air jump recharges every time he touches the ground. A feather never pops the balloon.
  featherActive(now) { return !!C.feathersOn && !!this.feathers && this.feathers.length > 0 && now < (this.featherUntil || 0); }
  canAirJump() { return !this.ending && !this.cleared && this.featherActive(this.time.now) && !this.airJumpUsed; }
  featherY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.featherBobHz + m.idx * 1.3) * C.featherBobPx; }
  resetFeathers() { for (const m of this.feathers || []) m.got = false; this.featherUntil = 0; this.airJumpUsed = false; this.featherSparkles = []; this.featherPuffList = []; }
  airJump() {
    if (!this.canAirJump()) return false;
    const gb = this.guy.body, vy = Math.sqrt(2 * C.gravity * C.hopHeight) * C.featherJumpMul * (this.moonActive(this.time.now) ? C.moonLanternJumpMul : 1) * (this.dustDevilJumpActive(this.time.now) ? C.dustDevilJumpMul : 1);
    gb.setVelocityY(-vy);
    this.hopping = true; this.hopAt = this.time.now; this.hopVx = gb.velocity.x;
    this.airJumpUsed = true; this.airJumps = (this.airJumps || 0) + 1;
    const n = Math.max(0, Math.round(C.featherPuffs)), now = this.time.now;
    for (let i = 0; i < n; i++) { const a = Math.PI * (0.15 + 0.7 * i / Math.max(1, n - 1)), sp = 50 + (i % 3) * 25; this.featherPuffList.push({ x: gb.center.x, y: gb.bottom, vx: Math.cos(a) * sp * (i % 2 ? 1 : -1) * 0.8, vy: Math.sin(a) * sp * 0.5, t0: now }); }
    return true;
  }
  stepFeathers(dt, now) {
    const g = this.ftg; g.clear();
    if (this.onGround()) this.airJumpUsed = false;   // landing recharges the air jump
    if (!this.feathers || !this.feathers.length) return;
    const gb = this.guy.body, b = this.b, reach = C.featherHitR + C.featherPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.feathers) {
        if (m.got) continue;
        const my = this.featherY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectFeather(m, my, now);
      }
    }
    for (const m of this.feathers) if (!m.got) this.drawFeather(g, m, now);
    this.featherSparkles = (this.featherSparkles || []).filter((p) => now - p.t0 < C.featherSparkleMs);
    for (const p of this.featherSparkles) {
      const t = (now - p.t0) / Math.max(1, C.featherSparkleMs);
      g.fillStyle(p.hue ? 0xfff1b8 : 0xf2b63c, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
    this.featherPuffList = (this.featherPuffList || []).filter((p) => now - p.t0 < C.featherPuffMs);
    for (const p of this.featherPuffList) {
      const t = (now - p.t0) / Math.max(1, C.featherPuffMs);
      g.fillStyle(0xffd766, 0.7 * (1 - t)).fillCircle(p.x + p.vx * t, p.y + p.vy * t, 4 + 7 * t);
      g.fillStyle(0xfff4cc, 0.6 * (1 - t)).fillCircle(p.x + p.vx * t, p.y + p.vy * t, 2 + 3 * t);
    }
  }
  collectFeather(m, my, now) {
    m.got = true; this.featherPickups = (this.featherPickups || 0) + 1; this.featherUntil = now + C.featherDurationMs;   // refreshes the timer
    this.msg = { text: C.featherToastText, until: now + C.featherToastMs };
    const n = Math.max(0, Math.round(C.featherSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.featherSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.featherChime();
  }
  featherChime() {   // 5.11.26: light airy rising chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.featherChimeHz;
    [[1, 0, 0.22], [1.25, 0.07, 0.22], [1.5, 0.14, 0.34]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.featherVolume), t + d + 0.012); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawFeather(g, m, now) {   // 5.11.26 reskin hook: Classic = glowing golden desert feather; My World = painted board-game wind plume
    const my = C.theme === 'myworld', x = m.x, y = this.featherY(m, now), t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * 2.6 + m.idx);
    const sway = Math.sin(t * 1.8 + m.idx) * 0.12, ca = Math.cos(-0.55 + sway), sa = Math.sin(-0.55 + sway);
    const pt = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];   // feather axis from quill (bottom-left) to tip (top-right)
    if (!my) {
      g.fillStyle(0xffc94d, 0.1 + 0.08 * p).fillCircle(x, y, 22);
      g.lineStyle(1.2, 0xffe08a, 0.3 + 0.25 * p).strokeCircle(x, y, 17);
      const vane = [];
      for (let i = 0; i <= 8; i++) { const u = -12 + i * 3, wdt = 5.2 * Math.sin(Math.PI * i / 8) + 0.6; vane.push(pt(u, -wdt)); }
      for (let i = 8; i >= 0; i--) { const u = -12 + i * 3, wdt = 4.2 * Math.sin(Math.PI * i / 8) + 0.6; vane.push(pt(u, wdt)); }
      g.fillStyle(0xf6b93b, 0.98).fillPoints(vane.map(([a, b]) => ({ x: a, y: b })), true);
      g.lineStyle(1.2, 0xc98a1e, 0.9).strokePoints(vane.map(([a, b]) => ({ x: a, y: b })), true);
      const q0 = pt(-17, 0), q1 = pt(12, 0);
      g.lineStyle(1.4, 0xfff1b8, 1).lineBetween(q0[0], q0[1], q1[0], q1[1]);
      g.lineStyle(0.8, 0xffe08a, 0.8);
      for (let i = 1; i < 7; i++) { const u = -12 + i * 3; const a1 = pt(u, 0), a2 = pt(u - 3, -4.5 * Math.sin(Math.PI * i / 8)), a3 = pt(u - 3, 3.6 * Math.sin(Math.PI * i / 8)); g.lineBetween(a1[0], a1[1], a2[0], a2[1]); g.lineBetween(a1[0], a1[1], a3[0], a3[1]); }
      g.fillStyle(0xfffbe0, 0.6 + 0.4 * p).fillCircle(pt(6, -2)[0], pt(6, -2)[1], 1.4);
    } else {
      g.fillStyle(0xffffff, 0.35 + 0.15 * p).fillCircle(x, y, 18);
      g.fillStyle(0x7fd3f5, 0.95);
      g.fillEllipse(pt(-2, 0)[0], pt(-2, 0)[1], 26, 11);
      g.fillStyle(0xb8ecff, 0.95).fillEllipse(pt(1, -1.5)[0], pt(1, -1.5)[1], 18, 6);
      g.lineStyle(2, 0x3a86b8, 0.9).strokeEllipse(pt(-2, 0)[0], pt(-2, 0)[1], 26, 11);
      g.lineStyle(2, 0xffffff, 0.85).beginPath().arc(pt(-15, 3)[0], pt(-15, 3)[1], 5, Math.PI * 0.2, Math.PI * 1.6, false).strokePath();   // little curl of wind at the base
      g.fillStyle(0xffe066, 0.9).fillCircle(pt(9, 1)[0], pt(9, 1)[1], 1.8);
    }
  }

  // 5.11.27 speed-boost dash boots (Board 22 only): touching a bobbing winged boot makes his horizontal run speed dashBoostMul x normal for dashDurationMs.
  // A boot never pops the balloon.
  dashActive(now) { return !!C.dashBootsOn && !!this.dashBoots && this.dashBoots.length > 0 && now < (this.dashUntil || 0); }
  dashY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.dashBobHz + m.idx * 1.3) * C.dashBobPx; }
  resetDashBoots() { for (const m of this.dashBoots || []) m.got = false; this.dashUntil = 0; this.dashSparkles = []; }
  stepDashBoots(dt, now) {
    const g = this.dbg; g.clear();
    if (!this.dashBoots) return;
    const gb = this.guy.body, b = this.b, reach = C.dashHitR + C.dashPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.dashBoots) {
        if (m.got) continue;
        const my = this.dashY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectDashBoot(m, my, now);
      }
    }
    for (const m of this.dashBoots) if (!m.got) this.drawDashBoot(g, m, now);
    if (this.dashActive(now) && !this.ending && !this.cleared && Math.abs(gb.velocity.x) >= C.dashStreakMinVx) {   // subtle speed streaks behind him
      const dir = Math.sign(gb.velocity.x), n = Math.max(0, Math.round(C.dashStreaks)), back = dir > 0 ? gb.left : gb.right;
      for (let i = 0; i < n; i++) {
        const y = gb.top + 8 + i * (gb.height - 14) / Math.max(1, n - 1), ph = ((now / 90) + i * 0.37) % 1, len = C.dashStreakLen * (0.6 + 0.4 * (1 - ph));
        const x0 = back - dir * (4 + ph * 14);
        g.lineStyle(2, C.theme === 'myworld' ? 0xfff1b0 : 0xdff4ff, 0.55 * (1 - ph * 0.6)).lineBetween(x0, y, x0 - dir * len, y);
      }
    }
    this.dashSparkles = (this.dashSparkles || []).filter((p) => now - p.t0 < C.dashSparkleMs);
    for (const p of this.dashSparkles) {
      const t = (now - p.t0) / Math.max(1, C.dashSparkleMs);
      g.fillStyle(p.hue ? 0xfff1b8 : 0x4f9be0, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectDashBoot(m, my, now) {
    m.got = true; this.dashPickups = (this.dashPickups || 0) + 1; this.dashUntil = now + C.dashDurationMs;   // refreshes the timer
    this.msg = { text: C.dashToastText, until: now + C.dashToastMs };
    const n = Math.max(0, Math.round(C.dashSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.dashSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.dashChime();
  }
  dashChime() {   // 5.11.27: quick rising pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.dashChimeHz;
    [[1, 0, 0.12], [1.5, 0.06, 0.12], [2, 0.12, 0.22]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.dashVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawDashBoot(g, m, now) {   // 5.11.27 reskin hook: Classic = winged blue-and-gold harbor sprint boots; My World = painted nautical speed boots
    const my = C.theme === 'myworld', x = m.x, y = this.dashY(m, now), t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * 2.6 + m.idx);
    const flap = Math.sin(t * 7 + m.idx) * 3;   // little wing flutter
    const body = my ? 0x2f6fa8 : 0x2b5fb8, trim = my ? 0xf2c14e : 0xf0c040, edge = my ? 0x1d3f63 : 0x17336b;
    g.fillStyle(trim, 0.1 + 0.08 * p).fillCircle(x, y, 22);
    for (const [ox, flip] of [[-6, 1], [6, -1]]) {   // a pair of boots, side by side
      const bx = x + ox;
      g.fillStyle(body, 0.98).fillRoundedRect(bx - 5, y - 12, 9, 17, 3);
      g.fillStyle(body, 0.98).fillRoundedRect(bx - 5, y + 1, 15, 7, 3);   // foot and toe
      g.fillStyle(edge, 0.95).fillRect(bx - 6, y + 6, 17, 3);   // sole
      g.fillStyle(trim, 0.95).fillRect(bx - 5, y - 12, 9, 3);   // cuff band
      g.lineStyle(1.2, edge, 0.9).strokeRoundedRect(bx - 5, y - 12, 9, 17, 3);
      // wing on the outer side
      const wx = bx + (ox < 0 ? -5 : 5), d = ox < 0 ? -1 : 1;
      g.fillStyle(0xffffff, 0.95);
      g.fillPoints([{ x: wx, y: y - 6 }, { x: wx + d * 9, y: y - 12 - flap }, { x: wx + d * 7, y: y - 6 - flap * 0.5 }, { x: wx + d * 11, y: y - 6 - flap * 0.6 }, { x: wx + d * 6, y: y - 2 }, { x: wx + d * 8, y: y + 1 }, { x: wx, y: y - 1 }], true);
      g.lineStyle(1, my ? 0x3a86b8 : 0xb9d4f5, 0.9).strokePoints([{ x: wx, y: y - 6 }, { x: wx + d * 9, y: y - 12 - flap }, { x: wx + d * 7, y: y - 6 - flap * 0.5 }, { x: wx + d * 11, y: y - 6 - flap * 0.6 }, { x: wx + d * 6, y: y - 2 }, { x: wx + d * 8, y: y + 1 }, { x: wx, y: y - 1 }], true);
    }
    if (my) { g.fillStyle(0xffffff, 0.8).fillCircle(x - 1, y - 6, 1.6); }   // painted highlight dot
  }

  // 5.11.28 2x coin-doubler stars (Board 23 only): touching a bobbing glowing star makes every coin collected count starCoinMul for starDurationMs.
  // A star never pops the balloon.
  starActive(now) { return !!C.starDoublersOn && !!this.starDoublers && this.starDoublers.length > 0 && now < (this.starUntil || 0); }
  starY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.starBobHz + m.idx * 1.3) * C.starBobPx; }
  resetStarDoublers() { for (const m of this.starDoublers || []) m.got = false; this.starUntil = 0; this.starSparkles = []; }
  stepStarDoublers(dt, now) {
    const g = this.sdg; g.clear();
    if (!this.starDoublers) return;
    const gb = this.guy.body, b = this.b, reach = C.starHitR + C.starPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.starDoublers) {
        if (m.got) continue;
        const my = this.starY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectStarDoubler(m, my, now);
      }
    }
    for (const m of this.starDoublers) if (!m.got) this.drawStarDoubler(g, m, now);
    this.starSparkles = (this.starSparkles || []).filter((p) => now - p.t0 < C.starSparkleMs);
    for (const p of this.starSparkles) {
      const t = (now - p.t0) / Math.max(1, C.starSparkleMs);
      g.fillStyle(p.hue ? 0x7df9ff : 0xffe36b, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.4 * (1 - t * 0.5));
    }
  }
  collectStarDoubler(m, my, now) {
    m.got = true; this.starPickups = (this.starPickups || 0) + 1; this.starUntil = now + C.starDurationMs;   // refreshes the timer
    this.msg = { text: C.starToastText, until: now + C.starToastMs };
    const n = Math.max(0, Math.round(C.starSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.starSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.starChime();
  }
  starChime() {   // 5.11.28: bright rising pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.starChimeHz;
    [[1, 0, 0.1], [1.25, 0.06, 0.1], [1.5, 0.12, 0.12], [2, 0.18, 0.24]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.starVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawStarDoubler(g, m, now) {   // 5.11.28 reskin hook: Classic = glowing gold-and-cyan 5-point star with subtle pulse; My World = painted twilight arcade star
    const my = C.theme === 'myworld', x = m.x, y = this.starY(m, now), t = now / 1000;
    const p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.starPulseHz + m.idx);
    const R = 15, r = 6.6, rot = -Math.PI / 2 + Math.sin(t * 1.2 + m.idx) * 0.08;
    const pts = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r : R; pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr }); }
    g.fillStyle(0x35e6ff, 0.08 + 0.1 * p).fillCircle(x, y, 26 + 3 * p);
    g.fillStyle(my ? 0xffd36b : 0xffd23f, 0.12 + 0.12 * p).fillCircle(x, y, 20 + 2 * p);
    g.fillStyle(my ? 0xf6c453 : 0xffcf3a, 0.98).fillPoints(pts, true);
    g.lineStyle(my ? 2.4 : 2, my ? 0x3b3470 : 0x35e6ff, 0.95).strokePoints(pts, true);
    g.fillStyle(0xffffff, 0.55 + 0.3 * p).fillCircle(x - 3, y - 4, my ? 2.4 : 2);
    if (!my) { g.lineStyle(1.5, 0xff4fd8, 0.35 + 0.3 * p).strokeCircle(x, y, 22 + 2 * p); }
  }

  // 5.11.50 canopy vine slings (Board 45 only): 3 hovering woven emerald-vine U-shaped slings with tropical golden-yellow blossoms and taut elastic vine bands, in the rainforest canopy finish stretch.
  // The balloon touching an armed vine sling (dist <= vineSlingHitR + balloon radius x 0.5) snaps it: a snappy elastic twang, the band snaps upward,
  // the balloon is catapulted upward and forward (vy = min(vy, vineSlingLiftVy), vx = max(vx + vineSlingPushVx, vineSlingPushVx)),
  // and a 5 s canopy-reach aura (vineReachMs) puts a shimmering emerald leaf-ring around the guy that widens his balloon-bop reach by vineReachMul.
  // Shown as a glowing emerald leaf-vine HUD badge with countdown. Each sling dims during its vineSlingCooldownMs cooldown, then re-arms.
  // Vine slings never pop the balloon; bare ground pops the balloon normally if it touches down.
  vineReachActive(now) { return !!C.vineSlingsOn && !!this.vineSlings && this.vineSlings.length > 0 && now < (this.vineReachUntil || 0); }
  vineReachScale(now) { return this.vineReachActive(now) ? C.vineReachMul : 1; }
  vineSlingY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.vineSlingBobHz + (m.phase || 0)) * C.vineSlingBobPx; }
  resetVineSlings() { for (const m of this.vineSlings || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.vineSlingTouches = 0; this.vineReachUntil = 0; }
  checkVineSlings(b, now) {
    if (!C.vineSlingsOn || !this.vineSlings || !this.vineSlings.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.vineSlingHitR + R * 0.5;
    for (const m of this.vineSlings) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.vineSlingY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.vineSlingCooldownMs; m.touchedAt = now;
      this.vineSlingTouches = (this.vineSlingTouches || 0) + 1;
      this.vineReachUntil = now + C.vineReachMs;
      b.vy = Math.min(b.vy, C.vineSlingLiftVy);
      b.vx = Math.max((b.vx || 0) + C.vineSlingPushVx, C.vineSlingPushVx);
      b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.vineTwang();
    }
  }
  vineTwang() {   // 5.11.50: snappy elastic twang: a quick downward pitch bend with a short buzzy ring, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.vineTwangHz, v = Math.max(0.0002, C.vineTwangVolume);
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.3);
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'sawtooth';
      o2.frequency.setValueAtTime(f * 3.1, t); o2.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.09);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o2.connect(g2).connect(ctx.destination); o2.start(t); o2.stop(t + 0.14);
    } catch (e) { /* sound is optional */ }
  }
  stepVineSlings(dt, now) {
    const g = this.vineSlingG; if (!g) return; g.clear();
    const W = C.vineSlingW, H = C.vineSlingH;
    for (const m of this.vineSlings || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.45 : 1;
      const x = m.x, y = this.vineSlingY(m, now);
      const since = now - m.touchedAt;
      const snap = since >= 0 && since < C.vineSlingSnapMs ? Math.sin(Math.PI * since / C.vineSlingSnapMs) : 0;
      const topY = y - H * 0.42, botY = y + H * 0.42;
      const lx = x - W * 0.46, rx = x + W * 0.46;
      // soft emerald glow behind the sling
      g.fillStyle(C.vineSlingLeaf, 0.16 * a).fillEllipse(x, y, W + 18, H + 14);
      // U-shaped woven emerald-vine body: two arms curving down into a rounded cradle
      g.lineStyle(6, C.vineSlingLeafDark, a); g.beginPath(); g.moveTo(lx, topY); g.lineTo(lx + 1, y + H * 0.1);
      for (let i = 0; i <= 12; i++) { const ang = Math.PI - Math.PI * i / 12; g.lineTo(x + Math.cos(ang) * (W * 0.44), y + H * 0.1 + Math.sin(ang) * H * 0.36); }
      g.lineTo(rx - 1, topY); g.strokePath();
      g.lineStyle(3.2, C.vineSlingLeaf, a); g.beginPath(); g.moveTo(lx, topY); g.lineTo(lx + 1, y + H * 0.1);
      for (let i = 0; i <= 12; i++) { const ang = Math.PI - Math.PI * i / 12; g.lineTo(x + Math.cos(ang) * (W * 0.44), y + H * 0.1 + Math.sin(ang) * H * 0.36); }
      g.lineTo(rx - 1, topY); g.strokePath();
      // woven twist marks along the vine
      for (let i = 0; i < 7; i++) {
        const ang = Math.PI - Math.PI * (i + 0.5) / 7, wx = x + Math.cos(ang) * (W * 0.44), wy = y + H * 0.1 + Math.sin(ang) * H * 0.36;
        g.lineStyle(1.2, C.vineSlingLeafLight, 0.85 * a); g.beginPath(); g.moveTo(wx - 2.5, wy - 2.5); g.lineTo(wx + 2.5, wy + 2.5); g.strokePath();
      }
      // taut elastic vine band stretched between the arm tips; snaps upward when triggered
      const bandY = topY + H * 0.2 * (1 - snap) - H * 0.22 * snap;
      g.lineStyle(2.4, C.vineSlingBand, 0.95 * a); g.beginPath(); g.moveTo(lx, topY);
      g.lineTo(x - W * 0.2, bandY + (bandY - topY) * 0.3); g.lineTo(x, bandY); g.lineTo(x + W * 0.2, bandY + (bandY - topY) * 0.3); g.lineTo(rx, topY); g.strokePath();
      if (snap > 0) {   // snap streaks above the band
        for (const sx of [-W * 0.18, 0, W * 0.18]) { g.lineStyle(1.4, C.vineSlingLeafLight, 0.8 * snap); g.beginPath(); g.moveTo(x + sx, bandY - 3); g.lineTo(x + sx, bandY - 9 - 6 * snap); g.strokePath(); }
      }
      // tropical golden-yellow blossoms at the arm tips
      for (const bx of [lx, rx]) {
        for (let p = 0; p < 5; p++) { const ang = p * Math.PI * 2 / 5 + m.idx; g.fillStyle(C.vineSlingBlossom, a).fillEllipse(bx + Math.cos(ang) * 3.4, topY + Math.sin(ang) * 3.4, 5, 3.2); }
        g.fillStyle(C.vineSlingBlossomCore, a).fillCircle(bx, topY, 1.8);
      }
      if (cooling) {   // recharge arc while dimmed
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.vineSlingCooldownMs);
        g.lineStyle(2.2, C.vineSlingBand, 0.9).beginPath().arc(x, y, W * 0.5 + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
    }
    // shimmering emerald leaf-ring around the guy while the canopy-reach aura is active
    if (this.vineReachActive(now) && this.guy && this.guy.body) {
      const gb = this.guy.body, cx = gb.center.x, cy = (gb.top + gb.bottom) / 2, left = Math.max(0, this.vineReachUntil - now) / Math.max(1, C.vineReachMs);
      const rr = 30 + Math.sin(now / 160) * 2.5;
      g.lineStyle(2.2, C.vineReachRing, 0.85).strokeEllipse(cx, cy, rr * 2.1, rr * 2.5);
      g.lineStyle(1.2, C.vineReachLeaf, 0.6).strokeEllipse(cx, cy, rr * 2.1 + 7, rr * 2.5 + 7);
      for (let k = 0; k < 8; k++) {
        const ang = now / 700 + k * Math.PI / 4;
        const ex = cx + Math.cos(ang) * rr * 1.05, ey = cy + Math.sin(ang) * rr * 1.25;
        g.fillStyle(k % 2 ? C.vineReachLeaf : C.vineReachRing, 0.95).fillEllipse(ex, ey, 8, 4);
      }
      g.lineStyle(2.4, C.vineSlingBand, 0.9).beginPath().arc(cx, cy, rr * 1.25 + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // aura countdown ring
    }
  }
  // 5.11.49 forge anvil springs (Board 44 only): 3 hovering dark-iron forge anvils mounted on glowing molten-gold coil springs with pulsing heat-shimmer arcs, in the obsidian forge finish stretch.
  // The balloon touching an armed anvil spring (dist <= anvilSpringHitR + balloon radius x 0.5) sets it off: metallic forge clang, the anvil compresses and springs back,
  // an expanding molten-orange shockwave ring out to anvilWaveR stuns every walker within anvilWaveR for anvilStunMs, lift (vy = min(vy, anvilSpringLiftVy)),
  // and a 5 s ember-sprint aura (anvilEmberMs) with glowing amber-orange embers trailing the balloon that multiplies the guy's horizontal run speed by anvilSpeedMul.
  // Shown as a glowing orange-gold anvil HUD badge with countdown. Each anvil dims during its anvilCooldownMs cooldown, then re-arms.
  // Anvil springs never pop the balloon; bare ground pops the balloon normally if it touches down.
  anvilEmberActive(now) { return !!C.anvilSpringsOn && !!this.anvilSprings && this.anvilSprings.length > 0 && now < (this.anvilEmberUntil || 0); }
  anvilStunned(w, now) { return !!C.anvilSpringsOn && !!this.anvilSprings && this.anvilSprings.length > 0 && now < (w.anvilStunUntil || 0); }
  anvilSpringY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.anvilSpringBobHz + (m.phase || 0)) * C.anvilSpringBobPx; }
  resetAnvilSprings() { for (const m of this.anvilSprings || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } for (const w of this.walkers || []) w.anvilStunUntil = 0; this.anvilSpringTouches = 0; this.anvilEmberUntil = 0; }
  checkAnvilSprings(b, now) {
    if (!C.anvilSpringsOn || !this.anvilSprings || !this.anvilSprings.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.anvilSpringHitR + R * 0.5;
    for (const m of this.anvilSprings) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.anvilSpringY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.anvilCooldownMs; m.touchedAt = now;
      this.anvilSpringTouches = (this.anvilSpringTouches || 0) + 1;
      this.anvilEmberUntil = now + C.anvilEmberMs;
      b.vy = Math.min(b.vy, C.anvilSpringLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      const wy = G - C.walkerH / 2;
      for (const w of this.walkers || []) if (w.state === 'walk' && Math.hypot(w.x - m.x, wy - m.y) <= C.anvilWaveR) w.anvilStunUntil = Math.max(w.anvilStunUntil || 0, now + C.anvilStunMs);
      if (getSettings().sound !== false) this.forgeClang();
    }
  }
  forgeClang() {   // 5.11.49: metallic forge clang: bright inharmonic hammer-on-anvil partials with a quick ring-out, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.anvilClangHz, v = Math.max(0.0002, C.anvilClangVolume);
      [[1, 0.55, 1], [2.71, 0.4, 0.55], [5.18, 0.25, 0.3], [8.9, 0.14, 0.15]].forEach(([mm, len, amp]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = mm === 1 ? 'triangle' : 'square'; o.frequency.setValueAtTime(f * mm, t);
        gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v * amp, t + 0.004); gg.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(gg).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepAnvilSprings(dt, now) {
    const g = this.anvilSpringG; if (!g) return; g.clear();
    const W = C.anvilSpringW, H = C.anvilSpringH;
    for (const m of this.anvilSprings || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.45 : 1;
      const x = m.x, y = this.anvilSpringY(m, now);
      const since = now - m.touchedAt;
      // compress and spring back after a touch
      const sq = since >= 0 && since < 420 ? Math.sin(Math.PI * since / 420) : 0;
      const comp = 1 - 0.45 * sq;
      const baseY = y + H * 0.5, coilH = H * 0.42 * comp, anvilBot = baseY - coilH;
      // pulsing heat-shimmer arcs around the anvil
      for (let k = 0; k < 3; k++) {
        const ph = (now / 700 + k * 0.33 + m.idx * 0.2) % 1;
        g.lineStyle(1.4, C.anvilShimmer, 0.45 * a * (1 - ph)); g.strokeEllipse(x, y - H * 0.05 - ph * 10, W + 10 + ph * 22, H * 0.8 + ph * 16);
      }
      // glowing molten-gold coil spring
      g.lineStyle(3, C.anvilCoil, 0.95 * a); g.beginPath();
      const turns = 4, N = 40;
      for (let j = 0; j <= N; j++) {
        const f = j / N, cx = x + Math.sin(f * turns * Math.PI * 2) * W * 0.2, cy = baseY - f * coilH;
        if (j === 0) g.moveTo(cx, cy); else g.lineTo(cx, cy);
      }
      g.strokePath();
      g.lineStyle(1.2, C.anvilCoilHot, 0.8 * a); g.beginPath();
      for (let j = 0; j <= N; j++) {
        const f = j / N, cx = x + Math.sin(f * turns * Math.PI * 2) * W * 0.2 - 0.8, cy = baseY - f * coilH - 0.6;
        if (j === 0) g.moveTo(cx, cy); else g.lineTo(cx, cy);
      }
      g.strokePath();
      g.fillStyle(C.anvilIronDark, a).fillRoundedRect(x - W * 0.3, baseY - 3, W * 0.6, 5, 2);   // spring foot plate
      // dark-iron forge anvil: horn on the left, flat face on top, waist, flared base
      const top = anvilBot - H * 0.42, face = top + H * 0.16;
      g.fillStyle(C.anvilCoil, 0.18 * a).fillEllipse(x, top + H * 0.2, W + 14, H * 0.7);
      g.fillStyle(C.anvilIronDark, a).fillPoints([{ x: x - W * 0.36, y: anvilBot }, { x: x + W * 0.36, y: anvilBot }, { x: x + W * 0.28, y: anvilBot - H * 0.1 }, { x: x - W * 0.28, y: anvilBot - H * 0.1 }], true);
      g.fillStyle(C.anvilIron, a).fillPoints([{ x: x - W * 0.14, y: anvilBot - H * 0.1 }, { x: x + W * 0.14, y: anvilBot - H * 0.1 }, { x: x + W * 0.2, y: face + H * 0.08 }, { x: x - W * 0.2, y: face + H * 0.08 }], true);
      g.fillStyle(C.anvilIron, a).fillPoints([{ x: x - W * 0.5, y: top + H * 0.07 }, { x: x - W * 0.26, y: top }, { x: x + W * 0.46, y: top }, { x: x + W * 0.46, y: face }, { x: x - W * 0.24, y: face }], true);
      g.fillStyle(C.anvilIronLight, 0.9 * a).fillRect(x - W * 0.24, top + 1, W * 0.68, 2.2);   // polished top face
      g.fillStyle(C.anvilIronDark, a).fillCircle(x + W * 0.3, top + H * 0.08, 1.6);   // hardy hole
      g.lineStyle(1.4, C.anvilCoil, 0.55 * a).strokePoints([{ x: x - W * 0.5, y: top + H * 0.07 }, { x: x - W * 0.26, y: top }, { x: x + W * 0.46, y: top }, { x: x + W * 0.46, y: face }, { x: x - W * 0.24, y: face }], true);
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.anvilCooldownMs);
        g.lineStyle(2.2, C.anvilCoil, 0.9).beginPath().arc(x, y, W * 0.5 + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      if (since >= 0 && since < C.anvilWaveMs) {   // expanding molten-orange shockwave ring out to anvilWaveR
        const k = since / C.anvilWaveMs, rr = 10 + (C.anvilWaveR - 10) * k;
        g.lineStyle(3.2 * (1 - k) + 0.8, C.anvilWave, 0.9 * (1 - k)).strokeCircle(x, y, rr);
        g.lineStyle(1.4, C.anvilCoilHot, 0.7 * (1 - k)).strokeCircle(x, y, rr * 0.82);
        for (let e = 0; e < 8; e++) { const ang = e * Math.PI / 4 + m.idx; g.fillStyle(e % 2 ? C.anvilEmberB : C.anvilEmberA, 0.9 * (1 - k)).fillCircle(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, 2.2); }
      }
    }
    // molten-orange ring marks over anvil-stunned walkers
    if (C.walkersOn) for (const w of this.walkers || []) if (w.state === 'walk' && this.anvilStunned(w, now) && !this.freezeActive(now)) {
      const wy = G - C.walkerH - 6;
      g.lineStyle(1.8, C.anvilStunTint, 0.85).strokeEllipse(w.x, wy, 18, 6);
      for (let k = 0; k < 3; k++) { const ang = now / 260 + k * Math.PI * 2 / 3; g.fillStyle(k % 2 ? C.anvilEmberB : C.anvilStunTint, 0.9).fillCircle(w.x + Math.cos(ang) * 9, wy + Math.sin(ang) * 3, 1.8); }
    }
    const b = this.b;
    if (this.anvilEmberActive(now) && b && b.alive) {   // glowing amber-orange embers trailing the balloon
      const R = C.radius * this.giantScale(now), left = Math.max(0, this.anvilEmberUntil - now) / Math.max(1, C.anvilEmberMs);
      const dir = (b.vx || 0) >= 0 ? -1 : 1;
      for (let k = 0; k < 9; k++) {
        const ph = ((now / 520) + k / 9) % 1;
        const ex = b.x + dir * (R * 0.5 + ph * 46) + Math.sin(now / 90 + k * 1.7) * 4, ey = b.y + R * 0.55 + ph * 18 + Math.cos(now / 110 + k) * 3;
        g.fillStyle(k % 3 === 0 ? C.anvilEmberB : C.anvilEmberA, 0.9 * (1 - ph)).fillCircle(ex, ey, 2.8 * (1 - ph * 0.6));
        g.fillStyle(C.anvilEmberB, 0.35 * (1 - ph)).fillCircle(ex, ey, 5 * (1 - ph * 0.5));
      }
      g.lineStyle(1.8, C.anvilEmberA, 0.5).strokeCircle(b.x, b.y, R + 8);
      g.lineStyle(2.4, C.anvilCoil, 0.9).beginPath().arc(b.x, b.y, R + 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // aura countdown ring
    }
  }
  // 5.11.48 alpine thermal kites (Board 43 only): 3 bright crimson-and-gold diamond alpine kites hovering with fluttering ribbon tails and gentle thermal updraft wisps, in the glider ridge finish stretch.
  // The balloon touching an armed thermal kite (dist <= thermalKiteHitR + balloon radius x 0.5) sets it off: breezy mountain chime, lift (vy = min(vy, thermalKiteLiftVy)),
  // and a glider-float aura for thermalGlideMs with crisp white-gold wing-stream ribbons around the balloon that caps the balloon's downward speed at thermalGlideMaxVy (it glides gently instead of plummeting).
  // Shown as a crimson-gold diamond kite HUD badge with countdown. Each kite dims during its thermalKiteCooldownMs cooldown, then re-arms.
  // Thermal kites never pop the balloon; bare ground pops the balloon normally if it touches down.
  thermalGlideActive(now) { return !!C.thermalKitesOn && !!this.thermalKites && this.thermalKites.length > 0 && now < (this.thermalGlideUntil || 0); }
  thermalKiteY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.thermalKiteBobHz + (m.phase || 0)) * C.thermalKiteBobPx; }
  resetThermalKites() { for (const m of this.thermalKites || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.thermalKiteTouches = 0; this.thermalGlideUntil = 0; }
  checkThermalKites(b, now) {
    if (!C.thermalKitesOn || !this.thermalKites || !this.thermalKites.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.thermalKiteHitR + R * 0.5;
    for (const m of this.thermalKites) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.thermalKiteY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.thermalKiteCooldownMs; m.touchedAt = now;
      this.thermalKiteTouches = (this.thermalKiteTouches || 0) + 1;
      this.thermalGlideUntil = now + C.thermalGlideMs;
      b.vy = Math.min(b.vy, C.thermalKiteLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.mountainChime();
    }
  }
  applyThermalGlide(b, now) {   // 5.11.48: glider-float aura caps the balloon's downward speed (never lifts it, never pops or saves it from bare ground)
    if (!b || !b.alive || !this.thermalGlideActive(now)) return;
    if (b.vy > C.thermalGlideMaxVy) { b.vy = C.thermalGlideMaxVy; if (b.mode === 'rise') b.mode = 'fall'; }
  }
  mountainChime() {   // 5.11.48: breezy mountain chime: airy rising bells with a soft breath of wind, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.thermalKiteHz, v = Math.max(0.0002, C.thermalKiteVolume);
      [1, 1.25, 1.5, 2].forEach((ratio, i) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(), st = t + i * 0.08;
        o.type = 'triangle'; o.frequency.setValueAtTime(f * ratio, st);
        gg.gain.setValueAtTime(0.0001, st); gg.gain.exponentialRampToValueAtTime(v, st + 0.015); gg.gain.exponentialRampToValueAtTime(0.0001, st + 0.36);
        o.connect(gg).connect(ctx.destination); o.start(st); o.stop(st + 0.38);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepThermalKites(dt, now) {
    const g = this.thermalKiteG; if (!g) return; g.clear();
    const W = C.thermalKiteW, H = C.thermalKiteH;
    for (const m of this.thermalKites || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.45 : 1;
      const sway = Math.sin(now / 900 + (m.phase || 0)) * 3;
      const x = m.x + sway * 0.5, y = this.thermalKiteY(m, now);
      const since = now - m.touchedAt;
      // gentle thermal updraft wisps curling up under the kite
      for (let k = 0; k < 3; k++) {
        const wy = y + H * 0.6 + ((now / 30 + k * 22 + m.idx * 9) % 60);
        const wx = x + Math.sin(wy / 14 + k) * 7 + (k - 1) * 8;
        g.lineStyle(1.6, C.thermalKiteWisp, 0.35 * a * (1 - ((wy - y - H * 0.6) / 60))); g.beginPath(); g.arc(wx, wy, 4 + k, Math.PI * 0.2, Math.PI * 1.3, false); g.strokePath();
      }
      // fluttering ribbon tails
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1;
        g.lineStyle(2.2, s === 0 ? C.thermalKiteTailA : C.thermalKiteTailB, 0.9 * a);
        g.beginPath();
        for (let j = 0; j <= 10; j++) {
          const tx = x + dir * (4 + j * 2.2) + Math.sin(now / 160 + j * 0.8 + s * 2) * 3, ty = y + H * 0.5 + j * 4.2;
          if (j === 0) g.moveTo(tx, ty); else g.lineTo(tx, ty);
        }
        g.strokePath();
        for (let j = 2; j <= 10; j += 2) {   // little bow ties on the ribbon
          const tx = x + dir * (4 + j * 2.2) + Math.sin(now / 160 + j * 0.8 + s * 2) * 3, ty = y + H * 0.5 + j * 4.2;
          g.fillStyle(s === 0 ? C.thermalKiteTailB : C.thermalKiteTailA, 0.95 * a).fillTriangle(tx, ty, tx + dir * 5, ty - 3, tx + dir * 5, ty + 3);
        }
      }
      // diamond kite: four panels, crimson and gold alternating
      const top = { x: x, y: y - H * 0.5 }, right = { x: x + W * 0.5, y: y - H * 0.08 }, bot = { x: x, y: y + H * 0.5 }, left = { x: x - W * 0.5, y: y - H * 0.08 }, ctr = { x: x, y: y - H * 0.08 };
      g.fillStyle(C.thermalKiteGold, 0.25 * a).fillEllipse(x, y, W + 16, H + 14);
      g.fillStyle(C.thermalKiteCrimson, a).fillPoints([top, right, ctr], true);
      g.fillStyle(C.thermalKiteGold, a).fillPoints([right, bot, ctr], true);
      g.fillStyle(C.thermalKiteGold, a).fillPoints([top, left, ctr], true);
      g.fillStyle(C.thermalKiteCrimson, a).fillPoints([left, bot, ctr], true);
      g.lineStyle(2, C.thermalKiteGold, 0.95 * a).strokePoints([top, right, bot, left], true);
      g.lineStyle(1.4, 0xffffff, 0.7 * a); g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(bot.x, bot.y); g.moveTo(left.x, left.y); g.lineTo(right.x, right.y); g.strokePath();
      g.fillStyle(0xffffff, 0.85 * a).fillCircle(x - 5, y - H * 0.25, 2.2);
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.thermalKiteCooldownMs);
        g.lineStyle(2.2, C.thermalKiteGold, 0.9).beginPath().arc(x, y, W * 0.5 + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      if (since >= 0 && since < 700) { const k = since / 700; g.lineStyle(2, C.thermalKiteWisp, 0.85 * (1 - k)); g.strokeEllipse(x, y, W + 8 + 60 * k, H + 8 + 50 * k); }   // gust ring when triggered
    }
    const b = this.b;
    if (this.thermalGlideActive(now) && b && b.alive) {   // crisp white-gold wing-stream ribbons around the balloon
      const R = C.radius * this.giantScale(now), left = Math.max(0, this.thermalGlideUntil - now) / Math.max(1, C.thermalGlideMs);
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1;
        for (let q = 0; q < 2; q++) {
          g.lineStyle(q === 0 ? 2.6 : 1.6, q === 0 ? C.thermalGlideRibbon : C.thermalGlideRibbonAlt, q === 0 ? 0.9 : 0.8);
          g.beginPath();
          for (let j = 0; j <= 12; j++) {
            const wx = b.x + dir * (R * 0.6 + j * 3.4), wy = b.y + R * 0.15 + q * 6 + Math.sin(now / 140 + j * 0.6 + s + q) * 3 + j * 0.9;
            if (j === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
          }
          g.strokePath();
        }
      }
      g.lineStyle(1.8, C.thermalGlideRibbonAlt, 0.55).strokeCircle(b.x, b.y, R + 8);
      g.lineStyle(2.4, C.thermalGlideRibbon, 0.9).beginPath().arc(b.x, b.y, R + 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // aura countdown ring
    }
  }
  // 5.11.47 abyssal pearl clams (Board 42 only): 3 hovering iridescent violet-and-teal giant clam shells with a glowing luminous pearl peeking out, in the coral trench finish stretch.
  // The balloon touching an armed pearl clam (dist <= pearlClamHitR + balloon radius x 0.5) sets it off: watery pearl chime, the shell pops open with a shimmer ring,
  // +pearlClamCoins bonus coins into the run coin tally, lift (vy = min(vy, pearlClamLiftVy)), and a bubble-cushion aura around the balloon for pearlBubbleMs.
  // While the aura is active, whenever the balloon's bottom dips within pearlBubbleFloorPad of bare ground (ground, not a pit, and no raised object under it), it is puffed upward (vy = min(vy, pearlBubbleLiftVy)).
  // Shown as a glowing pearl-bubble HUD badge with countdown. Each clam closes and dims during its pearlClamCooldownMs cooldown, then re-arms.
  // Pearl clams never pop the balloon; when the bubble-cushion aura is not active, bare ground pops normally.
  pearlBubbleActive(now) { return !!C.pearlClamsOn && !!this.pearlClams && this.pearlClams.length > 0 && now < (this.pearlBubbleUntil || 0); }
  pearlClamY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.pearlClamBobHz + (m.phase || 0)) * C.pearlClamBobPx; }
  resetPearlClams() { for (const m of this.pearlClams || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.pearlClamTouches = 0; this.pearlBubbleUntil = 0; this.pearlBonusTotal = 0; this.pearlCushionPuffs = 0; }
  checkPearlClams(b, now) {
    if (!C.pearlClamsOn || !this.pearlClams || !this.pearlClams.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.pearlClamHitR + R * 0.5;
    for (const m of this.pearlClams) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.pearlClamY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.pearlClamCooldownMs; m.touchedAt = now;
      this.pearlClamTouches = (this.pearlClamTouches || 0) + 1;
      this.pearlBubbleUntil = now + C.pearlBubbleMs;
      const bonus = Math.max(0, Math.round(C.pearlClamCoins));
      this.coinCount += bonus; this.pearlBonusTotal = (this.pearlBonusTotal || 0) + bonus;   // 5.11.47: bonus coins go to the run's coin tally (HUD)
      if (this.coinCount > (this.coinBest || 0)) { this.coinBest = this.coinCount; try { localStorage.setItem(BD.keys.coins, String(this.coinBest)); } catch (e) {} }
      b.vy = Math.min(b.vy, C.pearlClamLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.pearlChime();
    }
  }
  applyPearlCushion(b, now) {   // 5.11.47: bubble-cushion aura puffs the balloon up when it dips near bare ground (before the landing check, so it never pops while active)
    if (!b || !b.alive || this.ending || this.cleared || !this.pearlBubbleActive(now)) return;
    if (!this.groundUnder(b.x)) return;   // over a pit: falling down a pit still pops
    const R = C.radius * this.giantScale(now), bottom = b.y + R;
    if (bottom < G - C.pearlBubbleFloorPad) return;
    if (this.conveyorAt(b.x, G) || this.iceAt(b.x, G)) return;   // belts and ice never pop anyway
    const nx = this.solidTopHit(b.x, bottom - 1, G - 1);
    if (nx && nx[1] < G - 0.5) return;   // a raised object under the balloon: not bare ground
    if (bottom >= G - 0.5 || b.vy >= 0 || bottom >= G - C.pearlBubbleFloorPad * 0.5) {
      if (b.vy > C.pearlBubbleLiftVy) this.pearlCushionPuffs = (this.pearlCushionPuffs || 0) + (b.vy >= 0 ? 1 : 0);
      b.vy = Math.min(b.vy, C.pearlBubbleLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (b.y + R > G - 2) b.y = G - 2 - R;
    }
  }
  pearlChime() {   // 5.11.47: watery pearl chime: soft rising bubble blips with a gentle shimmer, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.pearlClamHz, v = Math.max(0.0002, C.pearlClamVolume);
      [1, 1.5, 2, 2.5].forEach((ratio, i) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(), st = t + i * 0.07;
        o.type = 'sine'; o.frequency.setValueAtTime(f * ratio * 0.8, st); o.frequency.exponentialRampToValueAtTime(f * ratio * 1.25, st + 0.09);
        gg.gain.setValueAtTime(0.0001, st); gg.gain.exponentialRampToValueAtTime(v, st + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, st + 0.3);
        o.connect(gg).connect(ctx.destination); o.start(st); o.stop(st + 0.32);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepPearlClams(dt, now) {
    const g = this.pearlClamG; if (!g) return; g.clear();
    const W = C.pearlClamW, H = C.pearlClamH;
    for (const m of this.pearlClams || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.45 : 1;
      const x = m.x, y = this.pearlClamY(m, now);
      const since = now - m.touchedAt;
      const open = !cooling ? 0.22 + 0.06 * Math.sin(now / 420 + (m.phase || 0)) : (since >= 0 && since < 900 ? 1 - (since / 900) * 0.8 : 0.12);   // opens wide when triggered, closes while cooling
      const hinge = y + H * 0.32;
      // lower shell
      g.fillStyle(C.pearlClamTeal, 0.35 * a).fillEllipse(x, y + 2, W + 14, H + 12);
      g.fillStyle(C.pearlClamViolet, a).fillEllipse(x, hinge + H * 0.12, W, H * 0.62);
      g.fillStyle(C.pearlClamTeal, 0.9 * a).fillEllipse(x, hinge + H * 0.3, W * 0.96, H * 0.22);
      for (let k = -3; k <= 3; k++) {   // shell ridges
        g.lineStyle(1.4, C.pearlClamVioletLight, 0.8 * a); g.beginPath(); g.moveTo(x, hinge); g.lineTo(x + k * W * 0.14, hinge + H * 0.4); g.strokePath();
      }
      // glowing pearl peeking out between the shells
      g.fillStyle(C.pearlClamPearlGlow, 0.3 * a).fillCircle(x, hinge - 3 - open * 4, 13 + open * 4);
      g.fillStyle(C.pearlClamPearl, a).fillCircle(x, hinge - 3 - open * 4, 7.5);
      g.fillStyle(0xffffff, 0.95 * a).fillCircle(x - 2.5, hinge - 5.5 - open * 4, 2.2);
      // upper shell, hinged at the back, lifting by the open amount
      const lift = open * H * 0.55;
      g.fillStyle(C.pearlClamViolet, a).fillPoints([{ x: x - W / 2, y: hinge }, { x: x - W * 0.42, y: hinge - H * 0.42 - lift }, { x: x - W * 0.15, y: hinge - H * 0.62 - lift }, { x: x + W * 0.15, y: hinge - H * 0.62 - lift }, { x: x + W * 0.42, y: hinge - H * 0.42 - lift }, { x: x + W / 2, y: hinge }], true);
      g.lineStyle(2, C.pearlClamTeal, 0.9 * a); g.beginPath(); g.moveTo(x - W / 2, hinge); g.lineTo(x + W / 2, hinge); g.strokePath();
      for (let k = -3; k <= 3; k++) {
        g.lineStyle(1.4, C.pearlClamVioletLight, 0.75 * a); g.beginPath(); g.moveTo(x + k * 2, hinge - 2); g.lineTo(x + k * W * 0.13, hinge - H * 0.55 - lift * 0.9); g.strokePath();
      }
      // hinge knob
      g.fillStyle(C.pearlClamTeal, a).fillCircle(x, hinge + 1, 3);
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.pearlClamCooldownMs);
        g.lineStyle(2.2, C.pearlBubbleColor, 0.9).beginPath().arc(x, y, W * 0.5 + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      if (since >= 0 && since < 700) { const k = since / 700; g.lineStyle(2, C.pearlClamPearl, 0.85 * (1 - k)); g.strokeEllipse(x, y, W + 8 + 60 * k, H + 8 + 50 * k); }   // shimmer ring when triggered
    }
    const b = this.b;
    if (this.pearlBubbleActive(now) && b && b.alive) {   // shimmering bubble-cushion aura around the balloon
      const R = C.radius * this.giantScale(now), left = Math.max(0, this.pearlBubbleUntil - now) / Math.max(1, C.pearlBubbleMs);
      g.fillStyle(C.pearlBubbleColor, 0.12).fillCircle(b.x, b.y, R + 12);
      g.lineStyle(2.2, C.pearlBubbleColor, 0.85).strokeCircle(b.x, b.y, R + 9);
      g.lineStyle(1.6, C.pearlBubbleAlt, 0.6).strokeCircle(b.x, b.y, R + 13);
      for (let k = 0; k < 7; k++) {
        const t = now / 700 + k * Math.PI * 2 / 7, rr = R + 12 + Math.sin(now / 300 + k) * 2;
        g.lineStyle(1.2, k % 2 ? C.pearlBubbleAlt : C.pearlBubbleColor, 0.9).strokeCircle(b.x + Math.cos(t) * rr, b.y + Math.sin(t) * rr, 2.2 + (k % 3));
      }
      g.lineStyle(2.4, C.pearlBubbleColor, 0.9).beginPath().arc(b.x, b.y, R + 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // aura countdown ring
    }
  }
  // 5.11.46 canyon dust devils (Board 41 only): 3 spinning terracotta-and-gold funnel clouds hovering in mid-air with animated swirling rings and sand motes, in the canyon mesa finish stretch.
  // The balloon touching an armed dust devil (dist <= dustDevilHitR + balloon radius x 0.5) sets it off: swirling wind whoosh, high launch (vy = min(vy, dustDevilLiftVy)),
  // and a canyon super-jump for the guy for dustDevilJumpMs that multiplies his jump velocity by dustDevilJumpMul, shown as a swirling amber funnel HUD badge with countdown.
  // Each dust devil re-arms after dustDevilCooldownMs (dimmed while recharging).
  // Dust devils never pop the balloon; bare ground pops normally.
  dustDevilJumpActive(now) { return !!C.dustDevilsOn && !!this.dustDevils && this.dustDevils.length > 0 && now < (this.dustDevilJumpUntil || 0); }
  dustDevilY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.dustDevilBobHz + (m.phase || 0)) * C.dustDevilBobPx; }
  resetDustDevils() { for (const m of this.dustDevils || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.dustDevilTouches = 0; this.dustDevilJumpUntil = 0; }
  checkDustDevils(b, now) {
    if (!C.dustDevilsOn || !this.dustDevils || !this.dustDevils.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.dustDevilHitR + R * 0.5;
    for (const m of this.dustDevils) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.dustDevilY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.dustDevilCooldownMs; m.touchedAt = now;
      this.dustDevilTouches = (this.dustDevilTouches || 0) + 1;
      this.dustDevilJumpUntil = now + C.dustDevilJumpMs;
      b.vy = Math.min(b.vy, C.dustDevilLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.dustDevilWhoosh();
    }
  }
  dustDevilWhoosh() {   // 5.11.46: swirling wind whoosh: rising-then-falling filtered noise-like sweep with a low swirl, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.dustDevilHz, v = Math.max(0.0002, C.dustDevilVolume);
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 3.2, t + 0.28); o.frequency.exponentialRampToValueAtTime(f * 1.1, t + 0.7);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(2600, t + 0.3); lp.frequency.exponentialRampToValueAtTime(700, t + 0.7);
      gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v, t + 0.12); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      o.connect(lp).connect(gg).connect(ctx.destination); o.start(t); o.stop(t + 0.74);
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'triangle'; o2.frequency.setValueAtTime(f * 0.5, t);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(v * 0.7, t + 0.08); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o2.connect(g2).connect(ctx.destination); o2.start(t); o2.stop(t + 0.62);
    } catch (e) { /* sound is optional */ }
  }
  stepDustDevils(dt, now) {
    const g = this.dustDevilG; if (!g) return; g.clear();
    const H = C.dustDevilH, W = C.dustDevilW;
    for (const m of this.dustDevils || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.5 : 1;
      const x = m.x, y = this.dustDevilY(m, now);
      const spin = now / 1000 * Math.PI * 2 * C.dustDevilSpinHz + (m.phase || 0);
      const top = y - H * 0.5, bot = y + H * 0.5;
      const halfW = (yy) => { const k = (yy - top) / H; return (W * 0.5) * (0.16 + 0.84 * Math.pow(1 - k, 1.3)) + 1.5; };   // wide at top, narrow at bottom
      // funnel body as stacked slices, swaying with the swirl
      const slices = 16;
      for (let s = 0; s < slices; s++) {
        const y1 = top + H * s / slices, y2 = top + H * (s + 1) / slices + 0.5;
        const sw1 = Math.sin(spin + s * 0.55) * 2.2 * (1 - s / slices), sw2 = Math.sin(spin + (s + 1) * 0.55) * 2.2 * (1 - (s + 1) / slices);
        const w1 = halfW(y1), w2 = halfW(y2);
        g.fillStyle(s % 3 === 1 ? C.dustDevilTerraLight : C.dustDevilTerra, (0.55 + 0.25 * (s % 2)) * a).fillPoints([{ x: x + sw1 - w1, y: y1 }, { x: x + sw1 + w1, y: y1 }, { x: x + sw2 + w2, y: y2 }, { x: x + sw2 - w2, y: y2 }], true);
      }
      // animated swirling rings wrapping the funnel
      for (let k = 0; k < 5; k++) {
        const yy = top + H * (0.08 + k * 0.19), w = halfW(yy), sw = Math.sin(spin + k * 1.1) * 2;
        const ph = spin * 1.3 + k * 1.7;
        g.lineStyle(2, k % 2 ? C.dustDevilGold : C.dustDevilTerraLight, 0.9 * a);
        g.beginPath();
        for (let j = 0; j <= 14; j++) {
          const t = j / 14, px = x + sw - w + 2 * w * t, py = yy + Math.sin(ph + t * Math.PI * 2) * 2.2 + 2;
          if (j === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.strokePath();
      }
      // dust cloud cap at the top
      g.fillStyle(C.dustDevilTerraLight, 0.35 * a).fillEllipse(x + Math.sin(spin) * 3, top, W * 1.25, 14);
      g.fillStyle(C.dustDevilGold, 0.25 * a).fillEllipse(x - Math.sin(spin) * 3, top - 3, W * 0.8, 8);
      // orbiting sand motes
      for (let k = 0; k < 9; k++) {
        const t = spin * (1 + (k % 3) * 0.2) + k * Math.PI * 2 / 9, yy = top + H * ((k * 0.37 + (now / 2400)) % 1);
        const w = halfW(yy) + 5 + (k % 3) * 3;
        const depth = Math.sin(t);
        g.fillStyle(k % 2 ? C.dustDevilGold : C.dustDevilTerraLight, (depth > 0 ? 0.95 : 0.45) * a).fillCircle(x + Math.cos(t) * w, yy + depth * 2, depth > 0 ? 2 : 1.3);
      }
      // dust puff at the narrow base
      g.fillStyle(C.dustDevilTerra, 0.3 * a).fillEllipse(x, bot + 2, 16, 6);
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.dustDevilCooldownMs);
        g.lineStyle(2.2, C.dustDevilGold, 0.9).beginPath().arc(x, y, W * 0.5 + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      const since = now - m.touchedAt;
      if (since >= 0 && since < 700) { const k = since / 700; g.lineStyle(2, C.dustDevilGold, 0.8 * (1 - k)); g.strokeEllipse(x, y, (W + 8 + 60 * k), (H + 8 + 40 * k) * 0.5); }
    }
    const b = this.b;
    if (this.dustDevilJumpActive(now) && this.guy) {   // swirling amber dust ring around the guy's feet while the canyon super-jump is active
      const gb = this.guy.body, left = Math.max(0, this.dustDevilJumpUntil - now) / Math.max(1, C.dustDevilJumpMs);
      const gx = gb.center.x, gy = gb.bottom - 2;
      g.lineStyle(2.2, C.dustDevilGold, 0.85).beginPath().arc(gx, gy, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();
      for (let k = 0; k < 5; k++) { const t = now / 260 + k * Math.PI * 2 / 5; g.fillStyle(k % 2 ? C.dustDevilTerraLight : C.dustDevilGold, 0.9).fillCircle(gx + Math.cos(t) * 20, gy + Math.sin(t) * 5, 1.8); }
    }
  }

  // 5.11.45 aurora star rings (Board 40 only): 3 shimmering emerald-magenta-gold celestial rings orbiting a glowing four-point star, in the cloud citadel finish stretch.
  // The balloon touching an armed ring (dist <= auroraRingHitR + balloon radius x 0.5) sets it off: shimmering harp chord, gentle lift (vy = min(vy, auroraLiftVy)),
  // +auroraBonusCoins bonus coins added to the run's coin tally, and an aurora trail for auroraBurstMs that wraps the balloon in a glowing emerald-magenta stardust halo and trail
  // and lowers the balloon's falling gravity to auroraGravMul, shown as an emerald-magenta star HUD badge with countdown.
  // Each ring re-arms after auroraCooldownMs (dimmed while recharging).
  // Aurora rings never pop the balloon; bare ground pops normally.
  auroraTrailActive(now) { return !!C.auroraRingsOn && !!this.auroraRings && this.auroraRings.length > 0 && now < (this.auroraTrailUntil || 0); }
  auroraRingY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.auroraRingBobHz + (m.phase || 0)) * C.auroraRingBobPx; }
  resetAuroraRings() { for (const m of this.auroraRings || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.auroraRingTouches = 0; this.auroraTrailUntil = 0; this.auroraBonusTotal = 0; this.auroraTrailPts = []; }
  checkAuroraRings(b, now) {
    if (!C.auroraRingsOn || !this.auroraRings || !this.auroraRings.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.auroraRingHitR + R * 0.5;
    for (const m of this.auroraRings) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.auroraRingY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.auroraCooldownMs; m.touchedAt = now;
      this.auroraRingTouches = (this.auroraRingTouches || 0) + 1;
      this.auroraTrailUntil = now + C.auroraBurstMs;
      const bonus = Math.max(0, Math.round(C.auroraBonusCoins));
      this.coinCount += bonus; this.auroraBonusTotal = (this.auroraBonusTotal || 0) + bonus;   // 5.11.45: bonus coins go to the run's coin tally (HUD)
      if (this.coinCount > (this.coinBest || 0)) { this.coinBest = this.coinCount; try { localStorage.setItem(BD.keys.coins, String(this.coinBest)); } catch (e) {} }
      b.vy = Math.min(b.vy, C.auroraLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.auroraChime();
    }
  }
  auroraChime() {   // 5.11.45: shimmering harp chord: arpeggiated major chord with a high sparkle, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.auroraHz, v = Math.max(0.0002, C.auroraVolume);
      [1, 1.2599, 1.4983, 2.0, 2.5198, 3.0].forEach((ratio, i) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f * ratio, t + i * 0.05);
        gg.gain.setValueAtTime(0.0001, t + i * 0.05); gg.gain.exponentialRampToValueAtTime(v, t + i * 0.05 + 0.012); gg.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 0.7);
        o.connect(gg).connect(ctx.destination); o.start(t + i * 0.05); o.stop(t + i * 0.05 + 0.72);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepAuroraRings(dt, now) {
    const g = this.auroraRingG; if (!g) return; g.clear();
    const R = C.auroraRingR, trail = this.auroraTrailActive(now);
    const star = (x, y, r, rot) => { const pts = []; for (let k = 0; k < 8; k++) { const a = rot + k * Math.PI / 4, rr = k % 2 ? r * 0.34 : r; pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr }); } return pts; };
    for (const m of this.auroraRings || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.5 : 1;
      const x = m.x, y = this.auroraRingY(m, now);
      const spin = now / 1000 * Math.PI * 2 * C.auroraRingSpinHz + (m.phase || 0);
      const pulse = 0.5 + 0.5 * Math.sin(now / 180 + (m.phase || 0));
      g.fillStyle(C.board40AuroraGreen, 0.12 * a + 0.05 * pulse).fillCircle(x, y, R * 1.9);
      g.fillStyle(C.board40AuroraMagenta, 0.08 * a).fillCircle(x, y, R * 1.5);
      // three orbiting rings, tilted ellipses in emerald, magenta and gold
      const cols = [C.board40AuroraGreen, C.board40AuroraMagenta, C.auroraGold];
      for (let k = 0; k < 3; k++) {
        const rot = spin + k * Math.PI / 3;
        g.lineStyle(2.2, cols[k], 0.9 * a);
        g.beginPath();
        for (let j = 0; j <= 28; j++) {
          const t = j / 28 * Math.PI * 2, ex = Math.cos(t) * R * 1.15, ey = Math.sin(t) * R * 0.42;
          const px = x + ex * Math.cos(rot) - ey * Math.sin(rot), py = y + ex * Math.sin(rot) + ey * Math.cos(rot);
          if (j === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.strokePath();
      }
      // glowing four-point star at the center
      g.fillStyle(C.auroraGold, 0.25 * a).fillCircle(x, y, R * 0.62 + 2 * pulse);
      g.fillStyle(C.auroraGold, a).fillPoints(star(x, y, R * 0.62, -Math.PI / 2), true);
      g.fillStyle(0xfff6d0, 0.9 * a).fillPoints(star(x, y, R * 0.3, -Math.PI / 2), true);
      for (let k = 0; k < 3; k++) {   // small orbiting sparkles riding the rings
        const t = -spin * 2 + k * Math.PI * 2 / 3, sx = x + Math.cos(t) * R * 1.15, sy = y + Math.sin(t) * R * 0.5;
        g.fillStyle(k === 1 ? C.board40AuroraMagentaLight : C.board40AuroraGreenLight, 0.9 * a).fillCircle(sx, sy, 1.8);
      }
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.auroraCooldownMs);
        g.lineStyle(2.2, C.board40AuroraGreenLight, 0.9).beginPath().arc(x, y, R + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      const since = now - m.touchedAt;
      if (since >= 0 && since < 700) { const k = since / 700; g.lineStyle(2, C.auroraGold, 0.8 * (1 - k)); g.strokeCircle(x, y, R + 4 + 34 * k); g.lineStyle(1.6, C.board40AuroraMagenta, 0.7 * (1 - k)); g.strokeCircle(x, y, R + 4 + 22 * k); }
    }
    const b = this.b;
    if (trail && b && b.alive) {   // glowing emerald-magenta stardust halo and trail around the balloon
      this.auroraTrailPts = this.auroraTrailPts || [];
      const last = this.auroraTrailPts[this.auroraTrailPts.length - 1];
      if (!last || Math.hypot(b.x - last.x, b.y - last.y) > 5) { this.auroraTrailPts.push({ x: b.x, y: b.y, t: now }); }
      this.auroraTrailPts = this.auroraTrailPts.filter((p) => now - p.t < 900).slice(-Math.max(1, Math.round(C.auroraTrailDots)) * 3);
      const n = this.auroraTrailPts.length;
      this.auroraTrailPts.forEach((p, i) => {
        const k = (i + 1) / Math.max(1, n), fade = Math.max(0, 1 - (now - p.t) / 900);
        const col = i % 3 === 0 ? C.board40AuroraGreen : i % 3 === 1 ? C.board40AuroraMagenta : C.auroraGold;
        g.fillStyle(col, 0.55 * k * fade).fillCircle(p.x + Math.sin(i * 1.7 + now / 200) * 4, p.y + Math.cos(i * 1.3) * 4, 1.5 + 2.5 * k);
      });
      const Rb = C.radius * this.giantScale(now);
      const left = Math.max(0, this.auroraTrailUntil - now) / Math.max(1, C.auroraBurstMs);
      g.fillStyle(C.board40AuroraGreen, 0.12 + 0.05 * (0.5 + 0.5 * Math.sin(now / 170))).fillCircle(b.x, b.y, Rb + 12);
      g.lineStyle(3, C.board40AuroraGreen, 0.8).strokeCircle(b.x, b.y, Rb + 9);
      g.lineStyle(2, C.board40AuroraMagenta, 0.8).strokeCircle(b.x, b.y, Rb + 13);
      g.lineStyle(2.2, C.auroraGold, 0.9).beginPath().arc(b.x, b.y, Rb + 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // remaining-time ring
      for (let k = 0; k < 5; k++) {
        const t = now / 420 + k * Math.PI * 2 / 5, sx = b.x + Math.cos(t) * (Rb + 15), sy = b.y + Math.sin(t) * (Rb + 15);
        g.fillStyle(k % 2 ? C.board40AuroraMagentaLight : C.board40AuroraGreenLight, 0.95).fillPoints(star(sx, sy, 3.2, t), true);
      }
    } else if (this.auroraTrailPts && this.auroraTrailPts.length) this.auroraTrailPts = [];
  }

  // 5.11.44 harbor buoy bells (Board 39 only): 3 bobbing red-and-white striped harbor buoy bells with a golden clapper and a warm lantern beacon cap, in the lantern harbor finish stretch.
  // The balloon touching an armed buoy bell (dist <= buoyBellHitR + balloon radius x 0.5) rings it: deep harbor bell chime, gentle lift (vy = min(vy, buoyBellLiftVy)),
  // and a beacon drift for buoyBellMagnetMs that gently pulls the balloon horizontally toward the guy's x so it stays centered over him, shown as a red-and-white buoy HUD badge with countdown.
  // Each bell re-arms after buoyBellCooldownMs (dimmed while recharging).
  // Buoy bells never pop the balloon; bare ground pops normally.
  buoyBellMagnetActive(now) { return !!C.buoyBellsOn && !!this.buoyBells && this.buoyBells.length > 0 && now < (this.buoyBellMagnetUntil || 0); }
  buoyBellY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.buoyBellBobHz + (m.phase || 0)) * C.buoyBellBobPx; }
  resetBuoyBells() { for (const m of this.buoyBells || []) { m.cooldownUntil = -1e9; m.touchedAt = -1e9; } this.buoyBellTouches = 0; this.buoyBellMagnetUntil = 0; }
  checkBuoyBells(b, now) {
    if (!C.buoyBellsOn || !this.buoyBells || !this.buoyBells.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.buoyBellHitR + R * 0.5;
    for (const m of this.buoyBells) {
      if (now < m.cooldownUntil) continue;
      if (Math.hypot(b.x - m.x, b.y - this.buoyBellY(m, now)) > reach) continue;
      m.cooldownUntil = now + C.buoyBellCooldownMs; m.touchedAt = now;
      this.buoyBellTouches = (this.buoyBellTouches || 0) + 1;
      this.buoyBellMagnetUntil = now + C.buoyBellMagnetMs;
      b.vy = Math.min(b.vy, C.buoyBellLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.buoyBellChime();
    }
  }
  buoyBellChime() {   // 5.11.44: deep harbor bell: low fundamental with a fifth and octave overtones, long decay, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.buoyBellHz, v = Math.max(0.0002, C.buoyBellVolume);
      [[f, 1.0, 1.3], [f * 1.5, 0.45, 0.9], [f * 2, 0.3, 0.6], [f * 2.76, 0.12, 0.35]].forEach(([hz, amp, dur]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz, t);
        gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v * amp, t + 0.008); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(gg).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepBuoyBells(dt, now) {
    const g = this.buoyBellG; if (!g) return; g.clear();
    const W = C.buoyBellW, Hh = C.buoyBellH, mag = this.buoyBellMagnetActive(now);
    for (const m of this.buoyBells || []) {
      const cooling = now < m.cooldownUntil;
      const a = cooling ? 0.5 : 1;
      const x = m.x, y = this.buoyBellY(m, now);
      const top = y - Hh / 2, bot = y + Hh / 2;
      g.lineStyle(1.5, C.buoyBellDark, 0.6 * a); g.lineBetween(x, top - 50, x, top - 12);   // mooring line up
      if (mag) { const pulse = 0.5 + 0.5 * Math.sin(now / 160); g.fillStyle(C.buoyBellBeacon, 0.14 + 0.1 * pulse).fillCircle(x, y, W * 1.3); }
      // body: tapered buoy with red / white / red bands
      const pts = [{ x: x - W * 0.32, y: top + 4 }, { x: x + W * 0.32, y: top + 4 }, { x: x + W * 0.5, y: y + 2 }, { x: x + W * 0.36, y: bot - 6 }, { x: x - W * 0.36, y: bot - 6 }, { x: x - W * 0.5, y: y + 2 }];
      g.fillStyle(C.buoyBellRed, a).fillPoints(pts, true);
      g.fillStyle(C.buoyBellWhite, a).fillRect(x - W * 0.47, y - 4, W * 0.94, 9);
      g.lineStyle(1.6, C.buoyBellDark, 0.9 * a).strokePoints(pts, true);
      g.fillStyle(C.buoyBellWhite, 0.35 * a).fillEllipse(x - W * 0.2, top + 10, 4, 8);
      // golden clapper hanging under the buoy
      g.lineStyle(1.4, C.buoyBellGold, 0.9 * a); g.lineBetween(x, bot - 6, x, bot - 1);
      g.fillStyle(C.buoyBellGold, a).fillCircle(x, bot, 3.2);
      // warm lantern beacon cap
      g.fillStyle(C.buoyBellGold, a).fillRect(x - 5, top + 1, 10, 3);
      g.fillStyle(C.buoyBellBeacon, 0.3 * a).fillCircle(x, top - 4, 9);
      g.fillStyle(C.buoyBellBeacon, a).fillRect(x - 4, top - 9, 8, 8);
      g.fillStyle(C.buoyBellDark, a).fillTriangle(x - 6, top - 9, x + 6, top - 9, x, top - 14);
      if (cooling) {
        const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.buoyBellCooldownMs);
        g.lineStyle(2.2, C.buoyBellBeacon, 0.9).beginPath().arc(x, y, W * 0.5 + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      const since = now - m.touchedAt;
      if (since >= 0 && since < 700) { const k = since / 700; g.lineStyle(2, C.buoyBellBeacon, 0.8 * (1 - k)); g.strokeCircle(x, y, W * 0.5 + 4 + 34 * k); g.strokeCircle(x, y, W * 0.5 + 4 + 20 * k); }
    }
  }

  // 5.11.43 clockwork time cogs (Board 38 only): 3 spinning golden-brass toothed gears suspended in the foundry finish stretch.
  // The balloon touching an armed time cog (dist <= timeCogHitR + balloon radius x 0.5) rings it: crisp clockwork chime, gentle lift (vy = min(vy, timeCogLiftVy)),
  // and a clockwork slow-time field for timeCogSlowMs that slows ALL walkers to timeCogWalkerMul of their normal speed, shown as a golden gear HUD badge with countdown.
  // While slow-time is active the cogs turn slowly and glow amber. Each cog re-arms after timeCogCooldownMs (dimmed while recharging).
  // Time cogs never pop the balloon; bare ground pops normally.
  timeCogSlowActive(now) { return !!C.timeCogsOn && !!this.timeCogs && this.timeCogs.length > 0 && now < (this.timeCogSlowUntil || 0); }
  resetTimeCogs() { for (const c of this.timeCogs || []) { c.cooldownUntil = -1e9; c.touchedAt = -1e9; } this.timeCogTouches = 0; this.timeCogSlowUntil = 0; }
  checkTimeCogs(b, now) {
    if (!C.timeCogsOn || !this.timeCogs || !this.timeCogs.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.timeCogHitR + R * 0.5;
    for (const c of this.timeCogs) {
      if (now < c.cooldownUntil) continue;
      if (Math.hypot(b.x - c.x, b.y - c.y) > reach) continue;
      c.cooldownUntil = now + C.timeCogCooldownMs; c.touchedAt = now;
      this.timeCogTouches = (this.timeCogTouches || 0) + 1;
      this.timeCogSlowUntil = now + C.timeCogSlowMs;
      b.vy = Math.min(b.vy, C.timeCogLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.timeCogChime();
    }
  }
  timeCogChime() {   // 5.11.43: crisp clockwork chime with two quick tick clicks, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.timeCogHz, v = Math.max(0.0002, C.timeCogVolume);
      [f, f * 1.5, f * 2].forEach((hz, i) => {
        const d = i * 0.06;
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(hz, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(v * 0.6, t + d + 0.006); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + 0.18);
      });
      [0.0, 0.09].forEach((d) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(2400, t + d);
        gg.gain.setValueAtTime(v * 0.8, t + d); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.03);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + 0.035);
      });
    } catch (e) { /* sound is optional */ }
  }
  drawGear(g, x, y, R, teeth, ang, body, dark, light, alpha) {   // toothed gear with hub hole and spokes
    const pts = [], inner = R * 0.8;
    for (let i = 0; i < teeth; i++) {
      const a0 = ang + i * Math.PI * 2 / teeth, w = Math.PI / teeth;
      pts.push({ x: x + Math.cos(a0 - w * 0.5) * inner, y: y + Math.sin(a0 - w * 0.5) * inner });
      pts.push({ x: x + Math.cos(a0 - w * 0.28) * R, y: y + Math.sin(a0 - w * 0.28) * R });
      pts.push({ x: x + Math.cos(a0 + w * 0.28) * R, y: y + Math.sin(a0 + w * 0.28) * R });
      pts.push({ x: x + Math.cos(a0 + w * 0.5) * inner, y: y + Math.sin(a0 + w * 0.5) * inner });
    }
    g.fillStyle(body, alpha).fillPoints(pts, true);
    g.lineStyle(Math.max(1, R * 0.05), dark, 0.9 * alpha).strokePoints(pts, true);
    g.fillStyle(light, 0.35 * alpha).fillCircle(x - R * 0.18, y - R * 0.18, R * 0.5);
    g.lineStyle(Math.max(1.5, R * 0.09), dark, 0.85 * alpha).strokeCircle(x, y, R * 0.56);
    for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; g.lineStyle(Math.max(1.5, R * 0.1), dark, 0.8 * alpha); g.lineBetween(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2, x + Math.cos(a) * R * 0.56, y + Math.sin(a) * R * 0.56); }
    g.fillStyle(dark, alpha).fillCircle(x, y, R * 0.2);
  }
  stepTimeCogs(dt, now) {
    const bg = this.foundryGearG;
    if (bg) {
      bg.clear();
      if (BD.clockworkFoundry) for (const m of this.foundryGears || []) {
        const ang = m.phase + m.dir * now / 1000 * C.board38GearSpin * (m.R > 60 ? 1 : 1.6);
        this.drawGear(bg, m.x, m.y, m.R, m.teeth, ang, C.board38Gear, C.board38GearDark, C.board38GearLight, 0.62);
      }
    }
    const g = this.timeCogG; if (!g) return; g.clear();
    const R = C.timeCogR, slow = this.timeCogSlowActive(now);
    for (const c of this.timeCogs || []) {
      const cooling = now < c.cooldownUntil;
      const a = cooling ? 0.55 : 1;
      const pdt = Math.min(0.05, Math.max(0, dt || 0));
      c.angle = (c.angle || 0) + pdt * (slow ? C.timeCogSlowSpin : C.timeCogSpin) * (c.idx % 2 ? -1 : 1);
      const x = c.x, y = c.y;
      g.lineStyle(2, C.timeCogBrassDark, 0.8 * a); g.lineBetween(x, y - R - 60, x, y - R + 2);   // suspension rod
      g.fillStyle(C.timeCogBrassDark, 0.9 * a).fillCircle(x, y - R - 60, 3);
      if (slow) { const pulse = 0.5 + 0.5 * Math.sin(now / 180); g.fillStyle(C.timeCogGlow, 0.18 + 0.12 * pulse).fillCircle(x, y, R * 1.9); }
      this.drawGear(g, x, y, R, 10, c.angle, slow ? C.timeCogGlow : C.timeCogBrass, C.timeCogBrassDark, C.timeCogLight, a);
      g.fillStyle(C.timeCogLight, 0.9 * a).fillCircle(x, y, R * 0.09);
      if (cooling) {
        const k = 1 - Math.max(0, c.cooldownUntil - now) / Math.max(1, C.timeCogCooldownMs);
        g.lineStyle(2.2, C.timeCogLight, 0.9).beginPath().arc(x, y, R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      const since = now - c.touchedAt;
      if (since >= 0 && since < 600) { const k = since / 600; g.lineStyle(2, C.timeCogGlow, 0.8 * (1 - k)); g.strokeCircle(x, y, R + 4 + 30 * k); }
    }
  }

  // 5.11.42 crystal prism shards (Board 37 only): 3 floating faceted cyan-violet crystal prisms bobbing gently in the ice cavern finish stretch.
  // The balloon touching an armed prism (dist <= prismHitR + balloon radius x 0.5) chimes it: crystalline chime, gentle lift (vy = min(vy, prismLiftVy)),
  // and a crystal frost shield for prismShieldMs, shown as a translucent cyan-violet halo around the balloon plus a crystal shield HUD badge with countdown.
  // While the shield is active, one bare-ground hit is absorbed: the balloon bounces up (vy = prismSaveVy) and the shield is consumed. After that (or when it
  // expires) bare ground pops normally. Each prism re-arms after prismCooldownMs (dimmed while recharging). Prisms never pop the balloon.
  prismY(p, now) { return p.y + Math.sin(now / 1000 * Math.PI * 2 * C.prismBobHz + p.idx * 2.1) * C.prismBobPx; }
  prismShieldActive(now) { return !!C.prismShardsOn && !!this.prismShards && this.prismShards.length > 0 && now < (this.prismShieldUntil || 0); }
  resetPrismShards() { for (const p of this.prismShards || []) { p.cooldownUntil = -1e9; p.touchedAt = -1e9; } this.prismTouches = 0; this.prismShieldUntil = 0; this.prismGraceUntil = 0; this.prismShieldTotal = C.prismShieldMs; }
  checkPrismShards(b, now) {
    if (!C.prismShardsOn || !this.prismShards || !this.prismShards.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.prismHitR + R * 0.5;
    for (const p of this.prismShards) {
      if (now < p.cooldownUntil) continue;
      if (Math.hypot(b.x - p.x, b.y - this.prismY(p, now)) > reach) continue;
      p.cooldownUntil = now + C.prismCooldownMs; p.touchedAt = now;
      this.prismTouches = (this.prismTouches || 0) + 1;
      this.prismShieldUntil = now + C.prismShieldMs; this.prismShieldTotal = C.prismShieldMs;
      b.vy = Math.min(b.vy, C.prismLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.prismChime(false);
    }
  }
  prismLiftOff() {   // during grace after a save: keep the balloon alive and moving up, off the ground
    const b = this.b; b.alive = true; b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
    if (b.vy > C.prismSaveVy * 0.5) b.vy = C.prismSaveVy * 0.5;
    if (b.y + C.radius > G - 1 && this.groundUnder(b.x)) b.y = G - C.radius - 1;
  }
  prismShieldSave(now) {
    this.prismShieldUntil = 0; this.prismSaves = (this.prismSaves || 0) + 1; this.prismGraceUntil = now + C.prismGraceMs;
    const b = this.b; this.prismLiftOff(); b.vy = C.prismSaveVy;
    this.msg = { text: C.prismSavedText, until: now + C.prismToastMs };
    if (getSettings().sound !== false) this.prismChime(true);
  }
  prismChime(shatter) {   // 5.11.42: crystalline chime (touch) or crisp crystal-shatter chime (save), generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.prismHz, v = Math.max(0.0002, C.prismVolume);
      const notes = shatter ? [f * 1.5, f * 1.12, f * 0.84, f * 1.9] : [f, f * 1.26, f * 1.5];
      notes.forEach((hz, i) => {
        const d = i * (shatter ? 0.035 : 0.07);
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = shatter ? 'triangle' : 'sine'; o.frequency.setValueAtTime(hz, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(v, t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + (shatter ? 0.22 : 0.4));
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + (shatter ? 0.24 : 0.42));
      });
    } catch (e) { /* sound is optional */ }
  }
  stepPrismShards(dt, now) {
    const g = this.prismShardG; if (!g) return; g.clear();
    const R = C.prismR;
    for (const p of this.prismShards || []) {
      const cooling = now < p.cooldownUntil;
      const a = cooling ? 0.5 : 1;
      const y = this.prismY(p, now), x = p.x, w = R * 0.62;
      g.fillStyle(C.prismCyan, 0.14 * a).fillEllipse(x, y, R * 3.2, R * 3.4);   // soft glow
      // faceted elongated crystal: top point, shoulders, bottom point
      const pts = [{ x: x, y: y - R }, { x: x + w, y: y - R * 0.35 }, { x: x + w * 0.8, y: y + R * 0.55 }, { x: x, y: y + R }, { x: x - w * 0.8, y: y + R * 0.55 }, { x: x - w, y: y - R * 0.35 }];
      g.fillStyle(C.prismCyan, 0.9 * a).fillPoints(pts, true);
      g.fillStyle(C.prismViolet, 0.85 * a).fillPoints([{ x: x, y: y - R }, { x: x - w, y: y - R * 0.35 }, { x: x - w * 0.8, y: y + R * 0.55 }, { x: x, y: y + R }], true);
      g.fillStyle(C.prismLight, 0.6 * a).fillPoints([{ x: x, y: y - R }, { x: x - w * 0.45, y: y - R * 0.3 }, { x: x - w * 0.2, y: y + R * 0.4 }], true);
      g.lineStyle(1.6, C.prismEdge, 0.85 * a).strokePoints(pts, true);
      g.lineStyle(1, C.prismLight, 0.6 * a); g.lineBetween(x, y - R, x, y + R);
      if (cooling) {   // refilling arc while recharging
        const k = 1 - Math.max(0, p.cooldownUntil - now) / Math.max(1, C.prismCooldownMs);
        g.lineStyle(2.2, C.prismCyan, 0.9).beginPath().arc(x, y, R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      const since = now - p.touchedAt;
      if (since >= 0 && since < 500) { const k = since / 500; g.lineStyle(2, C.prismLight, 0.8 * (1 - k)); g.strokeCircle(x, y, R + 4 + 24 * k); }
    }
    const b = this.b;
    if (this.prismShieldActive(now) && b && b.alive) {   // translucent cyan-violet frost shield halo around the balloon
      const Rb = C.radius * this.giantScale(now), pulse = 0.5 + 0.5 * Math.sin(now / 160);
      const left = Math.max(0, this.prismShieldUntil - now) / Math.max(1, this.prismShieldTotal || C.prismShieldMs);
      g.fillStyle(C.prismHalo, 0.16 + 0.06 * pulse).fillCircle(b.x, b.y, Rb + 11);
      g.lineStyle(3, C.prismHalo, 0.75).strokeCircle(b.x, b.y, Rb + 10);
      g.lineStyle(1.8, C.prismHaloViolet, 0.8).strokeCircle(b.x, b.y, Rb + 14);
      g.lineStyle(2.4, C.prismLight, 0.9).beginPath().arc(b.x, b.y, Rb + 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left), false).strokePath();   // remaining-time ring
      for (let k = 0; k < 6; k++) {   // small crystal sparkles orbiting the halo
        const a0 = now / 700 + k * Math.PI / 3, sx = b.x + Math.cos(a0) * (Rb + 14), sy = b.y + Math.sin(a0) * (Rb + 14);
        g.fillStyle(k % 2 ? C.prismLight : C.prismHaloViolet, 0.9);
        g.fillPoints([{ x: sx, y: sy - 3.5 }, { x: sx + 2.4, y: sy }, { x: sx, y: sy + 3.5 }, { x: sx - 2.4, y: sy }], true);
      }
    }
  }

  // 5.11.41 windmill breeze pinwheels (Board 36 only): 3 four-blade canvas pinwheels on tall wooden posts in the windmill valley finish stretch.
  // The balloon touching an armed pinwheel (dist <= pinwheelHitR + balloon radius x 0.5) spins it up: crisp breeze whoosh, a tailwind for pinwheelTailwindMs that
  // scales the guy's horizontal run speed by pinwheelSpeedMul, and a balloon push forward (vx + pinwheelBoostVx) and up (vy = min(vy, pinwheelLiftVy)).
  // Each pinwheel re-arms after pinwheelCooldownMs (dimmed while cooling down). Pinwheels never pop the balloon; bare ground pops normally.
  pinwheelTailwindActive(now) { return !!C.pinwheelsOn && !!this.pinwheels && this.pinwheels.length > 0 && now < (this.pinwheelTailwindUntil || 0); }
  resetPinwheels() { for (const p of this.pinwheels || []) { p.cooldownUntil = -1e9; p.spunAt = -1e9; } this.pinwheelSpins = 0; this.pinwheelTailwindUntil = 0; this.pinwheelPrevNow = null; }
  checkPinwheels(b, now) {
    if (!C.pinwheelsOn || !this.pinwheels || !this.pinwheels.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.pinwheelHitR + R * 0.5;
    for (const p of this.pinwheels) {
      if (now < p.cooldownUntil) continue;
      if (Math.hypot(b.x - p.x, b.y - p.y) > reach) continue;
      p.cooldownUntil = now + C.pinwheelCooldownMs; p.spunAt = now;
      this.pinwheelSpins = (this.pinwheelSpins || 0) + 1;
      this.pinwheelTailwindUntil = now + C.pinwheelTailwindMs;
      b.vx = b.vx + C.pinwheelBoostVx; b.vy = Math.min(b.vy, C.pinwheelLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.pinwheelWhoosh();
    }
  }
  pinwheelWhoosh() {   // 5.11.41: crisp breeze whoosh: rising filtered sweep plus a short bright chime, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.pinwheelHz, v = Math.max(0.0002, C.pinwheelVolume);
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.6, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.22);
      gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v, t + 0.04); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(gg).connect(ctx.destination); o.start(t); o.stop(t + 0.32);
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'sine'; o2.frequency.setValueAtTime(f * 2, t + 0.06);
      g2.gain.setValueAtTime(0.0001, t + 0.06); g2.gain.exponentialRampToValueAtTime(v * 0.8, t + 0.07); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o2.connect(g2).connect(ctx.destination); o2.start(t + 0.06); o2.stop(t + 0.38);
    } catch (e) { /* sound is optional */ }
  }
  stepPinwheels(dt, now) {
    const g = this.pinwheelG; if (!g) return; g.clear();
    const pdt = this.pinwheelPrevNow == null ? 0 : Math.min(0.05, Math.max(0, (now - this.pinwheelPrevNow) / 1000));
    this.pinwheelPrevNow = now;
    // background Dutch windmill sails turning slowly
    for (const m of this.windmillSails || []) {
      const a0 = now / 1000 * 0.45 + m.phase;
      g.lineStyle(3, C.board36MillFrame, 0.95);
      for (let k = 0; k < 4; k++) {
        const a = a0 + k * Math.PI / 2, ex = m.x + Math.cos(a) * m.len, ey = m.y + Math.sin(a) * m.len;
        const px = -Math.sin(a), py = Math.cos(a), bw = m.len * 0.16;
        g.lineBetween(m.x, m.y, ex, ey);
        g.fillStyle(C.board36MillSail, 0.9);
        g.beginPath();
        g.moveTo(m.x + Math.cos(a) * m.len * 0.25, m.y + Math.sin(a) * m.len * 0.25);
        g.lineTo(ex, ey); g.lineTo(ex + px * bw, ey + py * bw);
        g.lineTo(m.x + Math.cos(a) * m.len * 0.25 + px * bw, m.y + Math.sin(a) * m.len * 0.25 + py * bw);
        g.closePath(); g.fillPath();
        g.lineStyle(1, C.board36MillFrame, 0.7);
        for (let q = 0.35; q < 0.98; q += 0.15) { const qx = m.x + Math.cos(a) * m.len * q, qy = m.y + Math.sin(a) * m.len * q; g.lineBetween(qx, qy, qx + px * bw, qy + py * bw); }
        g.lineStyle(3, C.board36MillFrame, 0.95);
      }
      g.fillStyle(C.board36MillTowerDark, 1).fillCircle(m.x, m.y, 4);
    }
    if (!this.pinwheels || !this.pinwheels.length) return;
    const my = C.theme === 'myworld', R = C.pinwheelR;
    const cols = [C.pinwheelBladeA, C.pinwheelBladeB, C.pinwheelBladeC, C.pinwheelBladeD];
    for (const p of this.pinwheels) {
      const cooling = now < p.cooldownUntil;
      const since = now - p.spunAt;
      const fast = since >= 0 && since < C.pinwheelSpinDecayMs ? (C.pinwheelSpinFast - C.pinwheelSpinIdle) * (1 - since / C.pinwheelSpinDecayMs) : 0;
      p.angle += (C.pinwheelSpinIdle + fast) * pdt;
      const a = cooling ? 0.55 : 1;
      // tall wooden post from the ground up to the hub, with a small foot
      g.fillStyle(C.pinwheelPostDark, a).fillRect(p.x - 4, p.y, 8, G - p.y);
      g.fillStyle(C.pinwheelPost, a).fillRect(p.x - 2.5, p.y, 5, G - p.y);
      g.fillStyle(C.pinwheelPostDark, a).fillRect(p.x - 11, G - 6, 22, 6);
      // four curved canvas blades
      for (let k = 0; k < 4; k++) {
        const a0 = p.angle + k * Math.PI / 2;
        const tip = a0 + 0.55;
        g.fillStyle(cols[k], a);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + Math.cos(a0) * R, p.y + Math.sin(a0) * R);
        g.lineTo(p.x + Math.cos(tip) * R * 0.92, p.y + Math.sin(tip) * R * 0.92);
        g.lineTo(p.x + Math.cos(a0 + 0.95) * R * 0.42, p.y + Math.sin(a0 + 0.95) * R * 0.42);
        g.closePath(); g.fillPath();
        g.lineStyle(1.4, C.pinwheelPostDark, 0.8 * a);
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(a0) * R, p.y + Math.sin(a0) * R); g.strokePath();
      }
      g.fillStyle(C.pinwheelHub, a).fillCircle(p.x, p.y, 4);
      g.fillStyle(0xffffff, 0.6 * a).fillCircle(p.x - 1.2, p.y - 1.2, 1.4);
      if (cooling) {   // refilling arc while cooling down
        const k = 1 - Math.max(0, p.cooldownUntil - now) / Math.max(1, C.pinwheelCooldownMs);
        g.lineStyle(2.2, C.pinwheelBladeA, 0.9).beginPath().arc(p.x, p.y, R + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
      }
      if (since >= 0 && since < 600) {   // spin-up breeze burst
        const k = since / 600;
        g.lineStyle(2, C.pinwheelGust, 0.8 * (1 - k)); g.strokeCircle(p.x, p.y, R + 4 + 26 * k);
      }
    }
    const b = this.b;
    if (this.pinwheelTailwindActive(now) && b && b.alive) {   // breeze streaks trailing behind the balloon
      g.lineStyle(2, C.pinwheelGust, 0.7);
      for (let k = 0; k < 4; k++) {
        const yy = b.y - 18 + k * 12 + Math.sin(now / 120 + k) * 2, xx = b.x - 34 - ((now / 6 + k * 17) % 30);
        g.lineBetween(xx, yy, xx - 18 - k * 3, yy);
      }
    }
  }

  // 5.11.40 firefly lantern jars (Board 35 only): 3 suspended glass lantern jars with corks and glowing fireflies, hanging in mid-air in the bayou finish stretch.
  // The balloon touching an armed jar (dist <= fireflyJarHitR + balloon radius x 0.5) uncorks it: soft chime, gentle upward nudge (fireflyLiftVy), and a glowing
  // firefly swarm that orbits the balloon for fireflySwarmMs. While the swarm is active, uncollected coins within fireflyCoinPullR of the balloon or the guy are
  // pulled smoothly toward the guy and collected. Each jar re-arms after fireflyCooldownMs (dimmed while recharging). Jars never pop the balloon; bare ground pops normally.
  fireflySwarmActive(now) { return !!C.fireflyJarsOn && !!this.fireflyJars && this.fireflyJars.length > 0 && now < (this.fireflySwarmUntil || 0); }
  resetFireflyJars() { for (const j of this.fireflyJars || []) { j.cooldownUntil = -1e9; j.openedAt = -1e9; } this.fireflyJarOpens = 0; this.fireflySwarmUntil = 0; this.fireflyPulled = 0; this.fireflyPrevNow = null; }
  checkFireflyJars(b, now) {
    if (!C.fireflyJarsOn || !this.fireflyJars || !this.fireflyJars.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.fireflyJarHitR + R * 0.5;
    for (const j of this.fireflyJars) {
      if (now < j.cooldownUntil) continue;
      if (Math.hypot(b.x - j.x, b.y - j.y) > reach) continue;
      j.cooldownUntil = now + C.fireflyCooldownMs; j.openedAt = now;
      this.fireflyJarOpens = (this.fireflyJarOpens || 0) + 1;
      this.fireflySwarmUntil = now + C.fireflySwarmMs;
      b.vy = Math.min(b.vy, C.fireflyLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      if (getSettings().sound !== false) this.fireflyChime();
    }
  }
  fireflyChime() {   // 5.11.40: soft two-note chime, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.fireflyHz;
      [[1, 0, 0.25], [1.5, 0.09, 0.4]].forEach(([mm, d, len]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.fireflyVolume), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepFireflyJars(dt, now) {
    const g = this.fireflyJarG; if (!g) return; g.clear();
    if (!this.fireflyJars || !this.fireflyJars.length) return;
    const pdt = this.fireflyPrevNow == null ? 0 : Math.min(0.05, Math.max(0, (now - this.fireflyPrevNow) / 1000));
    this.fireflyPrevNow = now;
    const b = this.b, gb = this.guy.body;
    if (this.fireflySwarmActive(now) && C.coinsOn && !this.ending && !this.cleared && b && b.alive) {
      const gx = gb.center.x, gy = gb.center.y, pad = C.coinRadius + C.coinReach + C.fireflyCollectPad;
      for (const c of this.coins) {
        if (c.got) continue;
        const cy = this.coinY(c, now);
        if (Math.min(Math.hypot(c.x - b.x, cy - b.y), Math.hypot(c.x - gx, cy - gy)) > C.fireflyCoinPullR) continue;
        const ddx = Math.max(gb.left - c.x, 0, c.x - gb.right), ddy = Math.max(gb.top - cy, 0, cy - gb.bottom);
        if (Math.hypot(ddx, ddy) <= pad || Math.hypot(c.x - b.x, cy - b.y) <= C.coinRadius + C.radius * this.giantScale(now)) { this.collectCoin(c, cy, now); continue; }
        const vx = gx - c.x, vy = gy - cy, d = Math.hypot(vx, vy);
        const step = Math.min(C.fireflyPullSpeed * pdt, Math.max(0, d - 1));
        if (d > 0.001) { c.x += vx / d * step; c.y += vy / d * step; }
        this.fireflyPulled = (this.fireflyPulled || 0) + 1;
      }
    }
    for (const j of this.fireflyJars) this.drawFireflyJar(g, j, now);
    if (this.fireflySwarmActive(now) && b && b.alive) {   // glowing swarm orbiting the balloon
      const left = this.fireflySwarmUntil - now, fade = Math.min(1, left / 600), R = C.radius * this.giantScale(now), orb = C.fireflySwarmOrbitR + R - 22;
      for (let i = 0; i < C.fireflySwarmN; i++) {
        const a = now / (520 + i * 37) * (i % 2 ? -1 : 1) + i * Math.PI * 2 / C.fireflySwarmN;
        const rr = orb * (0.8 + 0.25 * Math.sin(now / 310 + i * 1.7));
        const fx = b.x + Math.cos(a) * rr, fy = b.y + Math.sin(a) * rr * 0.8;
        const tw = 0.55 + 0.45 * Math.sin(now / 90 + i * 2.3);
        g.fillStyle(C.board35Firefly, 0.22 * fade * tw).fillCircle(fx, fy, 7);
        g.fillStyle(C.board35Firefly, 0.8 * fade * tw).fillCircle(fx, fy, 3);
        g.fillStyle(C.board35FireflyCore, 0.95 * fade).fillCircle(fx, fy, 1.4);
      }
    }
  }
  drawFireflyJar(g, m, now) {   // 5.11.40 reskin hook: Classic = glass lantern jar with cork, twine and glowing fireflies inside; My World = painted board-game jar
    const my = C.theme === 'myworld', x = m.x, y = m.y, w = C.fireflyJarW, h = C.fireflyJarH;
    const cooling = now < m.cooldownUntil, a = cooling ? 0.55 : 1;
    const top = y - h / 2, bot = y + h / 2;
    // hanging cord
    g.lineStyle(1.4, C.fireflyTwine, 0.9 * a).lineBetween(x, top - 7, x, 0);
    g.lineStyle(1.2, C.fireflyTwine, 0.8 * a).strokeEllipse(x, top - 6, 8, 5);
    // glass body with rounded base
    g.fillStyle(0x0e2a2e, 0.85 * a).fillRoundedRect(x - w / 2, top + 5, w, h - 5, 6);
    g.fillStyle(C.fireflyGlass, 0.22 * a).fillRoundedRect(x - w / 2, top + 5, w, h - 5, 6);
    // warm glow inside
    const pulse = 0.6 + 0.4 * Math.sin(now / 260 + m.idx);
    g.fillStyle(C.board35Firefly, (cooling ? 0.12 : 0.3) * pulse + 0.08).fillEllipse(x, y + 4, w - 4, h - 12);
    if (!cooling) for (let k = 0; k < 3; k++) {   // fireflies drifting inside the jar
      const fx = x + Math.sin(now / 430 + k * 2.1 + m.idx) * (w / 2 - 5), fy = y + 4 + Math.cos(now / 370 + k * 1.3 + m.idx) * (h / 2 - 9);
      g.fillStyle(C.board35Firefly, 0.35).fillCircle(fx, fy, 4);
      g.fillStyle(C.board35FireflyCore, 0.95).fillCircle(fx, fy, 1.6);
    }
    // glass highlight stripe
    g.fillStyle(0xffffff, 0.35 * a).fillRoundedRect(x - w / 2 + 3, top + 9, 2.5, h - 16, 1.2);
    g.lineStyle(1.5, my ? 0xd8f4ee : C.fireflyGlass, 0.8 * a).strokeRoundedRect(x - w / 2, top + 5, w, h - 5, 6);
    // neck, twine and cork
    g.fillStyle(C.fireflyGlass, 0.35 * a).fillRect(x - w * 0.28, top + 1, w * 0.56, 5);
    g.fillStyle(C.fireflyCork, a).fillRoundedRect(x - w * 0.26, top - 6, w * 0.52, 8, 2);
    g.lineStyle(1.6, C.fireflyTwine, 0.9 * a).lineBetween(x - w * 0.32, top + 4, x + w * 0.32, top + 4);
    if (cooling) {   // dimmed jar with a refilling glow arc
      const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.fireflyCooldownMs);
      g.lineStyle(2.2, C.board35Firefly, 0.9).beginPath().arc(x, y + 2, w / 2 + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
    }
    if (now - m.openedAt < 500) {   // uncorking puff of fireflies
      const k = (now - m.openedAt) / 500;
      for (let i = 0; i < 5; i++) { const a2 = -Math.PI / 2 + (i - 2) * 0.5; g.fillStyle(C.board35Firefly, 0.9 * (1 - k)).fillCircle(x + Math.cos(a2) * 30 * k, top - 6 + Math.sin(a2) * 30 * k, 2.4); }
    }
  }

  // 5.11.39 temple wind-chime gongs (Board 34 only): 3 suspended bronze-and-gold gongs in mid-air in the bamboo temple finish stretch.
  // The balloon touching an armed gong (dist <= templeGongHitR + balloon radius x 0.5) rings it: bell chime, expanding golden soundwave out to
  // templeGongWaveR over templeGongWaveMs, gentle upward lift (templeGongLiftVy), and walkers within templeGongWaveR pause harmlessly for templeGongStunMs.
  // Each gong re-arms after templeGongCooldownMs. Gongs never pop the balloon; bare ground pops normally.
  gongStunned(w, now) { return !!C.templeGongsOn && !!this.templeGongs && this.templeGongs.length > 0 && now < (w.gongStunUntil || 0); }
  resetTempleGongs() { for (const g of this.templeGongs || []) { g.cooldownUntil = -1e9; g.rungAt = -1e9; } for (const w of this.walkers || []) w.gongStunUntil = 0; this.templeGongRings = 0; }
  checkTempleGongs(b, now) {
    if (!C.templeGongsOn || !this.templeGongs || !this.templeGongs.length || !b || !b.alive || this.ending || this.cleared) return;
    const R = C.radius * this.giantScale(now), reach = C.templeGongHitR + R * 0.5;
    for (const g of this.templeGongs) {
      if (now < g.cooldownUntil) continue;
      if (Math.hypot(b.x - g.x, b.y - g.y) > reach) continue;
      g.cooldownUntil = now + C.templeGongCooldownMs; g.rungAt = now;
      this.templeGongRings = (this.templeGongRings || 0) + 1;
      b.vy = Math.min(b.vy, C.templeGongLiftVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
      const wy = G - C.walkerH / 2;
      for (const w of this.walkers || []) if (w.state === 'walk' && Math.hypot(w.x - g.x, wy - g.y) <= C.templeGongWaveR) w.gongStunUntil = Math.max(w.gongStunUntil || 0, now + C.templeGongStunMs);
      if (getSettings().sound !== false) this.templeGongChime();
    }
  }
  templeGongChime() {   // 5.11.39: warm resonant bell chime, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.templeGongHz;
      [[1, 0, 0.9, 1], [2.76, 0, 0.5, 0.35], [5.4, 0, 0.3, 0.15]].forEach(([mm, d, len, amp]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.templeGongVolume * amp), t + d + 0.008); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepTempleGongs(dt, now) {
    const gg = this.templeGongG; if (!gg) return; gg.clear();
    if (!this.templeGongs || !this.templeGongs.length) return;
    for (const g of this.templeGongs) this.drawTempleGong(gg, g, now);
  }
  drawTempleGong(g, m, now) {   // 5.11.39 reskin hook: Classic = vermilion-and-gold hanging arch frame with bronze-gold disc and embossed boss; My World = painted board-game gong
    const my = C.theme === 'myworld', R = C.templeGongR, x = m.x, y = m.y;
    const cooling = now < m.cooldownUntil;
    const a = cooling ? 0.55 : 1;
    const frame = my ? 0xcc4636 : C.templeGongVermilion, bronze = my ? 0xd49c44 : C.templeGongBronze;
    // suspension cords from above
    g.lineStyle(1.5, C.templeGongGold, 0.9 * a);
    g.lineBetween(x - R * 0.45, y - R - 6, x - R * 0.45, 0); g.lineBetween(x + R * 0.45, y - R - 6, x + R * 0.45, 0);
    // vermilion arch frame: two posts and a curved top beam with upturned gold tips
    const fw = R + 12, top = y - R - 8;
    g.fillStyle(frame, a).fillRect(x - fw - 3, top, 5, R * 2 + 14).fillRect(x + fw - 2, top, 5, R * 2 + 14);
    g.fillStyle(frame, a).fillRect(x - fw - 5, top - 5, fw * 2 + 10, 6);
    g.fillStyle(C.templeGongGold, a).fillTriangle(x - fw - 6, top - 5, x - fw - 12, top - 11, x - fw - 4, top + 1).fillTriangle(x + fw + 6, top - 5, x + fw + 12, top - 11, x + fw + 4, top + 1);
    g.fillStyle(C.templeGongGold, a).fillRect(x - fw - 5, top - 1, fw * 2 + 10, 1.6);
    g.fillStyle(frame, a).fillRect(x - fw - 6, y + R + 6, 11, 4).fillRect(x + fw - 5, y + R + 6, 11, 4);
    // hanging strings from the beam to the disc
    g.lineStyle(1.2, C.templeGongGold, 0.9 * a).lineBetween(x - R * 0.45, top + 1, x - R * 0.45, y - R + 2).lineBetween(x + R * 0.45, top + 1, x + R * 0.45, y - R + 2);
    // bronze-gold disc with rim and embossed center boss
    g.fillStyle(C.templeGongBronzeDark, a).fillCircle(x, y, R);
    g.fillStyle(bronze, a).fillCircle(x, y, R - 3);
    g.lineStyle(1.2, C.templeGongGold, 0.8 * a).strokeCircle(x, y, R - 6);
    g.fillStyle(C.templeGongBronzeDark, a).fillCircle(x, y, R * 0.32);
    g.fillStyle(C.templeGongGold, a).fillCircle(x, y, R * 0.2);
    g.fillStyle(0xfff6d0, 0.7 * a).fillEllipse(x - R * 0.42, y - R * 0.45, R * 0.36, R * 0.2);
    if (cooling) {   // dimmed disc with a refilling gold arc
      const k = 1 - Math.max(0, m.cooldownUntil - now) / Math.max(1, C.templeGongCooldownMs);
      g.fillStyle(0x20302a, 0.25).fillCircle(x, y, R);
      g.lineStyle(2.5, C.templeGongGold, 0.95).beginPath().arc(x, y, R + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false).strokePath();
    }
    if (now - m.rungAt < C.templeGongWaveMs) {   // expanding golden soundwave ring
      const k = (now - m.rungAt) / Math.max(1, C.templeGongWaveMs);
      const rr = R + (C.templeGongWaveR - R) * k;
      g.lineStyle(6 - 2.5 * k, 0xb8741a, 1 - 0.45 * k).strokeCircle(x, y, rr);   // crisp deep-gold outer edge so the wave reads on the pale mist
      g.lineStyle(3.5 - 1.5 * k, C.templeGongGold, 1 - 0.5 * k).strokeCircle(x, y, rr);
      g.lineStyle(2.5 - 1 * k, 0xe8b53a, 0.9 * (1 - k)).strokeCircle(x, y, Math.max(R, rr * 0.72));
      g.fillStyle(0xffffff, 0.45 * (1 - k)).fillCircle(x, y, R - 3);
    }
  }

  // 5.11.38 hovering oasis carpets (Board 33 only): 3 woven crimson-and-gold rugs gliding smoothly back and forth at mid-air height.
  // A descending balloon (vy >= 0) whose bottom meets a carpet's top surface bounces cleanly upward (magicCarpetBounceVy), with a per-carpet
  // debounce of magicCarpetCooldownMs and a golden ripple shimmer for magicCarpetFlashMs. Carpets never pop the balloon; bare ground below pops normally.
  resetMagicCarpets() { for (const c of this.magicCarpets || []) { c.cooldownUntil = -1e9; c.flashUntil = -1e9; } this.magicCarpetBounces = 0; }
  moveMagicCarpets(now) {
    const t = now * 0.001;
    for (const c of this.magicCarpets || []) {
      c.x = c.baseX + Math.sin(t * C.magicCarpetSpeed + c.phase) * C.magicCarpetAmpX;
      c.y = c.baseY + Math.sin(t * C.magicCarpetBobSpeed + c.phase * 1.3) * C.magicCarpetBob;
    }
  }
  checkMagicCarpetBounce(b, now) {
    if (!C.magicCarpetsOn || !this.magicCarpets || !this.magicCarpets.length || !b || !b.alive || this.ending || this.cleared) return false;
    if (!(b.vy >= 0) || b.mode === 'rise') return false;
    this.moveMagicCarpets(now);
    const R = C.radius * this.giantScale(now), hw = C.magicCarpetW / 2, hh = C.magicCarpetH / 2;
    for (const c of this.magicCarpets) {
      if (now < c.cooldownUntil) continue;
      if (Math.abs(b.x - c.x) <= hw + R * 0.65 && b.y + R >= c.y - hh && b.y - R <= c.y + hh) {
        b.y = Math.min(b.y, c.y - hh - R);
        b.vy = Math.min(b.vy, C.magicCarpetBounceVy); b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
        this.magicCarpetBounces = (this.magicCarpetBounces || 0) + 1;
        c.cooldownUntil = now + C.magicCarpetCooldownMs; c.flashUntil = now + C.magicCarpetFlashMs;
        if (getSettings().sound !== false) this.magicCarpetChime();
        return true;
      }
    }
    return false;
  }
  magicCarpetChime() {   // 5.11.38: soft harmonic carpet bounce chime, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.magicCarpetChimeHz;
      [[1, 0, 0.16], [1.5, 0.05, 0.18], [2, 0.1, 0.24]].forEach(([mm, d, len]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.magicCarpetVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  stepMagicCarpets(dt, now) {
    const g = this.magicCarpetG; if (!g) return; g.clear();
    if (!this.magicCarpets || !this.magicCarpets.length) return;
    this.moveMagicCarpets(now);
    for (const c of this.magicCarpets) this.drawMagicCarpet(g, c, now);
  }
  drawMagicCarpet(g, c, now) {   // 5.11.38 reskin hook: Classic = woven crimson-and-gold rug with diamond pattern, golden corner tassels and soft glow; My World = painted board-game rug
    const my = C.theme === 'myworld', t = now / 1000;
    const x = c.x, y = c.y, w = C.magicCarpetW, h = C.magicCarpetH, hw = w / 2, hh = h / 2;
    const body = my ? 0xc22e3a : C.magicCarpetCrimson;
    const shimmer = 0.5 + 0.5 * Math.sin(t * 3 + c.phase);
    // soft shimmering glow underneath
    g.fillStyle(C.magicCarpetGlow, 0.14 + 0.10 * shimmer).fillEllipse(x, y + hh + 7, w + 22, 12);
    g.fillStyle(C.magicCarpetGlow, 0.10 + 0.08 * shimmer).fillEllipse(x, y + hh + 5, w + 8, 7);
    // golden corner tassels that flutter with the glide
    const fl = Math.cos(t * C.magicCarpetSpeed + c.phase) * 3;
    for (const sd of [-1, 1]) {
      const ex = x + sd * hw;
      g.lineStyle(1.5, C.magicCarpetGold, 1);
      for (const k of [-1, 0, 1]) g.lineBetween(ex, y + k * 2.5, ex + sd * (6 + Math.abs(fl)), y + k * 3 + fl * 0.6 + 1.5);
      g.fillStyle(C.magicCarpetGold, 1).fillCircle(ex + sd * (6 + Math.abs(fl)), y + fl * 0.6 + 1.5, 1.6);
    }
    // rug body with a darker woven border and gold trim
    g.fillStyle(C.magicCarpetCrimsonDark, 1).fillRoundedRect(x - hw, y - hh, w, h, 2);
    g.fillStyle(body, 1).fillRoundedRect(x - hw + 2, y - hh + 1.5, w - 4, h - 3, 1.5);
    g.lineStyle(1, C.magicCarpetGold, 0.9).strokeRoundedRect(x - hw + 2, y - hh + 1.5, w - 4, h - 3, 1.5);
    // subtle diamond pattern
    for (let dx = -hw + 9; dx <= hw - 9; dx += 8) {
      g.fillStyle(C.magicCarpetGold, 0.95);
      g.fillPoints([{ x: x + dx, y: y - 3 }, { x: x + dx + 3, y: y }, { x: x + dx, y: y + 3 }, { x: x + dx - 3, y: y }], true);
      g.fillStyle(body, 1).fillPoints([{ x: x + dx, y: y - 1.3 }, { x: x + dx + 1.3, y: y }, { x: x + dx, y: y + 1.3 }, { x: x + dx - 1.3, y: y }], true);
    }
    // bounce: bright golden ripple shimmer along the rug
    if (now < c.flashUntil) {
      const k = 1 - (c.flashUntil - now) / Math.max(1, C.magicCarpetFlashMs);
      g.lineStyle(3, C.magicCarpetGlow, 0.9 * (1 - k)).strokeRoundedRect(x - hw - 2 - k * 8, y - hh - 2 - k * 5, w + 4 + k * 16, h + 4 + k * 10, 4);
      g.fillStyle(0xffffff, 0.55 * (1 - k)).fillRoundedRect(x - hw + 2, y - hh + 1.5, w - 4, h - 3, 1.5);
      const rx = x - hw + k * w;
      g.fillStyle(C.magicCarpetGlow, 0.9 * (1 - k)).fillEllipse(rx, y, 10, h + 4);
    }
  }

  // 5.11.37 moon-gravity lanterns (Board 32 only): 3 glowing brass-and-silver observatory lanterns on open ground.
  // Touching a lantern (balloon or guy) collects it and starts/refreshes moonLanternDurationMs of Moon Gravity: the balloon's fall is multiplied by
  // moonLanternGravMul (slow, graceful arcs) and his jump velocity by moonLanternJumpMul (floaty moon-hops). A crescent-moon HUD badge counts down.
  // Lanterns never pop the balloon. Moon Gravity does not cushion the ground: bare ground pops the balloon normally during and after it.
  moonActive(now) { return !!C.moonLanternsOn && !!this.moonLanterns && this.moonLanterns.length > 0 && now < (this.moonUntil || 0); }
  resetMoonLanterns() { for (const m of this.moonLanterns || []) m.got = false; this.moonUntil = 0; this.moonSparkles = []; }
  stepMoonLanterns(dt, now) {
    const g = this.moonLanternG; if (!g) return; g.clear();
    if (!this.moonLanterns) return;
    const gb = this.guy.body, b = this.b, reach = C.moonLanternHitR + C.moonLanternPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.moonLanterns) {
        if (m.got) continue;
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - m.y, 0, m.y - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - m.y) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectMoonLantern(m, now);
      }
    }
    if (this.moonActive(now) && b && b.alive && !this.cleared) this.drawMoonSparkles(g, b, now);
    for (const m of this.moonLanterns) if (!m.got) this.drawMoonLantern(g, m, now);
    this.moonSparkles = (this.moonSparkles || []).filter((p) => now - p.t0 < C.moonLanternSparkleMs);
    for (const p of this.moonSparkles) {
      const t = (now - p.t0) / Math.max(1, C.moonLanternSparkleMs);
      g.fillStyle(p.hue ? C.moonLanternSilver : C.moonLanternGlow, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectMoonLantern(m, now) {
    m.got = true; this.moonPickups = (this.moonPickups || 0) + 1; this.moonUntil = now + C.moonLanternDurationMs;   // refreshes the timer
    this.msg = { text: C.moonLanternToastText, until: now + C.moonLanternToastMs };
    const n = Math.max(0, Math.round(C.moonLanternSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.moonSparkles.push({ x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.moonLanternChime();
  }
  moonLanternChime() {   // 5.11.37: soft starlight pickup chime, generated (no audio file)
    try {
      this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
      const t = ctx.currentTime, f = C.moonLanternChimeHz;
      [[1, 0, 0.1], [1.25, 0.08, 0.12], [1.5, 0.16, 0.28]].forEach(([mm, d, len]) => {
        const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
        gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.moonLanternVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
      });
    } catch (e) { /* sound is optional */ }
  }
  drawStar4(g, x, y, L, color, alpha) {   // small 4-point star sparkle
    g.fillStyle(color, alpha);
    g.fillTriangle(x, y - L, x + L * 0.32, y, x - L * 0.32, y); g.fillTriangle(x, y + L, x + L * 0.32, y, x - L * 0.32, y);
    g.fillTriangle(x - L, y, x, y - L * 0.32, x, y + L * 0.32); g.fillTriangle(x + L, y, x, y - L * 0.32, x, y + L * 0.32);
  }
  drawMoonSparkles(g, b, now) {   // 5.11.37: subtle shimmering star sparkles around and under the balloon while Moon Gravity is active
    const t = now / 1000, R = C.radius * this.giantScale(now);
    for (let i = 0; i < 7; i++) {
      const a = t * 0.9 + i * (Math.PI * 2 / 7), rr = R + 12 + (i % 2) * 6;
      const x = b.x + Math.cos(a) * rr * 1.05, y = b.y + Math.sin(a) * rr * 0.9 + (i % 3 === 0 ? R * 0.6 : 0);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.7));
      this.drawStar4(g, x, y, 2.5 + 2.5 * tw, i % 2 ? C.moonLanternSilver : C.moonLanternGlow, 0.35 + 0.55 * tw);
    }
    g.fillStyle(C.moonLanternGlow, 0.10).fillEllipse(b.x, b.y + R + 10, R * 2.2, 7);
  }
  drawMoonLantern(g, m, now) {   // 5.11.37 reskin hook: Classic = brass-framed starlight lantern with a glowing silver-gold crescent core and soft halo; My World = painted lantern
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.8 + m.idx * 1.1);
    const x = m.x, y = m.y, R = C.moonLanternPickupR, base = y + R + 12;
    const brass = my ? 0xe0b455 : C.moonLanternBrass;
    g.fillStyle(C.moonLanternGlow, 0.10 + 0.08 * p).fillCircle(x, y, R + 14 + 3 * p);   // soft halo
    g.fillStyle(C.moonLanternGlow, 0.16 + 0.08 * p).fillCircle(x, y, R + 7);
    g.fillStyle(0x3a3f55, 0.9).fillRect(x - 2, y + R + 2, 4, 10);   // short post
    g.fillStyle(brass, 1).fillRoundedRect(x - 8, base - 3, 16, 4, 1.5);   // foot
    g.fillStyle(0x2a2f4a, 0.95).fillRoundedRect(x - R + 1, y - R + 1, (R - 1) * 2, (R - 1) * 2, 4);   // dark glass so the glow reads
    g.fillStyle(C.moonLanternGlow, 0.55 + 0.3 * p).fillCircle(x, y, R - 3);
    g.fillStyle(C.moonLanternSilver, 0.98).fillCircle(x - 1, y, R - 6);   // crescent core
    g.fillStyle(0x3b4470, 1).fillCircle(x + 3, y - 1.5, R - 6.5);
    g.lineStyle(2.5, brass, 1).strokeRoundedRect(x - R, y - R, R * 2, R * 2, 4);   // brass frame
    g.lineStyle(1.2, C.moonLanternSilver, 0.9).strokeRoundedRect(x - R + 3, y - R + 3, R * 2 - 6, R * 2 - 6, 3);
    g.fillStyle(brass, 1).fillTriangle(x - R - 2, y - R, x + R + 2, y - R, x, y - R - 7);   // peaked cap
    g.fillStyle(C.moonLanternSilver, 1).fillCircle(x, y - R - 8, 2);
    this.drawStar4(g, x + R + 5, y - R - 2, 2 + 2 * p, 0xffffff, 0.4 + 0.5 * p);
  }

  // 5.11.36 cradle-and-toss apple baskets (Board 31 only): 3 woven wicker baskets on open ground.
  // A balloon dropping into an armed basket (within the rim x-span, descending into the rim) is caught and cradled at the rim for up to appleBasketHoldMs,
  // then gently tossed straight up (appleBasketTossVy). If he taps the cradled balloon (hand or head touch), it releases at once (appleBasketTapVy).
  // After either toss the basket rests for appleBasketCooldownMs. Baskets never pop the balloon; bare ground outside the baskets pops normally.
  appleBasketRimY(bk) { return bk.y - C.appleBasketH / 2; }
  appleBasketHoldY(bk) { return bk.y - C.appleBasketH / 2 - C.radius * (this.b ? this.giantScale(this.time.now) : 1) + 4; }
  resetAppleBaskets() { for (const bk of this.appleBaskets || []) bk.cooldownUntil = -1e9; this.appleBasketHeld = -1; this.appleBasketCatches = 0; this.appleBasketTosses = 0; }
  checkAppleBasketCatch(b, now) {
    if (!C.appleBasketsOn || !this.appleBaskets || !this.appleBaskets.length || !b || !b.alive || this.ending || this.cleared) return false;
    if (this.appleBasketHeld >= 0 || b.mode === 'rise') return false;
    const r = C.radius * this.giantScale(now), hw = C.appleBasketW / 2;
    for (const bk of this.appleBaskets) {
      if (now < bk.cooldownUntil) continue;
      const rim = this.appleBasketRimY(bk), bottom = b.y + r;
      if (Math.abs(b.x - bk.x) <= hw && bottom >= rim - 2 && bottom <= G + 2 && b.y < G - 2) {
        this.appleBasketHeld = bk.idx; this.appleBasketHeldSince = now; this.appleBasketHeldMs = 0; this.appleBasketHeldHit = b.lastHit;
        b.x = bk.x; b.y = this.appleBasketHoldY(bk); b.vx = 0; b.vy = 0; b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
        this.appleBasketCatches = (this.appleBasketCatches || 0) + 1;
        this.appleBasketChime(false);
        return true;
      }
    }
    return false;
  }
  appleBasketHeldStep(b, now, dt) {
    if (this.appleBasketHeld == null || this.appleBasketHeld < 0) return false;
    const bk = this.appleBaskets && this.appleBaskets[this.appleBasketHeld];
    if (!C.appleBasketsOn || !bk || this.cleared || this.ending) { this.appleBasketHeld = -1; return false; }
    this.appleBasketHeldMs = (this.appleBasketHeldMs || 0) + dt * 1000;   // cradle timer counts game steps, so it is steady at any frame rate
    // his tap = hand or head touch while cradled (the normal hit check runs later in stepBalloon, so check the same reach here)
    const gb = this.guy.body, rr = C.radius * this.giantScale(now), pwr = this.powerGloveActive(now), vrs = this.vineReachScale(now);   // 5.11.50: canopy-reach aura widens his balloon-bop reach
    const pts = [[gb.center.x, gb.y + 16]];
    if (this.pose && this.pose.hand) for (const sd of ['-1', '1']) { const h = this.pose.hand[sd]; if (h) pts.push([h.x, h.y]); }
    const touch = pts.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < (rr + C.reach * (pwr ? C.powerGloveReachMul : 1)) * vrs) && now - b.lastHit > C.hitCooldownMs;
    const tapped = touch || (b.lastHit > this.appleBasketHeldHit && now - b.lastHit < 50);
    if (touch) { this.hits++; this.swingAt = now; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xffffff }); }
    if (tapped || this.appleBasketHeldMs >= C.appleBasketHoldMs) {
      this.appleBasketRelease(b, bk, now, tapped);
      return true;   // released this frame with the toss velocity intact; normal flight resumes next frame
    }
    b.x = bk.x; b.y = this.appleBasketHoldY(bk); b.vx = 0; b.vy = 0; b.mode = 'fall';
    return true;
  }
  appleBasketRelease(b, bk, now, tapped) {
    this.appleBasketHeld = -1;
    bk.cooldownUntil = now + C.appleBasketCooldownMs;
    b.x = bk.x; b.y = this.appleBasketHoldY(bk);
    b.vy = tapped ? C.appleBasketTapVy : C.appleBasketTossVy; b.vx = 0; b.mode = 'rise'; b.restOn = null;
    b.lastHit = now;   // the toss counts as a fresh lift so a near hand does not add a second tap this instant
    this.appleBasketTosses = (this.appleBasketTosses || 0) + 1;
    if (tapped) this.appleBasketTapTosses = (this.appleBasketTapTosses || 0) + 1;
    this.appleBasketChime(true);
  }
  appleBasketChime(toss) {   // 5.11.36: soft chime on a catch, brighter rising chime on a toss
    try {
      this.unlockAudio(); const ac = this.actx; if (!ac || getSettings().sound === false) return;
      const t0 = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
      o.connect(gn).connect(ac.destination);
      o.type = 'triangle'; o.frequency.setValueAtTime(toss ? C.appleBasketChimeHz : C.appleBasketChimeHz * 0.8, t0);
      o.frequency.exponentialRampToValueAtTime(toss ? C.appleBasketChimeHz * 1.6 : C.appleBasketChimeHz * 0.6, t0 + 0.18);
      gn.gain.setValueAtTime(C.appleBasketVolume, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      o.start(t0); o.stop(t0 + 0.26);
    } catch (e) { /* sound is optional */ }
  }
  stepAppleBaskets(dt, now) {
    const g = this.appleBasketG; if (!g) return; g.clear();
    if (!this.appleBaskets || !this.appleBaskets.length) return;
    if (this.appleBasketHeld >= 0 && (!this.b || !this.b.alive)) this.appleBasketHeld = -1;   // balloon gone: basket is empty again
    for (const bk of this.appleBaskets) this.drawAppleBasket(g, bk, now);
  }
  drawAppleBasket(g, bk, now) {   // 5.11.36 reskin hook: Classic = warm woven wicker bowl with braided rim and red/gold apples; My World = painted board-game basket
    const my = C.theme === 'myworld', x = bk.x, w = C.appleBasketW, h = C.appleBasketH, rim = this.appleBasketRimY(bk), bot = bk.y + h / 2;
    const held = this.appleBasketHeld === bk.idx, cooling = now < bk.cooldownUntil;
    const tw = w / 2, bw = w / 2 - 7;
    // apples peeking over the back rim
    g.fillStyle(C.board31Apple, 1).fillCircle(x - 10, rim - 1, 5.5);
    g.fillStyle(C.board31LeafGold, 1).fillCircle(x + 9, rim - 2, 5);
    g.fillStyle(C.board31Apple, 1).fillCircle(x, rim - 4, 5.5);
    g.lineStyle(1.5, C.board31Trunk, 0.9).lineBetween(x, rim - 9, x + 2, rim - 12);
    // body: trapezoid bowl
    g.fillStyle(my ? 0xc98f4e : C.appleBasketWicker, 1);
    g.fillPoints([{ x: x - tw, y: rim }, { x: x + tw, y: rim }, { x: x + bw, y: bot }, { x: x - bw, y: bot }], true);
    g.lineStyle(1.2, C.appleBasketWickerDark, 0.8);
    for (let j = 1; j <= 2; j++) { const yy = rim + (h * j) / 3, f = j / 3, ww = tw - (tw - bw) * f; g.lineBetween(x - ww, yy, x + ww, yy); }
    for (let vx = -bw + 4; vx <= bw - 3; vx += 6) g.lineBetween(x + vx * (tw / bw) * 0.98, rim + 2, x + vx, bot - 1);
    g.lineStyle(1.5, C.appleBasketWickerDark, 0.9);
    g.strokePoints([{ x: x - tw, y: rim }, { x: x + tw, y: rim }, { x: x + bw, y: bot }, { x: x - bw, y: bot }], true);
    // braided rim
    g.fillStyle(C.appleBasketRim, 1).fillRoundedRect(x - tw - 3, rim - 4, w + 6, 7, 3);
    g.lineStyle(1, C.appleBasketWickerDark, 0.7);
    for (let vx = -tw; vx <= tw; vx += 5) g.lineBetween(x + vx, rim - 3, x + vx + 3, rim + 2);
    if (held) {   // soft golden glow ring + progress arc showing remaining cradle time
      const frac = Math.max(0, Math.min(1, 1 - (this.appleBasketHeldMs || 0) / Math.max(1, C.appleBasketHoldMs)));
      g.lineStyle(6, C.appleBasketGlow, 0.28).strokeEllipse(x, rim, w + 22, 20);
      g.lineStyle(3.5, C.appleBasketGlow, 0.95);
      g.beginPath(); g.arc(x, rim - 1, tw + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac, false); g.strokePath();
    } else if (cooling) {
      g.lineStyle(2, C.appleBasketGlow, 0.35).strokeEllipse(x, rim, w + 14, 14);
    }
  }

  // 5.11.35 aerial coral current rings (Board 30 only): 3 glowing sea-teal hoops suspended in mid-air.
  // The balloon passing through an armed ring (center within currentRingHitR) gets a forward glide boost (vx = max(vx, currentRingBoostVx))
  // and an upward lift (vy = min(vy, currentRingBoostVy)); the ring gives a glowing ripple burst and re-arms after currentRingCooldownMs.
  // A ring never pops the balloon.
  checkCurrentRings(b, now) {
    if (!C.currentRingsOn || !this.currentRings || !this.currentRings.length || !b || !b.alive || this.ending || this.cleared) return;
    for (const rg of this.currentRings) {
      if (now < rg.cooldownUntil) continue;
      if (Math.hypot(b.x - rg.x, b.y - rg.y) <= C.currentRingHitR) {
        b.vx = Math.max(b.vx, C.currentRingBoostVx);
        b.vy = Math.min(b.vy, C.currentRingBoostVy);
        if (b.mode === 'rest') { b.restOn = null; b.restConveyor = null; b.restIce = null; }
        b.mode = 'rise'; b.t = 0;
        rg.cooldownUntil = now + C.currentRingCooldownMs;
        rg.firedAt = now;
        this.currentRingBoosts = (this.currentRingBoosts || 0) + 1;
        this.currentRingChime();
      }
    }
  }
  currentRingChime() {   // 5.11.35: soft rising water-chime on a current ring boost
    try {
      if (getSettings().sound === false) return;
      const ac = this.ac; if (!ac) return;
      const t0 = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(C.currentRingChimeHz, t0); o.frequency.exponentialRampToValueAtTime(C.currentRingChimeHz * 1.5, t0 + 0.18);
      gn.gain.setValueAtTime(C.currentRingVolume, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + 0.28);
    } catch (e) { /* sound is optional */ }
  }
  stepCurrentRings(dt, now) {
    const g = this.currg; if (!g) return; g.clear();
    if (!this.currentRings || !this.currentRings.length) return;
    for (const rg of this.currentRings) this.drawCurrentRing(g, rg, now);
  }
  drawCurrentRing(g, rg, now) {   // 5.11.35 reskin hook: Classic = shimmering sea-teal / aqua-gold hoop with swirling current highlights; My World = painted coral hoop with aqua ribbon swirls
    const my = C.theme === 'myworld', { x, y } = rg, r = C.currentRingR, t = now / 1000;
    const cooling = now < rg.cooldownUntil;
    const frac = cooling ? Math.max(0, Math.min(1, 1 - (rg.cooldownUntil - now) / Math.max(1, C.currentRingCooldownMs))) : 1;
    const ripple = Math.max(0, 1 - (now - rg.firedAt) / Math.max(1, C.currentRingRippleMs));
    const bob = Math.sin(t * 2.2 + rg.idx * 1.4) * 2.5, cy = y + bob;
    const alpha = cooling ? 0.38 : 1;
    // outer glow
    g.fillStyle(C.currentRingTeal, (cooling ? 0.05 : 0.14) + ripple * 0.2).fillCircle(x, cy, r + 9);
    // hoop
    g.lineStyle(7, my ? C.board30MyCoral : C.currentRingTeal, alpha).strokeCircle(x, cy, r);
    g.lineStyle(2.5, C.currentRingGold, alpha * 0.95).strokeCircle(x, cy, r + 3.5);
    g.lineStyle(2, C.currentRingAqua, alpha).strokeCircle(x, cy, r - 3.5);
    if (!cooling) {   // swirling current highlights running around the hoop
      const sw = t * Math.PI * 2 * C.currentRingSwirlHz + rg.idx;
      for (let k = 0; k < 3; k++) {
        const a0 = sw + k * (Math.PI * 2 / 3);
        g.lineStyle(3.5, C.currentRingAqua, 0.95);
        g.beginPath(); g.arc(x, cy, r, a0, a0 + 0.7, false); g.strokePath();
      }
      for (let k = 0; k < 4; k++) {   // coral accent beads
        const an = -sw * 0.6 + k * Math.PI / 2;
        g.fillStyle(C.currentRingCoral, 0.95).fillCircle(x + Math.cos(an) * (r + 3.5), cy + Math.sin(an) * (r + 3.5), 2.6);
      }
      // inner current streaks
      g.lineStyle(1.5, C.currentRingAqua, 0.6);
      for (let k = -1; k <= 1; k++) { const yy = cy + k * 7, ph = Math.sin(t * 4 + k + rg.idx) * 3; g.beginPath(); g.moveTo(x - r * 0.55, yy); g.lineTo(x - r * 0.15, yy + ph); g.lineTo(x + r * 0.2, yy - ph); g.lineTo(x + r * 0.6, yy); g.strokePath(); }
    } else {   // cooling down: dim hoop refills with a radial arc and a gentle pulse
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.currentRingPulseHz);
      g.lineStyle(5, C.currentRingAqua, 0.55 + 0.3 * pulse);
      g.beginPath(); g.arc(x, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac, false); g.strokePath();
    }
    if (ripple > 0) {   // glowing ripple burst
      const rr = r + (1 - ripple) * 34;
      g.lineStyle(4 * ripple + 1, C.currentRingAqua, ripple * 0.9).strokeCircle(x, cy, rr);
      g.lineStyle(2, C.currentRingGold, ripple * 0.7).strokeCircle(x, cy, rr * 0.8);
    }
  }

  // 5.11.34 volcanic thermal vents (Board 29 only): each dark-basalt grate sends a warm updraft column thermalVentHeight px up.
  // While the balloon is inside a column (within thermalVentHalfW + balloon radius of the vent, from the ground up to the column top) the column
  // smoothly lifts it (thermalVentLiftAccel), capped at thermalVentMaxUpVy, and keeps it off the ground. A vent grate never pops the balloon.
  thermalVentAt(b) {
    if (!C.thermalVentsOn || !this.thermalVents || !this.thermalVents.length || !b || !b.alive || this.cleared) return null;
    const R = C.radius * this.giantScale(this.time.now);
    return this.thermalVents.find((v) => Math.abs(b.x - v.x) <= C.thermalVentHalfW + R && b.y >= v.y - C.thermalVentHeight && b.y <= G) || null;
  }
  thermalVentUnder(x) { return !!C.thermalVentsOn && (this.thermalVents || []).some((v) => Math.abs(x - v.x) <= C.thermalVentHalfW + C.radius); }
  stepThermalVents(dt, now) {
    const g = this.tvg; if (!g) return; g.clear();
    if (!this.thermalVents || !this.thermalVents.length) return;
    if (!this.ending && !this.cleared) this.thermalVentT = (this.thermalVentT || 0) + dt;
    for (const v of this.thermalVents) this.drawThermalVent(g, v, this.thermalVentT || 0, now);
  }
  drawThermalVent(g, v, t, now) {   // 5.11.34 reskin hook: Classic = dark-basalt grate with glowing amber-orange core and warm shimmer ribbons; My World = painted clay fire pit with warm ribbons
    const my = C.theme === 'myworld', hw = C.thermalVentHalfW, gh = C.thermalVentGrateH, colH = C.thermalVentHeight, x = v.x;
    const p = 0.5 + 0.5 * Math.sin(now / 1000 * Math.PI * 2 * C.thermalVentPulseHz + v.idx);
    const base = G - gh;
    g.fillStyle(C.thermalVentCore, 0.10 + 0.05 * p).fillRect(x - hw, base - colH, hw * 2, colH);   // faint warm column
    g.lineStyle(1.5, C.thermalVentRibbon, 0.35).lineBetween(x - hw, base - colH, x - hw, base);
    g.lineStyle(1.5, C.thermalVentRibbon, 0.35).lineBetween(x + hw, base - colH, x + hw, base);
    const n = Math.max(1, Math.round(C.thermalVentRibbons));
    for (let k = 0; k < n; k++) {   // rising warm-air shimmer ribbons
      const ph = (t * C.thermalVentRibbonHz + k / n + v.idx * 0.17) % 1, yb = base - ph * colH, len = 28 + 10 * Math.sin(k * 2.1);
      const a = Math.max(0, 0.95 * Math.sin(Math.PI * Math.min(1, ph * 1.15)));
      const cx = x + (k - (n - 1) / 2) * (hw * 2 / (n + 0.6));
      g.lineStyle(6, C.thermalVentCore, a * 0.35);
      g.beginPath(); g.moveTo(cx, yb); g.lineTo(cx + Math.sin(ph * 8 + k) * 4, yb - len * 0.5); g.lineTo(cx - Math.sin(ph * 8 + k) * 4, yb - len); g.strokePath();
      g.lineStyle(2.5, C.thermalVentRibbon, a);
      g.beginPath(); g.moveTo(cx, yb); g.lineTo(cx + Math.sin(ph * 8 + k) * 4, yb - len * 0.5); g.lineTo(cx - Math.sin(ph * 8 + k) * 4, yb - len); g.strokePath();
    }
    // grate body
    g.fillStyle(my ? 0x8a4a36 : C.thermalVentBasalt, 1).fillRoundedRect(x - hw - 4, base, hw * 2 + 8, gh, 3);
    g.lineStyle(2, my ? 0x4a2a20 : 0x1c1a1f, 1).strokeRoundedRect(x - hw - 4, base, hw * 2 + 8, gh, 3);
    g.fillStyle(C.thermalVentCore, 0.55 + 0.35 * p).fillRect(x - hw + 1, base + 3, hw * 2 - 2, gh - 6);   // glowing core
    g.fillStyle(C.thermalVentHot, 0.7 + 0.3 * p).fillRect(x - hw * 0.5, base + 4, hw, gh - 8);
    g.lineStyle(1.5, my ? 0x4a2a20 : 0x1c1a1f, 0.9);
    for (let gx = x - hw + 6; gx < x + hw - 2; gx += 8) g.lineBetween(gx, base + 1, gx, base + gh - 1);   // grate bars
    g.fillStyle(C.thermalVentCore, 0.18 + 0.12 * p).fillEllipse(x, G - 1, hw * 2.8, 8);   // warm glow on the ground
  }

  // 5.11.33 balloon hover halos (Board 28 only): touching a bobbing glowing halo starts Hover for hoverHaloDurationMs. While Hover is active a radiant golden halo
  // floats above the balloon and the balloon cannot sink below groundY - hoverHaloFloorOffset: it settles on that cushion with a soft bob and never pops on bare ground.
  // Tapping still lifts it above the cushion. A halo never pops the balloon.
  hoverActive(now) { return !!C.hoverHalosOn && !!this.hoverHalos && this.hoverHalos.length > 0 && now < (this.hoverUntil || 0); }
  hoverFloorY() { return G - C.hoverHaloFloorOffset; }
  hoverHaloY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.hoverHaloBobHzItem + m.idx * 1.3) * C.hoverHaloBobPxItem; }
  resetHoverHalos() { for (const m of this.hoverHalos || []) m.got = false; this.hoverUntil = 0; this.hoverSparkles = []; }
  applyHoverCushion(b, now, dt) {
    if (!b || !b.alive || this.cleared || !this.hoverActive(now)) return;
    const floorY = this.hoverFloorY();
    if (b.mode === 'rise' || b.y <= floorY) return;   // above the cushion (or rising from a tap): normal flight
    const target = floorY - C.hoverHaloBobPx * (0.5 + 0.5 * Math.sin(now / 1000 * Math.PI * 2 * C.hoverHaloBobHz));   // bob stays at or above floorY
    const k = Math.min(1, Math.max(0.02, C.hoverHaloEase) * dt * 60);
    b.y = b.y + (target - b.y) * k;
    if (Math.abs(b.y - target) < 0.6) b.y = target;
    b.vy = 0; b.mode = 'fall'; b.restOn = null; b.restConveyor = null; b.restIce = null;
  }
  stepHoverHalos(dt, now) {
    const g = this.hhg; if (!g) return; g.clear();
    if (!this.hoverHalos) return;
    const gb = this.guy.body, b = this.b, reach = C.hoverHaloHitR + C.hoverHaloPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.hoverHalos) {
        if (m.got) continue;
        const my = this.hoverHaloY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectHoverHalo(m, my, now);
      }
    }
    if (this.hoverActive(now) && b && b.alive && !this.cleared) this.drawHoverAbove(g, b, now);
    for (const m of this.hoverHalos) if (!m.got) this.drawHoverHalo(g, m, now);
    this.hoverSparkles = (this.hoverSparkles || []).filter((p) => now - p.t0 < C.hoverHaloSparkleMs);
    for (const p of this.hoverSparkles) {
      const t = (now - p.t0) / Math.max(1, C.hoverHaloSparkleMs);
      g.fillStyle(p.hue ? C.hoverHaloSky : C.hoverHaloGold, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectHoverHalo(m, my, now) {
    m.got = true; this.hoverPickups = (this.hoverPickups || 0) + 1; this.hoverUntil = now + C.hoverHaloDurationMs;   // refreshes the timer
    this.msg = { text: C.hoverHaloToastText, until: now + C.hoverHaloToastMs };
    const n = Math.max(0, Math.round(C.hoverHaloSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.hoverSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.hoverHaloChime();
  }
  hoverHaloChime() {   // 5.11.33: bright alpine pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.hoverHaloChimeHz;
    [[1, 0, 0.09], [1.5, 0.07, 0.11], [2, 0.14, 0.26]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.hoverHaloVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawHoverAbove(g, b, now) {   // 5.11.33: radiant golden halo floating above the balloon, with a soft sky-gold shimmer underneath
    const t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.hoverHaloPulseHz), hy = b.y - C.hoverHaloAbovePx - 2 * p, R = C.radius * this.giantScale(now);
    g.fillStyle(C.hoverHaloGold, 0.12 + 0.08 * p).fillEllipse(b.x, b.y + R * 0.6, R * 2.6, R * 0.9);
    g.lineStyle(6, C.hoverHaloGold, 0.18 + 0.1 * p).strokeEllipse(b.x, hy, 30, 11);
    g.lineStyle(3, C.hoverHaloGold, 0.95).strokeEllipse(b.x, hy, 28, 10);
    g.lineStyle(1.5, C.hoverHaloSky, 0.7 + 0.3 * p).strokeEllipse(b.x, hy, 22, 7);
    g.fillStyle(0xffffff, 0.5 + 0.4 * p).fillCircle(b.x + 12, hy - 3, 1.8);
  }
  drawHoverHalo(g, m, now) {   // 5.11.33 reskin hook: Classic = floating radiant golden halo ring with sky-blue shimmer; My World = painted alpine sun-halo emblem
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.hoverHaloPulseHz + m.idx);
    const y0 = this.hoverHaloY(m, now), x = m.x, gold = my ? 0xf2b632 : C.hoverHaloGold;
    g.fillStyle(C.hoverHaloSky, 0.12 + 0.1 * p).fillCircle(x, y0, 22 + 3 * p);
    g.fillStyle(gold, 0.14 + 0.1 * p).fillCircle(x, y0, 16 + 2 * p);
    if (my) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + t * 0.4; g.lineStyle(2, gold, 0.8).lineBetween(x + Math.cos(a) * 14, y0 + Math.sin(a) * 8, x + Math.cos(a) * 19, y0 + Math.sin(a) * 12); } }
    g.lineStyle(6, 0x8a5a10, 0.9).strokeEllipse(x, y0, 28, 14);
    g.lineStyle(4, gold, 1).strokeEllipse(x, y0, 28, 14);
    g.lineStyle(1.5, C.hoverHaloSky, 0.6 + 0.4 * p).strokeEllipse(x, y0, 20, 9);
    g.lineStyle(1.5, 0xfff4c0, 0.9).strokeEllipse(x - 1, y0 - 1, 26, 12);
    g.fillStyle(0xffffff, 0.45 + 0.45 * p);
    const sx = x + 13, sy = y0 - 8, L = 2.5 + 2 * p;
    g.fillRect(sx - L, sy - 0.7, L * 2, 1.4); g.fillRect(sx - 0.7, sy - L, 1.4, L * 2);
  }

  // 5.11.32 giant balloon berries (Board 27 only): touching a bobbing glowing berry starts Giant Balloon for giantBerryDurationMs,
  // which grows the balloon's visual size and tap/pickup radius by giantBerryScale and softens its downward fall by giantBerryFallMul. A berry never pops the balloon.
  giantActive(now) { return !!C.giantBerriesOn && !!this.giantBerries && this.giantBerries.length > 0 && now < (this.giantUntil || 0); }
  giantScale(now) { return this.giantActive(now) ? Math.max(0.2, C.giantBerryScale) : 1; }
  giantBerryY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.giantBerryBobHz + m.idx * 1.3) * C.giantBerryBobPx; }
  resetGiantBerries() { for (const m of this.giantBerries || []) m.got = false; this.giantUntil = 0; this.giantSparkles = []; }
  stepGiantBerries(dt, now) {
    const g = this.gbg; if (!g) return; g.clear();
    if (!this.giantBerries) return;
    const gb = this.guy.body, b = this.b, reach = C.giantBerryHitR + C.giantBerryPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.giantBerries) {
        if (m.got) continue;
        const my = this.giantBerryY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectGiantBerry(m, my, now);
      }
    }
    if (this.giantActive(now) && b && b.alive && !this.cleared) this.drawGiantAura(g, b, now);
    for (const m of this.giantBerries) if (!m.got) this.drawGiantBerry(g, m, now);
    this.giantSparkles = (this.giantSparkles || []).filter((p) => now - p.t0 < C.giantBerrySparkleMs);
    for (const p of this.giantSparkles) {
      const t = (now - p.t0) / Math.max(1, C.giantBerrySparkleMs);
      g.fillStyle(p.hue ? C.giantBerryCyan : C.giantBerryMagenta, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectGiantBerry(m, my, now) {
    m.got = true; this.giantPickups = (this.giantPickups || 0) + 1; this.giantUntil = now + C.giantBerryDurationMs;   // refreshes the timer
    this.msg = { text: C.giantBerryToastText, until: now + C.giantBerryToastMs };
    const n = Math.max(0, Math.round(C.giantBerrySparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.giantSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.giantBerryChime();
  }
  giantBerryChime() {   // 5.11.32: soft glowing cavern pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.giantBerryChimeHz;
    [[1, 0, 0.09], [1.25, 0.07, 0.11], [1.5, 0.14, 0.24]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.giantBerryVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawGiantAura(g, b, now) {   // 5.11.32: glowing bioluminescent aura ring around the giant balloon
    const t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.giantBerryPulseHz), R = C.radius * this.giantScale(now) + C.giantBerryAuraPad + 1.5 * p;
    g.lineStyle(C.giantBerryAuraWidth + 5, C.giantBerryMagenta, 0.16 + 0.1 * p).strokeCircle(b.x, b.y, R + 3);
    g.lineStyle(C.giantBerryAuraWidth, C.giantBerryCyan, 0.8).strokeCircle(b.x, b.y, R);
  }
  drawGiantBerry(g, m, now) {   // 5.11.32 reskin hook: Classic = plump glowing magenta berry with cyan leaf and soft bioluminescent halo; My World = painted crystal-grotto berry
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.giantBerryPulseHz + m.idx);
    const y0 = this.giantBerryY(m, now), x = m.x, body = my ? 0xe255c9 : C.giantBerryMagenta, leaf = my ? 0x7ff0f6 : C.giantBerryCyan;
    g.fillStyle(leaf, 0.12 + 0.1 * p).fillCircle(x, y0, 22 + 3 * p);
    g.fillStyle(body, 0.16 + 0.1 * p).fillCircle(x, y0, 15 + 2 * p);
    g.fillStyle(my ? 0x4a2444 : 0x5a1450, 0.95).fillCircle(x, y0 + 1, 11.5);
    g.fillStyle(body, 1).fillCircle(x - 3.5, y0 + 1.5, 8);
    g.fillStyle(body, 1).fillCircle(x + 3.5, y0 + 1.5, 8);
    g.fillStyle(body, 1).fillCircle(x, y0 + 3, 8);
    g.fillStyle(0xffb6f2, 0.8).fillCircle(x - 4.5, y0 - 1.5, 2.6);
    g.fillStyle(leaf, 1);   // cyan leaf
    g.fillTriangle(x, y0 - 6, x + 5, y0 - 13, x + 12, y0 - 12);
    g.fillTriangle(x, y0 - 6, x + 5, y0 - 13, x + 3, y0 - 8);
    g.fillStyle(0x3b7a2a, 1).fillRect(x - 1, y0 - 11, 2, 5);
    if (my) g.lineStyle(1.5, 0x4a2444, 0.6).strokeCircle(x, y0 + 1.5, 10.5);
    g.fillStyle(0xffffff, 0.45 + 0.45 * p);   // glint
    const sx = x + 11, sy = y0 - 10, L = 2.5 + 2 * p;
    g.fillRect(sx - L, sy - 0.7, L * 2, 1.4); g.fillRect(sx - 0.7, sy - L, 1.4, L * 2);
  }

  // 5.11.31 balloon tether orbs (Board 26 only): touching a bobbing brass-and-violet orb starts Tether for tetherOrbDurationMs,
  // which ties the balloon to him with a glowing elastic energy ribbon that pulls the balloon horizontally back toward him. An orb never pops the balloon.
  tetherActive(now) { return !!C.tetherOrbsOn && !!this.tetherOrbs && this.tetherOrbs.length > 0 && now < (this.tetherUntil || 0); }
  tetherOrbY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.tetherOrbBobHz + m.idx * 1.3) * C.tetherOrbBobPx; }
  resetTetherOrbs() { for (const m of this.tetherOrbs || []) m.got = false; this.tetherUntil = 0; this.tetherSparkles = []; }
  stepTetherOrbs(dt, now) {
    const g = this.tog; if (!g) return; g.clear();
    if (!this.tetherOrbs) return;
    const gb = this.guy.body, b = this.b, reach = C.tetherOrbHitR + C.tetherOrbPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.tetherOrbs) {
        if (m.got) continue;
        const my = this.tetherOrbY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectTetherOrb(m, my, now);
      }
    }
    if (this.tetherActive(now) && b && b.alive && !this.cleared) this.drawTetherRibbon(g, now);
    for (const m of this.tetherOrbs) if (!m.got) this.drawTetherOrb(g, m, now);
    this.tetherSparkles = (this.tetherSparkles || []).filter((p) => now - p.t0 < C.tetherOrbSparkleMs);
    for (const p of this.tetherSparkles) {
      const t = (now - p.t0) / Math.max(1, C.tetherOrbSparkleMs);
      g.fillStyle(p.hue ? C.tetherOrbBrass : C.tetherOrbViolet, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectTetherOrb(m, my, now) {
    m.got = true; this.tetherPickups = (this.tetherPickups || 0) + 1; this.tetherUntil = now + C.tetherOrbDurationMs;   // refreshes the timer
    this.msg = { text: C.tetherOrbToastText, until: now + C.tetherOrbToastMs };
    const n = Math.max(0, Math.round(C.tetherOrbSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.tetherSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.tetherOrbChime();
  }
  tetherOrbChime() {   // 5.11.31: bright clockwork pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.tetherOrbChimeHz;
    [[1, 0, 0.08], [1.5, 0.06, 0.1], [2, 0.12, 0.22]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.tetherOrbVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawTetherRibbon(g, now) {   // 5.11.31: glowing violet-gold elastic energy ribbon from his chest to the balloon knot
    const b = this.b, gb = this.guy.body, my = C.theme === 'myworld';
    const x0 = gb.center.x, y0 = gb.top + 26, x1 = b.x, y1 = b.y + C.radius + 6;
    const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + C.tetherRibbonSag * (1 - Math.min(1, Math.abs(x1 - x0) / Math.max(1, C.tetherOrbMaxDist)) * 0.7);
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; pts.push({ x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 }); }
    const pulse = 0.5 + 0.5 * Math.sin(now / 1000 * Math.PI * 2 * 2);
    g.lineStyle(C.tetherRibbonWidth + 5, C.tetherOrbViolet, 0.22 + 0.12 * pulse).strokePoints(pts, false);
    g.lineStyle(C.tetherRibbonWidth, my ? 0x9a5cf0 : C.tetherOrbViolet, 0.9).strokePoints(pts, false);
    g.lineStyle(Math.max(1, C.tetherRibbonWidth * 0.4), C.tetherOrbBrass, 0.95).strokePoints(pts, false);
  }
  drawTetherOrb(g, m, now) {   // 5.11.31 reskin hook: Classic = gleaming brass ring with a pulsing violet energy core; My World = painted clockwork tether jewel
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.tetherOrbPulseHz + m.idx);
    const brass = my ? 0xe0b050 : C.tetherOrbBrass, edge = my ? 0x6a4518 : 0x7a5416, violet = C.tetherOrbViolet;
    const y0 = this.tetherOrbY(m, now), x = m.x;
    g.fillStyle(violet, 0.14 + 0.12 * p).fillCircle(x, y0, 24 + 3 * p);
    g.lineStyle(5, edge, 0.95).strokeCircle(x, y0, 12);
    g.lineStyle(3.2, brass, 1).strokeCircle(x, y0, 12);
    g.fillStyle(violet, 0.95).fillCircle(x, y0, 6.5 + 1.2 * p);
    g.fillStyle(0xe6d4ff, 0.85).fillCircle(x - 2, y0 - 2, 2.2);
    g.fillStyle(brass, 1);   // small brass lugs on the ring
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) g.fillCircle(x + Math.cos(a) * 12, y0 + Math.sin(a) * 12, 2.4);
    g.fillStyle(0xffffff, 0.5 + 0.45 * p);   // glint
    const sx = x + 12, sy = y0 - 12, L = 3 + 2 * p;
    g.fillRect(sx - L, sy - 0.7, L * 2, 1.4); g.fillRect(sx - 0.7, sy - L, 1.4, L * 2);
  }

  // 5.11.30 walker-freeze crystals (Board 25 only): touching a bobbing shimmering crystal starts Freeze for freezeCrystalDurationMs,
  // which holds every walker in place and makes frozen walkers harmless to touch from the side. A crystal never pops the balloon.
  freezeActive(now) { return !!C.freezeCrystalsOn && !!this.freezeCrystals && this.freezeCrystals.length > 0 && now < (this.freezeUntil || 0); }
  freezeCrystalY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.freezeCrystalBobHz + m.idx * 1.3) * C.freezeCrystalBobPx; }
  resetFreezeCrystals() { for (const m of this.freezeCrystals || []) m.got = false; this.freezeUntil = 0; this.freezeSparkles = []; }
  stepFreezeCrystals(dt, now) {
    const g = this.fcg; if (!g) return; g.clear();
    if (!this.freezeCrystals) return;
    const gb = this.guy.body, b = this.b, reach = C.freezeCrystalHitR + C.freezeCrystalPickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.freezeCrystals) {
        if (m.got) continue;
        const my = this.freezeCrystalY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectFreezeCrystal(m, my, now);
      }
    }
    for (const m of this.freezeCrystals) if (!m.got) this.drawFreezeCrystal(g, m, now);
    this.freezeSparkles = (this.freezeSparkles || []).filter((p) => now - p.t0 < C.freezeCrystalSparkleMs);
    for (const p of this.freezeSparkles) {
      const t = (now - p.t0) / Math.max(1, C.freezeCrystalSparkleMs);
      g.fillStyle(p.hue ? 0xffffff : C.freezeCrystalColor, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.2 * (1 - t * 0.5));
    }
  }
  collectFreezeCrystal(m, my, now) {
    m.got = true; this.freezePickups = (this.freezePickups || 0) + 1; this.freezeUntil = now + C.freezeCrystalDurationMs;   // refreshes the timer
    this.msg = { text: C.freezeCrystalToastText, until: now + C.freezeCrystalToastMs };
    const n = Math.max(0, Math.round(C.freezeCrystalSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.freezeSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.freezeCrystalChime();
  }
  freezeCrystalChime() {   // 5.11.30: icy rising pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.freezeCrystalChimeHz;
    [[1, 0, 0.1], [1.25, 0.06, 0.12], [1.5, 0.12, 0.24]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.freezeCrystalVolume * 0.6), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawFreezeCrystal(g, m, now) {   // 5.11.30 reskin hook: Classic = faceted ice-cyan frost crystal with sparkle; My World = painted frosty citadel gem
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.freezeCrystalPulseHz + m.idx);
    const body = my ? 0x6fcfe6 : C.freezeCrystalColor, edge = my ? 0x2f6f86 : 0x1f7fa0, core = C.freezeCrystalCore;
    const y0 = this.freezeCrystalY(m, now), x = m.x;
    g.fillStyle(body, 0.12 + 0.12 * p).fillCircle(x, y0, 24 + 3 * p);
    const pts = [{ x: x, y: y0 - 16 }, { x: x + 9, y: y0 - 6 }, { x: x + 7, y: y0 + 11 }, { x: x - 7, y: y0 + 11 }, { x: x - 9, y: y0 - 6 }];
    g.fillStyle(body, 0.96).fillPoints(pts, true);
    g.lineStyle(my ? 2 : 1.5, edge, 0.95).strokePoints(pts, true);
    g.fillStyle(core, 0.85).fillPoints([{ x: x, y: y0 - 16 }, { x: x + 3, y: y0 - 5 }, { x: x, y: y0 + 11 }, { x: x - 3, y: y0 - 5 }], true);   // center facet
    g.lineStyle(1, edge, 0.6).lineBetween(x - 9, y0 - 6, x + 9, y0 - 6);
    g.fillStyle(0xffffff, 0.55 + 0.4 * p);   // sparkle
    const sx = x + 11, sy = y0 - 12, L = 3 + 2 * p;
    g.fillRect(sx - L, sy - 0.7, L * 2, 1.4); g.fillRect(sx - 0.7, sy - L, 1.4, L * 2);
  }

  // 5.11.29 power-tap gloves (Board 24 only): touching a bobbing glowing glove starts Power Tap for powerGloveDurationMs, which widens
  // his balloon-tap reach by powerGloveReachMul and adds extra upward lift by powerGloveLiftMul. A glove never pops the balloon.
  powerGloveActive(now) { return !!C.powerGlovesOn && !!this.powerGloves && this.powerGloves.length > 0 && now < (this.powerGloveUntil || 0); }
  powerGloveY(m, now) { return m.y + Math.sin(now / 1000 * Math.PI * 2 * C.powerGloveBobHz + m.idx * 1.3) * C.powerGloveBobPx; }
  resetPowerGloves() { for (const m of this.powerGloves || []) m.got = false; this.powerGloveUntil = 0; this.powerGloveSparkles = []; this.powerGloveBursts = []; }
  stepPowerGloves(dt, now) {
    const g = this.pgg; g.clear();
    if (!this.powerGloves) return;
    const gb = this.guy.body, b = this.b, reach = C.powerGloveHitR + C.powerGlovePickupR;
    if (!this.ending && !this.cleared) {
      for (const m of this.powerGloves) {
        if (m.got) continue;
        const my = this.powerGloveY(m, now);
        const dx = Math.max(gb.left - m.x, 0, m.x - gb.right), dy = Math.max(gb.top - my, 0, my - gb.bottom);
        const guyTouch = Math.hypot(dx, dy) <= reach;
        const balTouch = !!(b && b.alive) && Math.hypot(b.x - m.x, b.y - my) <= reach + C.radius * this.giantScale(now);
        if (guyTouch || balTouch) this.collectPowerGlove(m, my, now);
      }
    }
    for (const m of this.powerGloves) if (!m.got) this.drawPowerGlove(g, m, now);
    this.powerGloveSparkles = (this.powerGloveSparkles || []).filter((p) => now - p.t0 < C.powerGloveSparkleMs);
    for (const p of this.powerGloveSparkles) {
      const t = (now - p.t0) / Math.max(1, C.powerGloveSparkleMs);
      g.fillStyle(p.hue ? C.powerGloveGoldColor : C.powerGloveAuraColor, 1 - t).fillCircle(p.x + p.vx * t, p.y + p.vy * t + 30 * t * t, 3.4 * (1 - t * 0.5));
    }
    if (this.powerGloveActive(now) && this.pose && this.pose.hand && !this.cleared) {   // crisp emerald-gold aura ring around his two working hands
      const sx = this.pose.sx || 1, sy = this.pose.sy || 1, feet = gb.bottom;   // pose.hand is in body-local units; convert to world like drawKid does
      for (const sd of ['-1', '1']) { const hl = this.pose.hand[sd]; if (!hl) continue;
        const h = { x: gb.center.x + hl.x * sx, y: feet + (gb.top + hl.y - feet) * sy };
        const p = 0.5 + 0.5 * Math.sin(now / 1000 * Math.PI * 2 * C.powerGlovePulseHz);
        g.lineStyle(3, C.powerGloveAuraColor, 0.85).strokeCircle(h.x, h.y, 11 + p * 2);
        g.lineStyle(1.5, C.powerGloveGoldColor, 0.9).strokeCircle(h.x, h.y, 15 + p * 2);
      }
    }
    this.powerGloveBursts = (this.powerGloveBursts || []).filter((q) => now - q.t0 < C.powerGloveBurstMs);
    for (const q of this.powerGloveBursts) {
      const t = (now - q.t0) / Math.max(1, C.powerGloveBurstMs);
      g.lineStyle(3, C.powerGloveAuraColor, 1 - t).strokeCircle(q.x, q.y, C.radius + 4 + t * 26);
      g.lineStyle(2, C.powerGloveGoldColor, 1 - t).strokeCircle(q.x, q.y, C.radius + t * 16);
    }
  }
  collectPowerGlove(m, my, now) {
    m.got = true; this.powerGlovePickups = (this.powerGlovePickups || 0) + 1; this.powerGloveUntil = now + C.powerGloveDurationMs;   // refreshes the timer
    this.msg = { text: C.powerGloveToastText, until: now + C.powerGloveToastMs };
    const n = Math.max(0, Math.round(C.powerGloveSparkles));
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2, sp = 40 + (i % 3) * 22; this.powerGloveSparkles.push({ x: m.x, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 15, t0: now, hue: i % 2 }); }
    if (getSettings().sound !== false) this.powerGloveChime();
  }
  powerGloveChime() {   // 5.11.29: punchy rising pickup chime, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.powerGloveChimeHz;
    [[1, 0, 0.1], [1.5, 0.06, 0.12], [2, 0.12, 0.22]].forEach(([mm, d, len]) => {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f * mm, t + d);
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.powerGloveVolume * 0.4), t + d + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gg).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawPowerGlove(g, m, now) {   // 5.11.29 reskin hook: Classic = glowing emerald-gold gauntlet pair with subtle pulse; My World = painted jungle power glove
    const my = C.theme === 'myworld', t = now / 1000, p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * C.powerGlovePulseHz + m.idx);
    const body = my ? 0x2f8f4e : 0x1fbf6a, dark = my ? 0x257a40 : 0x159a55, line = my ? 0x2b4a2a : 0x0d5a30;
    const one = (x, y, flip) => {
      const tx = flip ? x - 8 : x + 8;
      g.fillStyle(dark, 0.98).fillCircle(tx, y + 2, 4.2);                                   // thumb
      g.lineStyle(1.4, line, 0.9).strokeCircle(tx, y + 2, 4.2);
      g.fillStyle(body, 0.98).fillRoundedRect(x - 6.5, y - 9, 13, 14, 6);                   // padded fist
      g.lineStyle(1.4, line, 0.9).strokeRoundedRect(x - 6.5, y - 9, 13, 14, 6);
      g.lineStyle(1.2, line, 0.55).lineBetween(x - 4, y - 3, x + 4, y - 3);                 // knuckle seam
      g.fillStyle(C.powerGloveGoldColor, 0.98).fillRoundedRect(x - 6, y + 4, 12, 6, 2);     // gold cuff
      g.lineStyle(1.4, line, 0.9).strokeRoundedRect(x - 6, y + 4, 12, 6, 2);
      g.fillStyle(0xffffff, 0.5 + 0.3 * p).fillCircle(x - 2.5, y - 5.5, 1.8);              // shine
    };
    const y0 = this.powerGloveY(m, now);
    g.fillStyle(C.powerGloveAuraColor, 0.08 + 0.1 * p).fillCircle(m.x, y0, 27 + 3 * p);
    g.fillStyle(C.powerGloveGoldColor, 0.1 + 0.1 * p).fillCircle(m.x, y0, 21 + 2 * p);
    one(m.x - 8.5, y0, true); one(m.x + 8.5, y0, false);
    if (!my) { g.lineStyle(1.5, C.powerGloveGoldColor, 0.35 + 0.3 * p).strokeCircle(m.x, y0, 23 + 2 * p); }
  }

  resetLowGravZones() {   // 5.11.22: reset low-gravity float zone tracking on restart / Play Again
    this.guyLowGravOn = -1; this.balloonLowGravOn = -1; this.lastLowGravChimeAt = -1e9;
  }
  lowGravAt(x, y) {   // 5.11.22: returns the low-gravity float zone containing (x, y), or null
    if (!C.lowGravZonesOn || !this.lowGravZones || !this.lowGravZones.length) return null;
    for (const z of this.lowGravZones) {
      if (x >= z.x && x <= z.x + z.w && y <= z.bottom + 4 && y >= z.bottom - z.h) return z;
    }
    return null;
  }
  lowGravChime(now) {   // 5.11.22: soft bubble-shimmer chime on entering a low-gravity float zone (throttled)
    if (now - (this.lastLowGravChimeAt || -1e9) < C.lowGravChimeCooldownMs) return;
    this.lastLowGravChimeAt = now;
    if (getSettings().sound === false) return;
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.lowGravChimeHz;
    [[1, 0, 0.14], [1.334, 0.06, 0.18]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * m, t + d);
      gn.gain.setValueAtTime(0.0001, t + d);
      gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.lowGravChimeVolume), t + d + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(gn).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  stepLowGravZones(dt, now) {   // 5.11.22: draw glowing low-gravity bubble float columns
    const g = this.lgg; g.clear();
    if (!C.lowGravZonesOn || !this.lowGravZones || !this.lowGravZones.length) return;
    for (const z of this.lowGravZones) this.drawLowGravZone(g, z, now);
  }
  drawLowGravZone(g, z, now) {   // 5.11.22 reskin hook: Classic = shimmering aquamarine underwater bubble column; My World = backyard soap-bubble cloud curtain
    const my = C.theme === 'myworld', t = now / 1000, topY = z.bottom - z.h, active = this.guyLowGravOn === z.idx || this.balloonLowGravOn === z.idx;
    if (!my) {
      g.fillStyle(0x40e0d0, active ? 0.18 : 0.13).fillRect(z.x, topY, z.w, z.h);
      g.fillStyle(0x9ffef4, active ? 0.13 : 0.08).fillRect(z.x + z.w * 0.18, topY, z.w * 0.64, z.h);
      for (let i = 0; i < 4; i++) {
        const lx = z.x + z.w * (0.16 + i * 0.22) + Math.sin(t * 2.2 + i * 1.4 + z.idx) * 3;
        g.lineStyle(1.4, 0xbefeff, 0.28 + 0.12 * Math.sin(t * 3 + i)).lineBetween(lx, topY + 8, lx, z.bottom - 6);
      }
      g.fillStyle(0x1f8a8c, 0.9).fillRoundedRect(z.x + 6, z.bottom - 6, z.w - 12, 6, 3);
      g.fillStyle(0x88fff6, 0.85).fillRect(z.x + 14, z.bottom - 5, z.w - 28, 2.5);
      const cnt = Math.max(4, Math.round(C.lowGravBubbleCount || 10));
      for (let i = 0; i < cnt; i++) {
        const prog = ((i / cnt) + (t * C.lowGravBubbleSpeed) / Math.max(60, z.h)) % 1;
        const bx = z.x + 14 + (((i * 37.3 + z.idx * 19) % Math.max(20, z.w - 28))) + Math.sin(t * 2.8 + i * 1.9) * 5;
        const by = z.bottom - 10 - prog * (z.h - 22);
        const br = 3.5 + (i % 4) * 1.4, alpha = Math.sin(prog * Math.PI) * 0.85;
        g.fillStyle(0xb6ffff, alpha * 0.28).fillCircle(bx, by, br);
        g.lineStyle(1.4, 0xdfffff, alpha).strokeCircle(bx, by, br);
        g.fillStyle(0xffffff, alpha).fillCircle(bx - br * 0.34, by - br * 0.34, Math.max(1, br * 0.28));
      }
    } else {
      const pastel = [0xffb8d9, 0xb8f3ff, 0xd8c2ff, 0xfff3b0, 0xb8ffd9];
      g.fillStyle(0xe0d4ff, active ? 0.16 : 0.11).fillRect(z.x, topY, z.w, z.h);
      g.fillStyle(0xffd6ec, active ? 0.12 : 0.08).fillRect(z.x + z.w * 0.15, topY, z.w * 0.7, z.h);
      for (let i = 0; i < 3; i++) {
        const lx = z.x + z.w * (0.22 + i * 0.28) + Math.sin(t * 1.8 + i * 2) * 4;
        g.lineStyle(1.3, pastel[i % pastel.length], 0.35).lineBetween(lx, topY + 12, lx, z.bottom - 6);
      }
      g.fillStyle(0x52a7e0, 0.92).fillRoundedRect(z.x + 8, z.bottom - 7, z.w - 16, 7, 3);
      g.fillStyle(0xffffff, 0.8).fillRect(z.x + 14, z.bottom - 6, z.w - 28, 2);
      const cnt = Math.max(4, Math.round(C.lowGravBubbleCount || 10));
      for (let i = 0; i < cnt; i++) {
        const prog = ((i / cnt) + (t * C.lowGravBubbleSpeed) / Math.max(60, z.h)) % 1;
        const bx = z.x + 14 + (((i * 41.1 + z.idx * 23) % Math.max(20, z.w - 28))) + Math.sin(t * 2.4 + i * 1.6) * 6;
        const by = z.bottom - 10 - prog * (z.h - 22);
        const br = 4.2 + (i % 4) * 1.6, alpha = Math.sin(prog * Math.PI) * 0.9;
        const col = pastel[(i + z.idx) % pastel.length];
        g.fillStyle(col, alpha * 0.24).fillCircle(bx, by, br);
        g.lineStyle(1.6, col, alpha).strokeCircle(bx, by, br);
        g.fillStyle(0xffffff, alpha).fillCircle(bx - br * 0.35, by - br * 0.35, Math.max(1.1, br * 0.3));
      }
    }
  }
  resetBoostRings() {   // 5.11.21: reset boost ring cooldowns, boost timers, trail and sparkles on restart / Play Again
    this.guyRingBoostUntil = 0; this.balloonRingBoostUntil = 0;
    this.ringSparkles = []; this.ringTrail = []; this.lastRingTrail = -1e9;
    for (const rg of this.boostRings || []) { rg.cooldownUntil = -1e9; rg.flashAt = -1e9; rg.uses = 0; }
  }
  ringChime() {   // 5.11.21: cheerful upward musical arpeggio chime on boost ring pass-through
    try {
      const ac = this.ac; if (!ac) return;
      const t = ac.currentTime;
      const ratios = [1, 1.2599, 1.4983, 2.0];
      for (let i = 0; i < ratios.length; i++) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(C.ringChimeHz * ratios[i], t + i * 0.045);
        g.gain.setValueAtTime(0.0001, t + i * 0.045);
        g.gain.linearRampToValueAtTime(C.ringVolume, t + i * 0.045 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.16);
        o.connect(g).connect(ac.destination); o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.17);
      }
    } catch (e) {}
  }
  spawnRingSparkles(x, y, dir, now) {   // 5.11.21: golden/jade sparkles (Classic) or confetti burst (My World)
    const palette = C.theme === 'myworld' ? [0xff5e7e, 0xffd166, 0x06d6a0, 0x4cc9f0, 0xb583ff] : [0xffe066, 0x52e5a8, 0xfff7c2, 0xffb347];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.35;
      const sp = 60 + Math.random() * 95;
      this.ringSparkles.push({ x, y, vx: Math.cos(a) * sp + dir * 40, vy: Math.sin(a) * sp - 28, t: now, c: palette[i % palette.length], conf: C.theme === 'myworld' });
    }
  }
  awardRingBonus(rg, now) {
    this.coinCount += C.ringBonusCoins;
    this.ringBonusTotal += C.ringBonusCoins;
    if (this.coinCount > (this.coinBest || 0)) {
      this.coinBest = this.coinCount;
      try { localStorage.setItem(BD.keys.coins, String(this.coinBest)); } catch (e) {}
    }
    this.msg = { text: '+' + C.ringBonusCoins + '!', until: now + C.ringPopupMs };
    rg.cooldownUntil = now + C.ringCooldownMs;
    rg.flashAt = now;
    rg.uses++;
    this.ringTriggers++;
    this.spawnRingSparkles(rg.x, rg.y, rg.dir, now);
    if (getSettings().sound !== false) this.ringChime();
  }
  stepBoostRings(dt, now) {
    const g = this.brg; g.clear();
    if (!C.ringsOn || !this.boostRings || !this.boostRings.length) return;
    const gb = this.guy.body, b = this.b;
    if (!this.ending && !this.cleared) {
      for (const rg of this.boostRings) {
        if (now < rg.cooldownUntil) continue;
        // 1. Balloon passing through boost ring (never pops!)
        if (b && b.alive && Math.hypot(b.x - rg.x, b.y - rg.y) < rg.r + C.radius * 0.72) {
          b.vx = rg.dir * C.ringBoostVx;
          b.vy = C.ringBoostVy;
          b.mode = 'rise'; b.t = 0; b.restOn = null; b.restConveyor = null; b.restIce = null;
          this.balloonRingBoostUntil = now + C.ringBoostMs;
          this.balloonRingBoostDir = rg.dir;
          this.ringBalloonTriggers++;
          this.awardRingBonus(rg, now);
          continue;
        }
        // 2. Guy jumping or running through boost ring
        if (Math.hypot(gb.center.x - rg.x, gb.center.y - rg.y) < rg.r + Math.max(gb.halfWidth, gb.halfHeight) * 0.85) {
          gb.setVelocity(rg.dir * C.ringBoostVx, C.ringBoostVy);
          this.hopping = false;
          this.guyRingBoostUntil = now + C.ringBoostMs;
          this.guyRingBoostDir = rg.dir;
          this.ringGuyTriggers++;
          this.awardRingBonus(rg, now);
        }
      }
    }
    if ((now < (this.guyRingBoostUntil || 0) || now < (this.balloonRingBoostUntil || 0)) && now - (this.lastRingTrail || -1e9) >= 35) {
      this.lastRingTrail = now;
      if (now < (this.guyRingBoostUntil || 0)) {
        this.ringTrail.push({ x: gb.center.x, y: gb.center.y, r: 10, t: now, c: C.theme === 'myworld' ? 0x4cc9f0 : 0x52e5a8 });
      }
      if (b && b.alive && now < (this.balloonRingBoostUntil || 0)) {
        this.ringTrail.push({ x: b.x, y: b.y, r: 11, t: now, c: C.theme === 'myworld' ? 0xffd166 : 0xffe066 });
      }
    }
    this.ringTrail = this.ringTrail.filter((tr) => now - tr.t < 280);
    for (const tr of this.ringTrail) {
      const a = 1 - (now - tr.t) / 280;
      g.fillStyle(tr.c, a * 0.42).fillCircle(tr.x, tr.y, tr.r * (0.45 + 0.55 * a));
    }
    for (const rg of this.boostRings) this.drawBoostRing(g, rg, now);
    this.ringSparkles = this.ringSparkles.filter((sp) => now - sp.t < 480);
    for (const sp of this.ringSparkles) {
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 120 * dt;
      const a = 1 - (now - sp.t) / 480;
      if (sp.conf) g.fillStyle(sp.c, a).fillRect(sp.x - 2.5, sp.y - 2, 5, 4);
      else g.fillStyle(sp.c, a).fillCircle(sp.x, sp.y, 2.8 * a + 0.8);
    }
  }
  drawBoostRing(g, rg, now) {   // 5.11.21 reskin hook: Classic = glowing gold-and-jade hoop with lantern tassels & animated chevrons; My World = colorful backyard hula-hoop / ribbon ring on a thin cord
    const { x, y, r, dir } = rg, t = now / 1000;
    const cooling = now < rg.cooldownUntil;
    const coolFrac = cooling ? Math.max(0, 1 - (rg.cooldownUntil - now) / Math.max(1, C.ringCooldownMs)) : 1;
    const flash = Math.max(0, 1 - (now - rg.flashAt) / C.ringFlashMs);
    const alpha = cooling ? 0.34 : 1;
    const bob = Math.sin(t * 2.6 + rg.idx * 1.3) * 3;
    const cy = y + bob;
    if (C.theme === 'myworld') {
      g.lineStyle(1.3, 0xd9d2c5, 0.72 * alpha).beginPath().moveTo(x, 0).lineTo(x, cy - r).strokePath();
      if (!cooling) g.fillStyle(0xffd166, 0.14 + flash * 0.28).fillCircle(x, cy, r + 6 + flash * 5);
      const segColors = [0xff5e7e, 0xffd166, 0x06d6a0, 0x4cc9f0];
      for (let i = 0; i < 4; i++) {
        const a0 = t * (cooling ? 0.4 : 1.8) + i * (Math.PI / 2);
        g.lineStyle(4.5, segColors[i], alpha).beginPath().arc(x, cy, r, a0, a0 + Math.PI / 2 + 0.04).strokePath();
      }
      g.lineStyle(1.4, 0xffffff, (0.7 + flash * 0.3) * alpha).strokeCircle(x, cy, r - 2.5);
      const rx = x - dir * (r + 1), ry = cy + 2;
      g.lineStyle(2.2, 0xff5e7e, 0.85 * alpha).beginPath().moveTo(rx, ry).lineTo(rx - dir * 11, ry + 7 + Math.sin(t * 6 + rg.idx) * 3).strokePath();
      g.lineStyle(2.2, 0x4cc9f0, 0.85 * alpha).beginPath().moveTo(rx, ry + 4).lineTo(rx - dir * 10, ry + 13 + Math.cos(t * 6 + rg.idx) * 3).strokePath();
      if (!cooling) {
        const shift = ((t * 24) % 10) - 5;
        for (let k = -1; k <= 0; k++) {
          const cx = x + dir * (k * 9 + shift * 0.6);
          g.lineStyle(2.4, 0xffffff, 0.92).beginPath().moveTo(cx - dir * 5, cy - 7).lineTo(cx + dir * 4, cy).lineTo(cx - dir * 5, cy + 7).strokePath();
        }
      } else {
        g.lineStyle(2.2, 0xffd166, 0.8).beginPath().arc(x, cy, r + 4, -Math.PI / 2, -Math.PI / 2 + coolFrac * Math.PI * 2).strokePath();
      }
      return;
    }
    if (!cooling) {
      g.fillStyle(0x52e5a8, 0.16 + flash * 0.24).fillCircle(x, cy, r + 8 + flash * 6);
      g.fillStyle(0xffe066, 0.14 + flash * 0.22).fillCircle(x, cy, r - 3);
    }
    g.lineStyle(5, 0x2ec486, alpha).strokeCircle(x, cy, r);
    g.lineStyle(2.4, 0xffd95a, alpha).strokeCircle(x, cy, r - 2.5);
    g.lineStyle(1.2, 0xfff8d6, (0.75 + flash * 0.25) * alpha).strokeCircle(x, cy, r + 2.5);
    g.lineStyle(1.6, 0xffd95a, 0.9 * alpha).beginPath().moveTo(x, cy + r).lineTo(x, cy + r + 5).strokePath();
    g.fillStyle(0xe84a36, 0.92 * alpha).fillCircle(x, cy + r + 7, 3.2);
    g.lineStyle(1.8, 0xe84a36, 0.85 * alpha).beginPath().moveTo(x, cy + r + 9).lineTo(x + Math.sin(t * 4 + rg.idx) * 2.5, cy + r + 18).strokePath();
    if (!cooling) {
      const shift = ((t * 26) % 10) - 5;
      for (let k = -1; k <= 0; k++) {
        const cx = x + dir * (k * 9 + shift * 0.6);
        g.lineStyle(2.5, 0xfff4b8, 0.95).beginPath().moveTo(cx - dir * 5, cy - 7).lineTo(cx + dir * 4, cy).lineTo(cx - dir * 5, cy + 7).strokePath();
      }
    } else {
      g.lineStyle(2.2, 0x52e5a8, 0.78).beginPath().arc(x, cy, r + 4, -Math.PI / 2, -Math.PI / 2 + coolFrac * Math.PI * 2).strokePath();
    }
  }
  stepHazards(now) {   // draw, and (only if hazardTripsGuy) trip him on touch
    const g = this.hg; g.clear();
    if (!this.hazards || !this.hazards.length) return;
    for (const h of this.hazards) this.drawHazard(g, h, now);
    if (C.hazardTripsGuy && !this.ending && !this.cleared && now >= (this.hazardTripUntil || 0)) {
      const gb = this.guy.body;
      if (this.hazards.some((h) => gb.right > h.x && gb.left < h.x + h.w && gb.bottom > h.y && gb.top < h.y + h.h)) { this.hazardTripUntil = now + 500; this.endRun(now, C.walkerTripText); }
    }
  }
  drawHazard(g, h, now) {   // 5.11.8 reskin hook: spikes (Classic) or a small potted cactus (My World); the hitbox stays the same
    const { x, w, top } = h, cx = h.cx, hh = h.h;
    if (this.hazardSkinNow() === 'cactus') {
      const pw = w * 0.62, ph = 9, potTop = top - ph;
      g.fillStyle(0xb5653a, 1).fillRect(cx - pw / 2, potTop, pw, ph);   // pot
      g.fillStyle(0x8e4a28, 1).fillRect(cx - pw / 2 - 2, potTop - 3, pw + 4, 4);   // rim
      g.fillStyle(0x3f8f3a, 1).fillRoundedRect(cx - 5, top - hh, 10, hh - ph - 1, 5);   // body
      g.fillRoundedRect(cx - 13, top - hh + 8, 6, 9, 3); g.fillRect(cx - 9, top - hh + 13, 6, 4);   // left arm
      g.fillRoundedRect(cx + 7, top - hh + 5, 6, 9, 3); g.fillRect(cx + 3, top - hh + 10, 6, 4);    // right arm
      g.lineStyle(1, 0xf4f0c8, 0.9);   // spines
      for (let k = 0; k < 3; k++) { const y = top - hh + 5 + k * 4; g.lineBetween(cx - 5, y, cx - 8, y - 1); g.lineBetween(cx + 5, y, cx + 8, y - 1); }
      return;
    }
    g.fillStyle(0x5b6168, 1).fillRect(x, top - 5, w, 5);   // metal base plate
    g.lineStyle(1, 0x2f3338, 1).strokeRect(x, top - 5, w, 5);
    const n = 4, sw = w / n;
    for (let k = 0; k < n; k++) {
      const x0 = x + k * sw;
      g.fillStyle(k % 2 ? 0xb9c0c7 : 0xd9dee3, 1).fillTriangle(x0, top - 5, x0 + sw / 2, top - hh, x0 + sw, top - 5);   // steel spikes
      g.fillStyle(0xc62828, 1).fillTriangle(x0 + sw / 2 - 2, top - hh + 6, x0 + sw / 2, top - hh, x0 + sw / 2 + 2, top - hh + 6);   // red tips
    }
  }
  pop(now, why = 'ground') {
    if (this.cleared) return;   // 5.11.5: the balloon never pops on the win screen
    if (why === 'ground' && this.b && this.b.alive) {   // 5.11.42: crystal frost shield absorbs one bare-ground hit, then is consumed
      if (now < (this.prismGraceUntil || 0)) { this.prismLiftOff(); return; }
      if (this.prismShieldActive(now)) { this.prismShieldSave(now); return; }
    }
    if (why !== 'pit' && this.shields && this.shields.length) {   // 5.11.24: a shielded balloon survives one bare-ground or hazard hit; grace ignores quick re-hits
      if (now < (this.shieldGraceUntil || 0)) { this.shieldLift(now); return; }
      if (this.balloonShield > 0) { this.shieldSave(now); return; }
    }
    const b = this.b; b.alive = false; this.misses++; this.pops.push({ x: b.x, y: b.y, t: now, c: 0xff6b6b, big: true });
    if (C.popRestarts) { this.endRun(now); return; }
    this.time.delayedCall(C.respawnMs, () => this.spawn());
  }
  endRun(now, text = 'Popped! Starting over') {   // 5.11.1: the run is over. Show the message, then reset him, the balloon and the camera to the start (run + 1)
    if (this.ending || this.cleared) return;   // 5.11.5: no restart during the win screen
    this.ending = true; this.b.alive = false;
    this.saveBest();
    const keptCoins = this.coins ? this.coins.map((c) => c.got) : [];   // 5.11.14
    this.msg = { text, until: now + C.popMsgMs };   // 5.11.4: a walker trip passes 'Tripped! Starting over'

    this.time.delayedCall(C.popMsgMs, () => {
      this.ending = false; this.msg = null; this.run = (this.run || 1) + 1; this.dist = 0;
      this.resetCoins();   // 5.11.3: every coin comes back, the run counter goes to 0 (best coins stay)
      this.resetWalkers(); this.stumbleUntil = 0;   // 5.11.4: every walker comes back to its start spot
      this.resetCrates();   // 5.11.7
      this.resetMovers();   // 5.11.9
      this.resetUpdrafts();   // 5.11.10
      this.resetSprings();   // 5.11.11
      this.resetCrumbles();   // 5.11.12
      this.resetWinds();   // 5.11.13
      this.resetConveyors();   // 5.11.16
      this.resetSwitches();   // 5.11.17
      this.resetIce();   // 5.11.18
      this.resetBumpers();   // 5.11.19
      this.resetPortals();   // 5.11.20
      this.resetBoostRings();   // 5.11.21
      this.resetLowGravZones();   // 5.11.22
      this.resetMagnets();   // 5.11.23: magnets come back and the active magnet timer clears
      this.resetShields();   // 5.11.24: shield orbs come back and any balloon shield / grace clears
      this.resetHourglasses();   // 5.11.25: hourglasses come back and any slow-motion clears
      this.resetFeathers();   // 5.11.26: feathers come back and any air jump clears
      this.resetDashBoots();   // 5.11.27: boots come back and any speed boost clears
      this.resetStarDoublers();   // 5.11.28: stars come back and any 2x coin timer clears
      this.resetPowerGloves();   // 5.11.29: gloves come back and any Power Tap clears
      this.resetFreezeCrystals();   // 5.11.30: crystals come back and any Freeze clears
      this.resetTetherOrbs();   // 5.11.31: orbs come back and any Tether clears
      this.resetGiantBerries();   // 5.11.32: berries come back and any Giant Balloon clears
      this.resetHoverHalos();   // 5.11.33: halos come back and any Hover clears
      this.appleBasketHeld = -1;   // 5.11.36
      this.resetMoonLanterns();   // 5.11.37: lanterns come back and any Moon Gravity clears
      this.resetMagicCarpets();   // 5.11.38
      this.resetTempleGongs();   // 5.11.39
      this.resetFireflyJars();   // 5.11.40
      this.resetPinwheels();   // 5.11.41
      this.resetPrismShards();   // 5.11.42
      this.resetTimeCogs();   // 5.11.43
      this.resetBuoyBells();   // 5.11.44
      this.resetAuroraRings();   // 5.11.45
      this.resetDustDevils();   // 5.11.46
      this.resetPearlClams();   // 5.11.47
      this.resetThermalKites();   // 5.11.48
      this.resetAnvilSprings();   // 5.11.49
      this.resetVineSlings();   // 5.11.50
      const cp = this.activeCheckpoint();   // 5.11.14: an active checkpoint moves the restart spot from the start to the post
      if (cp && C.checkpointKeepCoins) this.restoreCoins(keptCoins);
      this.resetKeysGates(cp);   // 5.11.15: reset gate and key (unless key was collected before the active checkpoint)
      this.guy.body.reset(cp ? cp.x : C.startX, G - GUY.height / 2); this.guy.body.setVelocity(0, 0);
      const cam = this.cameras.main; cam.stopFollow(); if (!cp) cam.setScroll(0, 0); cam.startFollow(this.guy, true, 0.15, 0.15);   // 5.11.14: from a checkpoint the camera glides over smoothly
      this.spawn();
      if (cp) { this.b.x = cp.x + C.checkpointStartOffset; this.cpRespawns++; }
      this.runStartAt = this.time.now; this.flagDrop = 0;   // 5.11.5: restart the clear-time clock
    });
  }
  // 5.11.5 flag and finish line
  loadWins() { try { const w = JSON.parse(localStorage.getItem(BD.keys.wins) || '{}'); this.clears = +w.clears || 0; this.bestClearMs = +w.bestMs || 0; } catch (e) { this.clears = 0; this.bestClearMs = 0; } }
  stepFlag(now) {
    if (!C.flagOn) { this.fg.clear(); return; }
    if (this.cleared) {
      this.flagDrop = Math.min(1, (now - this.clearAt) / Math.max(1, C.flagDropMs));
      this.drawFlag(this.fg, now);
      return;
    }
    if (!this.ending) {
      const gb = this.guy.body, pad = C.flagPoleW / 2 + C.flagReach;
      const hitX = gb.right >= FX - pad && gb.left <= FX + pad;
      const hitY = gb.bottom > G - C.flagPoleH && gb.top < G;
      if (hitX && hitY && (!C.flagRequireBalloon || (this.b && this.b.alive))) this.clearBoard(now);
    }
    this.drawFlag(this.fg, now);
  }
  clearBoard(now) {   // 5.11.5: touching the flag with the balloon up clears Board 1. The win screen stays until Play Again.
    if (this.cleared || this.ending) return;
    this.cleared = true; this.clearAt = now; this.flagDrop = 0;
    this.clearMs = Math.max(0, now - (this.runStartAt == null ? now : this.runStartAt));
    this.clearRun = this.run; this.guy.body.setVelocityX(0); this.hopping = false; this.steer.id = null;
    this.clears = (this.clears || 0) + 1;
    if (!this.bestClearMs || this.clearMs < this.bestClearMs) this.bestClearMs = this.clearMs;
    try { localStorage.setItem(BD.keys.wins, JSON.stringify({ clears: this.clears, bestMs: Math.round(this.bestClearMs) })); } catch (e) {}
    if (getSettings().sound !== false) this.flagFanfare();
    this.showWin();
  }
  fmtT(ms) { return (ms / 1000).toFixed(1) + 's'; }
  showWin() {
    let w = document.getElementById('win');
    if (!w) {
      w = document.createElement('div'); w.id = 'win';
      w.style.cssText = 'position:absolute;left:50%;top:10%;transform:translate(-50%,0);z-index:6;min-width:220px;padding:18px 22px;border-radius:16px;background:rgba(15,18,16,.9);border:2px solid #f2d36b;color:#eceae4;font:600 17px system-ui,sans-serif;text-align:center;line-height:1.5';
      w.innerHTML = '<div id="winTitle" style="font:800 26px system-ui,sans-serif;color:#f2d36b;margin-bottom:6px"></div><div id="winBody"></div><div id="winBtns" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px"><button type="button" id="winNext" style="display:none;padding:10px 18px;border-radius:10px;border:0;background:#7fd18b;color:#10200f;font:800 17px system-ui,sans-serif">Next Board</button><button type="button" id="winAgain" style="padding:10px 22px;border-radius:10px;border:0;background:#f2d36b;color:#1a1d1a;font:800 17px system-ui,sans-serif">Play Again</button><button type="button" id="winB1" style="display:none;padding:10px 18px;border-radius:10px;border:1px solid #f2d36b;background:#1a1d1a;color:#f2d36b;font:800 17px system-ui,sans-serif">Board 1</button></div><div style="font-size:12px;color:#9a9890;margin-top:6px">or tap, Space or Enter</div>';   // 5.11.6: Next Board (Board 1 win) and Board 1 (Board 2 win)
      document.getElementById('game').appendChild(w);
      w.querySelector('#winAgain').addEventListener('click', (e) => { e.stopPropagation(); this.playAgain(true); });
      w.querySelector('#winNext').addEventListener('click', (e) => { e.stopPropagation(); if (this.cleared && BD.n < BOARDS.length && boardUnlocked(BD.n + 1)) goBoard(BD.n + 1); });   // 5.11.9: next board, any board   // 5.11.6 (5.11.8: Board 2 -> Board 3)
      w.querySelector('#winB1').addEventListener('click', (e) => { e.stopPropagation(); if (this.cleared && BD.n >= 2) goBoard(1); });   // 5.11.6 (5.11.8: Board 3 too)
      w.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
      w.addEventListener('pointerup', (e) => { e.stopPropagation(); if (!['winAgain', 'winNext', 'winB1'].includes(e.target.id)) this.playAgain(); });   // 5.11.6: the board buttons handle their own tap
      this.input.on('pointerup', () => this.playAgain());
      this.input.keyboard.on('keydown', (e) => { if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) this.playAgain(); });
    }
    const firstB1 = BD.n === 1 && this.clears === 1;   // 5.11.6
    const firstB2 = BD.n === 2 && this.clears === 1;   // 5.11.8
    const firstB3 = BD.n === 3 && this.clears === 1;   // 5.11.9
    const firstB4 = BD.n === 4 && this.clears === 1;   // 5.11.10
    const firstB5 = BD.n === 5 && this.clears === 1;   // 5.11.11
    const firstB6 = BD.n === 6 && this.clears === 1;   // 5.11.12
    const firstB7 = BD.n === 7 && this.clears === 1;   // 5.11.13
    const firstB8 = BD.n === 8 && this.clears === 1;   // 5.11.14
    const firstB9 = BD.n === 9 && this.clears === 1;   // 5.11.15
    const firstB10 = BD.n === 10 && this.clears === 1;   // 5.11.16
    const firstB11 = BD.n === 11 && this.clears === 1;   // 5.11.17
    const firstB12 = BD.n === 12 && this.clears === 1;   // 5.11.18
    const firstB13 = BD.n === 13 && this.clears === 1;   // 5.11.19
    const firstB14 = BD.n === 14 && this.clears === 1;   // 5.11.20
    const firstB15 = BD.n === 15 && this.clears === 1;   // 5.11.21
    const firstB16 = BD.n === 16 && this.clears === 1;   // 5.11.22
    w.querySelector('#winTitle').textContent = BD.n === 45 ? C.board45ClearText : BD.n === 44 ? (this.clears === 1 ? C.board44UnlockClearText : C.board44ClearText) : BD.n === 43 ? (this.clears === 1 ? C.board43UnlockClearText : C.board43ClearText) : BD.n === 42 ? (this.clears === 1 ? C.board42UnlockClearText : C.board42ClearText) : BD.n === 41 ? (this.clears === 1 ? C.board41UnlockClearText : C.board41ClearText) : BD.n === 40 ? (this.clears === 1 ? C.board40UnlockClearText : C.board40ClearText) : BD.n === 39 ? (this.clears === 1 ? C.board39UnlockClearText : C.board39ClearText) : BD.n === 38 ? (this.clears === 1 ? C.board38UnlockClearText : C.board38ClearText) : BD.n === 37 ? (this.clears === 1 ? C.board37UnlockClearText : C.board37ClearText) : BD.n === 36 ? (this.clears === 1 ? C.board36UnlockClearText : C.board36ClearText) : BD.n === 35 ? (this.clears === 1 ? C.board35UnlockClearText : C.board35ClearText) : BD.n === 34 ? (this.clears === 1 ? C.board34UnlockClearText : C.board34ClearText) : BD.n === 33 ? (this.clears === 1 ? C.board33UnlockClearText : C.board33ClearText) : BD.n === 32 ? (this.clears === 1 ? C.board32UnlockClearText : C.board32ClearText) : BD.n === 31 ? (this.clears === 1 ? C.board31UnlockClearText : C.board31ClearText) : BD.n === 30 ? (this.clears === 1 ? C.board30UnlockClearText : C.board30ClearText) : BD.n === 29 ? (this.clears === 1 ? C.board29UnlockClearText : C.board29ClearText) : BD.n === 28 ? (this.clears === 1 ? C.board28UnlockClearText : C.board28ClearText) : BD.n === 27 ? (this.clears === 1 ? C.board27UnlockClearText : C.board27ClearText) : BD.n === 26 ? (this.clears === 1 ? C.board26UnlockClearText : C.board26ClearText) : BD.n === 25 ? (this.clears === 1 ? C.board25UnlockClearText : C.board25ClearText) : BD.n === 24 ? (this.clears === 1 ? C.board24UnlockClearText : C.board24ClearText) : BD.n === 23 ? (this.clears === 1 ? C.board23UnlockClearText : C.board23ClearText) : BD.n === 22 ? (this.clears === 1 ? C.board22UnlockClearText : C.board22ClearText) : BD.n === 21 ? (this.clears === 1 ? C.board21UnlockClearText : C.board21ClearText) : BD.n === 20 ? (this.clears === 1 ? C.board20UnlockClearText : C.board20ClearText) : BD.n === 19 ? (this.clears === 1 ? C.board19UnlockClearText : C.board19ClearText) : BD.n === 18 ? (this.clears === 1 ? C.board18UnlockClearText : C.board18ClearText) : BD.n === 17 ? (this.clears === 1 ? C.board17UnlockClearText : C.board17ClearText) : BD.n === 16 ? (firstB16 ? C.board16UnlockClearText : C.board16ClearText) : BD.n === 15 ? (firstB15 ? C.board15UnlockClearText : C.board15ClearText) : BD.n === 14 ? (firstB14 ? C.board14UnlockClearText : C.board14ClearText) : BD.n === 13 ? (firstB13 ? C.board13UnlockClearText : C.board13ClearText) : BD.n === 12 ? (firstB12 ? C.board12UnlockClearText : C.board12ClearText) : BD.n === 11 ? (firstB11 ? C.board11UnlockClearText : C.board11ClearText) : BD.n === 10 ? (firstB10 ? C.board10UnlockClearText : C.board10ClearText) : BD.n === 9 ? (firstB9 ? C.board9UnlockClearText : C.board9ClearText) : BD.n === 8 ? (firstB8 ? C.board8UnlockClearText : C.board8ClearText) : BD.n === 7 ? (firstB7 ? C.board7UnlockClearText : C.board7ClearText) : BD.n === 6 ? (firstB6 ? C.board6UnlockClearText : C.board6ClearText) : BD.n === 5 ? (firstB5 ? C.board5UnlockClearText : C.board5ClearText) : BD.n === 4 ? (firstB4 ? C.board4UnlockClearText : C.board4ClearText) : BD.n === 3 ? (firstB3 ? C.board3UnlockClearText : C.board3ClearText) : BD.n === 2 ? (firstB2 ? C.board2UnlockClearText : C.board2ClearText) : firstB1 ? C.board1UnlockClearText : C.flagClearText;
    w.querySelector('#winNext').style.display = BD.n < BOARDS.length && boardUnlocked(BD.n + 1) ? '' : 'none';   // 5.11.9
    w.querySelector('#winB1').style.display = BD.n >= 2 ? '' : 'none';
    updateSwitcher();
    w.querySelector('#winBody').innerHTML = `Run ${this.clearRun} · Time ${this.fmtT(this.clearMs)}` + (C.coinsOn ? `<br>Coins ${this.coinCount}/${this.coins.length}` : '') + `<br><span style="color:#9a9890">Clears ${this.clears} · Best ${this.bestClearMs ? this.fmtT(this.bestClearMs) : '-'}</span>`;
    w.style.display = 'block';
  }
  playAgain(force) {   // 5.11.5: fresh run from the win screen (run + 1): guy, balloon, coins, walkers, flag, timer and camera reset
    if (!this.cleared) return;
    const now = this.time.now;
    if (!force && now - this.clearAt < C.flagAgainDelayMs) return;
    this.cleared = false; this.flagDrop = 0; this.run = (this.run || 1) + 1; this.dist = 0; this.pops = [];
    const w = document.getElementById('win'); if (w) w.style.display = 'none';
    this.resetCoins(); this.resetWalkers(); this.stumbleUntil = 0;
    this.resetCrates();   // 5.11.7
    this.resetMovers();   // 5.11.9
    this.resetUpdrafts();   // 5.11.10
    this.resetSprings();   // 5.11.11
    this.resetCrumbles();   // 5.11.12
    this.resetWinds();   // 5.11.13
    this.resetConveyors();   // 5.11.16
    this.resetSwitches();   // 5.11.17
    this.resetIce();   // 5.11.18
    this.resetBumpers();   // 5.11.19
    this.bumperHits = 0; this.bumperBalloonHits = 0; this.bumperGuyHits = 0;
    this.resetPortals();   // 5.11.20
    this.portalWarps = 0; this.portalGuyWarps = 0; this.portalBalloonWarps = 0; this.portalToasts = 0;
    this.resetBoostRings();   // 5.11.21
    this.ringTriggers = 0; this.ringBalloonTriggers = 0; this.ringGuyTriggers = 0; this.ringBonusTotal = 0;
    this.resetLowGravZones();   // 5.11.22
    this.lowGravGuyEntries = 0; this.lowGravBalloonEntries = 0;
    this.resetMagnets();   // 5.11.23
    this.magnetPickups = 0; this.magnetPulled = 0;
    this.resetShields();   // 5.11.24
    this.shieldPickups = 0; this.shieldSaves = 0;
    this.resetHourglasses();   // 5.11.25
    this.hourglassPickups = 0;
    this.resetFeathers();   // 5.11.26
    this.featherPickups = 0; this.airJumps = 0;
    this.resetDashBoots();   // 5.11.27
    this.dashPickups = 0;
    this.resetStarDoublers();   // 5.11.28
    this.starPickups = 0;
    this.resetPowerGloves();   // 5.11.29
    this.powerGlovePickups = 0;
    this.resetFreezeCrystals();   // 5.11.30
    this.freezePickups = 0;
    this.resetTetherOrbs();   // 5.11.31
    this.tetherPickups = 0;
    this.resetGiantBerries();   // 5.11.32
    this.giantPickups = 0;
    this.resetHoverHalos();   // 5.11.33
    this.hoverPickups = 0;
    this.resetAppleBaskets();   // 5.11.36
    this.resetMoonLanterns();   // 5.11.37
    this.moonPickups = 0;
    this.resetMagicCarpets();   // 5.11.38
    this.resetTempleGongs();   // 5.11.39
    this.resetFireflyJars();   // 5.11.40
    this.resetPinwheels();   // 5.11.41
    this.resetPrismShards();   // 5.11.42
    this.resetTimeCogs();   // 5.11.43
    this.resetBuoyBells();   // 5.11.44
    this.resetAuroraRings();   // 5.11.45
    this.resetDustDevils();   // 5.11.46
    this.resetPearlClams();   // 5.11.47
    this.resetThermalKites();   // 5.11.48
    this.resetAnvilSprings();   // 5.11.49
    this.resetVineSlings();   // 5.11.50
    this.resetCheckpoints();   // 5.11.14: Play Again starts a fresh run from x 0 with the checkpoint unactivated
    this.resetKeysGates(null);   // 5.11.15: Play Again always resets both key and locked gate
    this.guy.body.reset(C.startX, G - GUY.height / 2); this.guy.body.setVelocity(0, 0);
    const cam = this.cameras.main; cam.stopFollow(); cam.setScroll(0, 0); cam.startFollow(this.guy, true, 0.15, 0.15);
    this.spawn(); this.runStartAt = this.time.now;
  }
  flagFanfare() {   // 5.11.5: short rising four-note fanfare, generated (no audio file)
    this.unlockAudio(); const ctx = this.actx; if (!ctx) return;
    const t = ctx.currentTime, f = C.flagFanfareHz;
    [[1, 0, 0.14], [1.25, 0.13, 0.14], [1.5, 0.26, 0.14], [2, 0.39, 0.5]].forEach(([m, d, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * m, t + d);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, C.flagVolume), t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + len + 0.02);
    });
  }
  drawFlag(g, now) {   // 5.11.5 reskin hook: flagSkin picks the look; the touch and clear stay the same
    g.clear();
    const x = FX, drop = this.flagDrop || 0;
    if (C.flagSkin === 'door') {   // front door (end of day): the door swings open on a clear
      const dw = Math.max(40, C.flagBannerW * 1.4), dh = C.flagPoleH * 0.62, top = G - dh;
      g.fillStyle(0x5a4a3a, 1).fillRect(x - dw / 2 - 6, top - 6, dw + 12, dh + 6);
      const open = 1 - drop * 0.75;
      g.fillStyle(drop > 0 ? 0x2a2018 : 0xb5763c, 1).fillRect(x - dw / 2, top, dw, dh);
      g.fillStyle(0xc98a4b, 1).fillRect(x - dw / 2, top, dw * open, dh);
      g.lineStyle(2, 0x6b4420, 1).strokeRect(x - dw / 2 + 6, top + 8, dw * open - 12, dh * 0.38);
      g.fillStyle(0xf2d36b, 1).fillCircle(x - dw / 2 + dw * open - 8, top + dh * 0.52, 3.5);
      return;
    }
    const top = G - C.flagPoleH, pw = C.flagPoleW;
    g.fillStyle(0x6b6f6b, 1).fillRect(x - pw * 1.6, G - 8, pw * 3.2, 8);   // base
    g.fillStyle(0xd9dde0, 1).fillRect(x - pw / 2, top, pw, C.flagPoleH - 4);
    g.lineStyle(1, 0x8a9096, 1).strokeRect(x - pw / 2, top, pw, C.flagPoleH - 4);
    g.fillStyle(0xf2c230, 1).fillCircle(x, top, pw * 1.6);   // cap
    // pennant banner to the right of the pole, waving; slides down the pole on a clear
    const bh = C.flagBannerH, bw = C.flagBannerW, y0 = top + 8 + drop * (C.flagPoleH - bh - 24);
    const wv = Math.sin(now / 1000 * Math.PI * 2 * C.flagWaveHz) * C.flagWavePx;
    const pts = [{ x: x + pw / 2, y: y0 }, { x: x + pw / 2 + bw, y: y0 + bh / 2 + wv }, { x: x + pw / 2, y: y0 + bh }];
    g.fillStyle(0xe53935, 1).fillPoints(pts, true);
    g.lineStyle(1.5, 0x8e1f1c, 1).strokePoints(pts, true);
  }
  saveBest() {
    const d = Math.round(Math.max(0, this.dist || 0));
    if (d > (this.best || 0)) { this.best = d; try { localStorage.setItem(BD.keys.best, String(d)); } catch (e) {} }
  }
  draw(now) {
    const gg = this.gg; gg.clear();
    const gb = this.guy.body, b = this.b;
    this.pose = drawKid(gg, gb, { now, phase: this.phase, swingAt: this.swingAt, handScale: 1, armsUp: !this.onGround(), sprint: false, facing: this.facing, moving: Math.abs(gb.velocity.x) > 8 && this.onGround(), aim: b && b.alive ? { x: b.x, y: b.y } : null });
    const g = this.bg; g.clear();
    if (b && b.alive) {   // the same balloon look as the game (string, knot, highlight)
      const x = b.x, y = b.y, r = C.radius * this.giantScale(now);   // 5.11.32: Giant Balloon draws the balloon bigger
      g.lineStyle(1.5, 0x9a9890, 0.8); g.beginPath(); g.moveTo(x, y + r + 7); g.lineTo(x - 3, y + r + 18); g.lineTo(x + 2, y + r + 30); g.strokePath();
      g.fillStyle(0xe53935, 1).fillTriangle(x, y + r - 2, x - 6, y + r + 8, x + 6, y + r + 8); g.fillCircle(x, y, r);
      g.fillStyle(0xffffff, 0.28).fillEllipse(x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.65);
    }
    this.drawCoins(now);
    const fx = this.fx; fx.clear();
    this.pops = this.pops.filter((p) => now - p.t < 350);
    for (const p of this.pops) { const k = (now - p.t) / 350; fx.lineStyle(3, p.c, 1 - k).strokeCircle(p.x, p.y, C.radius + k * (p.big ? 50 : 26)); }
    this.saveBest();
    document.getElementById('hud').innerHTML = (C.popRestarts ? `Run ${this.run} · Best ${this.best || 0}` : `Hits ${this.hits} · Misses ${this.misses}`) + (C.coinsOn ? ` · Coins ${this.coinCount}/${this.coins.length}` : '') + (this.hasKey ? ' 🔑' : '') + (this.magnetActive(now) ? ' ' + C.magnetBadgeIcon + Math.ceil((this.magnetUntil - now) / 1000) : '') + (this.balloonShield > 0 ? ' ' + C.shieldBadgeIcon : '') + (this.slowMoActive(now) ? ' ' + C.hourglassBadgeIcon + Math.ceil((this.slowMoUntil - now) / 1000) : '') + (this.featherActive(now) ? ' ' + C.featherBadgeIcon + Math.ceil((this.featherUntil - now) / 1000) : '') + (this.dashActive(now) ? ' ' + C.dashBadgeIcon + Math.ceil((this.dashUntil - now) / 1000) : '') + (this.starActive(now) ? ' ' + C.starBadgeIcon + Math.ceil((this.starUntil - now) / 1000) : '') + (this.powerGloveActive(now) ? ' ' + C.powerGloveBadgeIcon + Math.ceil((this.powerGloveUntil - now) / 1000) : '') + (this.freezeActive(now) ? ' ' + C.freezeBadgeHtml + Math.ceil((this.freezeUntil - now) / 1000) : '') + (this.tetherActive(now) ? ' ' + C.tetherBadgeHtml + Math.ceil((this.tetherUntil - now) / 1000) : '') + (this.giantActive(now) ? ' ' + C.giantBadgeHtml + Math.ceil((this.giantUntil - now) / 1000) : '') + (this.hoverActive(now) ? ' ' + C.hoverBadgeHtml + Math.ceil((this.hoverUntil - now) / 1000) : '') + (this.moonActive(now) ? ' ' + C.moonBadgeHtml + Math.ceil((this.moonUntil - now) / 1000) : '') + (this.fireflySwarmActive(now) ? ' ' + C.fireflyBadgeHtml + Math.ceil((this.fireflySwarmUntil - now) / 1000) : '') + (this.pinwheelTailwindActive(now) ? ' ' + C.pinwheelBadgeHtml + Math.ceil((this.pinwheelTailwindUntil - now) / 1000) : '') + (this.prismShieldActive(now) ? ' ' + C.prismBadgeHtml + Math.ceil((this.prismShieldUntil - now) / 1000) : '') + (this.timeCogSlowActive(now) ? ' ' + C.timeCogBadgeHtml + Math.ceil((this.timeCogSlowUntil - now) / 1000) : '') + (this.buoyBellMagnetActive(now) ? ' ' + C.buoyBellBadgeHtml + Math.ceil((this.buoyBellMagnetUntil - now) / 1000) : '') + (this.auroraTrailActive(now) ? ' ' + C.auroraBadgeHtml + Math.ceil((this.auroraTrailUntil - now) / 1000) : '') + (this.dustDevilJumpActive(now) ? ' ' + C.dustDevilBadgeHtml + Math.ceil((this.dustDevilJumpUntil - now) / 1000) : '') + (this.pearlBubbleActive(now) ? ' ' + C.pearlBubbleBadgeHtml + Math.ceil((this.pearlBubbleUntil - now) / 1000) : '') + (this.thermalGlideActive(now) ? ' ' + C.thermalKiteBadgeHtml + Math.ceil((this.thermalGlideUntil - now) / 1000) : '') + (this.anvilEmberActive(now) ? ' ' + C.anvilSpringBadgeHtml + Math.ceil((this.anvilEmberUntil - now) / 1000) : '') + (this.vineReachActive(now) ? ' ' + C.vineSlingBadgeHtml + Math.ceil((this.vineReachUntil - now) / 1000) : '');   // 5.11.23: compact magnet countdown badge; 5.11.24: shield badge; 5.11.25: slow-motion countdown badge; 5.11.26: air-jump countdown badge
    if (this.msg && this.msg.until && now >= this.msg.until) this.msg = null;
    let msg = document.getElementById('msg');
    if (!msg) { msg = document.createElement('div'); msg.id = 'msg'; msg.style.cssText = 'position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:4;padding:14px 22px;border-radius:14px;background:rgba(15,18,16,.85);border:2px solid #f2d36b;color:#f2d36b;font:700 22px system-ui,sans-serif;pointer-events:none'; document.getElementById('game').appendChild(msg); }
    msg.textContent = this.msg ? this.msg.text : ''; msg.style.display = this.msg ? 'block' : 'none';
  }
  autopilot() {   // test driver: run right, hop obstacles and pits, and (auto=1) tap the balloon back up when it gets low
    const gb = this.guy.body, x = gb.center.x, b = this.b, f = AUTO === 'back' ? -1 : 1;   // 5.11.1 test driver: auto=back walks left from the end wall
    let J = false;
    const wall = this.solidAt(x + 34 * f, gb.bottom - 6) || this.solidAt(x + 34 * f, gb.y + 10);
    const pit = (!this.solidAt(x + 40 * f, gb.bottom + 6) || !this.solidAt(x + 70 * f, gb.bottom + 6)) && this.onGround();
    if (wall || pit) J = true;
    if (AUTO === '1' && b && b.alive && b.vy > 0 && b.y > gb.y - 150 && Math.abs(b.x - x) < 60) J = true;
    if (this.autoHeld && !this.onGround()) J = gb.velocity.y < 0;   // hold to the top of the jump
    this.autoHeld = J || (!this.onGround() && this.autoHeld);
    if (this.onGround() && !J) this.autoHeld = false;
    const go = AUTO !== 'stand' && (f > 0 ? x < LW - 260 : x > C.startX + 20);
    return { L: go && f < 0, R: go && f > 0, J };
  }
}

// 5.11.6: board switcher in the top bar (5.11.8: adds Board 3). 5.11.9: one compact drop-down that scales to 100 boards (boardPickerStyle 'select').
const PICK_SELECT = C.boardPickerStyle !== 'buttons';
function updateSwitcher() {
  const pick = document.getElementById('boardPick'); if (!pick) return;
  pick.style.display = C.switcherOn ? 'flex' : 'none';
  if (PICK_SELECT) {
    const sel = document.getElementById('bdSel'); sel.innerHTML = '';
    for (const b of BOARDS) { const o = document.createElement('option'); o.value = String(b.n); const open = boardUnlocked(b.n); o.textContent = 'Board ' + b.n + (open ? '' : ' \uD83D\uDD12'); sel.appendChild(o); }
    sel.value = String(BD.n);
    return;
  }
  for (const n of [1, 2, 3]) {
    const b = document.getElementById('bd' + n), open = boardUnlocked(n);
    b.classList.toggle('on', BD.n === n); b.classList.toggle('locked', !open);
    b.textContent = open ? String(n) : n + '\uD83D\uDD12';
    b.setAttribute('aria-label', open ? 'Board ' + n : 'Board ' + n + ' locked');
  }
}
{
  const top = document.getElementById('top'), tb = document.getElementById('tuneBtn');
  const pick = document.createElement('div'); pick.id = 'boardPick';
  pick.style.cssText = 'display:flex;gap:3px;flex:0 0 auto';
  pick.innerHTML = PICK_SELECT ? '<select id="bdSel" aria-label="Board"></select>' : '<button type="button" id="bd1">1</button><button type="button" id="bd2">2</button><button type="button" id="bd3">3</button>';
  top.insertBefore(pick, tb);
  const st = document.createElement('style');
  st.textContent = '#top{gap:5px;padding-left:8px;padding-right:8px}#top a{white-space:nowrap}#tuneBtn{padding:6px 8px}#hud{font-size:14px}#boardPick button{border:1px solid #3a3e3a;background:#1a1d1a;color:#eceae4;border-radius:8px;padding:6px 4px;font:700 14px system-ui,sans-serif;min-width:26px;white-space:nowrap}#boardPick button.locked{font-size:12px;padding:6px 3px}#boardPick button.on{background:#f2d36b;color:#1a1d1a;border-color:#f2d36b}#boardPick button.locked{color:#8a8880}#boardPick select{border:1px solid #f2d36b;background:#1a1d1a;color:#f2d36b;border-radius:8px;padding:5px 2px;font:700 12px system-ui,sans-serif;width:82px;max-width:82px;white-space:nowrap}#top{gap:3px;padding-left:5px;padding-right:5px}#top a{font-size:12px}#tuneBtn{padding:5px 7px;font-size:12px}#hud{font-size:11.5px}@media (max-width:379px){#boardPick select{width:84px;max-width:84px;font-size:12px}#hud{font-size:12px}#top{gap:3px;padding-left:4px;padding-right:4px}#top a{font-size:12px}#tuneBtn{padding:6px 6px}}#hud{white-space:nowrap}#top{flex-wrap:nowrap}#lockHint{position:absolute;left:50%;top:14%;transform:translate(-50%,0);z-index:7;padding:10px 16px;border-radius:12px;background:rgba(15,18,16,.9);border:2px solid #f2d36b;color:#f2d36b;font:700 16px system-ui,sans-serif;pointer-events:none;white-space:nowrap;display:none}';
  document.head.appendChild(st);
  let hintT = null;
  window.__boardHint = (text) => {
    let h = document.getElementById('lockHint');
    if (!h) { h = document.createElement('div'); h.id = 'lockHint'; document.getElementById('game').appendChild(h); }
    h.textContent = text; h.style.display = 'block';
    clearTimeout(hintT); hintT = setTimeout(() => { h.style.display = 'none'; }, C.lockedHintMs);
  };
  if (PICK_SELECT) document.getElementById('bdSel').onchange = (e) => { const n = +e.target.value; if (!boardUnlocked(n)) { e.target.value = String(BD.n); window.__boardHint(lockText(n)); return; } if (BD.n !== n) goBoard(n); };
  for (const n of PICK_SELECT ? [] : [1, 2, 3]) document.getElementById('bd' + n).onclick = () => { if (!boardUnlocked(n)) { window.__boardHint(lockText(n)); return; } if (BD.n !== n) goBoard(n); };
  updateSwitcher();
  if (LOCKED_AT_LOAD) setTimeout(() => window.__boardHint(lockText(WANT_BOARD)), 300);
}

// tune panel
const tune = document.getElementById('tune');
function saveTune() { const s = { popRestarts: !!C.popRestarts, coinsOn: !!C.coinsOn, walkersOn: !!C.walkersOn, flagOn: !!C.flagOn }; for (const [kk] of TUNE) s[kk] = C[kk]; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
function buildTune() {
  tune.innerHTML = '';
  for (const [k, label, lo, hi, step] of TUNE) {
    const l = document.createElement('label'); l.innerHTML = `${label} <span></span><input type="range" min="${lo}" max="${hi}" step="${step}">`;
    const inp = l.querySelector('input'), sp = l.querySelector('span'); inp.value = C[k]; sp.textContent = C[k]; inp.dataset.k = k;
    inp.addEventListener('input', () => { C[k] = +inp.value; sp.textContent = inp.value; saveTune(); });
    tune.appendChild(l);
  }
  const tg = document.createElement('label'); tg.innerHTML = `Pop restarts the run <input type="checkbox" id="tPop" style="float:right">`;
  tg.querySelector('input').checked = !!C.popRestarts;
  tg.querySelector('input').addEventListener('change', (e) => { C.popRestarts = e.target.checked; saveTune(); });
  tune.appendChild(tg);
  const tc = document.createElement('label'); tc.innerHTML = `Coins <input type="checkbox" id="tCoins" style="float:right">`;   // 5.11.3
  tc.querySelector('input').checked = !!C.coinsOn;
  tc.querySelector('input').addEventListener('change', (e) => { C.coinsOn = e.target.checked; saveTune(); });
  tune.appendChild(tc);
  const tw = document.createElement('label'); tw.innerHTML = `Walkers <input type="checkbox" id="tWalkers" style="float:right">`;   // 5.11.4
  tw.querySelector('input').checked = !!C.walkersOn;
  tw.querySelector('input').addEventListener('change', (e) => { C.walkersOn = e.target.checked; saveTune(); });
  tune.appendChild(tw);
  const tf = document.createElement('label'); tf.innerHTML = `Flag <input type="checkbox" id="tFlag" style="float:right">`;   // 5.11.5
  tf.querySelector('input').checked = !!C.flagOn;
  tf.querySelector('input').addEventListener('change', (e) => { C.flagOn = e.target.checked; saveTune(); });
  tune.appendChild(tf);
  const tk = document.createElement('label'); tk.innerHTML = `Crates <input type="checkbox" id="tCrates" style="float:right">`;   // 5.11.7
  tk.querySelector('input').checked = !!C.cratesOn;
  tk.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('cratesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tk);
  const tz = document.createElement('label'); tz.innerHTML = `Hazards <input type="checkbox" id="tHazards" style="float:right">`;   // 5.11.8
  tz.querySelector('input').checked = !!C.hazardsOn;
  tz.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('hazardsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tz);
  const tm = document.createElement('label'); tm.innerHTML = `Movers <input type="checkbox" id="tMovers" style="float:right">`;   // 5.11.9
  tm.querySelector('input').checked = !!C.moversOn;
  tm.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('moversOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  const tu = document.createElement('label'); tu.innerHTML = 'Updrafts <input type="checkbox" id="tUpdrafts" style="float:right">';   // 5.11.10
  tu.querySelector('input').checked = !!C.updraftsOn;
  tu.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('updraftsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tu);
  const tsp = document.createElement('label'); tsp.innerHTML = 'Springs <input type="checkbox" id="tSprings" style="float:right">';   // 5.11.11
  tsp.querySelector('input').checked = !!C.springsOn;
  tsp.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('springsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tsp);
  const tcr = document.createElement('label'); tcr.innerHTML = 'Crumbles <input type="checkbox" id="tCrumbles" style="float:right">';   // 5.11.12
  tcr.querySelector('input').checked = !!C.crumblesOn;
  tcr.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('crumblesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tcr);
  const twn = document.createElement('label'); twn.innerHTML = 'Winds <input type="checkbox" id="tWinds" style="float:right">';   // 5.11.13
  twn.querySelector('input').checked = !!C.windsOn;
  twn.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('windsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(twn);
  const tcp = document.createElement('label'); tcp.innerHTML = 'Checkpoints <input type="checkbox" id="tCheckpoints" style="float:right">';   // 5.11.14
  tcp.querySelector('input').checked = !!C.checkpointsOn;
  tcp.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('checkpointsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tcp);
  const tky = document.createElement('label'); tky.innerHTML = 'Keys <input type="checkbox" id="tKeys" style="float:right">';   // 5.11.15
  tky.querySelector('input').checked = !!C.keysOn;
  tky.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('keysOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tky);
  const tcv = document.createElement('label'); tcv.innerHTML = 'Belts <input type="checkbox" id="tConveyors" style="float:right">';   // 5.11.16
  tcv.querySelector('input').checked = !!C.conveyorsOn;
  tcv.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('conveyorsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tcv);
  const tsw = document.createElement('label'); tsw.innerHTML = 'Switches <input type="checkbox" id="tSwitches" style="float:right">';   // 5.11.17
  tsw.querySelector('input').checked = !!C.switchesOn;
  tsw.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('switchesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tsw);
  const tic = document.createElement('label'); tic.innerHTML = 'Ice <input type="checkbox" id="tIce" style="float:right">';   // 5.11.18
  tic.querySelector('input').checked = !!C.iceOn;
  tic.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('iceOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tic);
  const tbm = document.createElement('label'); tbm.innerHTML = 'Bumpers <input type="checkbox" id="tBumpers" style="float:right">';   // 5.11.19
  tbm.querySelector('input').checked = !!C.bumpersOn;
  tbm.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('bumpersOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tbm);
  const tpt = document.createElement('label'); tpt.className = 'r'; tpt.style.justifyContent = 'flex-start'; tpt.style.gap = '6px';   // 5.11.20: teleport portals toggle
  tpt.innerHTML = '<input type="checkbox" style="width:auto"><span>Portals</span>';
  tpt.querySelector('input').checked = !!C.portalsOn;
  tpt.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('portalsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tpt);
  const trg = document.createElement('label'); trg.className = 'r'; trg.style.justifyContent = 'flex-start'; trg.style.gap = '6px';   // 5.11.21: floating boost rings toggle
  trg.innerHTML = '<input type="checkbox" style="width:auto"><span>Rings</span>';
  trg.querySelector('input').checked = !!C.ringsOn;
  trg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('ringsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(trg);
  const tlg = document.createElement('label'); tlg.className = 'r'; tlg.style.justifyContent = 'flex-start'; tlg.style.gap = '6px';   // 5.11.22: low-gravity float zones toggle
  tlg.innerHTML = '<input type="checkbox" style="width:auto"><span>Float Zones</span>';
  tlg.querySelector('input').checked = !!C.lowGravZonesOn;
  tlg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('lowGravZonesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tlg);
  const tmg = document.createElement('label'); tmg.className = 'r'; tmg.style.justifyContent = 'flex-start'; tmg.style.gap = '6px';   // 5.11.23: collectible coin magnets toggle
  tmg.innerHTML = '<input type="checkbox" style="width:auto"><span>Magnets</span>';
  tmg.querySelector('input').checked = !!C.magnetsOn;
  tmg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('magnetsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tmg);
  const tsh = document.createElement('label'); tsh.className = 'r'; tsh.style.justifyContent = 'flex-start'; tsh.style.gap = '6px';   // 5.11.24: balloon shield bubbles toggle
  tsh.innerHTML = '<input type="checkbox" style="width:auto"><span>Shields</span>';
  tsh.querySelector('input').checked = !!C.shieldsOn;
  tsh.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('shieldsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tsh);
  const thg = document.createElement('label'); thg.className = 'r'; thg.style.justifyContent = 'flex-start'; thg.style.gap = '6px';   // 5.11.25: time-slow hourglasses toggle
  thg.innerHTML = '<input type="checkbox" style="width:auto"><span>Slow-Mo</span>';
  thg.querySelector('input').checked = !!C.hourglassesOn;
  thg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('hourglassesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(thg);
  const tft = document.createElement('label'); tft.className = 'r'; tft.style.justifyContent = 'flex-start'; tft.style.gap = '6px';   // 5.11.26: double-jump feathers toggle
  tft.innerHTML = '<input type="checkbox" style="width:auto"><span>Double-Jump</span>';
  tft.querySelector('input').checked = !!C.feathersOn;
  tft.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('feathersOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tft);
  const tdb = document.createElement('label'); tdb.className = 'r'; tdb.style.justifyContent = 'flex-start'; tdb.style.gap = '6px';   // 5.11.27: speed-boost dash boots toggle
  tdb.innerHTML = '<input type="checkbox" style="width:auto"><span>Speed Boots</span>';
  tdb.querySelector('input').checked = !!C.dashBootsOn;
  tdb.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('dashBootsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tdb);
  const tsd = document.createElement('label'); tsd.className = 'r'; tsd.style.justifyContent = 'flex-start'; tsd.style.gap = '6px';   // 5.11.28: 2x coin-doubler stars toggle
  tsd.innerHTML = '<input type="checkbox" style="width:auto"><span>2x Coins</span>';
  tsd.querySelector('input').checked = !!C.starDoublersOn;
  tsd.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('starDoublersOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tsd);
  const tpg = document.createElement('label'); tpg.className = 'r'; tpg.style.justifyContent = 'flex-start'; tpg.style.gap = '6px';   // 5.11.29: power-tap gloves toggle
  tpg.innerHTML = '<input type="checkbox" style="width:auto"><span>Power Tap</span>';
  tpg.querySelector('input').checked = !!C.powerGlovesOn;
  tpg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('powerGlovesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tpg);
  const tfc = document.createElement('label'); tfc.className = 'r'; tfc.style.justifyContent = 'flex-start'; tfc.style.gap = '6px';   // 5.11.30: walker-freeze crystals toggle
  tfc.innerHTML = '<input type="checkbox" style="width:auto"><span>Freeze</span>';
  tfc.querySelector('input').checked = !!C.freezeCrystalsOn;
  tfc.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('freezeCrystalsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tfc);
  const tto = document.createElement('label'); tto.className = 'r'; tto.style.justifyContent = 'flex-start'; tto.style.gap = '6px';   // 5.11.31: balloon tether orbs toggle
  tto.innerHTML = '<input type="checkbox" style="width:auto"><span>Tether</span>';
  tto.querySelector('input').checked = !!C.tetherOrbsOn;
  tto.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('tetherOrbsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tto);
  const tgb = document.createElement('label'); tgb.className = 'r'; tgb.style.justifyContent = 'flex-start'; tgb.style.gap = '6px';   // 5.11.32: giant balloon berries toggle
  tgb.innerHTML = '<input type="checkbox" style="width:auto"><span>Giant</span>';
  tgb.querySelector('input').checked = !!C.giantBerriesOn;
  tgb.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('giantBerriesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tgb);
  const thh = document.createElement('label'); thh.className = 'r'; thh.style.justifyContent = 'flex-start'; thh.style.gap = '6px';   // 5.11.33: balloon hover halos toggle
  thh.innerHTML = '<input type="checkbox" style="width:auto"><span>Hover</span>';
  thh.querySelector('input').checked = !!C.hoverHalosOn;
  thh.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('hoverHalosOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(thh);
  const ttv = document.createElement('label'); ttv.className = 'r'; ttv.style.justifyContent = 'flex-start'; ttv.style.gap = '6px';   // 5.11.34: volcanic thermal vents toggle
  ttv.innerHTML = '<input type="checkbox" style="width:auto"><span>Thermal</span>';
  ttv.querySelector('input').checked = !!C.thermalVentsOn;
  ttv.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('thermalVentsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(ttv);
  const tcRing = document.createElement('label'); tcRing.className = 'r'; tcRing.style.justifyContent = 'flex-start'; tcRing.style.gap = '6px';   // 5.11.35: aerial coral current rings toggle
  tcRing.innerHTML = '<input type="checkbox" style="width:auto"><span>Current Rings</span>';
  tcRing.querySelector('input').checked = !!C.currentRingsOn;
  tcRing.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('currentRingsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tcRing);
  const tabk = document.createElement('label'); tabk.className = 'r'; tabk.style.justifyContent = 'flex-start'; tabk.style.gap = '6px';   // 5.11.36: cradle-and-toss apple baskets toggle
  tabk.innerHTML = '<input type="checkbox" style="width:auto"><span>Apple Baskets</span>';
  tabk.querySelector('input').checked = !!C.appleBasketsOn;
  tabk.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('appleBasketsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tabk);
  const tml = document.createElement('label'); tml.className = 'r'; tml.style.justifyContent = 'flex-start'; tml.style.gap = '6px';   // 5.11.37: moon-gravity lanterns toggle
  tml.innerHTML = '<input type="checkbox" style="width:auto"><span>Moon Lanterns</span>';
  tml.querySelector('input').checked = !!C.moonLanternsOn;
  tml.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('moonLanternsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tml);
  const tmc = document.createElement('label'); tmc.className = 'r'; tmc.style.justifyContent = 'flex-start'; tmc.style.gap = '6px';   // 5.11.38: hovering oasis carpets toggle
  tmc.innerHTML = '<input type="checkbox" style="width:auto"><span>Oasis Carpets</span>';
  tmc.querySelector('input').checked = !!C.magicCarpetsOn;
  tmc.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('magicCarpetsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tmc);
  const ttg = document.createElement('label'); ttg.className = 'r'; ttg.style.justifyContent = 'flex-start'; ttg.style.gap = '6px';   // 5.11.39: temple wind-chime gongs toggle
  ttg.innerHTML = '<input type="checkbox" style="width:auto"><span>Temple Gongs</span>';
  ttg.querySelector('input').checked = !!C.templeGongsOn;
  ttg.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('templeGongsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(ttg);
  const tfj = document.createElement('label'); tfj.className = 'r'; tfj.style.justifyContent = 'flex-start'; tfj.style.gap = '6px';   // 5.11.40: firefly lantern jars toggle
  tfj.innerHTML = '<input type="checkbox" style="width:auto"><span>Firefly Jars</span>';
  tfj.querySelector('input').checked = !!C.fireflyJarsOn;
  tfj.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('fireflyJarsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tfj);
  const tpw = document.createElement('label'); tpw.className = 'r'; tpw.style.justifyContent = 'flex-start'; tpw.style.gap = '6px';   // 5.11.41: windmill breeze pinwheels toggle
  tpw.innerHTML = '<input type="checkbox" style="width:auto"><span>Pinwheels</span>';
  tpw.querySelector('input').checked = !!C.pinwheelsOn;
  tpw.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('pinwheelsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tpw);
  const tps = document.createElement('label'); tps.className = 'r'; tps.style.justifyContent = 'flex-start'; tps.style.gap = '6px';   // 5.11.42: crystal prism shards toggle
  tps.innerHTML = '<input type="checkbox" style="width:auto"><span>Prism Shards</span>';
  tps.querySelector('input').checked = !!C.prismShardsOn;
  tps.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('prismShardsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tps);
  const ttc = document.createElement('label'); ttc.className = 'r'; ttc.style.justifyContent = 'flex-start'; ttc.style.gap = '6px';   // 5.11.43: clockwork time cogs toggle
  ttc.innerHTML = '<input type="checkbox" style="width:auto"><span>Time Cogs</span>';
  ttc.querySelector('input').checked = !!C.timeCogsOn;
  ttc.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('timeCogsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(ttc);
  const tbb = document.createElement('label'); tbb.className = 'r'; tbb.style.justifyContent = 'flex-start'; tbb.style.gap = '6px';   // 5.11.44: harbor buoy bells toggle
  tbb.innerHTML = '<input type="checkbox" style="width:auto"><span>Buoy Bells</span>';
  tbb.querySelector('input').checked = !!C.buoyBellsOn;
  tbb.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('buoyBellsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tbb);
  const tar = document.createElement('label'); tar.className = 'r'; tar.style.justifyContent = 'flex-start'; tar.style.gap = '6px';   // 5.11.45: aurora star rings toggle
  tar.innerHTML = '<input type="checkbox" style="width:auto"><span>Aurora Rings</span>';
  tar.querySelector('input').checked = !!C.auroraRingsOn;
  tar.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('auroraRingsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tar);
  const tdd = document.createElement('label'); tdd.className = 'r'; tdd.style.justifyContent = 'flex-start'; tdd.style.gap = '6px';   // 5.11.46: canyon dust devils toggle
  tdd.innerHTML = '<input type="checkbox" style="width:auto"><span>Dust Devils</span>';
  tdd.querySelector('input').checked = !!C.dustDevilsOn;
  tdd.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('dustDevilsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tdd);
  const tpc = document.createElement('label'); tpc.className = 'r'; tpc.style.justifyContent = 'flex-start'; tpc.style.gap = '6px';   // 5.11.47: abyssal pearl clams toggle
  tpc.innerHTML = '<input type="checkbox" style="width:auto"><span>Pearl Clams</span>';
  tpc.querySelector('input').checked = !!C.pearlClamsOn;
  tpc.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('pearlClamsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tpc);
  const ttk = document.createElement('label'); ttk.className = 'r'; ttk.style.justifyContent = 'flex-start'; ttk.style.gap = '6px';   // 5.11.48: alpine thermal kites toggle
  ttk.innerHTML = '<input type="checkbox" style="width:auto"><span>Thermal Kites</span>';
  ttk.querySelector('input').checked = !!C.thermalKitesOn;
  ttk.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('thermalKitesOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(ttk);
  const tav = document.createElement('label'); tav.className = 'r'; tav.style.justifyContent = 'flex-start'; tav.style.gap = '6px';   // 5.11.49: forge anvil springs toggle
  tav.innerHTML = '<input type="checkbox" style="width:auto"><span>Anvil Springs</span>';
  tav.querySelector('input').checked = !!C.anvilSpringsOn;
  tav.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('anvilSpringsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tav);
  const tvs = document.createElement('label'); tvs.className = 'r'; tvs.style.justifyContent = 'flex-start'; tvs.style.gap = '6px';   // 5.11.50: canopy vine slings toggle
  tvs.innerHTML = '<input type="checkbox" style="width:auto"><span>Vine Slings</span>';
  tvs.querySelector('input').checked = !!C.vineSlingsOn;
  tvs.querySelector('input').addEventListener('change', (e) => { const q = new URLSearchParams(location.search); q.set('vineSlingsOn', e.target.checked ? '1' : '0'); location.search = '?' + q.toString(); });
  tune.appendChild(tvs);
  tune.appendChild(tm);
  const th = document.createElement('div'); th.className = 'row'; th.style.margin = '0 0 8px';   // 5.11.7: one-tap theme toggle
  th.innerHTML = '<button type="button" id="tTheme"></button>';
  const tb2 = th.querySelector('#tTheme');
  const showTheme = () => { tb2.textContent = 'Theme: ' + (C.theme === 'myworld' ? 'My World' : 'Classic') + ' (tap to switch)'; tb2.dataset.theme = C.theme; };
  showTheme();
  tb2.onclick = () => {
    C.theme = C.theme === 'myworld' ? 'classic' : 'myworld';
    try { localStorage.setItem(THEME_KEY, C.theme); } catch (e) {}
    const q = new URLSearchParams(location.search); q.delete('theme');   // the saved choice wins from here
    location.search = q.toString() ? '?' + q.toString() : '';
  };
  tune.appendChild(th);
  const row = document.createElement('div'); row.className = 'row';
  row.innerHTML = '<button type="button" id="tReset">Reset</button><button type="button" id="tClose">Close</button>';
  tune.appendChild(row);
  row.querySelector('#tReset').onclick = () => { for (const [k] of TUNE) C[k] = DEF[k]; try { localStorage.removeItem(KEY); } catch (e) {} buildTune(); };
  row.querySelector('#tClose').onclick = () => tune.classList.remove('open');
}
buildTune();
document.getElementById('tuneBtn').onclick = () => tune.classList.toggle('open');

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#0f1210',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
  input: { activePointers: 3 }, scene: [Board1],
});
window.__board1 = {
  game, cfg: C, solids: SOLIDS, boards: BOARDS, board: BD.n, unlocked: () => board2Unlocked(), unlocked3: () => board3Unlocked(), unlocked4: () => board4Unlocked(),
  state() { const s = game.scene.getScene('board1'); if (!s || !s.guy) return { frames: 0 }; const b = s.b; return { frames: s.frames, x: s.guy.body.center.x, y: s.guy.body.bottom, hits: s.hits, misses: s.misses, pitFalls: s.pitFalls, run: s.run, best: s.best, ending: !!s.ending, msg: s.msg ? s.msg.text : null, cam: s.cameras.main.scrollX, balloonVx: b ? b.vx : null, balloon: b ? { x: b.x, y: b.y, vy: b.vy, mode: b.mode, alive: b.alive } : null, view: s.view(), coins: s.coins ? { count: s.coinCount, total: s.coins.length, left: s.coins.filter((c) => !c.got).length, best: s.coinBest, list: s.coins.map((c) => [c.x, c.y, c.got ? 1 : 0]) } : null, hud: document.getElementById('hud').textContent, walkers: s.walkers ? { on: !!C.walkersOn, skin: C.walkerSkin, stomps: s.stomps || 0, trips: s.trips || 0, list: s.walkers.map((w) => [Math.round(w.x), w.dir, w.state]) } : null, guyVy: s.guy.body.velocity.y, flag: { on: !!C.flagOn, x: FX, skin: C.flagSkin, drop: s.flagDrop || 0 }, board: BD.n, unlocked: board2Unlocked(), unlocked3: board3Unlocked(), hazards: s.hazards ? { on: !!C.hazardsOn, skin: s.hazardSkinNow(), list: s.hazards.map((h) => [h.cx, h.top]) } : null, theme: C.theme, skins: { coin: C.coinSkin, walker: C.walkerSkin, flag: C.flagSkin }, crates: s.crates ? { on: !!C.cratesOn, list: s.crates.map((c) => [Math.round(c.x * 10) / 10, c.startX]) } : null, movers: s.movers ? { on: !!C.moversOn, t: Math.round(s.moverT * 1000) / 1000, ride: s.rideOn ? s.movers.indexOf(s.rideOn) : -1, list: s.movers.map((m) => [m.d.kind, Math.round(m.rect[0] * 10) / 10, Math.round(m.rect[1] * 10) / 10, m.w, m.h]) } : null, unlocked4: board4Unlocked(), unlocked5: boardUnlocked(5), updrafts: s.updrafts ? { on: !!C.updraftsOn, t: Math.round(s.updraftT * 1000) / 1000, active: s.updraftOn, list: s.updrafts.map((u) => u.x) } : null, springs: s.springs ? { on: !!C.springsOn, guyLaunches: s.springGuyLaunches || 0, balloonBounces: s.springBalloonBounces || 0, list: s.springs.map((sp) => [sp.x, sp.top, Math.max(0, Math.round(1 - (s.time.now - sp.bounceAt) / Math.max(1, C.springBounceMs)) * 100) / 100]) } : null, crumbles: s.crumbles ? { on: !!C.crumblesOn, drops: s.crumbleDrops || 0, list: s.crumbles.map((c) => [c.rect[0], c.rect[1], c.state, Math.round(s.time.now - c.at), !!c.go.body.enable]) } : null, unlocked6: boardUnlocked(6), winds: s.winds ? { on: !!C.windsOn, t: Math.round(s.windT * 1000) / 1000, active: s.windOn, list: s.winds.map((z) => [z.x, z.w, z.dir]) } : null, unlocked7: boardUnlocked(7), checkpoints: s.checkpoints ? { on: !!C.checkpointsOn, active: s.cpActive, activations: s.cpActivations || 0, respawns: s.cpRespawns || 0, keepCoins: !!C.checkpointKeepCoins, list: s.checkpoints.map((c) => [c.x, !!c.active]) } : null, coinsGot: s.coins ? s.coins.filter((c) => c.got).length : null, balloonAlive: !!(s.b && s.b.alive), keys: s.keyItems ? { on: !!C.keysOn, hasKey: !!s.hasKey, pickups: s.keyPickups || 0, keepAtCheckpoint: !!C.keyKeepAtCheckpoint, list: s.keyItems.map((k) => [k.x, k.y, !!k.got]) } : null, gates: s.gates ? { on: !!C.keysOn, opens: s.gateOpens || 0, blockedToasts: s.gateBlockedToasts || 0, list: s.gates.map((gt) => [gt.x, !!gt.open, !!gt.go.body.enable]) } : null, conveyors: s.conveyors ? { on: !!C.conveyorsOn, active: s.conveyorOn, t: Math.round(s.conveyorT * 1000) / 1000, list: s.conveyors.map((cv) => [cv.x, cv.y, cv.w, cv.dir, cv.speed]) } : null, switches: s.switches ? { on: !!C.switchesOn, activations: s.switchActivations || 0, list: s.switches.map((sw) => [sw.sx, sw.sy, sw.bx, sw.by, sw.bw, !!sw.open, !!sw.pressed, sw.open ? Math.max(0, Math.round(sw.openUntil - s.time.now)) : 0, !!sw.go.body.enable]) } : null, unlocked8: boardUnlocked(8), unlocked9: boardUnlocked(9), unlocked10: boardUnlocked(10), ice: s.icePatches ? { on: !!C.iceOn, active: s.iceOn, sparkles: (s.iceSparkles || []).length, list: s.icePatches.map((ic) => [ic.x, ic.y, ic.w]) } : null, guyVx: s.guy.body.velocity.x, unlocked11: boardUnlocked(11), unlocked12: boardUnlocked(12), unlocked13: boardUnlocked(13), unlocked14: boardUnlocked(14), unlocked15: boardUnlocked(15), unlocked16: boardUnlocked(16), unlocked17: boardUnlocked(17), guyVy: s.guy.body.velocity.y, lowGrav: s.lowGravZones ? { on: !!C.lowGravZonesOn, guyIn: s.guyLowGravOn, balloonIn: s.balloonLowGravOn, guyEntries: s.lowGravGuyEntries || 0, balloonEntries: s.lowGravBalloonEntries || 0, list: s.lowGravZones.map((z) => [z.x, z.w, z.bottom, z.h]) } : null, bumpers: s.bumpers ? { on: !!C.bumpersOn, hits: s.bumperHits || 0, balloonHits: s.bumperBalloonHits || 0, guyHits: s.bumperGuyHits || 0, list: s.bumpers.map((bm) => [bm.x, bm.y, bm.r, bm.hits, bm.hitAt > 0 ? Math.max(0, Math.round(C.bumperPulseMs - (s.time.now - bm.hitAt))) : 0]) } : null, portals: s.portals ? { on: !!C.portalsOn, warps: s.portalWarps || 0, guyWarps: s.portalGuyWarps || 0, balloonWarps: s.portalBalloonWarps || 0, toasts: s.portalToasts || 0, guyCooldownMs: Math.max(0, Math.round((s.guyPortalUntil || 0) - s.time.now)), balloonCooldownMs: Math.max(0, Math.round((s.balloonPortalUntil || 0) - s.time.now)), list: s.portals.map((pt) => [pt.x, pt.y, pt.r, pt.pair, pt.mate, pt.uses]) } : null, boostRings: s.boostRings ? { on: !!C.ringsOn, triggers: s.ringTriggers || 0, balloonTriggers: s.ringBalloonTriggers || 0, guyTriggers: s.ringGuyTriggers || 0, bonusCoins: s.ringBonusTotal || 0, guyBoostMs: Math.max(0, Math.round((s.guyRingBoostUntil || 0) - s.time.now)), balloonBoostMs: Math.max(0, Math.round((s.balloonRingBoostUntil || 0) - s.time.now)), list: s.boostRings.map((rg) => [rg.x, rg.y, rg.r, rg.dir, rg.uses, Math.max(0, Math.round(rg.cooldownUntil - s.time.now))]) } : null, unlocked18: boardUnlocked(18), unlocked19: boardUnlocked(19), unlocked20: boardUnlocked(20), unlocked21: boardUnlocked(21), unlocked22: boardUnlocked(22), unlocked23: boardUnlocked(23), unlocked24: boardUnlocked(24), unlocked25: boardUnlocked(25), unlocked26: boardUnlocked(26), unlocked27: boardUnlocked(27), unlocked28: boardUnlocked(28), tetherOrbs: s.tetherOrbs ? { on: !!C.tetherOrbsOn, active: s.tetherActive(s.time.now), leftMs: Math.max(0, Math.round((s.tetherUntil || 0) - s.time.now)), pickups: s.tetherPickups || 0, list: s.tetherOrbs.map((m) => [m.x, m.y, !!m.got]), balloon: s.b ? [Math.round(s.b.x * 10) / 10, Math.round(s.b.y * 10) / 10, Math.round(s.b.vx * 10) / 10, !!s.b.alive] : null } : null, freezeCrystals: s.freezeCrystals ? { on: !!C.freezeCrystalsOn, active: s.freezeActive(s.time.now), leftMs: Math.max(0, Math.round((s.freezeUntil || 0) - s.time.now)), pickups: s.freezePickups || 0, list: s.freezeCrystals.map((m) => [m.x, m.y, !!m.got]), walkers: (s.walkers || []).map((w) => [Math.round(w.x * 10) / 10, w.state]) } : null, powerGloves: s.powerGloves ? { on: !!C.powerGlovesOn, active: s.powerGloveActive(s.time.now), leftMs: Math.max(0, Math.round((s.powerGloveUntil || 0) - s.time.now)), pickups: s.powerGlovePickups || 0, reachMul: s.powerGloveActive(s.time.now) ? C.powerGloveReachMul : 1, liftMul: s.powerGloveActive(s.time.now) ? C.powerGloveLiftMul : 1, list: s.powerGloves.map((m) => [m.x, m.y, !!m.got]) } : null, starDoublers: s.starDoublers ? { on: !!C.starDoublersOn, active: s.starActive(s.time.now), leftMs: Math.max(0, Math.round((s.starUntil || 0) - s.time.now)), pickups: s.starPickups || 0, mul: s.starActive(s.time.now) ? C.starCoinMul : 1, list: s.starDoublers.map((m) => [m.x, m.y, !!m.got]) } : null, dashBoots: s.dashBoots ? { on: !!C.dashBootsOn, active: s.dashActive(s.time.now), leftMs: Math.max(0, Math.round((s.dashUntil || 0) - s.time.now)), pickups: s.dashPickups || 0, list: s.dashBoots.map((m) => [m.x, m.y, !!m.got]) } : null, feathers: s.feathers ? { on: !!C.feathersOn, active: s.featherActive(s.time.now), leftMs: Math.max(0, Math.round((s.featherUntil || 0) - s.time.now)), airUsed: !!s.airJumpUsed, pickups: s.featherPickups || 0, airJumps: s.airJumps || 0, onGround: s.onGround(), hopping: !!s.hopping, list: s.feathers.map((m) => [m.x, m.y, !!m.got]) } : null, hourglasses: s.hourglasses ? { on: !!C.hourglassesOn, active: s.slowMoActive(s.time.now), leftMs: Math.max(0, Math.round((s.slowMoUntil || 0) - s.time.now)), pickups: s.hourglassPickups || 0, list: s.hourglasses.map((m) => [m.x, m.y, !!m.got]) } : null, shields: s.shields ? { on: !!C.shieldsOn, shield: s.balloonShield || 0, graceMs: Math.max(0, Math.round((s.shieldGraceUntil || 0) - s.time.now)), pickups: s.shieldPickups || 0, saves: s.shieldSaves || 0, list: s.shields.map((m) => [m.x, m.y, !!m.got]) } : null, magnets: s.magnets ? { on: !!C.magnetsOn, active: s.magnetActive(s.time.now), leftMs: Math.max(0, Math.round((s.magnetUntil || 0) - s.time.now)), pickups: s.magnetPickups || 0, pulled: s.magnetPulled || 0, list: s.magnets.map((m) => [m.x, m.y, !!m.got]) } : null, giantBerries: s.giantBerries ? { on: !!C.giantBerriesOn, active: s.giantActive(s.time.now), leftMs: Math.max(0, Math.round((s.giantUntil || 0) - s.time.now)), pickups: s.giantPickups || 0, list: s.giantBerries.map((m) => [m.x, m.y, !!m.got]), scale: s.giantScale(s.time.now), fallMul: s.giantActive(s.time.now) ? C.giantBerryFallMul : 1 } : null, hoverHalos: s.hoverHalos ? { on: !!C.hoverHalosOn, active: s.hoverActive(s.time.now), leftMs: Math.max(0, Math.round((s.hoverUntil || 0) - s.time.now)), pickups: s.hoverPickups || 0, list: s.hoverHalos.map((m) => [m.x, m.y, !!m.got]), floorY: s.hoverFloorY() } : null, thermalVents: s.thermalVents ? { on: !!C.thermalVentsOn, list: s.thermalVents.map((m) => [m.x, m.y]), active: s.thermalVentOn == null ? -1 : s.thermalVentOn, halfW: C.thermalVentHalfW, height: C.thermalVentHeight, liftAccel: C.thermalVentLiftAccel, maxUpVy: C.thermalVentMaxUpVy } : null, unlocked29: boardUnlocked(29), currentRings: s.currentRings ? { on: !!C.currentRingsOn, list: s.currentRings.map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), boosts: s.currentRingBoosts || 0, r: C.currentRingR, hitR: C.currentRingHitR, boostVx: C.currentRingBoostVx, boostVy: C.currentRingBoostVy, cooldownMs: C.currentRingCooldownMs } : null, unlocked30: boardUnlocked(30), appleBaskets: s.appleBaskets ? { on: !!C.appleBasketsOn, list: s.appleBaskets.map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), catches: s.appleBasketCatches || 0, tosses: s.appleBasketTosses || 0, heldIndex: s.appleBasketHeld == null ? -1 : s.appleBasketHeld, holdMs: C.appleBasketHoldMs, tossVy: C.appleBasketTossVy, tapVy: C.appleBasketTapVy } : null, unlocked31: boardUnlocked(31), moonLanterns: s.moonLanterns ? { on: !!C.moonLanternsOn, list: s.moonLanterns.map((m) => [m.x, m.y, !!m.got]), active: s.moonActive(s.time.now), leftMs: Math.max(0, Math.round((s.moonUntil || 0) - s.time.now)), gravMul: C.moonLanternGravMul, jumpMul: C.moonLanternJumpMul, durationMs: C.moonLanternDurationMs } : null, unlocked32: boardUnlocked(32), magicCarpets: s.magicCarpets ? { on: !!C.magicCarpetsOn, list: s.magicCarpets.map((m) => [Math.round(m.x * 10) / 10, Math.round(m.y * 10) / 10, s.time.now < m.cooldownUntil]), bounces: s.magicCarpetBounces || 0, w: C.magicCarpetW, h: C.magicCarpetH, ampX: C.magicCarpetAmpX, speed: C.magicCarpetSpeed, bounceVy: C.magicCarpetBounceVy } : null, unlocked33: boardUnlocked(33), templeGongs: { on: !!C.templeGongsOn && !!BD.templeGongs, list: (s.templeGongs || []).map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), rings: s.templeGongRings || 0, stunnedWalkers: (s.walkers || []).filter((w) => w.state === 'walk' && s.gongStunned(w, s.time.now)).length, r: C.templeGongR, hitR: C.templeGongHitR, waveR: C.templeGongWaveR, stunMs: C.templeGongStunMs, liftVy: C.templeGongLiftVy, cooldownMs: C.templeGongCooldownMs }, unlocked34: boardUnlocked(34), fireflyJars: { on: !!C.fireflyJarsOn && !!BD.fireflyJars, list: (s.fireflyJars || []).map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), opens: s.fireflyJarOpens || 0, swarmActive: s.fireflySwarmActive(s.time.now), swarmLeftMs: Math.max(0, Math.round((s.fireflySwarmUntil || 0) - s.time.now)), pulled: s.fireflyPulled || 0, swarmMs: C.fireflySwarmMs, pullR: C.fireflyCoinPullR, liftVy: C.fireflyLiftVy, cooldownMs: C.fireflyCooldownMs }, fireflySwarmMs: Math.max(0, Math.round((s.fireflySwarmUntil || 0) - s.time.now)), unlocked35: boardUnlocked(35), pinwheels: { on: !!C.pinwheelsOn && !!BD.pinwheels, list: (s.pinwheels || []).map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), spins: s.pinwheelSpins || 0, tailwindActive: s.pinwheelTailwindActive(s.time.now), tailwindLeftMs: Math.max(0, Math.round((s.pinwheelTailwindUntil || 0) - s.time.now)), tailwindMs: C.pinwheelTailwindMs, speedMul: C.pinwheelSpeedMul, boostVx: C.pinwheelBoostVx, liftVy: C.pinwheelLiftVy, cooldownMs: C.pinwheelCooldownMs }, pinwheelTailwindMs: Math.max(0, Math.round((s.pinwheelTailwindUntil || 0) - s.time.now)), unlocked36: boardUnlocked(36), unlocked37: boardUnlocked(37), vineReachMs: Math.max(0, Math.round((s.vineReachUntil || 0) - s.time.now)), vineSlings: { on: !!C.vineSlingsOn && !!BD.vineSlings, list: (s.vineSlings || []).map((m) => [m.x, Math.round(s.vineSlingY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.vineSlingTouches || 0, reachActive: s.vineReachActive(s.time.now), reachMs: C.vineReachMs, reachMul: C.vineReachMul, liftVy: C.vineSlingLiftVy, pushVx: C.vineSlingPushVx, cooldownMs: C.vineSlingCooldownMs }, unlocked45: boardUnlocked(45), anvilEmberMs: Math.max(0, Math.round((s.anvilEmberUntil || 0) - s.time.now)), anvilSprings: { on: !!C.anvilSpringsOn && !!BD.anvilSprings, list: (s.anvilSprings || []).map((m) => [m.x, Math.round(s.anvilSpringY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.anvilSpringTouches || 0, emberActive: s.anvilEmberActive(s.time.now), emberLeftMs: Math.max(0, Math.round((s.anvilEmberUntil || 0) - s.time.now)), emberMs: C.anvilEmberMs, liftVy: C.anvilSpringLiftVy, waveR: C.anvilWaveR, stunMs: C.anvilStunMs, speedMul: C.anvilSpeedMul, cooldownMs: C.anvilCooldownMs, stunned: (s.walkers || []).filter((w) => w.state === 'walk' && s.anvilStunned(w, s.time.now)).length }, unlocked44: boardUnlocked(44), thermalGlideMs: Math.max(0, Math.round((s.thermalGlideUntil || 0) - s.time.now)), thermalKites: { on: !!C.thermalKitesOn && !!BD.thermalKites, list: (s.thermalKites || []).map((m) => [m.x, Math.round(s.thermalKiteY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.thermalKiteTouches || 0, glideActive: s.thermalGlideActive(s.time.now), glideLeftMs: Math.max(0, Math.round((s.thermalGlideUntil || 0) - s.time.now)), glideMs: C.thermalGlideMs, liftVy: C.thermalKiteLiftVy, maxVy: C.thermalGlideMaxVy, cooldownMs: C.thermalKiteCooldownMs }, unlocked43: boardUnlocked(43), pearlBubbleMs: Math.max(0, Math.round((s.pearlBubbleUntil || 0) - s.time.now)), pearlClams: { on: !!C.pearlClamsOn && !!BD.pearlClams, list: (s.pearlClams || []).map((m) => [m.x, Math.round(s.pearlClamY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.pearlClamTouches || 0, bonusTotal: s.pearlBonusTotal || 0, bubbleActive: s.pearlBubbleActive(s.time.now), bubbleLeftMs: Math.max(0, Math.round((s.pearlBubbleUntil || 0) - s.time.now)), bubbleMs: C.pearlBubbleMs, coins: C.pearlClamCoins, liftVy: C.pearlClamLiftVy, floorPad: C.pearlBubbleFloorPad, bubbleLiftVy: C.pearlBubbleLiftVy, cooldownMs: C.pearlClamCooldownMs, cushionPuffs: s.pearlCushionPuffs || 0 }, unlocked42: boardUnlocked(42), dustDevilJumpMs: Math.max(0, Math.round((s.dustDevilJumpUntil || 0) - s.time.now)), dustDevils: { on: !!C.dustDevilsOn && !!BD.dustDevils, list: (s.dustDevils || []).map((m) => [m.x, Math.round(s.dustDevilY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.dustDevilTouches || 0, jumpActive: s.dustDevilJumpActive(s.time.now), jumpLeftMs: Math.max(0, Math.round((s.dustDevilJumpUntil || 0) - s.time.now)), jumpMs: C.dustDevilJumpMs, jumpMul: C.dustDevilJumpMul, liftVy: C.dustDevilLiftVy, cooldownMs: C.dustDevilCooldownMs }, unlocked41: boardUnlocked(41), auroraBurstMs: Math.max(0, Math.round((s.auroraTrailUntil || 0) - s.time.now)), auroraRings: { on: !!C.auroraRingsOn && !!BD.auroraRings, list: (s.auroraRings || []).map((m) => [m.x, Math.round(s.auroraRingY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.auroraRingTouches || 0, trailActive: s.auroraTrailActive(s.time.now), trailLeftMs: Math.max(0, Math.round((s.auroraTrailUntil || 0) - s.time.now)), burstMs: C.auroraBurstMs, bonusCoins: C.auroraBonusCoins, bonusTotal: s.auroraBonusTotal || 0, gravMul: C.auroraGravMul, liftVy: C.auroraLiftVy, cooldownMs: C.auroraCooldownMs }, unlocked40: boardUnlocked(40), buoyBellMagnetMs: Math.max(0, Math.round((s.buoyBellMagnetUntil || 0) - s.time.now)), buoyBells: { on: !!C.buoyBellsOn && !!BD.buoyBells, list: (s.buoyBells || []).map((m) => [m.x, Math.round(s.buoyBellY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.buoyBellTouches || 0, magnetActive: s.buoyBellMagnetActive(s.time.now), magnetLeftMs: Math.max(0, Math.round((s.buoyBellMagnetUntil || 0) - s.time.now)), magnetMs: C.buoyBellMagnetMs, pullSpeed: C.buoyBellPullSpeed, liftVy: C.buoyBellLiftVy, cooldownMs: C.buoyBellCooldownMs }, unlocked39: boardUnlocked(39), unlocked38: boardUnlocked(38), timeCogSlowMs: Math.max(0, Math.round((s.timeCogSlowUntil || 0) - s.time.now)), timeCogs: { on: !!C.timeCogsOn && !!BD.timeCogs, list: (s.timeCogs || []).map((m) => [m.x, m.y, s.time.now < m.cooldownUntil]), touches: s.timeCogTouches || 0, slowActive: s.timeCogSlowActive(s.time.now), slowLeftMs: Math.max(0, Math.round((s.timeCogSlowUntil || 0) - s.time.now)), slowMs: C.timeCogSlowMs, walkerMul: C.timeCogWalkerMul, liftVy: C.timeCogLiftVy, cooldownMs: C.timeCogCooldownMs }, prismShieldMs: Math.max(0, Math.round((s.prismShieldUntil || 0) - s.time.now)), prismSaves: s.prismSaves || 0, prismShards: { on: !!C.prismShardsOn && !!BD.prismShards, list: (s.prismShards || []).map((m) => [m.x, Math.round(s.prismY(m, s.time.now)), s.time.now < m.cooldownUntil]), touches: s.prismTouches || 0, shieldMs: C.prismShieldMs, saveVy: C.prismSaveVy, liftVy: C.prismLiftVy, cooldownMs: C.prismCooldownMs }, cleared: !!s.cleared, clearMs: s.clearMs || null, clears: s.clears || 0, bestClearMs: s.bestClearMs || 0, win: (() => { const w = document.getElementById('win'); return w && w.style.display !== 'none' ? w.innerText : null; })() }; },
};
