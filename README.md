# Tic Tac Toe Arena

An advanced browser-based Tic-Tac-Toe game built with HTML, CSS and vanilla JavaScript.

## Run locally
1. Extract the ZIP folder.
2. Open the folder in VS Code.
3. Install the **Live Server** extension (recommended).
4. Right-click `index.html` and choose **Open with Live Server**.
   - You can also open `index.html` directly in a modern browser.

## Features
- Player vs computer and local two-player modes
- Easy, Medium and Hard AI difficulty
- Minimax algorithm for unbeatable Hard mode
- X/O symbol selection
- Scoreboard, match history and win-rate display
- LocalStorage persistence
- Responsive layout, dark/light theme, winning-line highlight
- Keyboard shortcuts: 1–9 to select a square, R for a new round

## Project structure
- `index.html` — page structure
- `css/style.css` — visual design and responsive styles
- `js/ai.js` — AI and Minimax algorithm
- `js/storage.js` — LocalStorage persistence
- `js/app.js` — game state, UI events and rendering

## Notes
Scores and history are stored in the browser that you use. Clearing browser site data may remove them. This version does not require a backend or user accounts.
