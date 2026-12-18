# Operation Nightfall

A low-poly third-person shooter demo for the browser. It runs on desktop, phone and tablet, and can be installed as an app on your phone. After the first load it works offline.

- Play online: https://operation-nightfall-bbtt3i.freebuff.site
- Downloads: see the [Releases](../../releases) page (ZIP of the built game).

## What is in the game

- 7 maps: Sector 7 (compound and shooting range), Dune Outpost, Frost Ridge, Harbor Docks, Neon District, Jungle Ruins, and the Sandbox Yard.
- Sandbox Yard: a custom training and fun map. Pick 0–20 bots, bot difficulty (easy, normal, hard), bot behaviour (patrol, hold, rush, mixed, passive), bot weapons, your loadout, move speed, health, respawn, time of day, weather, training dummies, low gravity and infinite ammo in the setup panel before you deploy. The setup is saved in your browser.
- 5 guns (M4A1 Carbine, AK, shotgun, SMG, sniper) and 2 knives. The models have extra low-poly detail: rails, sights, stocks, scopes, shells and grips.
- First-person and third-person view. In third person the gun rests on the character's back and moves to the hands when you shoot, aim or reload. Aiming zooms the camera in toward the gun. The sniper scope gives a clean lens view with slower aim speed.
- 6 hostile enemies per map (the compound is a training range with targets). Bots hear nearby gunfire and react. A dead bot falls over with a small burst, then returns after 10 seconds with a short rise-up animation.
- Game modes on the start menu: **Classic**, **Zombie Endless**, **Zombie Waves** and **Nightmare**. Zombie modes use Sandbox Yard. In Zombie Waves each round adds more and slightly stronger zombies, starting easy. Nightmare uses the same rounds but the zombies are tougher. Zombie Endless keeps sending zombies and raises their number and strength over time.
- Gamepad, keyboard/mouse and touch controls. On touch screens, hold the FIRE button and slide your thumb to turn the aim and the gun.
- 36 emote animations, plus a **Medkit** button: the character kneels and uses a medkit with a green heal effect. Each life has 2 medkits, each one heals 55 HP over about a second, and there is a short cooldown between uses. Medkits restock when you respawn.
- "Randomized deploy" option: picks a random map and shuffles enemy positions.

## How to play

Open the live link, pick a map, then press **ENTER SECTOR 7** (or the button named after your map). The game shows a short control card on screen while you play.

### Keyboard and mouse

| Action | Keys |
| --- | --- |
| Move | W A S D |
| Sprint | Left Shift |
| Jump | Space |
| Look | Mouse |
| Fire / Aim | Left mouse button / Right mouse button (you can hold right to aim and press left to fire) |
| Reload / Draw or holster | R / G |
| Pick a gun | 1 - 5 |
| Pick a knife | 6 - 7 |
| Emotes / Emote menu | B / V |
| Medkit | K |
| First or third person | V (hold the View button on screen) |
| Respawn | T |
| Maps / Settings / HUD / Wave | P / O / H / Z |

### Controller

Pair the controller by Bluetooth, then press a button. Left stick moves, right stick looks, RT fires, LT aims, A jumps, L3 sprints, B opens the emote menu, D-pad uses emotes, X reloads, Back changes view.

### Phone and tablet

The game uses landscape mode. On a phone in portrait mode a short "rotate your phone" note is shown. Touch sticks and buttons appear in landscape.

Hold **FIRE** and slide the same thumb to aim: the view and the gun turn with the drag. The left stick moves, the right side of the screen looks around, and **AIM** toggles zoom.

## Install as an app on your phone

The web version is a full-screen app (PWA) with its own icon and name.

- **Android (Chrome):** open the live link. Tap the **INSTALL APP** button in the game menu, or open the browser menu and choose **Install app** / **Add to Home screen**.
- **iPhone / iPad (Safari):** open the live link, tap **Share**, then **Add to Home Screen**.

The app opens full screen with no browser bars. After the first load it works offline: the service worker caches the game files.

## Download and run on your computer

The release ZIP has the ready-to-run game with all assets. The git repository has the full source code and all game files too.

1. Download the ZIP from the Releases page and unzip it.
2. Serve the folder with any static web server. For example:

   ```sh
   cd operation-nightfall-web
   python3 -m http.server 8080
   ```

   Then open http://localhost:8080 in your browser. A local server is needed because browsers block local module and model files opened directly from `file://`. Offline mode needs `https://` or `localhost`.

## Build from source

The source needs Node.js 18 or newer.

```sh
npm install
npm run dev      # local dev server on port 3000
npm run build    # production build into dist/
npm run preview  # serve the built game
```

Source layout:

- `index.html` — page shell and start menu.
- `src/main.js` — game loop, player, camera, HUD, settings, sky, effects.
- `src/maps.js` — five procedural maps (Frost Ridge, Harbor Docks, Neon District, Jungle Ruins, Sandbox Yard).
- `src/map2.js` — Dune Outpost map.
- `src/weapons.js` — guns and knives.
- `src/audio.js` — sound effects.
- `src/style.css` — interface and menu styles.
- `public/` — models, posters, icons, web app manifest and service worker.
- `worker/worker.js` — small Cloudflare Worker that serves the built files with no-cache HTML.

## Android APK

There is no APK in the releases. The build machine used for this release had no Java or Android SDK tools, so a real APK could not be built or tested. The installable web app above is the phone version.

## Credits and licence

- Game and code created by Nyan_Cat.
- Player model licence: `public/assets/PLAYER_MODEL_LICENSE.txt` (CC BY).
