import { visitor } from "./story.mjs";
import { palettes } from "./palette.mjs";
let ink;
if (typeof document !== "undefined")
  import("./prints.mjs").then((module) => (ink = module));
const sprites = new Map();
function character(c, id, stride) {
  const [base, accent] = palettes[id],
    color = (n) => "#" + n.toString(16).padStart(6, "0");
  const body = color(base),
    trim = color(accent),
    hair = ink.hairColor(id);
  const bulk = ink.heavy.includes(id),
    cape = [3, 7, 8, 13, 20, 45].includes(id);
  if (!sprites.has(id)) {
    const head = ink.facePrint(id, base, accent),
      shirt = ink.suitPrint(id, base, accent);
    const sprite = document.createElement("canvas");
    sprite.width = 240;
    sprite.height = 340;
    const g = sprite.getContext("2d");
    g.scale(4, 4);
    g.translate(30, 80);
    function shape(d, fill, texture) {
      const path = new Path2D(d);
      g.fillStyle = fill;
      g.fill(path);
      if (texture) {
        g.save();
        g.clip();
        if (texture === head)
          g.drawImage(head.image, 304, 16, 416, 480, -18, -79, 36, 38);
        else g.drawImage(shirt.image, 317, 0, 390, 512, -13, -46, 26, 29);
        g.restore();
      }
      g.lineWidth = 1.6;
      g.strokeStyle = dark;
      g.stroke(path);
    }
    if (hair !== null && ink.longHair.includes(id))
      shape(
        "M-16 -58Q-21 -74 1 -77Q22 -76 19 -53L24 -26L-20 -30Z",
        color(hair),
      );
    shape("M-13 -43L-6 -47H6L13 -42L8 -20L-9 -20Z", body, shirt);
    shape(
      "M-17 -62Q-18 -79 0 -78Q19 -79 17 -58L15 -50L5 -43L-6 -43L-16 -50Z",
      body,
      head,
    );
    if (hair !== null)
      shape(
        "M-17 -56L-21 -75L-13 -73L-14 -79L-5 -77L11 -80L8 -76L20 -73L16 -57L11 -68L4 -64L2 -69L-9 -65L-8 -69L-14 -66Z",
        color(hair),
      );
    if ([12, 41].includes(id))
      shape(
        "M-17 -63L-22 -80L-10 -70L0 -64L10 -70L22 -80L17 -63L8 -66L0 -62L-8 -66Z",
        dark,
      );
    if (id === 3)
      shape("M-16 -60L-25 -75L-14 -68M16 -60L25 -75L14 -68", "#cbe3fc");
    sprites.set(id, sprite);
    head.dispose();
    shirt.dispose();
  }
  if (bulk) c.scale(1.23, 1.08);
  if (ink.small.includes(id)) c.scale(0.84, 0.84);
  const stroke = (pts, w, col) => {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  if (cape)
    stroke(
      [
        [-6, -39],
        [-15, -12],
      ],
      19,
      id === 3 || id === 13 ? "#d8203c" : body,
    );
  for (const s of [-1, 1]) {
    const foot = s * (7 + stride * 8);
    const pts = [
      [s * 5, -23],
      [s * 7 + 2, -14],
      [foot, -4],
      [foot + 3, -4],
    ];
    stroke(pts, 9, dark);
    stroke(pts, 6, body);
    stroke(pts.slice(-2), 6, trim);
    const arm = [
      [s * 10, -40],
      [s * 16 - stride * 4, -33],
      [s * 14 - stride * 7, -24],
    ];
    stroke(arm, bulk ? 14 : 9, dark);
    stroke(arm, bulk ? 11 : 6, body);
    stroke(arm.slice(-2), 6, trim);
  }
  c.drawImage(sprites.get(id), -30, -80, 60, 85);
  if (id === 2)
    for (const [i, fill] of [
      "#db1d32",
      "white",
      "#cc1023",
      "#225288",
    ].entries()) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(-12, -27, 12 - 2 * i, 0, Math.PI * 2);
      c.fill();
    }
}
const dark = "#10142b";
const portraits = new Map();
export function portrait(person) {
  // Mia meets Alex again at the Citadel.
  if (person === 71) person = 1;
  if (portraits.has(person)) return portraits.get(person);
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 470;
  const ctx = canvas.getContext("2d");
  const alex = person === 0;
  const skin = alex
    ? "#ffb88b"
    : ["#9c573e", "#fac68e", "#ffb99b", "#bd7052", "#c98f6f", "#ffcb9a"][
        person % 6
      ];
  const hair = alex
    ? "#0a0a19"
    : [
        "#452640",
        "#793032",
        "#26263b",
        "#321e2d",
        "#f8bb56",
        "#2c2449",
        "#be5639",
      ][person % 7];
  const suit = alex
    ? "#171e32"
    : [
        "#117c86",
        "#803956",
        "#4150ae",
        "#42715c",
        "#742574",
        "#f28b36",
        "#367dbf",
      ][person % 7];
  const female = [
    1, 3, 5, 7, 9, 12, 14, 16, 18, 21, 23, 26, 28, 32, 34, 36, 39, 42, 44, 48,
    50, 51, 53, 55, 57, 60, 61, 64, 65, 66, 67, 69, 72, 74,
  ].includes(person);
  function paint(d, color, line = dark, size = 5) {
    const path = new Path2D(d);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    if (line) {
      ctx.lineJoin = "round";
      ctx.strokeStyle = line;
      ctx.lineWidth = size;
      ctx.stroke(path);
    }
  }
  function ellipse(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (female) paint("M64 121Q7 245 14 443L388 440Q413 136 317 88Z", hair);
  paint(
    "M144 251L131 315Q50 350 17 375L0 470H418L397 381L291 313L280 258",
    suit,
  );
  paint("M136 277L288 272L291 321L227 388L134 321Z", skin);
  paint("M139 295L286 308L265 353L183 329Z", "#873e48", null);
  paint("M120 305L222 359L299 311L282 470H168Z", "#e3effd");
  if (alex) {
    paint(
      "M205 355L247 352L258 386L239 402L251 470H198L219 401L201 382Z",
      "#202638",
    );
    paint(
      "M132 283L220 357L176 398L104 323ZM292 289L232 355L274 392L324 322Z",
      "#b9d3ed",
    );
    paint(
      "M103 296L75 361L114 376L88 390L168 470H200ZM318 311L339 363L306 372L330 392L274 470L252 470Z",
      "#262c47",
    );
  } else paint("M121 306Q207 422 295 310L327 342L281 470H145L76 350Z", suit);
  ctx.translate(214, 182);
  ctx.rotate(alex ? 0.11 : ((person % 5) - 2) * 0.046);
  ctx.translate(-210, -181);
  paint(
    "M85 131Q69 17 238 19Q377 38 347 195L329 261Q300 315 245 338Q185 344 122 273L80 242Z",
    hair,
  );
  paint(
    "M99 163Q115 58 237 58Q351 64 350 171L334 258Q290 331 250 336Q180 332 118 258C65 255 53 161 99 183Z",
    skin,
  );
  paint(
    "M335 141L352 162L332 259L289 309L247 332L266 300L310 272L286 231L313 206Z",
    "#6225474a",
    null,
  );
  paint("M85 211Q88 179 107 214L107 235L98 216", "transparent", "#5c3036", 4);
  const iris = alex
    ? "#3994d9"
    : ["#178078", "#845dcc", "#9b622c", "#3890b5"][person % 4];
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s < 0 ? 177 : 302, 192);
    ctx.scale(s < 0 ? 1 : -0.78, 1);
    paint("M-39 -6Q-10 -18 37 8Q-8 39 -39 -6Z", "#f2f9ff", dark, 3);
    ellipse(0, 5, 15, 14, iris);
    ellipse(1, 2, 10, 10, dark);
    ellipse(-4, -3, 4, 4, "white");
    paint("M-48 -13Q-21 -18 41 8Q-1 0 -36 -2Z", dark);
    paint(
      alex
        ? "M-46 -37Q-9 -48 35 -18L43 -8L11 -21Z"
        : "M-37 -27Q-21 -45 33 -22L12 -26Z",
      hair,
    );
    if (female) paint("M-42 -4L-53 -13L-20 -6", dark);
    ctx.restore();
  }
  paint("M255 211L268 244L246 248L235 244", null, "#7d4042", 4);
  paint("M183 266Q232 298 282 269Q230 302 183 266Z", female ? "#bf4155" : dark);
  if (alex) {
    paint(
      "M100 207L44 149L65 154L17 88L91 99L45 45L154 57L120 9L245 43Q299 -3 396 5L338 52L408 38L377 73L414 78L347 112L394 130L336 146L359 175L276 113L296 173L215 112L209 143L181 99L115 139Z",
      hair,
    );
    paint(
      "M49 85L117 102L87 67L176 74L154 37L237 67L190 57L212 85L117 72L161 95L96 92L79 109ZM241 73Q328 48 368 24Q346 59 287 75L366 58L306 90L341 87L303 111L337 138Z",
      "#29436a",
      null,
    );
    paint(
      "M154 104L120 125L92 173L105 123ZM235 76L265 89L319 68L268 98Z",
      "#5078a3",
      null,
    );
  } else {
    paint(
      female
        ? "M87 195Q27 45 169 24Q359 -8 366 174L266 87Q168 178 87 172L186 109Z"
        : "M93 198L47 106L81 113L48 46L128 64L127 17L188 36L280 7L253 37L353 26L370 150L308 94L253 146L234 95L161 139L163 105L108 158Z",
      hair,
    );
    if (person % 3 === 0)
      paint("M91 121Q211 9 332 83L338 108L237 84L124 141Z", suit);
    else if (person % 4 === 0) {
      paint(
        "M63 115 Q51 11 194 5 Q333 -8 366 78 L392 111 L221 91 L64 134Z",
        suit,
      );
      paint("M136 93Q273 44 403 96L397 115Q296 96 136 113Z", dark);
    } else if (person % 7 === 2) {
      paint(
        "M55 138Q104 2 215 18Q305 5 365 86L325 65L333 94L297 76L283 108L262 76L215 112L202 84L136 148L140 113L86 193Z",
        hair,
      );
    }
    if (person % 5 === 0)
      paint(
        "M121 170H220L213 223H141ZM259 170H339L324 223H267ZM219 182H258",
        null,
        dark,
        6,
      );
  }
  canvas.suit = suit;
  portraits.set(person, canvas);
  return canvas;
}

export function walker(c, x, y, person, stride, facing, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(facing * size, size);
  c.fillStyle = "#16203955";
  c.beginPath();
  c.ellipse(0, 0, 19, 7, 0, 0, Math.PI * 2);
  c.fill();
  if (visitor(person - 1) && ink) {
    c.lineCap = "round";
    c.lineJoin = "round";
    c.translate(0, -Math.sin(performance.now() / 350 + person) * 1.3);
    character(c, visitor(person - 1), stride);
    c.restore();
    return;
  }
  const portraitArt = portrait(person);
  const strideHeight = Math.abs(stride) * 3;
  c.translate(0, -strideHeight);
  c.lineCap = "round";
  c.lineJoin = "round";
  function limb(points, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [u, v] of points) c.lineTo(u, v);
    c.stroke();
  }
  for (const s of [-1, 1]) {
    const phase = s * stride;
    const foot = 5 * s + 11 * phase,
      ankle = -4 + Math.min(0, phase) * 5;
    limb(
      [
        [s * 4, -21],
        [5 * s + phase * 6 + 2, -12],
        [foot, ankle],
        [foot + 4, ankle],
      ],
      dark,
      7,
    );
    limb(
      [
        [foot, ankle + 1],
        [foot + 4, ankle + 1],
      ],
      "#c0cbe3",
      1.5,
    );
  }
  c.save();
  c.beginPath();
  c.roundRect(-12, -42, 24, 24, 5);
  c.clip();
  c.drawImage(portraitArt, -15, -55, 30, 38);
  c.restore();
  for (const s of [-1, 1]) {
    const elbow = 12 * s - s * stride * 5,
      wrist = 14 * s - s * stride * 7 + 2;
    const sleeve = [
      [s * 9, -32],
      [elbow, -26],
      [wrist, -20 - Math.abs(stride) * 6],
    ];
    limb(sleeve, dark, 7);
    limb(sleeve, portraitArt.suit, 4.5);
    limb(
      [sleeve[2], [wrist + 1, sleeve[2][1] + 1]],
      person ? "#d68c69" : "#ffc397",
      5,
    );
  }
  c.save();
  c.beginPath();
  c.roundRect(-23, -73, 46, 39, 10);
  c.clip();
  c.drawImage(portraitArt, -23, -71, 46, 52);
  c.restore();
  c.restore();
}
