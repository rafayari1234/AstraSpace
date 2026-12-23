"use strict";
const $ = (selector) => document.querySelector(selector);
const space = $("#space"),
  ctx = space.getContext("2d");
const tau = 2 * Math.PI,
  { sin, cos, sqrt, abs } = Math;
// Rounded planetary data from NASA's Planetary Fact Sheet (metric).
// Last three numbers are display radius, orbit radius and starting angle.
const bodies = [
  [
    "Sun",
    "Star",
    1392700,
    0,
    0,
    "Our star supplies the light and heat that make life on Earth possible.",
    56,
    0,
    0,
  ],
  [
    "Mercury",
    "Rocky planet",
    4879,
    57.9,
    88,
    "The smallest planet also completes the fastest trip around the Sun.",
    8,
    100,
    3.55,
  ],
  [
    "Venus",
    "Rocky planet",
    12104,
    108.2,
    224.7,
    "A dense atmosphere traps heat, making Venus the hottest planet.",
    14,
    160,
    5.44,
  ],
  [
    "Earth",
    "Rocky planet",
    12756,
    149.6,
    365.25,
    "Liquid oceans cover most of our home planet. Its one natural satellite is the Moon.",
    17,
    222,
    2.03,
  ],
  [
    "Mars",
    "Rocky planet",
    6792,
    228,
    687,
    "Iron oxides give the surface of Mars its rusty red appearance.",
    12,
    284,
    0.38,
  ],
  [
    "Jupiter",
    "Gas giant",
    142984,
    778.5,
    4331,
    "The largest planet hosts a vast storm called the Great Red Spot.",
    43,
    373,
    3.08,
  ],
  [
    "Saturn",
    "Gas giant",
    120536,
    1432,
    10747,
    "Its bright rings are made of countless pieces of ice and rock.",
    34,
    463,
    5.94,
  ],
  [
    "Uranus",
    "Ice giant",
    51118,
    2867,
    30589,
    "Uranus spins nearly on its side as it travels around the Sun.",
    23,
    548,
    1.03,
  ],
  [
    "Neptune",
    "Ice giant",
    49528,
    4515,
    59800,
    "The outermost planet has extraordinarily fast winds.",
    22,
    634,
    4.11,
  ],
].map(
  ([name, type, diameter, distance, days, fact, size, orbit, start], id) => ({
    name,
    type,
    diameter,
    distance,
    days,
    fact,
    size,
    orbit,
    start,
    id,
  }),
);

const moon = {
  name: "Moon",
  id: 9,
  type: "Earth’s satellite",
  size: 3,
  diameter: 3475,
  distance: 0.3844,
  days: 27.32,
  fact: "The Moon turns once each time it orbits Earth, so the same side usually faces us.",
};
const objects = [...bodies, moon];
// Trackball rotations use screen axes. Each drag composes a new rotation
// with the previous one, so crossing a pole never hits a pitch limit.
const identity = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];
function multiply(a, b) {
  const c = [];
  for (let row = 0; row < 9; row += 3)
    for (let col = 0; col < 3; col++)
      c.push(
        a[row] * b[col] + a[row + 1] * b[col + 3] + a[row + 2] * b[col + 6],
      );
  return c;
}
function dragMatrix(x, y) {
  const a = Math.hypot(x, y);
  if (!a) return identity();
  const u = -y / a,
    v = x / a,
    c = cos(a),
    s = sin(a),
    t = 1 - c;
  return [
    c + u * u * t,
    u * v * t,
    v * s,
    u * v * t,
    c + v * v * t,
    -u * s,
    -v * s,
    u * s,
    c,
  ];
}
let systemRotation = identity(),
  objectRotation = identity(),
  chapterRotation = identity();
let rotatingUntil = 0,
  chapterZoom = 1;
function orient(id, rotation) {
  const a = [0, 0, 0.02, 0.27, 0.27, -0.07, -0.34, 1.35, 0.25, 0][id];
  const axis = [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  return multiply(
    rotation,
    multiply(axis, dragMatrix(0, id === 6 ? 0.263 : 0)),
  );
}
// Inverse projection. Turn each visible surface normal into latitude and longitude.
// Reuse one lookup per globe size as the texture spins about its local axis.
const rotatedLookup = new Map();
function surfaceMap(d, m) {
  const signature = m.join(",");
  const old = rotatedLookup.get(d);
  if (old?.signature === signature) return old;
  const data = old?.data || new Float32Array(d * d * 4);
  for (let j = 0; j < d; j++)
    for (let i = 0; i < d; i++) {
      const x = (2 * i + 1) / d - 1,
        y = (2 * j + 1) / d - 1,
        z = sqrt(1 - x * x - y * y);
      if (!Number.isFinite(z)) continue;
      const u = m[0] * x + m[3] * y + m[6] * z,
        v = m[1] * x + m[4] * y + m[7] * z,
        w = m[2] * x + m[5] * y + m[8] * z;
      const k = 4 * (j * d + i);
      data[k] = (Math.atan2(u, w) / tau + 0.5) * 2048;
      data[k + 1] =
        Math.min(
          1023,
          Math.floor(
            (Math.asin(Math.max(-1, Math.min(1, v))) / Math.PI + 0.5) * 1024,
          ),
        ) * 2048;
      data[k + 2] = -0.79 * x - 0.3 * y + 0.45 * z;
      data[k + 3] = z;
    }
  const lookup = { data, signature };
  rotatedLookup.set(d, lookup);
  return lookup;
}

// Precompute sphere coordinates, then shift longitude to simulate axial rotation.
const maps = [],
  geometry = new Map(),
  frames = new Map();
async function loadMap(src, id) {
  const img = new Image();
  img.src = src;
  await img.decode();
  if (id === 12) {
    maps[id] = img;
    return;
  }
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, 2048, 1024);
  maps[id] = g.getImageData(0, 0, 2048, 1024).data;
}
function coordinates(d) {
  if (geometry.has(d)) return geometry.get(d);
  const data = new Float32Array(d * d * 4);
  for (let j = 0; j < d; j++)
    for (let i = 0; i < d; i++) {
      let x = (2 * i + 1) / d - 1,
        y = (2 * j + 1) / d - 1,
        z = sqrt(1 - x * x - y * y),
        k = (j * d + i) * 4;
      if (!Number.isFinite(z)) continue;
      data[k] = (Math.atan2(x, z) / tau + 0.5) * 2048;
      data[k + 1] = Math.floor((Math.asin(y) / Math.PI + 0.5) * 1024) * 2048;
      data[k + 2] = -0.79 * x - 0.3 * y + 0.45 * z;
      data[k + 3] = z;
    }
  geometry.set(d, data);
  return data;
}
let spin = 0;
function globe(id, d, angle, matrix) {
  const key = id + "-" + d,
    shift = Math.floor((angle * 2048) / tau);
  let f = frames.get(key);
  if (!f) {
    const c = document.createElement("canvas");
    c.width = c.height = d;
    const g = c.getContext("2d");
    f = { c, g, img: g.createImageData(d, d) };
    frames.set(key, f);
  }
  const map = matrix ? surfaceMap(d, matrix) : null;
  if (f.shift === shift && f.signature === map?.signature) return f.c;
  f.signature = map?.signature;
  const xyz = map?.data || coordinates(d),
    out = f.img.data,
    tex = maps[id];
  for (let k = 0; k < xyz.length; k += 4) {
    const z = xyz[k + 3];
    if (!z) continue;
    const p = 4 * (xyz[k + 1] + ((xyz[k] - shift) & 2047)),
      l = xyz[k + 2];
    const light = id === 0 ? 1.14 : 0.077 + 1.15 * sqrt(Math.max(0, l));
    const cloud = id === 3 ? maps[10][p] * 0.003 : 0;
    const rim = (1 - z) ** 3 * (id === 3 ? 1 : 0.25);
    for (let n = 0; n < 3; n++) {
      let color = tex[p + n];
      if (id === 3) color = color * (1 - cloud) + cloud * 255;
      out[k + n] =
        color * light +
        rim * (n === 0 ? 65 : n === 1 ? 150 : 255) +
        (id === 3 && l < 0 ? maps[11][p + n] * Math.min(1.8, -l * 6) : 0);
    }
    out[k + 3] = 255;
  }
  f.g.putImageData(f.img, 0, 0);
  f.shift = shift;
  return f.c;
}
function paint(g, id, x, y, r, angle = 0, rotation = null) {
  g.save();
  g.translate(x, y);
  if (id === 0 || id === 3) {
    const R = r * (id === 0 ? 3.4 : 1.38),
      halo = g.createRadialGradient(0, 0, r * 0.97, 0, 0, R);
    const rgb = id === 0 ? "255,119,20" : "59,151,255";
    for (const [p, a] of [
      [0, 0.88],
      [0.12, 0.31],
      [0.42, 0.085],
      [1, 0],
    ])
      halo.addColorStop(p, "rgba(" + rgb + "," + a + ")");
    g.fillStyle = halo;
    g.fillRect(-R, -R, 2 * R, 2 * R);
  }
  const matrix = rotation ? orient(id, rotation) : null;
  if (!matrix)
    g.rotate([0, 0, 0.02, 0.27, 0.27, -0.07, -0.34, 1.35, 0.25, 0][id]);
  function rings(from) {
    g.save();
    if (matrix) {
      g.rotate(Math.atan2(-matrix[1], matrix[4]));
      if (matrix[7] > 0) from = Math.PI - from;
    }
    for (let i = 0; i < 160; i += r < 48 ? 3 : 1) {
      if (i > 115 && i < 124) continue;
      const a = r * (1.22 + i * 0.0067);
      g.strokeStyle =
        "rgba(235,211,173," +
        (0.56 +
          0.15 * sin(i * 41) +
          0.1 * cos(i * 0.12) -
          (i < 28 ? 0.38 : 0)) +
        ")";
      g.lineWidth = Math.max(0.26, r * (r < 48 ? 0.025 : 0.009));
      g.beginPath();
      g.ellipse(
        0,
        0,
        a,
        a * (matrix ? Math.max(0.002, Math.abs(matrix[7])) : 0.26),
        0,
        from,
        from + Math.PI,
      );
      g.stroke();
    }
    g.restore();
  }
  if (id === 6) rings(Math.PI);
  const d =
    matrix && (performance.now() < rotatingUntil || (g === ctx && fly < 1))
      ? 240
      : r > 195
        ? matrix
          ? 520
          : 640
        : r > 85
          ? 400
          : r > 35
            ? 180
            : 88;
  g.drawImage(globe(id, d, angle, matrix), -r, -r, 2 * r, 2 * r);
  if (id === 6) rings(0);
  g.restore();
}
function icon(id, d = 90) {
  const c = document.createElement("canvas");
  c.width = c.height = d;
  paint(c.getContext("2d"), id, d / 2, d / 2, d * (id === 6 ? 0.21 : 0.36));
  return c;
}
let w,
  h,
  scale,
  clock = 0,
  yaw = 0,
  tilt = innerWidth < 700 ? 0.98 : 0.36,
  zoom = 1,
  focus = null,
  paused = false,
  speed = 1,
  targets = [];
function resize() {
  w = innerWidth;
  h = innerHeight;
  scale = Math.min(w / 1380, (h - 200) / 630);
  for (const c of [space, $("#sky")]) {
    const ratio = Math.min(devicePixelRatio, 2);
    c.width = w * ratio;
    c.height = h * ratio;
    c.getContext("2d").scale(ratio, ratio);
  }
  const g = $("#sky").getContext("2d");
  if (maps[12]) {
    g.globalAlpha = 0.64;
    g.drawImage(maps[12], 0, 0, w, h);
    g.globalAlpha = 1;
  }
  for (let i = 0; i < Math.min(880, w * 0.85); i++) {
    const x = Math.random() * w,
      y = h * 0.69 - x * 0.34 + (Math.random() + Math.random() - 1) * h * 0.49;
    const r = 5 + Math.random() * 95,
      glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, i % 3 ? "#315aca0b" : "#9961c00b");
    glow.addColorStop(1, "transparent");
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < (w * h) / 190; i++) {
    const x = Math.random() * w,
      y = Math.random() * h,
      r = Math.random() ** 6 * 1.25 + 0.25;
    g.globalAlpha = 0.18 + Math.random() * 0.72;
    g.fillStyle = i % 4 ? "#eaf5ff" : "#96bbff";
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
    if (r > 1.43) {
      g.fillRect(x - 4, y - 0.35, 8, 0.7);
      g.fillRect(x - 0.35, y - 4, 0.7, 8);
    }
  }
}
window.onresize = resize;
resize();
// Rotate each circular orbit in 3D and project it onto the screen.
function project(radius, angle) {
  const x = radius * cos(angle + yaw),
    z = radius * sin(angle + yaw),
    y = z * sin(tilt);
  const X = x * 0.986 + y * 0.165,
    Y = y * 0.986 - x * 0.165,
    Z = z * cos(tilt);
  const m = systemRotation;
  const depth = touring ? Z : m[6] * X + m[7] * Y + m[8] * Z;
  const k = (scale * systemZoom * 3200) / (3200 - depth);
  const px = w * 0.5 + k * (touring ? X : m[0] * X + m[1] * Y + m[2] * Z);
  const py =
    h * (touring ? 0.435 : 0.47) +
    k * (touring ? Y : m[3] * X + m[4] * Y + m[5] * Z);
  return { x: px, y: py, depth, k };
}
function enabled(id) {
  return $(id).getAttribute("aria-pressed") === "true";
}
// Camera flight blends the solar system view with a tracked planet view.
let systemZoom = 1,
  goal = 1,
  landing = true,
  touring = false,
  hover = null,
  fly = 1,
  last = 0;
const belt = Array.from({ length: 1200 }, () => [
  305 + Math.random() * 22,
  Math.random() * tau,
  Math.random() * 1.45 + 0.25,
]);
let from = [],
  current = [],
  opacity = 0,
  oldOpacity = 0;
let elapsed = 0,
  manual = false,
  previous = null;
function view(id) {
  previous = focus;
  objectRotation = identity();
  elapsed = 0;
  $("#flight").hidden = !touring;
  $("#recap").hidden = true;
  document.body.classList.toggle("onTour", touring);

  from = current;
  oldOpacity = opacity;
  fly = 0;
  goal = zoom = 1;
  spin = 0;
  hover = null;
  $("#hint").hidden = true;
  landing = id === "home";
  document.body.classList.toggle("landing", landing);
  $("#hero").hidden = !landing;
  $("#explore").classList.toggle("active", id === null);
  focus = landing ? 3 : id;
  document.body.classList.toggle("exploring", !landing && !touring);
  $("#heading").hidden = focus !== null;
  $("aside").hidden = landing || id === null;
  for (const [i, btn] of [...$("#objects").children].entries())
    btn.classList.toggle("chosen", i === focus);
  const dock = $("#objects"),
    active = dock.querySelector(".chosen");
  if (active && !touring && !landing)
    dock.scrollLeft =
      active.offsetLeft - (dock.clientWidth - active.offsetWidth) / 2;
  if (!touring && !landing && id !== null) {
    info(id);
    const panel = $("aside");
    panel.getAnimations().forEach((a) => a.cancel());
    panel.animate(
      [
        { opacity: 0, translate: "0 12px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 400, delay: 180, fill: "backwards", easing: "ease-out" },
    );
  }
}
function select(id) {
  if (touring) endStory();
  touring = false;
  view(id);
}
// A sparse foreground star layer gives a sense of depth during flight.
const dust = Array.from({ length: 190 }, () => [
  Math.random() * tau,
  Math.random(),
  Math.random(),
]);
function draw() {
  ctx.clearRect(0, 0, w, h);
  targets = [];
  if (fly < 1) {
    ctx.globalAlpha = 0.55 * sin(Math.PI * fly);
    ctx.strokeStyle = "#d2e4ff";
    ctx.beginPath();
    for (const [angle, distance, depth] of dust) {
      const radius = distance * w * (0.4 + fly * 0.65),
        len = 1 + depth * distance * 22;
      const x = w * 0.58 + radius * cos(angle),
        y = h * 0.44 + radius * sin(angle);
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * cos(angle), y + len * sin(angle));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const t = fly * fly * (3 - 2 * fly),
    mobile = w <= 800 && h > 590;
  opacity = oldOpacity * (1 - t) + (focus === null ? t : 0);
  ctx.globalAlpha = opacity;
  if (opacity > 0.01) {
    if (touring || enabled("#paths")) {
      ctx.strokeStyle = "rgba(170,196,238,.36)";
      ctx.lineWidth = 0.9;
      for (const b of bodies.slice(1)) {
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const p = project(b.orbit, (i * tau) / 160);
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#d8b89599";
    for (const [r, a, s] of belt) {
      const p = project(r, a + clock * 0.019);
      ctx.fillRect(p.x, p.y, s * p.k, s * p.k);
    }
  }
  ctx.globalAlpha = 1;
  current = objects.map((b) => {
    const parent = b.id === 9 ? bodies[3] : b;
    const p = project(
      parent.orbit,
      parent.start + clock * 0.075 * sqrt(88 / (parent.days || 88)),
    );
    let x = p.x,
      y = p.y,
      r = b.size * p.k,
      alpha = focus === null ? 1 : 0;
    if (b.id === 9) {
      x += 1.46 * 17 * p.k * cos(clock * 0.24 + 0.44);
      y += 1.2 * 17 * p.k * sin(clock * 0.24 + 0.44);
    }
    if (focus === b.id) {
      x = w * (mobile ? 0.5 : landing ? 0.722 : 0.35);
      y = h * (mobile ? (landing ? 0.582 : 0.265) : landing ? 0.46 : 0.44);
      r =
        (mobile
          ? Math.min(w * 0.34, h * (landing ? 0.191 : 0.137))
          : Math.min(w * 0.218, h * (landing ? 0.322 : 0.284))) * zoom;
      if (b.id === 6) {
        const axis = orient(6, objectRotation);
        const projectedHeight = Math.sqrt(1 - axis[4] ** 2);
        const fit = mobile
          ? Math.min(w * 0.46, (h * 0.179) / Math.max(0.01, projectedHeight))
          : Math.min(
              w * 0.306,
              Math.max(h * 0.41 - 85, h * 0.225) /
                Math.max(0.01, projectedHeight),
            );
        r = Math.min(r * 0.64, (fit * zoom) / 2.29);
      }
      if (touring) {
        x = w * (mobile ? 0.5 : 0.68);
        y = h * (mobile ? 0.323 : 0.48);
        r =
          Math.min(
            mobile ? w * 0.35 : w * 0.235,
            h * (mobile ? 0.182 : 0.332),
          ) *
          (b.id === 6 ? 0.59 : 1) *
          (0.91 + (0.14 * elapsed) / 7);
      }
      alpha = 1;
    }
    const start = from[b.id];
    // The rest of the system expands away from the target as the camera flies in.
    if (
      !touring &&
      !landing &&
      focus !== null &&
      focus !== b.id &&
      from[focus] &&
      t < 1
    ) {
      x = w * (mobile ? 0.5 : 0.35) + (start.x - from[focus].x) * 3.6;
      y = h * 0.44 + (start.y - from[focus].y) * 3.6;
      r = start.r * 2.2;
    }
    if (start && t < 1) {
      x = start.x + (x - start.x) * t;
      y = start.y + (y - start.y) * t;
      r = start.r + (r - start.r) * t;
      alpha = start.alpha + (alpha - start.alpha) * t;
      // Follow an arc on approach. Separate departing and arriving worlds.
      const arc = sin(t * Math.PI);
      if (previous !== null && focus !== null && previous !== focus) {
        if (b.id === previous) {
          x -= w * 0.31 * arc;
          alpha *= 1 - t;
        }
        if (b.id === focus) {
          x += w * 0.17 * arc;
          alpha *= t;
        }
      } else if (b.id === focus || b.id === previous) {
        y -= h * 0.058 * arc;
      }
    }
    return { x, y, r, alpha, b, depth: p.depth };
  });
  const occupied = [];
  for (const p of current.slice().sort((a, b) => a.depth - b.depth)) {
    const { x, y, r, alpha, b } = p;
    if (alpha < 0.01 || (b.id === 9 && (touring || focus === 3 || landing)))
      continue;
    ctx.globalAlpha = alpha;
    const angle =
      clock *
        (b.id === 3 ? 0.052 : 0.09) *
        (b.id === 2 || b.id === 7 ? -1 : 1) +
      (b.id === focus ? spin : 0) +
      (b.id === 3 ? -0.46 : 0);
    if (hover === b.id && focus === null) {
      ctx.shadowColor = "#f5cf9b";
      ctx.shadowBlur = 18;
    }
    paint(
      ctx,
      b.id,
      x,
      y,
      r,
      angle,
      !touring && b.id === focus ? objectRotation : null,
    );
    ctx.shadowBlur = 0;
    if (b.id === 3 && (touring || focus === 3)) {
      const a = clock * 0.24 + 0.44,
        ratio = mobile ? 1.27 : 1.46;
      const mx = x + ratio * r * cos(a),
        my = y + r * 1.2 * sin(a);
      paint(ctx, 9, mx, my, r * 0.176, a);
      if (!touring) {
        current[9] = {
          x: mx,
          y: my,
          r: r * 0.176,
          b: moon,
          alpha: 1,
          depth: 1,
        };
        targets.push({ x: mx, y: my, r: Math.max(12, r * 0.176), id: 9 });
      }
    }
    if (fly > 0.7 && (focus === null || b.id === focus))
      targets.push({ x, y, r: Math.max(13, r), id: b.id });
    if (
      b.id !== 9 &&
      (touring || enabled("#labels")) &&
      opacity > 0.65 &&
      focus === null
    ) {
      ctx.save();
      ctx.font = (mobile ? 10 : 14) + "px Arial";
      ctx.textAlign = "center";
      ctx.shadowColor = "black";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#f4f6ff";
      let ly = y + r + 18;
      if (occupied.some(([a, c]) => abs(a - x) < 55 && abs(ly - c) < 17))
        ly = y - r - 9;
      ctx.fillText(b.name, x, ly);
      occupied.push([x, ly]);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
function animate(now) {
  const realTime = (now - last) / 1000,
    dt = Math.min(0.08, realTime);
  last = now;
  if (scrollY > h || document.hidden) {
    requestAnimationFrame(animate);
    return;
  }
  if (touring) {
    playFrame(realTime);
    requestAnimationFrame(animate);
    return;
  }
  if (!paused && !modal.open) clock += dt * speed;
  fly = Math.min(1, fly + Math.min(0.14, realTime) * 0.77);
  zoom += (goal - zoom) * (1 - Math.exp(-dt * 9));
  if (focus === null) systemZoom = zoom;
  draw();
  requestAnimationFrame(animate);
}
// Object selection and information
const fields = [
  ["Diameter", "diameter", " km"],
  ["Mean distance from Sun", "distance", " million km"],
  ["Orbital period", "days", " days"],
];
function value(body, key, unit) {
  return body[key] ? body[key].toLocaleString("en-US") + unit : "—";
}
function info(id) {
  const panel = $("aside");
  if (id === null) return;
  const b = objects[id];
  panel.innerHTML =
    "<button>← Back to system</button><small>" +
    b.type.toUpperCase() +
    "</small><h1>" +
    b.name +
    "</h1><p>" +
    b.fact +
    "</p>";
  for (const [label, key, unit] of fields) {
    if (b[key])
      panel.innerHTML +=
        '<div class="row"><span>' +
        (id === 9 && key === "distance" ? "From Earth" : label) +
        "</span><b>" +
        (id === 9 && key === "distance" ? "384,400 km" : value(b, key, unit)) +
        "</b></div>";
  }
  if (!touring) {
    const read = document.createElement("button");
    read.textContent = "Open full chapter →";
    read.className = "read";
    read.onclick = () => {
      chooseWorld(id);
      go("atlas");
    };
    panel.append(read);
  }
  panel.querySelector("button").onclick = () => select(null);
  panel.scrollTop = 0;
}
function reset() {
  systemRotation = identity();
  yaw = 0;
  tilt = w < 700 ? 0.98 : 0.36;
  clock = 0;
  select(null);
}
$("#reset").onclick = reset;
$("#explore").onclick = $("#enter").onclick = () => select(null);
$("#home").onclick = () => select("home");
$("#home").onkeydown = (e) => {
  if (e.key === "Enter") select("home");
};
function magnify(factor) {
  goal = Math.min(focus === null ? 6 : 2.8, Math.max(0.42, goal * factor));
}
$("#plus").onclick = () => magnify(1.2);
$("#minus").onclick = () => magnify(1 / 1.2);
space.onwheel = (e) => {
  if (touring || (!e.shiftKey && (landing || scrollY > 10))) return;
  e.preventDefault();
  magnify(Math.exp(-(e.deltaY || e.deltaX) * 0.001));
};
for (const id of ["#labels", "#paths"])
  $(id).onclick = () => {
    if (focus !== null) select(null);
    $(id).setAttribute("aria-pressed", !enabled(id));
  };
const pauseIcon = $("#pause").innerHTML;
$("#pause").onclick = function () {
  paused = !paused;
  this.innerHTML = paused
    ? '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4L20 12L6 20Z"/></svg>'
    : pauseIcon;
  this.title = paused ? "Play simulation" : "Pause simulation";
};
$(".controls input").oninput = function () {
  speed = [0.25, 0.5, 1, 2, 5, 10, 20][this.value];
  $(".controls output").textContent = speed + "×";
};
$("#full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    alert("Use F11 in your browser for fullscreen.");
  }
};
function hit(e) {
  return targets
    .slice()
    .reverse()
    .find(
      (p) =>
        Math.hypot(
          e.clientX - p.x,
          e.clientY - space.getBoundingClientRect().top - p.y,
        ) < p.r,
    );
}
const fingers = new Map();
let moved = false;
function gap() {
  const [a, b] = [...fingers.values()];
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}
space.onpointerdown = (e) => {
  space.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, e);
  moved = fingers.size > 1;
};
space.onpointermove = (e) => {
  const old = fingers.get(e.pointerId);
  if (!old) {
    space.style.cursor = hit(e) ? "pointer" : "grab";
    return;
  }
  const dx = e.clientX - old.clientX,
    dy = e.clientY - old.clientY;
  if (!moved && Math.hypot(dx, dy) < 4) return;
  moved = true;
  if (fingers.size === 2) {
    const before = gap();
    fingers.set(e.pointerId, e);
    magnify((gap() + 1) / (before + 1));
    return;
  }
  fingers.set(e.pointerId, e);
  if (focus !== null) {
    rotatingUntil = performance.now() + 120;
    const r = Math.max(85, current[focus]?.r || 160);
    objectRotation = multiply(dragMatrix(dx / r, dy / r), objectRotation);
  } else {
    systemRotation = multiply(
      dragMatrix(dx * 0.007, dy * 0.007),
      systemRotation,
    );
  }
};
space.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  const p = hit(e);
  if (!moved && p && (landing || focus === null || (p.id === 9 && focus !== 9)))
    select(p.id);
};
space.onpointercancel = (e) => fingers.delete(e.pointerId);
const modal = $("dialog"),
  article = $("article");
$("#close").onclick = () => modal.close();
document.onkeydown = (e) => {
  if (touring) return;
  if (scrollY > 100 || modal.open) return;
  if (e.key === "Escape") select(null);
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    $("#pause").click();
  }
};
// Compare any two planets
$("#compare").onclick = () => {
  article.innerHTML =
    '<small>PLANET DATA</small><h2>Compare planets</h2><div class="pair"></div><div id="data"></div>';
  const picks = [3, 5].map((id) => {
    const box = document.createElement("div"),
      menu = document.createElement("select");
    menu.setAttribute(
      "aria-label",
      "Planet " + ($(".pair").childElementCount + 1),
    );
    for (const b of bodies.slice(1)) menu.add(new Option(b.name, b.id));
    menu.value = id;
    box.append(icon(id, 340), menu);
    $(".pair").append(box);
    return menu;
  });
  function update() {
    const [a, b] = picks.map((p) => bodies[p.value]);
    // Use one scale for the two equatorial diameters, including Saturn's globe only.
    const biggest = Math.max(a.diameter, b.diameter);
    const common = Math.min(
      0.43,
      (biggest * 0.21) / ([a, b].find((x) => x.id === 6)?.diameter || 1),
    );
    for (const p of picks) {
      const canvas = p.previousSibling,
        g = canvas.getContext("2d");
      g.clearRect(0, 0, 340, 340);
      paint(
        g,
        +p.value,
        170,
        170,
        (340 * common * bodies[p.value].diameter) / biggest,
      );
    }
    const large = a.diameter >= b.diameter ? a : b,
      small = large === a ? b : a;
    const explanation =
      a === b
        ? "Choose two different planets to compare their sizes."
        : large.name +
          " is " +
          (large.diameter / small.diameter).toFixed(2) +
          " times as wide as " +
          small.name +
          ".";
    $("#data").innerHTML =
      fields
        .map(
          ([label, key, unit]) =>
            '<div class="row"><b>' +
            value(a, key, unit) +
            "</b><span>" +
            label +
            "</span><b>" +
            value(b, key, unit) +
            "</b></div>",
        )
        .join("") +
      "<p><b>" +
      explanation +
      "</b><br>Both globes use the same scale. Diameters exclude rings.</p>";
  }
  picks.forEach((p) => (p.onchange = update));
  update();
  modal.showModal();
};
// Quiz locks the choices after each answer.
const questions = [
  ["Which planet has the shortest year?", 1, 2, 3, 1, 4],
  ["Which planet is the hottest?", 2, 1, 2, 5, 8],
  ["Where is the Great Red Spot?", 5, 5, 4, 6, 7],
  ["Which planet spins nearly on its side?", 7, 3, 6, 8, 7],
  ["Which planet is farthest from the Sun?", 8, 7, 8, 6, 5],
];
const advanced = [
  [
    "What does the Sun orbit?",
    1,
    ["Earth", "The Milky Way’s centre", "Jupiter", "Polaris"],
    "One galactic circuit takes roughly 230 million years.",
  ],
  [
    "Why do planetary trails change when we follow the Sun?",
    2,
    [
      "Gravity switches off",
      "Planets stop moving",
      "We subtract the Sun’s shared motion",
      "Time reverses",
    ],
    "The same trajectory looks different in a different reference frame.",
  ],
  [
    "What drives Earth's seasons?",
    0,
    [
      "Axial tilt",
      "Daily rotation alone",
      "Cloud cover",
      "Changing distance alone",
    ],
    "A tilted axis changes the duration and angle of sunlight.",
  ],
  [
    "How long is a circular orbit at 4 AU around the Sun?",
    3,
    ["2 years", "4 years", "16 years", "8 years"],
    "Kepler’s law gives the square root of 4 cubed, which is 8 years.",
  ],
  [
    "Which region is inferred from long-period comets?",
    1,
    ["Main belt", "Oort Cloud", "Solar corona", "Orion Spur"],
    "Distant comet paths point to a vast reservoir of icy bodies.",
  ],
];

for (const [title, answer, options, feedback] of advanced)
  questions.push([title, answer, 0, 1, 2, 3]);
let index, score;
function startQuiz() {
  index = score = 0;
  question();
}
$("#quiz").onclick = () => {
  startQuiz();
  modal.showModal();
};
function question() {
  if (index === questions.length) {
    article.innerHTML =
      "<small>QUIZ COMPLETE</small><h2>Your score is " +
      score +
      " / " +
      questions.length +
      '</h2><button class="primary">Try again</button>';
    $("article button").onclick = startQuiz;
    return;
  }
  const [title, answer, ...choices] = questions[index];
  const extra = advanced[index - 5];
  article.innerHTML =
    "<small>SPACE QUIZ &nbsp; " +
    (index + 1) +
    " / " +
    questions.length +
    "</small><h2>" +
    title +
    "</h2>";
  for (const id of choices) {
    const btn = document.createElement("button");
    btn.textContent = extra ? extra[2][id] : bodies[id].name;
    btn.onclick = () => {
      if (id === answer) score++;
      else btn.className = "bad";
      article.querySelectorAll("button").forEach((b, i) => {
        b.disabled = true;
        if (choices[i] === answer) b.className = "good";
      });
      const msg = document.createElement("p");
      msg.textContent =
        (id === answer
          ? "Correct! "
          : "Answer • " +
            (extra ? extra[2][answer] : bodies[answer].name) +
            ". ") + (extra ? extra[3] : bodies[answer].fact);
      const next = document.createElement("button");
      next.className = "primary";
      next.textContent =
        ++index === questions.length ? "See score" : "Next question →";
      next.onclick = question;
      article.append(msg, next);
    };
    article.append(btn);
  }
}
space.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  $("#sky").style.translate =
    (w / 2 - e.clientX) * 0.019 + "px " + (h / 2 - e.clientY) * 0.019 + "px";
  const p = hit(e),
    tip = $("#hint");
  hover = null;
  tip.hidden = true;
  if (p && focus === null && !fingers.size) {
    const b = objects[p.id];
    hover = b.id;
    tip.innerHTML =
      "<b>" +
      b.name +
      "</b>" +
      (p.id === 9
        ? "384,400 km from Earth<br>"
        : p.id
          ? b.distance + " million km from the Sun<br>"
          : "") +
      b.fact;
    tip.style.left = Math.max(4, Math.min(w - 226, e.clientX + 15)) + "px";
    tip.style.top = Math.max(8, Math.min(h - 175, e.clientY + 15)) + "px";
    tip.hidden = false;
  }
});
space.onpointerleave = () => {
  hover = null;
  $("#hint").hidden = true;
};
document.addEventListener("keydown", (e) => {
  if (touring || scrollY > 100 || modal.open || e.target.tagName === "INPUT")
    return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const id = ((focus ?? 0) + (e.key === "ArrowRight" ? 1 : 9)) % 10;
    view(id);
  }
});
Promise.all(textures.map(loadMap)).then(() => {
  resize();
  for (const b of objects) {
    const btn = document.createElement("button");
    btn.append(icon(b.id), b.name);
    btn.onclick = () => select(b.id);
    $("#objects").append(btn);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => initAcademy());
  else initAcademy();
  document.body.inert = false;
  view("home");
  fly = 1;
  requestAnimationFrame(animate);
});
$("#theme").onclick = function () {
  this.setAttribute("aria-pressed", document.body.classList.toggle("light"));
};
