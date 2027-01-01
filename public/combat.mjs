import { cls, front } from "./core.mjs";
import { pose, charging } from "./models.mjs";

const hues = ["#acff43", "#ff72c8", "#cf87ff", "#ff623e", "#4aeaff", "#ffce52"];
const styles = {
  web: [21, 22, 23, 24, 25, 26],
  storm: [3, 32, 45, 78, 84, 95],
  disc: [2, 20, 50, 71],
  claws: [12, 27, 28, 29, 34, 39, 41, 46, 55, 65, 96],
  arrow: [6, 31, 40, 59, 69, 88, 94],
  beam: [1, 8, 9, 13, 14, 43, 58, 61, 64, 68, 72, 74, 75, 80, 92, 97, 98],
  blade: [5, 42, 62, 81, 83, 100],
};
function missile(id) {
  return (
    Object.keys(styles).find((style) => styles[style].includes(id)) ||
    ["claws", "disc", "rune", "impact", "beam", "impact"][cls(id)]
  );
}
function flash(stage, type, side, hue, frames, time, text = "") {
  const el = document.createElement("i");
  el.className = "fx " + type;
  el.textContent = text;
  el.style.left = side ? "75%" : "25%";
  el.style.color = hue;
  stage.append(el);
  el.animate(frames, {
    duration: time,
    easing: "ease-out",
    fill: "forwards",
  }).onfinish = () => el.remove();
}
function attack(stage, side, { move, id }) {
  const kind = missile(id);
  const hue =
    move.effect === "poison"
      ? "#9dfd38"
      : kind === "web"
        ? "white"
        : hues[cls(id)];
  const dir = side ? -1 : 1;
  if (move.type !== 2 || move.left === 15) {
    flash(
      stage,
      "caption",
      side,
      hue,
      [
        { opacity: 0, transform: "translate(-50%,10px)" },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, offset: 0.74 },
        { opacity: 0, transform: "translate(-50%,-12px)" },
      ],
      700,
      move.title,
    );
  }
  if (["heal", "shield", "mirror"].includes(move.effect)) {
    flash(
      stage,
      "ward",
      side,
      move.effect === "heal" ? "#56ff98" : "#95faff",
      [{ scale: 0.1 }, { scale: 1, offset: 0.45 }, { scale: 1.2, opacity: 0 }],
      640,
    );
    if (move.effect === "heal")
      flash(
        stage,
        "plus",
        side,
        "#60ffaf",
        [{ top: "50%" }, { top: "12%", opacity: 0 }],
        940,
        "+" + move.amount,
      );
    return;
  }
  const origin = side ? 75 : 25;
  const count = kind === "claws" || kind === "web" || move.type === 2 ? 3 : 1;
  for (let n = 0; n < count; n++) {
    const spread = (n - (count - 1) / 2) * 9;
    const spin =
      kind === "disc" || kind === "rune" || kind === "blade" ? 360 : 0;
    flash(
      stage,
      kind,
      side,
      hue,
      [
        { left: origin + "%", top: "50%", transform: "scale(.2)" },
        {
          left: origin + dir * 24 + "%",
          top: 50 + spread + "%",
          opacity: 1,
          transform: "scaleX(" + dir + ") rotate(" + spin * 0.5 + "deg)",
        },
        {
          left: origin + dir * 50 + "%",
          top: 50 + spread * 0.45 + "%",
          opacity: 0,
          transform: "scaleX(" + dir + ") rotate(" + spin + "deg)",
        },
      ],
      310 + 30 * n,
    );
  }
}
export function combatEvents(teams, pop) {
  const stage = document.querySelector(".effects");
  teams.forEach((t, side) => {
    const fighter = front(t);
    const aura = stage.children[side];
    const blitz = t.cast?.type === 1;
    charging(side, blitz);
    aura.className = [
      "aura",
      blitz ? "charging" : "",
      fighter.poison ? "poisoned" : "",
      fighter.shield ? "guard" : "",
      fighter.mirror ? "mirror" : "",
    ].join(" ");
    for (const event of t.events || []) {
      pose(side, event);
      if (event.kind === "move") {
        attack(stage, side, event);
        continue;
      }
      pop(side, event.label);
      if (event.kind === "dodge") continue;
      const color = {
        damage: "#ffbd32",
        block: "#43eaff",
        reflect: "#eb96ff",
        toxin: "#b4ff62",
      }[event.kind];
      flash(
        stage,
        "spark",
        side,
        color,
        [{ scale: 0 }, { scale: 1, offset: 0.32 }, { scale: 1.6, opacity: 0 }],
        440,
      );
      if (event.kind === "damage")
        stage.animate(
          [
            { translate: "-4px 0" },
            { translate: "4px 0" },
            { translate: "0 0" },
          ],
          145,
        );
    }
  });
}
export const effects = '<div class="effects"><i></i><i></i></div>';
