# Snake Neon 🐍

> A classic Snake game reimagined with a stunning neon aesthetic — built with pure HTML, CSS & JavaScript.

![Snake Neon Preview](https://img.shields.io/badge/Game-Snake%20Neon-00ff88?style=for-the-badge&logo=googlechrome)
![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?style=for-the-badge&logo=netlify)
![License](https://img.shields.io/badge/License-MIT-bf00ff?style=for-the-badge)

## 🎮 Play Now

Deploy to Netlify and start playing instantly — no build step required!

## ✨ Features

- 🎨 **Neon Aesthetic** — Glowing visuals, particle bursts, animated background
- 🏆 **High Score** — Saved to localStorage, persists between sessions
- ⚡ **Levels** — Speed increases every 5 food items eaten
- ⭐ **Bonus Food** — Golden stars worth 5× the regular points
- 📱 **Mobile Ready** — On-screen D-pad buttons + swipe gestures on canvas
- ⌨️ **Full Keyboard Support** — Arrow keys + WASD, Space/Escape to pause
- 🔇 **Zero Dependencies** — Pure HTML, CSS & JS — no frameworks, no npm

## 🕹️ Controls

| Action | Keyboard |
|--------|----------|
| Move   | Arrow Keys or WASD |
| Pause  | Space or Escape |
| Resume | Space, Escape, or Resume button |

## 📁 Project Structure

```
snake-neon/
├── index.html       # Game structure & overlays
├── style.css        # Neon design system & animations
├── game.js          # Complete game engine
├── netlify.toml     # Netlify deployment config
└── README.md        # This file
```

## 🚀 Deploy to Netlify

### Option 1: Drag & Drop
1. Go to [netlify.com](https://netlify.com) → Sites → "Add new site"
2. Drag the project folder into the deploy area

### Option 2: Git Integration
1. Push this repo to GitHub
2. Connect the repo on Netlify → Build command: *(leave blank)*
3. Publish directory: `.` (root)

### Option 3: Netlify CLI
```bash
npm install -g netlify-cli
netlify deploy --prod --dir .
```

## 🛠️ Local Development

Just open `index.html` in your browser — no server required!

```bash
# Or use a simple local server:
npx serve .
```

## 📜 License

MIT © Snake Neon
