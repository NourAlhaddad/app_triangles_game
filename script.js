// ===== Canvas =====
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ===== UI Elements =====
const setupDiv = document.getElementById("setup");
const uiDiv = document.getElementById("ui");
const statusEl = document.getElementById("status");
const p1NameInput = document.getElementById("p1-name");
const p2NameInput = document.getElementById("p2-name");
const p1Label = document.getElementById("p1-label");
const p2Label = document.getElementById("p2-label");
const p1ScoreEl = document.getElementById("p1-score");
const p2ScoreEl = document.getElementById("p2-score");

// ===== Game Config =====
const GRID_SIZE = 5;
const PADDING = 60;
const DOT_RADIUS = 8;

const players = {
  1: { name: "Player 1", color: "#2563eb" },
  2: { name: "Player 2", color: "#dc2626" }
};

let currentPlayer = 1;
let scores = { 1: 0, 2: 0 };
let dots = [];
let lines = [];
let triangles = [];
let selectedDot = null;

// ===== Setup =====
document.getElementById("start").addEventListener("click", () => {
  players[1].name = p1NameInput.value || "Player 1";
  players[2].name = p2NameInput.value || "Player 2";

  p1Label.textContent = players[1].name;
  p2Label.textContent = players[2].name;

  setupDiv.classList.add("hidden");
  uiDiv.classList.remove("hidden");

  init();
});

document.getElementById("restart").addEventListener("click", init);

// ===== Initialize =====
function init() {
  dots = generateDots();
  lines = [];
  triangles = [];
  scores = { 1: 0, 2: 0 };
  currentPlayer = 1;
  selectedDot = null;
  updateUI();
  draw();
}

// ===== Dot Grid =====
function generateDots() {
  const result = [];
  const spacing = (canvas.width - PADDING * 2) / (GRID_SIZE - 1);
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      result.push({ x: PADDING + x * spacing, y: PADDING + y * spacing });
    }
  }
  return result;
}

// ===== Drawing =====
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawTriangles();
  drawLines();
  drawDots();
}

function drawDots() {
  dots.forEach(dot => {
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, DOT_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = selectedDot === dot ? "#facc15" : "#111"; // highlight selected dot
    ctx.fill();
  });
}

function drawLines() {
  lines.forEach(line => {
    ctx.strokeStyle = players[line.player].color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(line.a.x, line.a.y);
    ctx.lineTo(line.b.x, line.b.y);
    ctx.stroke();
  });
}

function drawTriangles() {
  triangles.forEach(tri => {
    ctx.fillStyle = players[tri.player].color;
    ctx.beginPath();
    ctx.moveTo(tri.a.x, tri.a.y);
    ctx.lineTo(tri.b.x, tri.b.y);
    ctx.lineTo(tri.c.x, tri.c.y);
    ctx.closePath();
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

// ===== Input =====
canvas.addEventListener("click", (e) => {
  const clickedDot = getClickedDot(e);
  if (!clickedDot) return;

  if (!selectedDot) {
    selectedDot = clickedDot; // select first dot
    draw();
    return;
  }

  if (selectedDot === clickedDot) {
    selectedDot = null; // deselect
    draw();
    return;
  }

  // Try to add line
  const success = addLine(selectedDot, clickedDot, lines, currentPlayer);
  if (success) {
    const triangleFormed = checkTriangle(selectedDot, clickedDot, currentPlayer, lines, triangles);
    if (triangleFormed) {
      scores[currentPlayer] += 1;
    } else {
      currentPlayer = switchTurn(currentPlayer);
    }
  }

  selectedDot = null;
  draw();
  updateUI();

  // Check for game over
  if (isGameOver()) {
    const winner = scores[1] > scores[2] ? players[1].name :
                   scores[2] > scores[1] ? players[2].name : "No one, it's a tie";
    statusEl.textContent = `Game Over! Winner: ${winner}`;
  }
});

// ===== Dot Helpers =====
function getClickedDot(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  return dots.find(dot => {
    const dx = dot.x - x;
    const dy = dot.y - y;
    return Math.sqrt(dx * dx + dy * dy) <= DOT_RADIUS + 5;
  });
}

// ===== Line Helpers =====
function isLineExists(a, b, lines) {
  return lines.some(line =>
    (line.a === a && line.b === b) || (line.a === b && line.b === a)
  );
}

// Prevent crossing lines
function doLinesIntersect(line1, line2) {
  const { a: p1, b: p2 } = line1;
  const { a: q1, b: q2 } = line2;

  if (p1 === q1 || p1 === q2 || p2 === q1 || p2 === q2) return false;

  function ccw(pA, pB, pC) {
    return (pC.y - pA.y) * (pB.x - pA.x) > (pB.y - pA.y) * (pC.x - pA.x);
  }

  return ccw(p1, q1, q2) !== ccw(p2, q1, q2) && ccw(p1, p2, q1) !== ccw(p1, p2, q2);
}

// Prevent jumping over dots
function isLinePassingOverDot(a, b, dots) {
  for (let dot of dots) {
    if (dot === a || dot === b) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    const t = ((dot.x - a.x) * dx + (dot.y - a.y) * dy) / lengthSquared;

    if (t <= 0 || t >= 1) continue;

    const nearestX = a.x + t * dx;
    const nearestY = a.y + t * dy;

    const dist = Math.sqrt((dot.x - nearestX) ** 2 + (dot.y - nearestY) ** 2);
    if (dist < DOT_RADIUS + 2) return dot; // line passes over this dot
  }
  return null;
}

// Add line with all checks
function addLine(a, b, lines, player) {
  if (isLineExists(a, b, lines)) return false;

  const newLine = { a, b, player };

  // Prevent crossing existing lines
  for (let line of lines) {
    if (doLinesIntersect(newLine, line)) return false;
  }

  // Prevent jumping over dots
  const blockingDot = isLinePassingOverDot(a, b, dots);
  if (blockingDot) {
    // Connect only to nearest blocking dot instead of far dot
    return addLine(a, blockingDot, lines, player);
  }

  lines.push(newLine);
  return true;
}

// ===== Triangle Detection =====
function checkTriangle(a, b, player, lines, triangles) {
  const allLines = [...lines];
  let formed = false;

  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      const c = dots[j];
      if (c === a || c === b) continue;

      if (isLineExists(a, c, allLines) && isLineExists(b, c, allLines)) {
        triangles.push({ a, b, c, player });
        formed = true;
      }
    }
  }
  return formed;
}

// ===== Turn =====
function switchTurn(player) {
  return player === 1 ? 2 : 1;
}

// ===== Game Over =====
function isGameOver() {
  const totalPossibleLines = (dots.length * (dots.length - 1)) / 2;
  return lines.length >= totalPossibleLines;
}

// ===== UI Update =====
function updateUI() {
  if (!isGameOver()) {
    statusEl.textContent = `${players[currentPlayer].name}'s turn`;
  }
  p1ScoreEl.textContent = scores[1];
  p2ScoreEl.textContent = scores[2];
}

function getHint() {
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      const a = dots[i];
      const b = dots[j];

      if (isLineExists(a, b, lines)) continue;
      if (doLinesIntersect({ a, b }, ...lines)) continue;
      if (isLinePassingOverDot(a, b, dots)) continue;

      return { a, b }; // found a valid line
    }
  }
  return null; // no possible moves
}

function showHint() {
  const hint = getHint();
  if (!hint) {
    alert("No possible moves!");
    return;
  }

  // Draw hint line in yellow
  draw(); // redraw to clear previous hint
  ctx.strokeStyle = "#facc15"; // yellow for hint
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hint.a.x, hint.a.y);
  ctx.lineTo(hint.b.x, hint.b.y);
  ctx.stroke();
}

document.getElementById("hint").addEventListener("click", showHint);
