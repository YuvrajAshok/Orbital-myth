import { useEffect, useMemo, useRef } from 'react';
import { usePretextLayout } from '../hooks/usePretextLayout.js';
import starPlanet from '../Stars_Rockets/star.png';
import crystalPlanet from '../Stars_Rockets/star2.png';
import saturnPlanet from '../Stars_Rockets/planet1.png';
import {
  clampPlanetToBounds,
  createPlanets,
  hitTestPlanet,
  updatePlanets,
} from '../utils/physicsEngine.js';
import { drawLineWithCollisions, getLineOpenIntervals } from '../utils/collisionEngine.js';

const BODY_SENTENCE =
  'Across the survey pane, five drifting worlds disturb the printed field like magnets under wet ink. ' +
  'Their motion is measured in false telemetry and remembered in editorial scars. ' +
  'Each orbit redraws the sentence, folding language around gravity wells where data becomes myth. ' +
  'Touch a body to freeze the epoch, drag it to reroute the paragraph, then release and let the system breathe again.';

const BODY_TEXT = Array.from({ length: 18 }, () => BODY_SENTENCE).join(' ');
const BODY_FONT = "500 18px 'Georgia', 'Times New Roman', serif";
const LINE_HEIGHT = 28;

function drawGuides(ctx, width, height) {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(31, 58, 95, 0.24)';
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.lineTo(width, 32);
  ctx.moveTo(0, height - 32);
  ctx.lineTo(width, height - 32);
  ctx.stroke();
}

function drawCornerMarks(ctx, width, height) {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.lineWidth = 1.4;
  const mark = 18;
  const margin = 6;
  ctx.beginPath();
  ctx.moveTo(margin, margin + mark);
  ctx.lineTo(margin, margin);
  ctx.lineTo(margin + mark, margin);
  ctx.moveTo(width - margin - mark, margin);
  ctx.lineTo(width - margin, margin);
  ctx.lineTo(width - margin, margin + mark);
  ctx.moveTo(margin, height - margin - mark);
  ctx.lineTo(margin, height - margin);
  ctx.lineTo(margin + mark, height - margin);
  ctx.moveTo(width - margin - mark, height - margin);
  ctx.lineTo(width - margin, height - margin);
  ctx.lineTo(width - margin, height - margin - mark);
  ctx.stroke();
}

function drawPlanet(ctx, planet, sprite) {
  const spriteWidth = sprite?.naturalWidth ?? sprite?.width ?? 0;
  const hasSprite = spriteWidth > 0;

  if (hasSprite) {
    const size = planet.radius * 2.35;
    if (planet.hasRing) {
      ctx.save();
      ctx.translate(planet.x, planet.y);
      ctx.rotate(-0.4);
      ctx.strokeStyle = 'rgba(31, 58, 95, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, planet.radius * 1.35, planet.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = 0.98;
    ctx.drawImage(sprite, planet.x - size / 2, planet.y - size / 2, size, size);
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.font = "700 10px 'Segoe UI', sans-serif";
    ctx.fillText(`P-${planet.id} R${Math.round(planet.radius)}`, planet.x - planet.radius, planet.y + planet.radius + 14);
    return;
  }

  const gradient = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35,
    planet.y - planet.radius * 0.35,
    planet.radius * 0.2,
    planet.x,
    planet.y,
    planet.radius,
  );

  if (planet.accent) {
    gradient.addColorStop(0, '#5f84b7');
    gradient.addColorStop(1, '#1f3a5f');
  } else {
    gradient.addColorStop(0, '#494949');
    gradient.addColorStop(1, '#101010');
  }

  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 90; i += 1) {
    const nx = planet.x + (Math.random() * 2 - 1) * planet.radius;
    const ny = planet.y + (Math.random() * 2 - 1) * planet.radius;
    ctx.fillRect(nx, ny, 1, 1);
  }
  ctx.globalAlpha = 1;

  if (planet.hasRing) {
    ctx.save();
    ctx.translate(planet.x, planet.y);
    ctx.rotate(-0.4);
    ctx.strokeStyle = 'rgba(31, 58, 95, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.radius * 1.35, planet.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.font = "700 10px 'Segoe UI', sans-serif";
  ctx.fillText(`P-${planet.id} R${Math.round(planet.radius)}`, planet.x - planet.radius, planet.y + planet.radius + 14);
}

function drawGlobalNoise(ctx, width, height) {
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#000000';
  for (let i = 0; i < 600; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const s = Math.random() > 0.85 ? 2 : 1;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
}

export function PosterCanvas({ width, height }) {
  const canvasRef = useRef(null);
  const planetsRef = useRef([]);
  const dragRef = useRef({ planet: null, moved: false });
  const pointerOffsetRef = useRef({ x: 0, y: 0 });
  const animationRef = useRef(0);
  const lastTimeRef = useRef(0);
  const decorativePlanetSpritesRef = useRef([]);

  const { getLines } = usePretextLayout(BODY_TEXT, BODY_FONT, LINE_HEIGHT);
  const lines = useMemo(() => getLines(Math.max(80, width - 72)), [getLines, width]);

  useEffect(() => {
    function removeBlackBackground(image) {
      const w = image.naturalWidth || image.width;
      const h = image.naturalHeight || image.height;
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      offCtx.drawImage(image, 0, 0, w, h);
      const imageData = offCtx.getImageData(0, 0, w, h);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        if (max < 18) {
          data[i + 3] = 0;
        }
      }

      offCtx.putImageData(imageData, 0, 0);
      return offscreen;
    }

    const spriteA = new Image();
    spriteA.onload = () => {
      decorativePlanetSpritesRef.current[0] = removeBlackBackground(spriteA);
    };
    spriteA.src = starPlanet;

    const spriteB = new Image();
    spriteB.onload = () => {
      decorativePlanetSpritesRef.current[1] = removeBlackBackground(spriteB);
    };
    spriteB.src = crystalPlanet;

    const spriteC = new Image();
    spriteC.onload = () => {
      decorativePlanetSpritesRef.current[2] = removeBlackBackground(spriteC);
    };
    spriteC.src = saturnPlanet;

    decorativePlanetSpritesRef.current = [spriteA, spriteB, spriteC];
  }, []);

  useEffect(() => {
    if (!width || !height) return;
    planetsRef.current = createPlanets(width, height, 3);
  }, [width, height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    function toCanvasPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function onPointerDown(event) {
      const point = toCanvasPoint(event);
      const hit = hitTestPlanet(planetsRef.current, point.x, point.y);
      if (!hit) return;

      dragRef.current = { planet: hit, moved: false };
      hit.isDragging = true;
      pointerOffsetRef.current = { x: point.x - hit.x, y: point.y - hit.y };
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
      const drag = dragRef.current;
      if (!drag.planet) {
        const point = toCanvasPoint(event);
        canvas.style.cursor = hitTestPlanet(planetsRef.current, point.x, point.y) ? 'grab' : 'default';
        return;
      }

      drag.moved = true;
      const point = toCanvasPoint(event);
      drag.planet.x = point.x - pointerOffsetRef.current.x;
      drag.planet.y = point.y - pointerOffsetRef.current.y;
      clampPlanetToBounds(drag.planet, width, height);
    }

    function onPointerUp(event) {
      const drag = dragRef.current;
      if (!drag.planet) return;

      if (!drag.moved) {
        drag.planet.pausedByUser = !drag.planet.pausedByUser;
      }
      drag.planet.isDragging = false;
      dragRef.current = { planet: null, moved: false };
      canvas.style.cursor = 'default';
      canvas.releasePointerCapture(event.pointerId);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
    };
  }, [width, height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return undefined;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function frame(time) {
      const dtSeconds = lastTimeRef.current ? Math.min(0.033, (time - lastTimeRef.current) / 1000) : 0.016;
      lastTimeRef.current = time;

      updatePlanets(planetsRef.current, width, height, dtSeconds);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#f5f5f0';
      ctx.fillRect(0, 0, width, height);
      drawGuides(ctx, width, height);
      drawCornerMarks(ctx, width, height);

      const textX = 24;
      const textWidth = width - textX * 2;
      const baseY = 38;

      ctx.fillStyle = '#111111';
      ctx.font = BODY_FONT;

      const targetTextHeight = height * 0.7;
      const lineBudget = Math.max(1, Math.floor(targetTextHeight / LINE_HEIGHT));
      const drawCount = Math.min(lines.length, lineBudget);

      for (let i = 0; i < drawCount; i += 1) {
        const line = lines[i];
        const y = baseY + i * LINE_HEIGHT;
        const intervals = getLineOpenIntervals(y - 8, textWidth, planetsRef.current, 0, 8).map(([a, b]) => [a + textX, b + textX]);
        drawLineWithCollisions(ctx, line.text, y, intervals);
      }

      for (let i = 0; i < planetsRef.current.length; i += 1) {
        const planet = planetsRef.current[i];
        let sprite = null;
        if (i < 2) {
          sprite = decorativePlanetSpritesRef.current[i];
        } else if (planet.accent) {
          sprite = decorativePlanetSpritesRef.current[2];
        }
        drawPlanet(ctx, planet, sprite);
      }

      drawGlobalNoise(ctx, width, height);
      animationRef.current = requestAnimationFrame(frame);
    }

    animationRef.current = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [width, height, lines]);

  return <canvas ref={canvasRef} aria-label="Orbital myth canvas" />;
}

