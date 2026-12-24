# Elves in the Night

A client-side 3D holiday stealth game for one to four local players. Built with Svelte 5, Three.js, Vite, and the browser Gamepad API.

## Getting started

Install Node.js (20.19+ or 22.12+ recommended), then open a terminal in this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use a WebGL-capable desktop browser with hardware acceleration.

To create a static production build:

```sh
npm run build
```

Deploy the contents of `dist/` on a static HTTP(S) web server. Gamepad support may require HTTPS or localhost. No server-side application, API keys, or account is needed to play.

## Training

**Elf Academy** is the first entry in the mission list. Each player must use every control, one at a time, before the exit opens. There are no pets and no time limit. Steps are defined in `trainingSteps` in `src/missions.js`.

## Gamepad

For a Logitech F310, use XInput mode (the rear switch set to **X**). Connect your controller and press a button so the browser detects it. Assign each controller to a player in the lobby.

| Control | Action |
|---|---|
| Left stick | Move and strafe |
| Right stick | Look / aim |
| A | Hold to interact |
| B | Use gadget |
| X | Cycle gadget |
| Y or LB | Hold to crouch |
| RB | Toggle first-person / over-the-shoulder |
| Start | Deploy / pause |

In menus (title screen, pause, results and the Controls panel):

| Control | Action |
|---|---|
| D-pad or left stick | Navigate |
| A | Select; on a player's input menu, switch to the next input |
| B | Back / resume |
| Y | Open or close the Controls panel |
| Right stick | Scroll a panel |

Fullscreen needs a mouse or keyboard, because browsers do not accept a gamepad press for it.

Keyboard controls are also listed in the game's Controls panel. Player 1: WASD, mouse or Z/C, E interact, Q gadget, R cycle, Shift crouch, V toggle camera, Escape pause.

## Source structure

- `src/App.svelte`: lobby, split-screen HUD, game loop, menus
- `src/game.js`: shared mission simulation, objectives, stealth and gadgets
- `src/scene.js`: 3D environment, character models and independent camera rendering
- `src/missions.js`: mission layouts and game data
- `src/input.js`: keyboard and controller mappings
- `src/menuPad.js`: gamepad menu navigation
- `src/style.css`: visual design
- `public/hero.png`: original illustrated key art

This archive omits generated build output, node_modules, Git data, and the ChatGPT Site-specific hosting manifest.
