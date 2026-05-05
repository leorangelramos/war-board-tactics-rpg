# ⚔️ Warboard Tactics RPG

**Warboard Tactics** is a high-performance, turn-based tactical strategy RPG engine developed entirely in strictly Vanilla JavaScript. Focused on clean architecture and zero external dependencies, this project delivers a highly optimized browser gaming experience featuring a modern Glassmorphism UI and advanced Progressive Web App (PWA) capabilities.

## 🚀 Progressive Web App (PWA) Integration

This application is built as a fully functional **Progressive Web App (PWA)**, meaning it can be installed directly on user devices (desktop and mobile) and operates exactly like a native application.

- **Total Offline Support:** Powered by a robust Service Worker (`sw.js`) implementing aggressive caching strategies. Once loaded, the game can be played anywhere, completely independent of an internet connection.
- **Native Installation:** Features a seamless, custom `beforeinstallprompt` installation flow. Users can install the app directly to their home screen or desktop.
- **Immersive Standalone Experience:** Governed by `manifest.json`, the app locks into a landscape orientation and hides browser UI elements (standalone display mode) to ensure an uninterrupted, immersive tactical experience.

## 🧠 Core Game Engine & AI Architecture

- **Algorithmic Pathfinding:** Movement validation and calculation are driven by **Dijkstra's Algorithm**, allowing units to dynamically navigate the 15x8 tactical grid and maneuver around obstacles and other units.
- **Heuristic AI Opponent:** The CPU-controlled enemy forces utilize **Manhattan Distance** algorithms to evaluate proximity, prioritize the weakest or closest targets, and execute strategic combat decisions.
- **Complex RPG Mechanics:** Features a comprehensive combat system including hit points, attack power, base defense, mobility range, dodge probabilities, and critical strike multipliers.
- **Dynamic Progression:** Units gain Experience Points (XP) through combat. Leveling up dynamically scales their attributes (HP, Attack, Defense) and fully restores structural integrity.

## 🎨 UI/UX & Styling

- **Strict Vanilla Front-End:** Zero frameworks used (No React, Vue, or Angular). DOM manipulation and state management are handled purely through standard ES6+ JavaScript.
- **Glassmorphism Design System:** The interface relies heavily on CSS `backdrop-filter` to create futuristic, semi-transparent frosted glass panels.
- **Fluid CSS Animations:** Pure CSS keyframes handle all visual feedback, including movement, melee lunges, arcane magic particles, floating damage numbers, and dynamic health bars.

## 🛠️ Tech Stack

- **Structure:** Semantic HTML5
- **Styling:** CSS3 (CSS Grid, Flexbox, Custom Variables, Animations)
- **Logic:** Vanilla JavaScript (ES6+)
- **Web APIs:** Service Workers, Web App Manifest, Local Storage

## 📦 How to Run locally

As a strictly front-end Vanilla architecture, there are no dependencies or build steps required (no Node.js/npm).

1. Clone or download this repository.
2. To fully test the PWA features (Service Worker caching and installation prompts), you **must** serve the application over a secure local server (HTTPS or `localhost`).
3. _Recommendation:_ Use the `Live Server` extension in VS Code or run a simple Python server (`python -m http.server`).

---

_Developed with a focus on technical performance and tactical strategy by Leonardo Rangel Ramos._
