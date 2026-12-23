"use strict";
// Tour scenes use the same orbital positions as the interactive explorer.
const facts = [
  [
    "Hydrogen joins to form helium in the Sun’s core. This releases heat and light.",
    "Sun ke andar hydrogen mil kar helium banati hai. Is se roshni aur garmi nikalti hai.",
  ],
  [
    "Mercury is closest to the Sun. One year here lasts only 88 Earth days.",
    "Mercury Sun ke sab se qareeb hai. Is ka ek saal sirf 88 din ka hai.",
  ],
  [
    "Venus is hotter than Mercury. Its thick atmosphere traps heat.",
    "Venus ki ghani hawa garmi ko rok leti hai. Isi liye yeh Mercury se bhi zyada garam hai.",
  ],
  [
    "Earth’s tilted axis gives us seasons. The Moon’s gravity helps create ocean tides.",
    "Earth ke jhukao se mausam badalte hain. Moon ki kashish se samandar mein pani ki satah badalti hai.",
  ],
  [
    "Rust makes Mars red. Old river valleys show where water once flowed.",
    "Mars ki mitti mein zang usay laal rang deta hai. Yahan kabhi darya behtay thay.",
  ],
  [
    "Jupiter is the largest planet. Its Great Red Spot is a giant storm.",
    "Jupiter sab se bara planet hai. Is par bara laal nishan asal mein ek toofan hai.",
  ],
  [
    "Saturn’s rings are made of ice and rock. Each piece follows its own orbit.",
    "Saturn ke rings baraf aur pathar ke tukron se bane hain. Har tukra apne raaste par ghoomta hai.",
  ],
  [
    "Uranus spins almost on its side. One season lasts about 21 Earth years.",
    "Uranus lagbhag let kar ghoomta hai. Yahan ek mausam taqreeban 21 saal rehta hai.",
  ],
  [
    "Neptune is the farthest planet. One trip around the Sun takes about 165 Earth years.",
    "Neptune sab se door planet hai. Sun ka ek chakkar lagane mein isay taqreeban 165 saal lagte hain.",
  ],
];
const scenes = [];
function add(kind, id, seconds, name, en, ur) {
  scenes.push({ kind, id, seconds, name, en, ur });
}
add(
  "map",
  0,
  5,
  "Solar System",
  "Gravity keeps eight planets in orbit around the Sun.",
  "Sun ki kashish aath planets ko unke orbit mein rakhti hai.",
);
for (const b of bodies) {
  if (b.id) add("map", b.id, 3.9, b.name, "Next stop", "Agli manzil");
  add("world", b.id, 7.5, b.name, ...facts[b.id]);
}
add(
  "map",
  -1,
  5,
  "Asteroid belt",
  "The band between Mars and Jupiter holds rocky leftovers from the early solar system.",
  "Mars aur Jupiter ke darmiyan purane patharon ki patti hai.",
);
add(
  "birth",
  -1,
  7,
  "How it began",
  "About 4.6 billion years ago, gravity pulled gas and dust into a spinning disk. The Sun formed at its centre.",
  "Taqreeban 4.6 arab saal pehle gas aur dhool jama hui. Is ghoomti hui disk ke beech Sun bana.",
);
add(
  "layers",
  -1,
  7,
  "Inside Earth",
  "The thin crust covers a rocky mantle. A metal core sits at the centre.",
  "Earth ki patli satah ke neeche pathar ki teh hai. Beech mein dhaat ka core hai.",
);
add(
  "size",
  -1,
  6,
  "Earth and Jupiter",
  "Jupiter is about 11 times as wide as Earth. Both are shown at the same scale.",
  "Jupiter ki chorai Earth se taqreeban 11 guna hai. Dono ka size ek hi scale par hai.",
);
add(
  "light",
  -1,
  7,
  "Sunlight",
  "Light takes about 8 minutes and 20 seconds to reach Earth.",
  "Sun ki roshni Earth tak taqreeban 8 minute aur 20 second mein pohanchti hai.",
);
add(
  "race",
  -1,
  7,
  "A longer year",
  "The outer planet moves more slowly and travels farther. Its year is longer.",
  "Bahar wala planet dheema chalta hai aur zyada faasla tay karta hai. Is ka saal lamba hai.",
);
add(
  "galaxy",
  2,
  6,
  "Orbits",
  "Watch the planets from the Sun. Each follows its own path.",
  "Sun se dekho to har planet apne raaste par ghoomta hai.",
);
add(
  "galaxy",
  1,
  8,
  "Moving together",
  "The Sun moves too. The trails now include both motions.",
  "Sun bhi chal raha hai. In lakeeron mein Sun aur planets dono ki harkat nazar aati hai.",
);
add(
  "galaxy",
  0,
  8,
  "Milky Way",
  "One trip around our galaxy takes the Sun about 230 million years.",
  "Sun ko hamari galaxy ka ek chakkar lagane mein taqreeban 23 crore saal lagte hain.",
);
let total = 0;
for (const s of scenes) {
  s.start = total;
  total += s.seconds;
}
let sceneIndex = 0,
  roman = false,
  pace = 1,
  saved,
  sequence = 0;
const fmt = (n) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
function captions() {
  const s = scenes[sceneIndex],
    map = s.kind === "map",
    quick = map && s.id > 0;
  $("#flight").className = map
    ? "wide"
    : s.kind === "world"
      ? "closeup"
      : "extra";
  $("#topic").textContent = quick
    ? roman
      ? s.ur
      : s.en
    : s.kind === "world"
      ? s.id
        ? "PLANET 0" + s.id
        : "STAR"
      : "";
  $("#topic").hidden = !$("#topic").textContent;
  $("#sceneName").textContent = s.name;
  $("#line").textContent = quick ? "" : roman ? s.ur : s.en;
  $("#stop").textContent =
    String(sceneIndex + 1).padStart(2, "0") + " / " + scenes.length;
  $("#language").textContent = roman ? "English" : "Roman Urdu";
}
function jumpTo(i, offset = 0) {
  if (i >= scenes.length) {
    select(null);
    $("#recap").hidden = false;
    return;
  }
  sceneIndex = Math.max(0, i);
  const s = scenes[sceneIndex];
  view(s.kind === "world" ? s.id : null);
  elapsed = offset;
  if (s.kind === "galaxy") setMode(s.id);
  captions();
  const box = $("#captionBox");
  box.getAnimations().forEach((a) => a.cancel());
  box.animate(
    [
      { opacity: 0, translate: "0 16px" },
      { opacity: 1, translate: "0 0" },
    ],
    {
      duration: 420,
      delay: offset > 0 ? 0 : s.kind === "world" ? 420 : 0,
      fill: "backwards",
    },
  );
  if (s.kind !== "world" && s.kind !== "map")
    space.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 650 });
}
// The local score follows tour playback, independent of the simulation speed.
const scoreTrack = $("#score"), soundButton = $("#music");
let musicEnabled = true;
scoreTrack.volume = 0.56;
function updateSound(){
  soundButton.setAttribute("aria-pressed",String(musicEnabled));
  soundButton.title = musicEnabled ? "Mute music" : "Play music";
  soundButton.setAttribute("aria-label",soundButton.title);
  if(!touring || manual || !musicEnabled || document.hidden){
    scoreTrack.pause();
    return;
  }
  scoreTrack.play().catch(err=>{
    if(err.name==="AbortError")return;
    musicEnabled=false;
    updateSound();
  });
}
soundButton.onclick=()=>{musicEnabled=!musicEnabled;updateSound()};
document.addEventListener("visibilitychange",updateSound);
window.addEventListener("pagehide",()=>scoreTrack.pause());
function startStory() {
  if (touring) return;
  saved = {
    speed,
    tilt,
    yaw,
    mode,
    azimuth,
    time,
    showTrails,
    zoom,
    clock,
    years,
    pulse,
    manual,
  };
  window.scrollTo(0, 0);
  document.body.classList.remove("menuOpen");
  $("#menu").setAttribute("aria-expanded", "false");
  $("#recap").hidden = true;
  manual = false;
  touring = true;
  scoreTrack.currentTime=0;
  updateSound();
  pace = 1;
  sequence = 0;
  clock = 0;
  tilt = w < 720 ? 0.8 : 0.32;
  yaw = 0;
  systemZoom = 0.94;
  azimuth = 0.26;
  showTrails = true;
  $("#hold").textContent = "Pause";
  $("#pace").textContent = "1×";
  $("#seek").max = total;
  $("main").inert = true;
  jumpTo(0);
}
function endStory() {
  scoreTrack.pause();
  scoreTrack.currentTime=0;
  if (!saved) return;
  $("main").inert = false;
  ({
    speed,
    tilt,
    yaw,
    azimuth,
    time,
    showTrails,
    clock,
    years,
    pulse,
    manual,
  } = saved);
  setMode(saved.mode);
  systemZoom = 1;
  saved = null;
}
function toggleStory() {
  manual = !manual;
  updateSound();
  $("#hold").textContent = manual ? "Play" : "Pause";
}
function playFrame(delta) {
  const step = manual ? 0 : Math.min(delta, 0.5) * pace;
  sequence += step;
  elapsed += step;
  clock += step * 0.75;
  if (elapsed >= scenes[sceneIndex].seconds) {
    jumpTo(sceneIndex + 1);
    if (!touring) return;
  }
  const s = scenes[sceneIndex],
    pos = s.start + elapsed;
  $("#timer").textContent = fmt(pos) + " / " + fmt(total);
  $("#seek").value = pos;
  fly = Math.min(1, elapsed / 1.65);
  if (s.kind === "map" || s.kind === "world") {
    yaw = 0.17 * sin(sequence * 0.15);
    tilt = (w < 720 ? 0.85 : 0.335) + 0.046 * sin(sequence * 0.48);
    systemZoom = 0.95;
    draw();
    if (s.kind === "map" && s.id >= 0) {
      const p = current[s.id],
        r = p.r + 12 + 3 * sin(elapsed * 4);
      ctx.save();
      ctx.globalAlpha = Math.min(1, elapsed / 1.55);
      ctx.translate(p.x, p.y);
      ctx.rotate(elapsed * 0.65);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffdb96";
      ctx.shadowBlur = 9;
      ctx.shadowColor = "#ffb54f";
      for (let j = 0; j < 4; j++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 1.05);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (s.kind === "map" && s.id === -1) {
      ctx.fillStyle = "#ffd58b";
      for (const [r, a] of belt) {
        const p = project(r, a + clock * 0.019);
        ctx.fillRect(p.x, p.y, 1.7, 1.7);
      }
    }
    return;
  }
  ctx.clearRect(0, 0, w, h);
  if (["birth", "layers", "size"].includes(s.kind)) {
    const mid = h * 0.39,
      rad = Math.min(w * 0.255, h * 0.244);
    if (s.kind === "layers") {
      paint(ctx, 3, w * 0.5, mid, rad, sequence * 0.08);
      ctx.save();
      ctx.translate(w * 0.5, mid);
      const open = Math.min(1, elapsed / 3);
      for (const [r, color] of [
        [1, "#b87854"],
        [0.94, "#fa6928"],
        [0.55, "#ffce68"],
      ]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, rad * r, -1.57, -1.57 + open * 2.09);
        ctx.closePath();
        ctx.fill();
      }
      ctx.font = "bold 13px Arial";
      ctx.strokeStyle = "#ffffffbd";
      ctx.fillStyle = "#fff";
      for (const [i, label] of ["Crust", "Mantle", "Core"].entries()) {
        ctx.globalAlpha = Math.min(1, Math.max(0, elapsed - 1.3 - i * 0.7));
        const y = rad * [-0.78, -0.37, 0.02][i],
          x = rad * [0.58, 0.63, 0.28][i];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(rad * 1.08, y);
        ctx.stroke();
        ctx.fillText(label, rad * 1.08 + 4, y + 4);
      }
      ctx.restore();
    } else if (s.kind === "size") {
      const r = rad * (0.9 + 0.1 * Math.min(1, elapsed / 3));
      paint(ctx, 5, w * 0.64, mid, r, sequence * 0.1);
      paint(
        ctx,
        3,
        w * 0.21,
        mid,
        (r * bodies[3].diameter) / bodies[5].diameter,
        sequence * 0.1,
      );
      ctx.fillStyle = "white";
      ctx.font = "15px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Earth", w * 0.21, mid + r * 0.1 + 24);
      ctx.fillText("Jupiter", w * 0.64, mid + r + 24);
    } else {
      const phase = Math.min(1, elapsed / 5);
      for (let j = 1; j <= 2250; j++) {
        const a = j * 2.39 + elapsed * (0.2 + (j % 25) * 0.012),
          r = ((j % 173) / 173) * rad * (2.1 - phase * 0.5);
        ctx.globalAlpha = 0.25 + (0.5 * (j % 13)) / 13;
        ctx.fillStyle = j % 3 ? "#ffd590" : "#89bdf6";
        ctx.fillRect(
          w * 0.5 + cos(a) * r,
          mid +
            sin(a) * r * (0.81 - 0.59 * phase) +
            (1 - phase) * sin(j * 5) * rad * 0.44,
          1.8,
          1.8,
        );
      }
      ctx.globalAlpha = 1;
      paint(ctx, 0, w * 0.5, mid, rad * (0.035 + 0.31 * phase), elapsed * 0.08);
    }
    return;
  }
  let src;
  if (s.kind === "galaxy") {
    time = sequence;
    drawGalaxy();
    src = galaxy;
  } else if (s.kind === "light") {
    src = $("#pulse");
    const old = $("#destination").value,
      oldTime = lightTime;
    $("#destination").value = 3;
    lightTime = 499;
    pulse = Math.min(1, elapsed / 5.8);
    drawLight();
    $("#destination").value = old;
    lightTime = oldTime;
  } else {
    src = $("#race");
    const old = $("#au").value;
    $("#au").value = 1.6;
    years = elapsed * 0.35;
    drawRace();
    $("#au").value = old;
  }
  const k = Math.min((w * 0.98) / src.width, (h * 0.59) / src.height);
  ctx.drawImage(
    src,
    (w - src.width * k) / 2,
    h * 0.39 - (src.height * k) / 2,
    src.width * k,
    src.height * k,
  );
}
$("#tour").onclick = $("#again").onclick = startStory;
$("#hold").onclick = toggleStory;
$("#language").onclick = () => {
  roman = !roman;
  captions();
};
$("#exitTour").onclick = () => select(null);
$("#forward").onclick = () => jumpTo(sceneIndex + 1);
$("#prev").onclick = () => jumpTo(sceneIndex - 1);
$("#pace").onclick = () => {
  pace = pace === 1 ? 1.5 : pace === 1.5 ? 2 : pace === 2 ? 0.75 : 1;
  $("#pace").textContent = pace + "×";
};
$("#seek").oninput = function () {
  const t = +this.value;
  const i = scenes.findIndex((s) => s.start + s.seconds > t);
  jumpTo(i < 0 ? scenes.length : i, i < 0 ? 0 : t - scenes[i].start);
};
$("#done").onclick = () => select(null);
$("#study").onclick = () => {
  $("#recap").hidden = true;
  go("atlas");
};
$("#takeQuiz").onclick = () => {
  $("#recap").hidden = true;
  $("#quiz").click();
};
document.addEventListener("keydown", (e) => {
  if (!touring || (e.target === $("#seek") && e.key.startsWith("Arrow")))
    return;
  if (e.key === "Escape") select(null);
  if (e.key === "ArrowLeft" || e.key === "ArrowRight")
    jumpTo(sceneIndex + (e.key === "ArrowRight" ? 1 : -1));
  if (e.code === "Space") {
    e.preventDefault();
    toggleStory();
  }
});
// Navigation and touch feedback.
const menu = $("#menu");
function openMenu(open) {
  document.body.classList.toggle("menuOpen", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menu.onclick = () => openMenu(!document.body.classList.contains("menuOpen"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) openMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") openMenu(false);
});
const anchors = Array.from(document.querySelectorAll(".chapter"));
function scrollUI() {
  $("#track").style.transform =
    "scaleX(" +
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    ")";
  const active = anchors
    .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.38)
    .pop();
  for (const btn of document.querySelectorAll("nav [data-go]"))
    btn.classList.toggle("here", btn.dataset.go === active?.id);
  $("#explore").classList.toggle("here", !active && !landing);
}
window.addEventListener("scroll", scrollUI, { passive: true });
const revealSections = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        target.classList.add("arrived");
        revealSections.unobserve(target);
      }
  },
  { threshold: 0.04 },
);
for (const el of document.querySelectorAll(
  ".chapter>h2,.chapter>p,.theatre,.box,.spread,.timeline>div,.finish",
)) {
  el.classList.add("rise");
  revealSections.observe(el);
}
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest("button");
  if (!b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ring = document.createElement("i");
  ring.className = "tap";
  ring.style.left = e.clientX + "px";
  ring.style.top = e.clientY + "px";
  document.body.append(ring);
  setTimeout(() => ring.remove(), 550);
});
