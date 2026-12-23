"use strict";
// Spin duration in hours, gravity in m/s², three simplified regions, then chapter text.
const chapters = [
  [
    600,
    274,
    "Core|Radiative zone|Convection zone",
    "Why does the Sun shine?",
    "Gravity compresses hydrogen in the core. At roughly 15 million °C, hydrogen nuclei can fuse into helium. A little mass becomes energy. Pressure from the hot plasma balances the inward pull of gravity.",
    "Energy travels through the radiative zone by repeated absorption and emission. Farther out, rising hot plasma carries energy by convection. The visible photosphere is about 5,500 °C. The Sun is plasma, so its equator spins faster than its poles.",
    "Dark sunspots are cooler regions threaded by strong magnetic fields. Sometimes the Sun ejects clouds of plasma. On Earth, disturbances in our magnetic environment can produce auroras. Parker Solar Probe samples the outer atmosphere directly.",
  ],
  [
    1407.6,
    3.7,
    "Metal core|Mantle|Crust",
    "How can ice survive so close to the Sun?",
    "Mercury’s axis is barely tilted. Some crater floors near the poles never receive direct sunlight. In those cold traps, water ice can persist even though sunlit terrain can reach about 430 °C.",
    "An unusually large iron-rich core leaves a thin rocky shell. Mercury has an exosphere so sparse that it barely redistributes heat. Nights can reach about −180 °C. Long cliffs record how the planet shrank as it cooled.",
    "MESSENGER mapped the planet from orbit and found evidence of polar ice. Mercury rotates three times in two trips around the Sun. This 3 to 2 resonance means one sunrise to the next takes about 176 Earth days.",
  ],
  [
    5832.5,
    8.9,
    "Metal core|Mantle|Crust",
    "Why is Venus hotter than Mercury?",
    "A thick carbon dioxide atmosphere absorbs outgoing infrared radiation. This strong greenhouse effect keeps the surface around 465 °C, even on the night side. Sulfuric acid clouds reflect much of the incoming sunlight.",
    "Beneath the clouds is a volcanic landscape of plains, mountains and lava flows. Pressure at the surface is about 90 times Earth’s sea-level pressure. Venus spins backwards relative to most planets, taking longer to rotate once than to orbit the Sun.",
    "The Magellan spacecraft used radar to see through the clouds. Images of a volcanic vent taken months apart revealed a change in its shape, evidence that eruptions can still reshape Venus.",
  ],
  [
    23.93,
    9.8,
    "Iron-rich core|Mantle|Crust",
    "What really causes seasons?",
    "Earth’s axis tilts by about 23.4°. As Earth orbits, the hemisphere leaning towards the Sun gets longer days and more direct light. The opposite hemisphere gets winter at the same time.",
    "A solid inner core sits inside a liquid outer core. Motion in that conducting fluid helps generate a magnetic field. Over it, slow mantle flow and moving plates recycle rock. Nitrogen and oxygen dominate the atmosphere.",
    "The Moon’s gravity produces much of the tidal pattern in our oceans. Mirrors left on the Moon allow scientists to time laser echoes. The measurements show that the Moon is gradually moving away from Earth.",
  ],
  [
    24.62,
    3.7,
    "Metal core|Mantle|Crust",
    "Where did the rivers go?",
    "Branching valleys, rounded pebbles and ancient deltas show that liquid water once flowed across Mars. Today its thin carbon dioxide atmosphere makes long-lived surface liquid water difficult to sustain.",
    "Water remains as ice in polar deposits and underground. Dust storms can spread across much of the planet. Olympus Mons is a vast volcano, while Valles Marineris is a huge canyon system. Two small moons, Phobos and Deimos, orbit overhead.",
    "Perseverance explores Jezero Crater, where a river once entered a lake. Fine sediment can preserve traces of past conditions. Scientists study the rocks for signs of ancient habitability. Evidence of water alone does not establish life.",
  ],
  [
    9.93,
    23.1,
    "Diffuse core|Metallic hydrogen|Molecular hydrogen",
    "What happens if you descend into Jupiter?",
    "Below the clouds, hydrogen and helium become increasingly dense. At great depth the pressure makes hydrogen electrically conducting. There is no familiar solid ground where the clouds end.",
    "Rapid rotation helps organise winds into alternating bands. The Great Red Spot is a long-lived storm. Currents in the conducting interior help power a strong magnetic field. The gravity value here refers to a reference pressure level.",
    "Juno measures changes in gravity to infer how material is distributed inside. The results suggest a spread-out core. Nearby Io has active volcanoes, while Europa shows evidence of an ocean beneath its ice.",
  ],
  [
    10.7,
    9,
    "Dense core|Metallic hydrogen|Hydrogen envelope",
    "Why do the rings stay separate?",
    "Saturn’s rings consist of orbiting pieces of ice and rock. Inner particles orbit faster than outer ones. Tidal forces make it difficult for particles in much of the ring system to collect into a large moon.",
    "The planet is mostly hydrogen and helium. Its low average density reflects that composition. Saturn spins quickly, bulging at its equator. Some moons help sculpt ring edges and gaps through repeated gravitational pulls.",
    "Cassini detected jets of water-rich material erupting from Enceladus. Sampling those plumes gave clues to a hidden ocean. On Titan, the Huygens probe descended through thick nitrogen-rich air to a landscape shaped by liquid hydrocarbons.",
  ],
  [
    17.2,
    8.7,
    "Rocky centre|Hot volatile-rich layer|Gas envelope",
    "What if a planet rolls around the Sun?",
    "Uranus has an axial tilt of about 98°. Near a solstice, one pole receives continuous sunlight and the other remains dark. Each season lasts roughly 21 Earth years.",
    "Methane absorbs red light in the upper atmosphere. Below the hydrogen and helium, models predict a hot dense mixture rich in water, ammonia and methane. The term ice giant describes composition, even though the deep material is hot.",
    "Voyager 2 flew past in 1986 and found a magnetic field tilted strongly relative to the rotation axis. The planet also has narrow, dark rings. Its deep interior remains uncertain because measurements are limited.",
  ],
  [
    16.1,
    11,
    "Rocky centre|Hot volatile-rich layer|Gas envelope",
    "How can such a distant planet power storms?",
    "Neptune receives roughly one nine-hundredth of the sunlight Earth gets per square metre. Yet it emits more energy than it absorbs from sunlight. Heat escaping from inside helps drive atmospheric motion.",
    "Winds can exceed 2,000 km/h. Methane absorbs red light, while cloud particles and haze influence the visible colour. Deep beneath the gases, models predict a hot fluid rich in water, ammonia and methane.",
    "Astronomers used deviations in Uranus’s orbit to predict a distant planet. Neptune was observed near a predicted location in 1846. Its largest moon, Triton, travels backwards around Neptune, suggesting it was captured.",
  ],
];

function go(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}
function reveal(id) {
  select(id);
  window.scrollTo(0, 0);
}
let selected = 3,
  cut = false;
chapters.push([
  655.7,
  1.62,
  "Metal core|Rocky mantle|Crust",
  "Why does the Moon change shape?",
  "Sunlight always lights about half the Moon. As the Moon travels around Earth, we see different amounts of that bright half. A full cycle of phases takes about 29.5 days.",
  "The dark plains are old lava flows. The bright highlands are covered in craters. With almost no atmosphere, the Moon has little protection from incoming rocks.",
  "Apollo astronauts brought back rock samples. Scientists also measure the Earth–Moon distance by timing laser pulses reflected by mirrors on the lunar surface.",
]);
function chooseWorld(id) {
  chapterRotation = identity();
  chapterZoom = 1;
  selected = id;
  const b = objects[id],
    [hours, gravity, layers, title, a, c, d] = chapters[id];
  [...$("#shelf").children].forEach((el, i) =>
    el.classList.toggle("current", id === i),
  );
  $("#lesson").innerHTML =
    "<small>" +
    b.type.toUpperCase() +
    "</small><h3>" +
    b.name +
    "</h3><p>" +
    b.fact +
    "</p>" +
    [title, "Structure and environment", "What observations reveal"]
      .map(
        (q, i) =>
          "<details " +
          (!i ? "open" : "") +
          "><summary>" +
          q +
          "</summary><p>" +
          [a, c, d][i] +
          "</p></details>",
      )
      .join("") +
    '<button id="visit">View in 3D →</button>';
  $("#visit").onclick = () => reveal(id);
  $("#stats").innerHTML = [
    ["Diameter", b.diameter.toLocaleString("en-US") + " km"],
    ["Rotation", id ? hours + " h" : "~25 d • equator"],
    ["Gravity", gravity + " m/s²"],
    id === 9
      ? ["From Earth", "384,400 km"]
      : [
          "Mean solar distance",
          id ? (b.distance / 149.6).toFixed(2) + " AU" : "—",
        ],
    [
      id === 9 ? "Orbit around Earth" : "Orbit period",
      id ? b.days + " d" : "~230 Myr • galaxy",
    ],
  ]
    .map(([n, v]) => "<div><span>" + n + "</span><b>" + v + "</b></div>")
    .join("");
  switchLayer(cut);
}
function switchLayer(inside) {
  cut = inside;
  $("#key").textContent = cut
    ? "Centre outward • " +
      chapters[selected][2].split("|").join(" → ") +
      " · schematic"
    : "Illustrative rotation · select Cutaway to look inside";
  $("#insideBtn").classList.toggle("current", cut);
  $("#surfaceBtn").classList.toggle("current", !cut);
}
function portrait(t) {
  const g = $("#world").getContext("2d"),
    r = (selected === 6 ? 170 : 309) * chapterZoom;
  g.clearRect(0, 0, 780, 780);
  paint(
    g,
    selected,
    390,
    390,
    r,
    t * 0.075 * (selected === 2 || selected === 7 ? -1 : 1),
    chapterRotation,
  );
  if (!cut) return;
  g.save();
  g.translate(390, 390);
  const radii = [
    [1, 0.71, 0.25],
    [1, 0.91, 0.8],
    [1, 0.94, 0.5],
    [1, 0.94, 0.55],
    [1, 0.94, 0.53],
    [1, 0.77, 0.43],
    [1, 0.68, 0.36],
    [1, 0.8, 0.27],
    [1, 0.8, 0.27],
    [1, 0.94, 0.21],
  ][selected];
  const colors =
    selected > 4 && selected !== 9
      ? ["#92cbe6", "#4468ab", "#e4ab65"]
      : ["#a66b46", "#f06525", "#ffda71"];
  radii.forEach((f, i) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r * f, -Math.PI / 2, 0.48);
    g.closePath();
    g.fillStyle = colors[i];
    g.fill();
    g.strokeStyle = "#fff9";
    g.lineWidth = 2;
    g.stroke();
  });
  g.restore();
}
// Galactic overview and a local moving frame. Use the same orbital phases in both local views.
const galaxy = $("#galaxy"),
  G = galaxy.getContext("2d");
const hues = [
  "#ffb450",
  "#cfc6be",
  "#ffba67",
  "#52bfff",
  "#ff715a",
  "#f2d5aa",
  "#f6cc75",
  "#70e8d6",
  "#8194ff",
];
const skies = Array.from({ length: 560 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);
let mode = 1,
  time = 0,
  playing = true,
  showTrails = true,
  azimuth = 0.26,
  backdrop,
  drag;
const descriptions = [
  [
    "A year on the galactic clock",
    "Our home is in the Orion Spur of the Milky Way. The Sun travels at roughly 720,000 km/h around the galactic centre. One circuit takes about 230 million Earth years. The bright point marks our solar system, enlarged so you can see it.",
  ],
  [
    "Two motions at once",
    "Watch the gold line. It records the Sun’s path along a tiny stretch of its galactic orbit. The coloured tracks combine that shared motion with each planet’s orbit. The camera pans along with the system. Drag sideways to turn the view.",
  ],
  [
    "Change the frame of reference",
    "Subtract the Sun’s motion from every object. The same planets now trace nearly circular paths around the Sun. In reality their orbits are ellipses, and the Sun also moves around the system’s shared centre of mass.",
  ],
];
function setMode(n) {
  mode = n;
  azimuth = 0.26;
  [...$("#modes").children].forEach((b, i) =>
    b.classList.toggle("current", i === n),
  );
  $("#explain").textContent = descriptions[n][0];
  $("#caption").textContent = descriptions[n][1];
  $(".legend").innerHTML = n
    ? bodies
        .map(
          (b) => '<span style="--c:' + hues[b.id] + '">' + b.name + "</span>",
        )
        .join("")
    : "";
  $("#stamp").textContent = [
    "MILKY WAY  /  230 MILLION YEARS PER ORBIT",
    "LOCAL PATH  /  DRAG TO ROTATE",
    "SUN-CENTRED  /  DRAG TO ROTATE",
  ][n];
}
function buildSky(W, H) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const R = Math.min(W * 0.47, H * 0.76);
  g.translate(W * 0.5, H * 0.51);
  g.rotate(-0.18);
  g.scale(1, 0.58);
  for (let i = 0; i < 44000; i++) {
    const u = Math.random(),
      a =
        4.9 * u +
        ((i % 4) * tau) / 4 +
        (Math.random() + Math.random() - 1) * 0.52,
      dist = R * (u + 0.12 * (Math.random() - 0.5));
    g.fillStyle = u < 0.25 ? "#ffce97" : i % 3 ? "#82adff" : "#fff1ea";
    g.globalAlpha = Math.random() * 0.75 * (1 - u * 0.77);
    g.fillRect(dist * cos(a), dist * sin(a), 1.6, 2.1);
  }
  const bloom = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.52);
  ["#fffbda", "#ffb96999", "#b2778222", "#100d2700"].forEach((v, i) =>
    bloom.addColorStop([0, 0.22, 0.6, 1][i], v),
  );
  g.globalAlpha = 1;
  g.fillStyle = bloom;
  g.fillRect(-R, -R, R * 2, R * 2);
  backdrop = c;
}
function drawGalaxy() {
  const W = galaxy.clientWidth,
    H = galaxy.clientHeight,
    ratio = Math.min(devicePixelRatio, 2);
  if (
    galaxy.width !== Math.round(W * ratio) ||
    galaxy.height !== Math.round(H * ratio)
  ) {
    galaxy.width = Math.round(W * ratio);
    galaxy.height = Math.round(H * ratio);
    backdrop = null;
  }
  G.setTransform(ratio, 0, 0, ratio, 0, 0);
  G.fillStyle = "#030711";
  G.fillRect(0, 0, W, H);
  for (const [x, y, s] of skies) {
    G.globalAlpha = 0.17 + 0.66 * s;
    G.fillStyle = "#d5e2ff";
    G.fillRect(
      (x * W - ((mode === 1 ? time * 13 * s : 0) % W) + W) % W,
      y * H,
      s * 1.65,
      s * 1.65,
    );
  }
  G.globalAlpha = 1;
  const R = Math.min(W * 0.47, H * 0.76);
  if (!mode) {
    if (!backdrop) buildSky(W, H);
    G.drawImage(backdrop, 0, 0);
    G.save();
    G.translate(W * 0.5, H * 0.51);
    G.rotate(-0.18);
    if (showTrails) {
      G.beginPath();
      G.ellipse(0, 0, 0.58 * R, 0.58 * 0.58 * R, 0, 0, tau);
      G.strokeStyle = "#ffdf9aaa";
      G.setLineDash([5, 6]);
      G.stroke();
    }
    const x = 0.58 * R * cos(time * 0.22),
      y = 0.58 * 0.58 * R * sin(time * 0.22);
    G.shadowColor = "#ffbd66";
    G.shadowBlur = 19;
    G.fillStyle = "#fff4b8";
    G.beginPath();
    G.arc(x, y, 6, 0, tau);
    G.fill();
    G.translate(x, y);
    G.rotate(0.18);
    G.font = "bold 14px Arial";
    G.textAlign = "center";
    G.fillText("Solar system", 0, -16);
    G.restore();
    return;
  }
  const size = Math.min(W * (mode === 1 ? 0.28 : 0.44), H * 0.43),
    center = mode === 1 ? W * 0.656 : W / 2;
  function position(i, at) {
    const angle = bodies[i].start + at * (1.96 / (1 + 0.39 * i)),
      r = i ? size * (0.12 + i * 0.108) : 0;
    const x = r * cos(angle),
      y = r * sin(angle),
      along = mode === 1 ? (at - time) * W * 0.052 : 0;
    const X = along + 0.39 * x,
      Y = 0.92 * x,
      Z = y;
    return [
      center + X * cos(azimuth) + Z * sin(azimuth),
      H * 0.52 + Y * 0.88 + (Z * cos(azimuth) - X * sin(azimuth)) * 0.35,
      Z * cos(azimuth) - X * sin(azimuth),
    ];
  }
  if (showTrails)
    for (let i = 0; i < 9; i++) {
      G.strokeStyle = hues[i];
      G.lineWidth = i ? 1.45 : 2;
      G.globalAlpha = 0.69;
      G.beginPath();
      for (let j = 0; j <= 240; j++) {
        const p = position(
          i,
          time - (j * (mode === 1 ? 14 : (tau * (1 + 0.39 * i)) / 1.96)) / 240,
        );
        G.lineTo(p[0], p[1]);
      }
      G.stroke();
    }
  G.globalAlpha = 1;
  bodies
    .map((b) => [b, ...position(b.id, time)])
    .sort((a, b) => a[3] - b[3])
    .forEach(([b, x, y]) => {
      const r = Math.max(3, b.size * Math.min(0.46, W / 1800));
      paint(G, b.id, x, y, r, time * 0.12);
      if (b.id === 0 || b.id === 3 || b.id === 8) {
        G.fillStyle = "#fff";
        G.font = "13px Arial";
        G.textAlign = "center";
        G.fillText(b.name, x, y - r - 9);
      }
    });
}
// Kepler's third law, with years and AU as the units.
let years = 0,
  racing = true,
  pulse = 0,
  sending = false,
  lightTime = 0;
function orbitData() {
  const a = +$("#au").value;
  $("#radius").textContent = a.toFixed(1) + " AU";
  $("#period").textContent =
    "One orbit takes " +
    (a ** 1.5).toFixed(2) +
    " Earth years, or about " +
    Math.round(365.25 * a ** 1.5) +
    " days.";
  years = 0;
}
function drawRace() {
  const g = $("#race").getContext("2d"),
    a = +$("#au").value;
  g.clearRect(0, 0, 720, 390);
  paint(g, 0, 360, 195, 16);
  for (const r of [1, a]) {
    const radius = (r * 174) / Math.max(1, a),
      ang = (years * tau) / r ** 1.5;
    g.beginPath();
    g.arc(360, 195, radius, 0, tau);
    g.strokeStyle = r === 1 ? "#85bafc" : "#ecbc78";
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.arc(360 + radius * cos(ang), 195 + radius * sin(ang), 10, 0, tau);
    g.fillStyle = g.strokeStyle;
    g.fill();
  }
}
function updateTime() {
  pulse = 0;
  sending = false;
  const b = bodies[+$("#destination").value];
  lightTime = (b.distance * 1e6) / 299792;
  $("#delay").textContent =
    "Mean distance • " +
    b.distance +
    " million km. Light travel time • " +
    Math.floor(lightTime / 60) +
    " min " +
    Math.floor(lightTime % 60) +
    " sec.";
  $("#send").textContent = "Send pulse";
}
function drawLight() {
  const g = $("#pulse").getContext("2d");
  g.clearRect(0, 0, 720, 220);
  paint(g, 0, 60, 116, 40);
  paint(g, +$("#destination").value, 655, 116, 31);
  g.fillStyle = "#32425b";
  g.fillRect(100, 114, 523, 4);
  g.fillStyle = "#ffcf76";
  g.fillRect(100, 114, 523 * pulse, 4);
  g.beginPath();
  g.arc(100 + 523 * pulse, 116, 9, 0, tau);
  g.fill();
  g.font = "24px Arial";
  g.textAlign = "center";
  g.fillStyle = "#fff";
  g.fillText(Math.floor(lightTime * pulse) + " s", 360, 77);
}
function visible(el) {
  const b = el.getBoundingClientRect();
  return b.bottom > 0 && b.top < innerHeight;
}
let lastLesson = 0,
  turn = 0;
function renderLessons(now) {
  requestAnimationFrame(renderLessons);
  if (now - lastLesson < 33) return;
  const delta = Math.min(0.1, (now - lastLesson) / 1000);
  lastLesson = now;
  if (touring || modal.open || document.hidden) return;
  if (visible(galaxy)) {
    if (playing) time += delta * Number($("#rate").value);
    drawGalaxy();
  }
  if (visible($("#world"))) {
    turn += delta;
    portrait(turn);
  }
  if (visible($("#race"))) {
    if (racing) years += delta * 0.13;
    drawRace();
  }
  if (visible($("#pulse"))) {
    if (sending) {
      pulse = Math.min(1, pulse + delta / 4);
      if (pulse === 1) {
        sending = false;
        $("#send").textContent = "Arrived • Send again";
      }
    }
    drawLight();
  }
}
function initAcademy() {
  document
    .querySelectorAll("[data-go]")
    .forEach((el) => (el.onclick = () => go(el.dataset.go)));
  for (const el of [$("#home"), $("#explore"), $("#top")])
    el.addEventListener("click", () => {
      window.scrollTo(0, 0);
      if (el.id === "top") select("home");
    });
  $("#test").onclick = () => $("#quiz").click();
  [...$("#modes").children].forEach(
    (el, i) =>
      (el.onclick = () => {
        setMode(i);
        go("modes");
      }),
  );
  $("#run").onclick = () => {
    playing = !playing;
    $("#run").textContent = playing ? "Pause" : "Play";
  };
  $("#trail").onclick = () => {
    showTrails = !showTrails;
    $("#trail").setAttribute("aria-pressed", showTrails);
  };
  $("#restore").onclick = () => {
    time = 0;
    azimuth = 0.26;
    $("#rate").value = 1;
    if (!playing) $("#run").click();
    if (!showTrails) $("#trail").click();
  };
  galaxy.onpointerdown = (e) => {
    drag = e.clientX;
    galaxy.setPointerCapture(e.pointerId);
  };
  galaxy.onpointermove = (e) => {
    if (drag != null && mode) {
      azimuth += (e.clientX - drag) * 0.008;
      drag = e.clientX;
    }
  };
  galaxy.onlostpointercapture = () => (drag = null);
  for (const b of objects) {
    const btn = document.createElement("button");
    btn.append(icon(b.id, 120), b.name);
    btn.onclick = () => {
      chooseWorld(b.id);
      go("shelf");
    };
    $("#shelf").append(btn);
    if (b.id && b.id !== 9) $("#destination").add(new Option(b.name, b.id));
  }
  $("#destination").value = 3;
  $("#destination").onchange = updateTime;
  $("#surfaceBtn").onclick = () => switchLayer(false);
  $("#insideBtn").onclick = () => switchLayer(true);
  $("#au").oninput = orbitData;
  $("#restart").onclick = () => {
    years = 0;
    if (!racing) $("#freeze").click();
  };
  $("#freeze").onclick = () => {
    racing = !racing;
    $("#freeze").textContent = racing ? "Pause race" : "Resume race";
  };
  $("#send").onclick = () => {
    pulse = 0;
    sending = true;
    $("#send").textContent = "Restart pulse";
  };
  chooseWorld(3);
  setMode(1);
  orbitData();
  updateTime();
  requestAnimationFrame(renderLessons);
}

// The chapter globe has independent controls, so the main view stays in place.
const portraitCanvas = $("#world"),
  touches = new Map();
function portraitGap() {
  const [a, b] = [...touches.values()];
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}
function scalePortrait(k) {
  chapterZoom = Math.max(0.55, Math.min(2.1, chapterZoom * k));
}
portraitCanvas.onpointerdown = (e) => {
  portraitCanvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
};
portraitCanvas.onpointermove = (e) => {
  const last = touches.get(e.pointerId);
  if (!last) return;
  const before = touches.size === 2 ? portraitGap() : 0;
  touches.set(e.pointerId, e);
  if (before) {
    scalePortrait(portraitGap() / before);
    return;
  }
  const r = portraitCanvas.clientWidth * 0.38 * chapterZoom;
  chapterRotation = multiply(
    dragMatrix((e.clientX - last.clientX) / r, (e.clientY - last.clientY) / r),
    chapterRotation,
  );
  rotatingUntil = performance.now() + 130;
};
portraitCanvas.onlostpointercapture = (e) => touches.delete(e.pointerId);
portraitCanvas.onwheel = (e) => {
  e.preventDefault();
  scalePortrait(Math.exp(-e.deltaY * 0.001));
};
portraitCanvas.ondblclick = () => {
  chapterZoom = 1;
  chapterRotation = identity();
};
