# 🎱 Libre Carom Billiards

A pocketless carom billiards game built with **React, Vite, and the Canvas API**.

## Getting Started

```bash
cd billiard-game
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Project Structure

```
billiard-game/
├── index.html
├── package.json              # "type": "module" (ESM)
├── vite.config.js            # Vite + @tailwindcss/vite plugin
└── src/
    ├── main.jsx              # Entry point
    ├── App.jsx               # Root component and game state
    ├── constants.js          # Canvas, physics, and ball constants
    ├── components/
    │   ├── GameCanvas.jsx    # Canvas + game loop + mouse events
    │   ├── Scoreboard.jsx    # Score display
    │   ├── StatusBar.jsx     # Status messages
    │   ├── Controls.jsx      # New Game button
    │   └── Legend.jsx        # Ball legend and instructions
    ├── hooks/
    │   └── useGameLoop.js    # Custom requestAnimationFrame hook
    ├── utils/
    │   ├── physics.js        # integrate, wallBounce, resolveCollision…
    │   └── draw.js           # drawTable, drawBall, drawAimGuide…
    └── styles/
        └── index.css         # Tailwind v4 @import + @theme tokens + reset
```

## Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS v4**, with `@theme` in `src/styles/index.css` serving in place of `tailwind.config.js`
- **Canvas API** for rendering the table and simulated ball motion

## How to Play (Libre)

- Play on a pocketless carom table.
- The three balls are the **white cue ball**, **red ball**, and **yellow ball**.
- Click and drag from the cue ball to aim and build power.
- Release the mouse button to shoot.
- Score a point when the cue ball contacts both object balls in one shot.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
