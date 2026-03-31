Build an interactive sci-fi editorial poster web app inspired by brutalist space design and kinetic typography.

PROJECT NAME: ORBITAL MYTH

CORE EXPERIENCE:
A visually rich poster-like interface where multiple planets (spheres) move dynamically across a canvas, and a paragraph of text flows and deforms in real time around them using the Pretext library. The experience should feel like a futuristic data poster mixed with interactive typography.

TECH STACK:

React (Vite)
HTML5 Canvas (main rendering layer)
Pretext (@chenglou/pretext)
JavaScript (no TypeScript required)
Minimal CSS (poster-style layout)

VISUAL STYLE:

Background: off-white / grainy (#f5f5f0)
Primary colors: black + deep blue (#1f3a5f)
Typography: bold brutalist + serif mix
Add noise/grain texture overlay
Strong geometric layout (poster-like)

CORE FEATURES:

TITLE (3 WORDS)
Large bold title at top-left
Example: "CELESTIAL DRIFT SYSTEM"
Custom font or heavy serif/sans hybrid
PLANETS SYSTEM
5 circular planets
Each planet:
{
x, y,
radius,
velocityX,
velocityY,
isPaused,
isDragging
}
Movement:
→ Continuous floating motion (bouncing or orbital drift)
→ Smooth animation using requestAnimationFrame
INTERACTION
CLICK:
→ Toggle pause/resume movement
DRAG:
→ Click + drag to reposition planet
→ While dragging → movement stops
RELEASE:
→ Resume motion (unless paused)
TEXT ENGINE (Pretext)
Use prepareWithSegments() once
Use layoutWithLines() every frame or on change
Paragraph about planets (poetic + scientific tone)
TEXT COLLISION SYSTEM (IMPORTANT)
Text must FLOW around planets
For each line:
→ Detect intersection with any planet
→ Split line into segments:
left text + right text
→ Render both sides around planet
If multiple planets intersect:
→ Handle nearest blocking planet first
RENDERING
Use Canvas:
→ draw text manually (fillText)
→ draw planets (circles with texture)
Planets should look grainy / poster-style
PLANET DESIGN
Use:
→ radial gradients
→ noise texture
→ subtle ring (like Saturn for 1 planet)
Colors:
→ mostly monochrome + one blue accent planet
PERFORMANCE
prepare() only once
layout() on updates
Use requestAnimationFrame loop
Optimize collision checks
EXTRA POSTER ELEMENTS
Small UI elements:
→ lines, dots, labels
→ fake data (orbit speed, radius)
Add grid or alignment guides
RESPONSIVENESS
Canvas resizes with window
Text reflows accordingly

FILE STRUCTURE:

src/
├── App.jsx
├── components/
│ ├── PosterCanvas.jsx
│ ├── PlanetSystem.js
│ └── TitleBlock.jsx
├── hooks/
│ └── usePretextLayout.js
├── utils/
│ ├── collisionEngine.js
│ └── physicsEngine.js
├── styles/
│ └── poster.css

GOAL:
Create a visually stunning interactive poster where moving planets dynamically reshape text layout in real time using Pretext.

The experience should feel like a futuristic data-art installation, not a typical UI.

⚙️ IMPLEMENTATION PLAN (EXECUTION ROADMAP)
🧱 1. Project Setup (10–15 min)
npm create vite@latest orbital-poster
cd orbital-poster
npm install
npm install @chenglou/pretext
npm run dev
🧠 2. Pretext Engine (CORE)

Create:

src/hooks/usePretextLayout.js

Responsibilities:

Prepare text once
Return layout lines
const prepared = prepareWithSegments(text, "18px serif");

function getLines(width) {
  return layoutWithLines(prepared, width, 28).lines;
}
🪐 3. Planet System (Physics Engine)

Create:

src/utils/physicsEngine.js

Each planet:

{
  x, y,
  radius,
  vx, vy,
  isPaused,
  isDragging
}
Movement logic:
planet.x += planet.vx;
planet.y += planet.vy;

// bounce on edges
if (planet hits boundary) reverse velocity
🧲 4. Interaction System

Inside Canvas:

Mouse events:
mousedown → detect planet → start drag
mousemove → update position
mouseup → release
click → toggle pause
🔥 5. Collision Engine (MOST IMPORTANT)

Create:

src/utils/collisionEngine.js
For each line:
for each planet:
   if (lineY intersects planet):
       compute leftBoundary
       compute rightBoundary
✂️ 6. Line Splitting Logic (CORE MAGIC)
if (intersects) {
   leftText  = line.text.slice(0, splitIndex)
   rightText = line.text.slice(splitIndex)

   draw(leftText, margin)
   draw(rightText, planet.right + padding)
}

👉 This gives true wrap effect

🎨 7. Canvas Renderer

Create:

src/components/PosterCanvas.jsx

Responsibilities:

Clear canvas
Draw text (with collision)
Draw planets
Apply grain effect
🌫️ 8. Grain / Texture Effect (IMPORTANT FOR STYLE)

Simple trick:

ctx.globalAlpha = 0.05;
// draw noise pattern

OR overlay PNG noise

🔁 9. Render Loop
function animate() {
  updatePlanets();
  drawScene();
  requestAnimationFrame(animate);
}
🧠 10. Rendering Pipeline (IMPORTANT)
Planets move
    ↓
Pretext layout recalculated
    ↓
Collision engine modifies lines
    ↓
Canvas renders text
    ↓
Planets drawn on top