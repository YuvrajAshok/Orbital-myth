const MIN_RADIUS = 30;
const MAX_RADIUS = 78;

function random(min, max) {
  return min + Math.random() * (max - min);
}

export function createPlanets(width, height, count = 5) {
  const planets = [];

  for (let i = 0; i < count; i += 1) {
    const radius = random(MIN_RADIUS, MAX_RADIUS);
    const x = random(radius + 50, Math.max(radius + 50, width - radius - 50));
    const y = random(radius + 80, Math.max(radius + 80, height - radius - 40));
    const speed = random(14, 34);
    const angle = random(0, Math.PI * 2);

    planets.push({
      id: i + 1,
      x,
      y,
      radius,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      pausedByUser: false,
      isDragging: false,
      hasRing: i === 1,
      accent: i === count - 1,
    });
  }

  return planets;
}

export function clampPlanetToBounds(planet, width, height) {
  planet.x = Math.min(width - planet.radius, Math.max(planet.radius, planet.x));
  planet.y = Math.min(height - planet.radius, Math.max(planet.radius, planet.y));
}

export function updatePlanets(planets, width, height, dtSeconds) {
  for (const planet of planets) {
    if (planet.pausedByUser || planet.isDragging) continue;

    planet.x += planet.vx * dtSeconds;
    planet.y += planet.vy * dtSeconds;

    if (planet.x + planet.radius >= width || planet.x - planet.radius <= 0) {
      planet.vx *= -1;
      planet.x = Math.min(width - planet.radius, Math.max(planet.radius, planet.x));
    }

    if (planet.y + planet.radius >= height || planet.y - planet.radius <= 0) {
      planet.vy *= -1;
      planet.y = Math.min(height - planet.radius, Math.max(planet.radius, planet.y));
    }
  }
}

export function hitTestPlanet(planets, px, py) {
  for (let i = planets.length - 1; i >= 0; i -= 1) {
    const planet = planets[i];
    const dx = px - planet.x;
    const dy = py - planet.y;
    if (dx * dx + dy * dy <= planet.radius * planet.radius) {
      return planet;
    }
  }
  return null;
}

