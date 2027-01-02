import { front } from "./core.mjs";
import { pose, charging } from "./models.mjs";
import { sequence } from "./choreography.mjs";
export const effects = '<div class="effects"><i></i><i></i></div>';
const paths = {
  hammer: "M22 17H78V48H56V95H45V48H22Z",
  arrow: "M0 44H65V31L100 50L65 69V56H0L14 50Z",
  blade: "M5 68L16 78L75 22L98 5L82 39L30 86L39 94Z",
  bolt: "M53 1L14 57H44L33 100L90 35H55L75 1Z",
  fire: "M46 96Q-6 72 31 32L37 55Q60 29 48 1Q106 45 75 85L60 59Z",
  water: "M50 2Q130 95 50 95Q-30 95 50 2Z",
  ice: "M50 2L76 42L50 98L24 42Z",
  card: "M20 5H80V95H20Z M50 23L33 50L50 77L67 50Z",
  heal: "M37 4H63V36H96V64H63V96H37V64H4V36H37Z",
  claw: "M2 93Q21 12 46 7L12 93M24 93Q43 12 68 7L34 93M46 93Q65 12 90 7L56 93",
  slash: "M92 5Q-12 37 17 97Q22 38 92 5",
  rocket: "M2 23L23 35H70L97 50L70 65H23L2 77L10 50Z",
  dragon: "M0 68L42 39L16 4L61 25L79 16L99 48L77 59L62 47L43 85L17 94L35 65Z",
  star: "M50 0L59 32L94 12L70 44L100 55L66 60L81 96L51 70L30 100L34 62L1 71L25 46L5 19L41 33Z",
};
const variants = {
  storm: "bolt",
  spikes: "ice",
  spike: "ice",
  spear: "arrow",
  volley: "arrow",
  blades: "blade",
  claws: "claw",
  regen: "heal",
  rockets: "rocket",
  drones: "rocket",
  cards: "card",
  snow: "ice",
  wave: "water",
  jaws: "claw",
  bite: "claw",
  sweep: "slash",
  moon: "slash",
  moons: "slash",
  swarm: "rocket",
  drone: "rocket",
  roots: "vine",
  bombs: "bomb",
  sand: "bomb",
  mist: "bomb",
  poison: "bomb",
  burst: "shot",
};
function art(kind) {
  const k = variants[kind] || kind;
  if (k === "shield" || k === "bounce")
    return '<circle cx="50" cy="50" r="46" fill="#dc2934" stroke="white" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="none" stroke="white" stroke-width="9"/><circle cx="50" cy="50" r="20" fill="#15429c"/><path fill="white" d="M50 31L55 44L69 45L58 55L62 67L50 60L38 67L42 55L31 45L45 44Z"/>';
  if (["net", "web"].includes(k))
    return '<path d="M5 50H95M50 5V95M15 15L85 85M15 85L85 15M50 11L89 50L50 89L11 50Z M50 27L73 50L50 73L27 50Z" stroke="white" stroke-width="3" fill="none"/>';
  if (
    [
      "mirror",
      "rings",
      "ward",
      "rune",
      "vortex",
      "spell",
      "armor",
      "phase",
      "pulse",
      "nova",
      "quake",
      "grip",
      "warp",
    ].includes(k)
  )
    return '<g fill="none" stroke="currentColor" stroke-width="4"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="39" stroke-dasharray="8 6"/><path d="M50 9L86 71H14Z M50 91L86 29H14Z"/></g>';
  if (["bomb", "shot"].includes(k))
    return '<circle cx="50" cy="50" r="35" fill="currentColor" stroke="white" stroke-width="6"/><circle cx="39" cy="39" r="10" fill="white"/>';
  return (
    '<path stroke="white" stroke-width="3" fill="currentColor" d="' +
    (paths[k] || paths.star) +
    '"/>'
  );
}
function fx(stage, cls, color, markup, frames, duration, delay = 0) {
  const el = document.createElement("i");
  el.className = "fx " + cls;
  el.style.color = color;
  el.innerHTML = markup;
  stage.append(el);
  el.animate(frames, {
    duration,
    delay,
    fill: "both",
    easing: "ease-in-out",
  }).onfinish = () => el.remove();
}
function attack(stage, side, event) {
  const { id, move: m } = event,
    { kind, hue, melee, self } = sequence(id, m);
  const from = side ? 75 : 25,
    to = self ? from : 100 - from,
    d = side ? -1 : 1;
  const opening = m.type !== 2 || m.left === 15;
  if (opening) {
    const camera =
      document.querySelector("body>canvas:not([hidden])") ||
      document.querySelector("#fallback");
    const x = stage.clientWidth * 0.25 * d;
    camera.animate(
      [
        { transform: "none" },
        { transform: "translateX(" + x + "px) scale(1.72)", offset: 0.21 },
        { transform: "translateX(" + x * 0.8 + "px) scale(1.6)", offset: 0.32 },
        { transform: "none", offset: 0.52 },
        {
          transform: "translateX(" + -x * 0.31 + "px) scale(1.26)",
          offset: 0.64,
        },
        { transform: "none" },
      ],
      { duration: 1000, easing: "ease-in-out" },
    );
    fx(
      stage,
      "caption",
      hue,
      m.title,
      [
        { left: from + "%", opacity: 0, scale: 0.5 },
        { left: "50%", opacity: 1, scale: 1, offset: 0.18 },
        { left: "50%", opacity: 1, offset: 0.72 },
        { left: "50%", opacity: 0 },
      ],
      980,
    );
    fx(
      stage,
      "speedlines",
      hue,
      "",
      [{ opacity: 0 }, { opacity: 0.62 }, { opacity: 0 }],
      670,
    );
  }
  const delay = opening ? 335 : 0;
  const count = [
    "storm",
    "volley",
    "snow",
    "sand",
    "spikes",
    "blades",
    "drones",
    "swarm",
    "cards",
    "rockets",
    "bombs",
    "roots",
    "burst",
    "moons",
    "regen",
  ].includes(kind)
    ? 5
    : 1;
  const ray = [
    "laser",
    "beam",
    "stretch",
    "spring",
    "lash",
    "vine",
    "roots",
    "chain",
    "web",
    "net",
    "bolt",
    "storm",
  ].includes(kind);
  if (ray) {
    const path = [
      "stretch",
      "lash",
      "chain",
      "vine",
      "spring",
      "roots",
    ].includes(kind)
      ? "M0 50Q25 -15 49 50T100 50"
      : kind === "bolt" || kind === "storm"
        ? "M0 50L35 26L45 62L66 34L100 50"
        : "M0 50H100";
    fx(
      stage,
      "ray",
      hue,
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' +
        path +
        '" fill="none" stroke="currentColor" stroke-width="13"/><path d="' +
        path +
        '" stroke="white" fill="none" stroke-width="4"/></svg>',
      [
        { left: "50%", transform: "scaleX(0)" },
        { left: "50%", transform: "scaleX(" + d + ")" },
        { left: "50%", opacity: 0, transform: "scaleX(" + d + ")" },
      ],
      445,
      delay,
    );
  }
  for (let n = 0; n < count; n++) {
    const offset = (n - (count - 1) / 2) * 8;
    const start = melee || self || ray ? to : from;
    const returnFlight =
      kind === "shield" || kind === "bounce" || kind === "hammer";
    const frames = [
      {
        left: start + "%",
        top: 50 + offset + "%",
        transform: "scale(.15)",
        opacity: 0,
      },
      {
        left: (start + to) / 2 + "%",
        top: (returnFlight ? 35 : 50 + offset) + "%",
        opacity: 1,
        transform: "rotate(90deg)",
        offset: 0.31,
      },
      {
        left: to + "%",
        top: 50 + offset * 0.35 + "%",
        transform:
          "rotate(0deg) scale(" + (self ? 2.1 : count > 1 ? 0.54 : 1.2) + ")",
        opacity: 1,
        offset: 0.56,
      },
      {
        left: (returnFlight ? from : to) + "%",
        top: "50%",
        transform: "scale(" + (returnFlight ? 0.45 : 1.7) + ")",
        opacity: 0,
      },
    ];
    fx(
      stage,
      "sprite",
      hue,
      '<svg viewBox="0 0 100 100">' + art(kind) + "</svg>",
      frames,
      opening ? 540 : 360,
      delay + n * 25,
    );
  }
}
export function combatEvents(teams, pop) {
  const stage = document.querySelector(".effects");
  const intro = teams.some((t) =>
    t.events?.some(
      (e) => e.kind === "move" && (e.move.type !== 2 || e.move.left === 15),
    ),
  );
  teams.forEach((t, i) => {
    const f = front(t);
    charging(i, t.cast?.type === 1);
    stage.children[i].className = [
      "aura",
      t.cast?.type === 1 ? "charging" : "",
      f.poison ? "poisoned" : "",
      f.shield ? "guard" : "",
      f.mirror ? "mirror" : "",
    ].join(" ");
    for (const e of t.events || []) {
      if (e.kind === "move") {
        pose(i, e);
        attack(stage, i, e);
        continue;
      }
      setTimeout(
        () => {
          if (!stage.isConnected) return;
          pose(i, e);
          pop(i, e.label);
          if (e.kind !== "dodge")
            fx(
              stage,
              "spark",
              e.kind === "damage" ? "#ffd435" : "#8afaff",
              "",
              [
                { left: i ? "75%" : "25%", scale: 0.1 },
                { scale: 1.55 },
                { scale: 1.8, opacity: 0 },
              ],
              340,
            );
        },
        intro ? 570 : 135,
      );
    }
  });
}
