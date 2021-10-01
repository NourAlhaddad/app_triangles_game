# 🔺 Triangles Game

A **two-player browser-based strategy game** where players take turns connecting dots to form triangles.  
Each completed triangle earns a point, and the player continues their turn if a triangle is formed. The game ends when no more valid moves are possible, and the winner is announced.

---

## 📦 Requirements

### Mandatory
- **Node.js v16+**  
  Download: [https://nodejs.org/](https://nodejs.org/)

### Optional
- **Git** – recommended for version control
- **Python 3** – only if you prefer using Python for serving the game locally instead of Node.js

---

## 🌱 Environment Setup

This project can run in a **Node.js environment** (recommended) or via **Python**.

---

Install Dependencies
# Game server & dev tools
npm install live-server --save-dev

# Unit testing
npm install jest --save-dev

# E2E testing
npm install @playwright/test --save-dev
npx playwright install

### 1️⃣ Node.js Environment (Recommended)

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd triangles-game
````

2. **Initialize the project and install dependencies**

```bash
npm install
```

3. **Optional environment variables**
   You can configure settings like the port in a `.env` file:

```env
PORT=3000
```

> Default port is `3000` if `.env` is not provided.

4. **Run the game locally**

```bash
npm start
```

Open your browser at:

```
http://localhost:3000
```

---

### 2️⃣ Python Alternative (Optional)

If Node.js is not preferred, you can run a simple Python HTTP server:

```bash
python -m http.server 8000
```

Then open:

```
http://localhost:8000
```

---

## 📁 Project Structure

```
triangles-game/
├── index.html           # Main HTML page
├── style.css            # Styles for canvas and UI
├── script.js            # Game logic and rendering
├── README.md            # Project documentation
├── package.json         # Node project & scripts
├── .gitignore           # Git ignore rules
└── .env (optional)      # Optional environment variables
```

---

## 🎮 Gameplay Instructions

1. Enter names for **Player 1** and **Player 2**
2. Click **Start Game**
3. Players take turns **drawing lines between dots**
4. Completing a **triangle earns 1 point** and allows the player to continue their turn
5. The game ends when no more valid moves exist
6. **Winner is displayed** based on who has the most triangles
7. Click **Restart** to play again

---

## 🛠 Development Notes

* All game logic resides in `script.js`
* Rendering is handled via **HTML5 Canvas**
* Designed to be **lightweight, modular, and extendable**
* No frameworks or bundlers required

---

## 🧪 Testing

### 1️⃣ Unit Tests (Jest)

Unit tests cover **core game logic**, including:

* Triangle detection
* Score calculation
* Player turn management

**Run tests:**

```bash
npm run test:unit
```

> Ensure Jest is installed (`npm install`) before running.

---

### 2️⃣ End-to-End Tests (Playwright)

E2E tests simulate a **real user interacting with the game in a browser**. They cover:

* Clicking dots to draw lines
* Completing triangles and verifying scores
* Player turn validation
* Game over detection and winner announcement

**Run tests:**

```bash
npm run test:e2e
```

**Optional:** Run in **headed mode** to visualize the browser:

```bash
npx playwright test --headed
```

---

## 🚀 Future Improvements

* Triangle detection animations and visual highlights
* Hover previews for valid lines
* Optional AI opponent for single-player mode
* Sound effects for line drawing and triangle completion
* Online multiplayer support
* Mobile responsiveness

---

## 💻 Notes for QA & Developers

* **Line restrictions:** Players cannot draw a line over an existing one
* **Triangle fill:** Completed triangles are colored according to the player
* **Dot selection:** Clicking a dot selects it; clicking it again deselects it
* **Turn management:** Player keeps their turn after completing a triangle

> This setup allows developers and QA testers to easily validate **game logic, UI interactions, and automation tests**.

```

---

This version is:  
- **Structured and professional**  
- **QA-friendly**: Highlights testable features, rules, and expected behaviors  
- **Developer-friendly**: Clear environment setup, project structure, and dev notes  
- **Readable**: Code blocks, headings, and concise instructions  

---