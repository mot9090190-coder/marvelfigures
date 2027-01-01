import { cases, people } from "./story.mjs";
import { walker } from "./people.mjs";

const streets = 4,
  cols = 5,
  rows = 3;
const X = 158,
  Y = 89;
const palette = [
  ["#ec9771", "#ffa361", "#ffce83"],
  ["#7d91bf", "#95c2d3", "#80dabd"],
  ["#996abe", "#d087be", "#ffbb76"],
  ["#55ab85", "#9cb55a", "#ffeb93"],
  ["#4e98bb", "#4dcaaf", "#a8edbd"],
  ["#9f6a6b", "#d5a271", "#ffcd7f"],
  ["#636fa4", "#8c82c3", "#77e6e9"],
  ["#558eaa", "#da8063", "#ffd363"],
  ["#4166ad", "#48839d", "#62e7fb"],
  ["#866580", "#b26775", "#fac673"],
  ["#987856", "#b5a097", "#efc470"],
  ["#4a557a", "#657589", "#d7ed61"],
  ["#9863a4", "#ab8698", "#f6d2a3"],
  ["#7e8996", "#b39788", "#f7ba86"],
  ["#407677", "#527674", "#92f9ac"],
];
const lots = [
  [1, 1],
  [0, 2],
  [1, 2],
  [3, 1],
  [2, 0],
  [0, 3],
  [3, 3],
  [2, 3],
  [2, 2],
  [3, 2],
  [1, 3],
  [0, 0],
  [0, 1],
  [1, 0],
  [2, 1],
  [3, 0],
];
export const services = [
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "Люк",
  "Арена",
  "Лунная лавка",
  "Отель",
  "Лаборатория",
  "Аркада",
  "База",
  "Спарринг",
];
services[1] = "Магазин";
export const serviceKeys = [
  "",
  "day",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "arena",
  "night",
  "hotel",
  "lab",
  "arcade",
  "base",
  "train",
];
export const districts = cases.map(({ district, site, scene }, index) => {
  const col = index % cols,
    row = Math.floor(index / cols);
  return lots.map(([x, y], slot) => {
    // Each borough has a different street plan, while all entrances face a road.
    if (index % 2) [x, y] = [y, 3 - x];
    if (index & 2) y = 3 - y;
    if (index & 4) x = 3 - x;
    if (index & 8) x = (x + 1 + y) % 4;
    const npc = slot >= 2 && slot <= 6;
    const person = npc ? index * 5 + slot - 2 : -1;
    const label = npc
      ? people[person]
      : slot === 0
        ? site
        : slot === 7
          ? scene
          : services[slot];
    const u = x + col * streets,
      v = y + row * streets;
    return {
      id: index * 16 + slot,
      index,
      slot,
      u,
      v,
      person,
      label,
      district,
      x: u + 0.5,
      y: v + 1,
    };
  });
});
export const points = districts.flat();
export function streetPlan(p, area, active, underground) {
  const destination = underground ? "travel" : "area";
  const tiles = points
    .map((pt) => {
      const park = pt.person >= 0 || pt.slot === 8;
      const x = pt.u * 30 + 2,
        y = pt.v * 30 + 2;
      const fill = park ? "#5ddda4" : palette[pt.index][1];
      const block = park
        ? `<circle cx="${x + 11}" cy="${y + 12}" r="7" fill="#207e84"/>`
        : `<path d="M${x + 5} ${y + 6}h14v6H${x + 12}v8h-7Z" fill="#212a55" opacity=".45"/>`;
      return `<rect x="${x}" y="${y}" width="26" height="26" rx="3" fill="${fill}"/>${block}`;
    })
    .join("");
  const zones = cases
    .map((c, i) => {
      const x = (i % 5) * 120,
        y = Math.floor(i / 5) * 120;
      const color = i === area ? "#fff580" : "#fff";
      return `<g transform="translate(${x} ${y})" data-go="${destination + i}" role="button" aria-label="${c.district}">
    <rect width="120" height="120" fill="${i === area ? "#eed04620" : "#182b5d40"}" stroke="${i === area ? "#ffed5a" : "#1c2545"}" stroke-width="5"/>
    <circle cx="60" cy="60" r="25" fill="#1b1945" stroke="${color}" stroke-width="3"/>
    <text x="60" y="69" text-anchor="middle" fill="${color}" font-size="25">${i + 1}</text></g>`;
    })
    .join("");
  return `<svg class="boroughs" viewBox="-10 -10 620 380">${tiles}${zones}
    <g pointer-events="none">
    ${active ? `<text x="${active.x * 30}" y="${active.y * 30}" text-anchor="middle" fill="#ffe53d" stroke="#13122f" stroke-width="3" paint-order="stroke" font-size="43">★</text>` : ""}
    <circle cx="${p.u * 30}" cy="${p.v * 30}" r="12" stroke="#17182e" fill="#5deaff" stroke-width="4"/></g></svg>`;
}
export const districtAt = (p) =>
  Math.min(rows - 1, Math.floor(Math.max(0, p.v - 0.01) / streets)) * cols +
  Math.min(cols - 1, Math.floor(Math.max(0, p.u) / streets));
const mix = (u, v) => [(u - v) * X, (u + v) * Y];
const ink = "#272649";
function poly(c, fill, pts, line = ink, weight = 1.7) {
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.lineWidth = weight;
    c.strokeStyle = line;
    c.stroke();
  }
}
function ellipse(c, x, y, w, h, fill, stroke = ink) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.6;
    c.stroke();
  }
}
function line(c, a, b, color, width = 2) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function tree(c, x, y, tone) {
  ellipse(c, x + 3, y, 20, 8, "#2025414d", null);
  line(c, [x, y], [x, y - 32], ink, 6);
  for (const [dx, dy, w] of [
    [0, 0, 27],
    [-6, -14, 19],
    [5, -19, 17],
  ]) {
    ellipse(c, x + dx, y + dy - 36, w, w * 0.86, tone);
    ellipse(c, x + dx - 3, y + dy - 42, w * 0.81, w * 0.55, "#e9ffab4f", null);
  }
}
function diamond(c, w, h, y, fill, border) {
  poly(
    c,
    fill,
    [
      [-w, y],
      [0, y - h],
      [w, y],
      [0, y + h],
    ],
    border,
  );
}
function street(c, p) {
  diamond(c, 119, 67, 0, "#a8abc4", ink);
  diamond(c, 117, 65, -5, "#e2d6d0", "#787593");
  for (let i = -3; i <= 3; i++) {
    line(
      c,
      [i * 18 - 50, i * 10 + 23],
      [i * 18 + 50, i * 10 - 33],
      "#c6bdbe",
      1,
    );
  }
  for (const s of [-1, 1]) {
    line(c, [s * 17, 78], [s * 61, 53], "#ffe5a9", 2.5);
    line(c, [s * 91, 36], [s * 135, 11], "#ffe5a9", 2.5);
    for (let k = 0; k < 5; k++) {
      const dx = k * 8;
      line(
        c,
        [s * (107 + dx), -7 - dx * 0.56],
        [s * (124 + dx), 4 - dx * 0.56],
        "#d2d2e0",
        4,
      );
    }
  }
  if (p.person >= 0 || p.slot === 8)
    diamond(c, 102, 56, -5, p.index === 7 ? "#70c6cc" : "#7ac986", "#4d986d");
}
function architecture(c, p, night) {
  const colors = palette[p.index];
  const [base, trim, lit] = colors;
  let seed = p.id * 37;
  if (p.person >= 0 || p.slot === 8) {
    const leaves = ["#269570", "#227c74", "#d98158", "#2b9671"][p.index % 4];
    tree(c, -57, -3, leaves);
    tree(c, 41, -16, leaves);
    if (p.slot === 2 || p.slot === 8) {
      ellipse(c, 0, -4, 33, 17, "#afaaca");
      ellipse(c, 0, -10, 33, 16, "#d5f2fe");
      ellipse(c, 0, -10, 27, 13, "#4fc2df");
      line(c, [0, -11], [0, -39], "#affafa", 6);
      ellipse(c, 0, -40, 5, 6, "#fff");
      for (const s of [-1, 1]) line(c, [0, -27], [14 * s, -16], "#fff", 3);
    } else {
      line(c, [-21, -13], [12, 5], ink, 15);
      line(c, [-21, -16], [12, 2], "#ffad5b", 10);
      line(c, [-21, -24], [12, -6], "#ab604a", 5);
    }
    return;
  }
  const floors = p.slot === 1 || p.slot === 10 ? 1 : 2 + (seed % 3);
  const height = 28 + floors * 21;
  const roof =
    p.slot === 9
      ? "#e94462"
      : p.slot === 11
        ? "#4676b9"
        : p.slot === 1
          ? "#ffb338"
          : p.slot === 10
            ? "#8a54c4"
            : trim;
  c.save();
  c.translate(0, -6);
  poly(
    c,
    "#0002",
    [
      [-82, 0],
      [0, -43],
      [110, -10],
      [25, 44],
      [0, 45],
    ],
    null,
  );
  for (const s of [-1, 1]) {
    c.save();
    c.transform(s, -0.56, 0, 1, 0, 43);
    c.fillStyle = s < 0 ? trim : base;
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.fillRect(0, -height, 79, height);
    c.strokeRect(0, -height, 79, height);
    c.fillStyle = "#0002";
    if (s > 0) c.fillRect(0, -height, 79, height);
    for (let level = 0; level < floors; level++) {
      const y = -height + 7 + 21 * level;
      c.fillStyle = "#2d315c";
      c.fillRect(4, y, 71, 15);
      for (let k = 0; k < 4; k++) {
        const light = (seed + level + k) % 3 !== 0;
        c.fillStyle =
          night && light ? "#fff197" : light ? "#89d3e4" : "#527caa";
        c.fillRect(6 + k * 17, y + 1, 14, 11);
        c.fillStyle = "#ffffff47";
        c.fillRect(6 + k * 17, y + 1, 14, 3);
      }
      c.fillStyle = "#fff5";
      c.fillRect(2, y + 15, 76, 2);
    }
    c.fillStyle = ink;
    c.fillRect(0, -26, 79, 26);
    c.fillStyle = night ? lit : "#68abc9";
    c.fillRect(6, -23, 40, 17);
    c.fillStyle = "#9ce5f6";
    c.fillRect(50, -23, 22, 23);
    line(c, [61, -23], [61, 0], ink, 2);
    if ([1, 10, 11, 13].includes(p.slot)) {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#fff2d9" : roof;
        c.fillRect(i * 10, -29, 10, 10);
      }
      c.fillStyle = "#0004";
      c.fillRect(0, -19, 80, 4);
    }
    c.restore();
  }
  diamond(c, 83, 47, -height - 3, roof, ink);
  diamond(c, 70, 39, -height - 4, "#342f5c55", "#fff6");
  if (p.slot === 0 || p.slot === 7 || p.slot === 14 || p.slot === 12) {
    c.save();
    c.translate(0, -height - 7);
    const style =
      p.slot === 14
        ? 0
        : p.slot === 12
          ? 1
          : 2 + ((p.index + (p.slot === 7 ? 1 : 0)) % 4);
    if (style === 0) {
      ellipse(c, 0, 1, 38, 21, ink);
      ellipse(c, 0, -4, 35, 20, "#ffb22e");
      c.font = "italic 33px hero";
      c.fillStyle = ink;
      c.textAlign = "center";
      c.fillText("A", 0, 7);
    } else if (style === 1 || style === 2) {
      ellipse(c, 0, 0, 33, 17, ink);
      ellipse(c, 0, -11, 30, 23, style === 1 ? "#66defa" : lit);
      ellipse(c, -7, -18, 13, 8, "#ffffff91", null);
      for (const s of [-1, 1]) line(c, [s * 33, 0], [s * 7, -29], "#303462", 3);
      line(c, [0, -32], [0, -50], ink, 3);
      ellipse(c, 0, -51, 4, 4, lit);
    } else if (style === 3) {
      for (let i = -1; i <= 1; i++) {
        const x = 30 * i,
          y = -12 + 10 * Math.abs(i);
        c.fillStyle = "#475482";
        c.fillRect(x - 12, y - 32, 24, 36);
        ellipse(c, x, y - 31, 12, 6, lit);
        ellipse(c, x, y - 31, 7, 4, ink);
      }
    } else if (style === 4) {
      line(c, [-15, 7], [4, -22], ink, 8);
      c.rotate(-0.53);
      ellipse(c, 6, -18, 41, 18, ink);
      ellipse(c, 6, -23, 41, 16, "#dae4ff");
      line(c, [6, -23], [6, -48], ink, 3);
      ellipse(c, 6, -48, 5, 5, lit);
    } else {
      for (const s of [-1, 1]) tree(c, 27 * s, 0, "#227a6f");
    }
    c.restore();
  } else if (p.slot === 9 || p.slot === 13) {
    ellipse(c, 0, -height - 6, 48, 26, ink);
    ellipse(c, 0, -height - 11, 46, 24, roof);
    c.font = "italic 24px hero";
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.fillText(p.slot === 9 ? "VS" : "★", 0, -height - 4);
  } else {
    c.fillStyle = "#485479";
    c.fillRect(-28, -height - 14, 29, 15);
    c.fillStyle = "#b5bfdb";
    c.fillRect(-28, -height - 18, 29, 6);
    for (let k = 0; k < 5; k++)
      line(
        c,
        [-24, -height - 11 + k * 2],
        [-6, -height - 11 + k * 2],
        "#9298b8",
        1,
      );
    line(c, [18, -height], [18, -height - 33], ink);
    ellipse(c, 18, -height - 33, 3, 3, "#ff294e");
  }
  c.restore();
  if (seed % 3 === 0) tree(c, 83, 3, "#329070");
  else {
    line(c, [83, 7], [83, -39], ink, 4);
    ellipse(c, 83, -40, 5, 8, night ? "#fff883" : "#dde9f4");
  }
}
function car(c, x, y, n) {
  c.save();
  c.translate(x, y);
  c.transform(1, 0.56, -1, 0.56, 0, 0);
  c.fillStyle = "#14163877";
  c.fillRect(-19, -11, 41, 24);
  c.fillStyle = ink;
  c.fillRect(-19, -15, 39, 23);
  c.fillStyle = ["#e9525b", "#ffbe34", "#87cdd9"][n % 3];
  c.fillRect(-17, -16, 35, 21);
  c.fillStyle = "#31527b";
  c.fillRect(-11, -14, 21, 17);
  c.fillStyle = "#f6f1d5";
  c.fillRect(14, -14, 4, 5);
  c.fillRect(14, -3, 4, 5);
  c.restore();
}
function badge(c, x, y, text, color, marked) {
  c.font = "12px hero";
  c.textAlign = "center";
  const w = c.measureText(text).width + 19;
  c.lineWidth = 2;
  c.strokeStyle = ink;
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x - w / 2, y - 14, w, 25, 7);
  c.fill();
  c.stroke();
  c.fillStyle = color === ink ? "white" : ink;
  c.fillText(text, x, y + 3);
  if (marked) {
    poly(c, "#ffdc37", [
      [x - 8, y + 12],
      [x + 8, y + 12],
      [x, y + 21],
    ]);
  }
  return { x: x - w / 2, y: y - 14, w, h: 26 };
}
function road(u, v) {
  const x = Math.max(0, Math.min(cols * streets, u)),
    y = Math.max(0, Math.min(rows * streets, v));
  return Math.abs(x - Math.round(x)) < Math.abs(y - Math.round(y))
    ? [Math.round(x), y]
    : [x, Math.round(y)];
}
// Compare both ends of the current and destination streets.
function route(a, b) {
  const corners = ([u, v]) =>
    Number.isInteger(u)
      ? [
          [u, Math.floor(v)],
          [u, Math.ceil(v)],
        ]
      : [
          [Math.floor(u), v],
          [Math.ceil(u), v],
        ];
  const candidates = [];
  if (
    (a[0] === b[0] && Number.isInteger(a[0])) ||
    (a[1] === b[1] && Number.isInteger(a[1]))
  )
    return [b];
  for (const [x, y] of corners(a))
    for (const [u, v] of corners(b)) {
      const path = [[x, y], [x, v], [u, v], b];
      let distance = 0,
        prev = a;
      for (const pt of path) {
        distance += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
        prev = pt;
      }
      candidates.push({ path, distance });
    }
  return candidates.sort((a, b) => a.distance - b.distance)[0].path;
}
export function spawn(p, index, slot = 8) {
  const pt = districts[index][slot];
  p.u = pt.x;
  p.v = pt.y;
}
export function explore({ p, goal, visit, save, initial, go }) {
  const canvas = document.querySelector("#townCanvas");
  const c = canvas.getContext("2d");
  let width,
    height,
    scale,
    x0,
    y0,
    buttons = [],
    facing = 1,
    steps = 0;
  let path = [],
    destination = null,
    held = null;
  let frame,
    last = performance.now(),
    clock = last;
  function aim(pt) {
    destination = pt;
    path = route([p.u, p.v], [pt.x, pt.y]);
  }
  if (initial) aim(initial);
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(1.65, devicePixelRatio);
    scale = Math.max(0.86, Math.min(1.38, width / 424));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    width /= scale;
    height /= scale;
  };
  resize();
  function tick(now) {
    const dt = Math.min(0.07, (now - last) / 1000);
    last = now;
    if (now - clock > 1000) {
      clock = now;
      p.time = (p.time + 2) % 1440;
      save();
    }
    if (held && !path.length) {
      const [du, dv] = held;
      const dir = road(p.u + du * 0.35, p.v + dv * 0.35);
      if (dir[0] === p.u && dir[1] === p.v) {
        if (du) dir[1] = Math.round(p.v);
        else dir[0] = Math.round(p.u);
      }
      path = route([p.u, p.v], dir);
    }
    if (path.length) {
      const [u, v] = path[0],
        du = u - p.u,
        dv = v - p.v,
        len = Math.hypot(du, dv);
      if (len <= dt * 1.62) {
        p.u = u;
        p.v = v;
        path.shift();
      } else {
        p.u += (du / len) * dt * 1.62;
        p.v += (dv / len) * dt * 1.62;
        facing = du > dv ? 1 : -1;
      }
      steps += dt * 16;
      if (!path.length && destination) {
        save();
        const point = destination;
        destination = null;
        frame = requestAnimationFrame(tick);
        visit(point);
        return;
      }
    }
    const [cx, cy] = mix(p.u, p.v);
    x0 = width / 2 - cx;
    y0 = height * 0.52 - cy;
    const screen = (u, v) => {
      const [x, y] = mix(u, v);
      return [x + x0, y + y0];
    };
    c.fillStyle = "#287ca3";
    c.fillRect(0, 0, width, height);
    const right = streets * cols,
      bottom = streets * rows;
    if (
      p.u < width / 300 + height / 173 ||
      p.v < width / 300 + height / 173 ||
      p.u > right - width / 300 - height / 173 ||
      p.v > bottom - width / 300 - height / 173
    ) {
      for (let j = -1; j < height / 36; j++) {
        const offset = (x0 + Math.sin(now * 0.001 + j) * 10 + j * 37) % 102;
        for (let k = -1; k < width / 102 + 2; k++) {
          const x = k * 102 + offset,
            y = j * 36 + (y0 % 36);
          line(c, [x, y], [x + 23, y], "#51a3bb", 3);
          line(c, [x - 10, y + 5], [x - 1, y + 5], "#96dbe0", 2);
        }
      }
    }
    poly(
      c,
      "#484b68",
      [
        screen(0, 0),
        screen(right, 0),
        screen(right, bottom),
        screen(0, bottom),
      ],
      "#393455",
      65,
    );
    poly(
      c,
      "#484b68",
      [
        screen(0, 0),
        screen(right, 0),
        screen(right, bottom),
        screen(0, bottom),
      ],
      "#484b68",
      53,
    );
    const visible = [];
    buttons = [];
    for (const pt of points) {
      const [x, y] = screen(pt.u + 0.5, pt.v + 0.5);
      if (x < -205 || y < -146 || x > width + 205 || y > height + 233) continue;
      c.save();
      c.translate(x, y);
      street(c, pt);
      c.restore();
      visible.push({ pt, x, y });
    }
    if (path.length) {
      c.strokeStyle = "#ffe365";
      c.lineWidth = 5;
      c.setLineDash([7, 8]);
      c.beginPath();
      c.moveTo(width / 2, height * 0.52);
      for (const [u, v] of path) c.lineTo(...screen(u, v));
      c.stroke();
      c.setLineDash([]);
    }
    for (let i = 0; i < 32; i++) {
      const t = (now / 4100 + i * 1.71) % 20;
      const [x, y] = screen(t, (i % 12) + 0.065);
      if (x > -45 && x < width + 45 && y > -24 && y < height + 27)
        car(c, x, y, i);
    }
    const night = p.time < 360 || p.time >= 1080;
    const actors = [];
    for (const { pt } of visible) {
      if (pt.id % 3 !== 1) continue;
      const phase = now * 0.0006 + pt.id;
      const [x, y] = screen(pt.u + 0.11, pt.v + 0.5 + 0.46 * Math.sin(phase));
      walker(
        c,
        x,
        y,
        1 + ((pt.id * 13) % 75),
        Math.sin(now * 0.009),
        Math.cos(phase) < 0 ? 1 : -1,
        0.76,
      );
    }
    for (const { pt, x, y } of visible.sort((a, b) => a.y - b.y)) {
      c.save();
      c.translate(x, y);
      if (
        pt.person < 0 &&
        pt.slot !== 8 &&
        Math.abs(x - width / 2) < 98 &&
        y > height * 0.52 - 16 &&
        y < height * 0.52 + 163
      )
        c.globalAlpha = 0.48;
      architecture(c, pt, night);
      c.restore();
      if (pt.person >= 0) {
        actors.push({ x: x - 51, y: y + 43, person: pt.person + 1 });
      }
      if (pt.slot === 8) {
        ellipse(c, x - 74, y + 49, 25, 14, "#393359");
        ellipse(c, x - 74, y + 45, 23, 12, "#6d83a2", "#62fae1");
        for (let j = -1; j <= 1; j++)
          line(c, [x - 89, y + 45 + j * 4], [x - 59, y + 45 + j * 4], ink, 2);
      }
    }
    if (night) {
      c.fillStyle = "#23156963";
      c.fillRect(0, 0, width, height);
    }
    actors.push({ x: width / 2, y: height * 0.52, person: 0 });
    for (const a of actors.sort((a, b) => a.y - b.y)) {
      const hero = a.person === 0;
      walker(
        c,
        a.x,
        a.y,
        a.person,
        hero && path.length ? Math.sin(steps) : 0,
        hero ? facing : -1,
        hero ? 1.25 : 1,
      );
    }
    for (const { pt, x, y } of visible) {
      const target = (p.stage < 5 || p.console) && pt.id === goal.id;
      const isNpc = pt.person >= 0,
        hatch = pt.slot === 8;
      const px = isNpc ? x - 51 : hatch ? x - 75 : x;
      let py = isNpc ? y - 45 : hatch ? y - 22 : y - 56;
      if (
        Math.abs(px - width / 2) < 89 &&
        py > height * 0.52 - 98 &&
        py < height * 0.52 + 12
      )
        py = height * 0.52 + (hatch || !isNpc ? 24 : -109);
      const label = target ? "! " + pt.label : pt.label;
      const area = badge(
        c,
        px,
        py,
        label,
        target ? "#ffdf46" : hatch ? "#73f7ef" : isNpc ? "#fff8da" : ink,
        target,
      );
      buttons.push(
        { pt, ...area },
        {
          pt,
          x: px - (isNpc || hatch ? 24 : 67),
          y: py + 12,
          w: isNpc || hatch ? 48 : 134,
          h: hatch ? 46 : 77,
        },
      );
    }
    const here = cases[districtAt(p)].district;
    document.querySelector("#clock").textContent =
      (night ? "☾ " : "☀ ") +
      Math.floor(p.time / 60) +
      ":" +
      String(p.time % 60).padStart(2, "0");
    document.querySelector("#location").textContent = here;
    frame = requestAnimationFrame(tick);
  }
  let start;
  canvas.onpointerdown = (e) => (start = [e.clientX, e.clientY]);
  canvas.onpointerup = (e) => {
    if (!start) return;
    const dx = e.clientX - start[0];
    if (Math.abs(dx) > 85) {
      go(dx < 0 ? "quests" : "net");
      return;
    }
    const x = e.clientX / scale,
      y = e.clientY / scale;
    const point = buttons.find(
      (b) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h,
    );
    if (point) aim(point.pt);
    else {
      const a = (x - x0) / X,
        b = (y - y0) / Y;
      path = route([p.u, p.v], road((a + b) / 2, (b - a) / 2));
      destination = null;
    }
  };
  const keydown = (e) => {
    if (e.key === "Escape") return go("pause");
    const key = {
      ArrowRight: [1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
      ArrowLeft: [-1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
    }[e.code];
    if (key && !e.repeat) {
      held = key;
      destination = null;
      path = [];
      e.preventDefault();
    }
  };
  const release = () => (held = null);
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", release);
  window.addEventListener("blur", release);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", release);
    window.removeEventListener("blur", release);
    save();
  };
}
