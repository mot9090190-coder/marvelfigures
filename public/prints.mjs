import * as T from "./three.module.js";

const ink = "#100f21",
  white = "#fffdf7",
  gold = "#ffcd36",
  cyan = "#adf9ff",
  red = "#de112b";
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
export const heavy = [
  4, 27, 33, 34, 36, 46, 52, 55, 56, 57, 63, 73, 74, 79, 86, 89, 96, 98,
];
export const small = [15, 16, 64, 66, 67, 99];
export const longHair = [
  3, 5, 7, 14, 18, 39, 44, 45, 49, 51, 55, 59, 60, 62, 67, 77, 87, 88, 91, 94,
  100,
];
const hairless = [
  1, 2, 8, 9, 12, 15, 16, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 34,
  35, 36, 37, 40, 41, 42, 47, 48, 52, 54, 56, 57, 61, 63, 64, 65, 66, 68, 69,
  70, 71, 72, 73, 74, 75, 78, 79, 80, 81, 84, 86, 89, 92, 93, 95, 96, 97, 98,
  99,
];
export function hairColor(id) {
  if (hairless.includes(id)) return null;
  if ([3, 6, 14, 38, 55, 77, 85, 100].includes(id)) return 0xffb32e;
  if ([5, 7, 44, 49, 88].includes(id)) return 0xa5261b;
  if ([17, 39, 45, 58].includes(id)) return 0xeceafa;
  if (id === 59) return 0x452065;
  if (id === 70) return 0xffce53;
  if ([4, 18, 62, 67].includes(id)) return 0x10262a;
  return [11, 31, 33, 43, 50, 51, 76].includes(id) ? 0x583229 : 0x141327;
}
export function complexion(id, main) {
  if (id === 93) return 0xd30e1b;
  if (
    [
      4, 8, 18, 30, 34, 46, 49, 53, 54, 62, 63, 65, 66, 68, 69, 70, 71, 74, 78,
      79, 93, 96, 99,
    ].includes(id)
  )
    return main;
  if ([10, 45, 83, 86].includes(id)) return 0x874429;
  if ([19, 38, 59, 88, 90].includes(id)) return 0xcf8053;
  return 0xffbb86;
}
function sheet(background) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext("2d");
  c.translate(512, 256);
  c.scale(2.56, 2.56);
  c.lineJoin = "round";
  c.lineCap = "round";
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function paint(p, color, border, width) {
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (border) {
      c.lineWidth = width;
      c.strokeStyle = border;
      c.stroke(p);
    }
  }
  function path(d, ...args) {
    paint(new Path2D(d), ...args);
  }
  function oval(x, y, w, h, ...args) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    paint(p, ...args);
  }
  function pair(draw) {
    c.save();
    draw();
    c.scale(-1, 1);
    draw();
    c.restore();
  }
  function text(t, x, y, size, color) {
    c.fillStyle = color;
    c.font = "900 " + size + "px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(t, x, y);
  }
  function star(x, y, r, color, n = 5) {
    const p = new Path2D();
    for (let j = 0; j < n * 2; j++) {
      const a = (Math.PI * j) / n,
        d = j % 2 ? r * 0.43 : r;
      p.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    p.closePath();
    paint(p, color);
  }
  function done() {
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  rect(-201, -101, 402, 202, background);
  return { c, rect, oval, pair, path, star, text, done };
}
function webbing(g, color) {
  const { c, path } = g;
  c.save();
  for (let i = 0; i < 16; i++) {
    path("M0 0L0 240", null, color, 1.35);
    for (let r = 18; r <= 214; r += 22) {
      path(
        "M0 " +
          r +
          " Q" +
          -r * 0.18 +
          " " +
          r * 0.79 +
          " " +
          -r * 0.383 +
          " " +
          r * 0.924,
        null,
        color,
        1.4,
      );
    }
    c.rotate(Math.PI / 8);
  }
  c.restore();
}
export function facePrint(id, primary, secondary) {
  const main = hex(primary),
    accent = hex(secondary),
    skin = hex(complexion(id, primary));
  const g = sheet(
    [47, 86, 89, 93].includes(id)
      ? skin
      : id === 20
        ? ink
        : hairless.includes(id)
          ? main
          : skin,
  );
  const { rect, pair, path, oval, done, text, star } = g;
  if ([1, 9, 80, 92, 98].includes(id)) {
    const doom = id === 80,
      metal = doom ? "#bbc7c9" : id === 92 ? "#535263" : accent;
    pair(() => {
      path(
        "M0 -38 L15 -38 L23 -76 L62 -70 L69 -26 L55 9 L59 38 L33 79 L0 85",
        metal,
        ink,
        2.4,
      );
      path("M0 -38L15 -38L23 -76L40 -71L31 -28L0 -28", white + "48");
      path("M52 3L59 38L34 76L25 67L41 36L26 21", "#130e253d");
      path("M4 -5L53 -20L47 8L9 15Z", ink);
      path("M9 1L47 -11L43 4L12 9Z", doom ? "#0d151e" : id === 92 ? red : cyan);
      path("M0 52L22 52L37 65M40 40L49 29", null, ink, 3);
    });
    if (doom) {
      rect(-26, 39, 52, 24, ink);
      for (let k = -20; k <= 20; k += 8) rect(k, 41, 4, 19, metal);
      path("M0 -4L-10 27L0 34L10 27Z", "#657087", ink, 2);
      for (const x of [-48, 48])
        for (const y of [-32, 28]) oval(x, y, 3, 3, "#68637a", ink, 1);
    }
    return done();
  }
  if (id >= 21 && id <= 29) {
    if (id <= 25 && id !== 24)
      webbing(
        g,
        id === 22
          ? "#8c1e30"
          : id === 25
            ? gold
            : id === 23
              ? "#bcbde0"
              : "#2b0e1e",
      );
    const rim =
      id === 22 || id === 23 || id === 24 ? accent : id === 25 ? gold : ink;
    pair(() => {
      if (id >= 27) {
        path(
          "M4 21 Q16 0 28 -6 L44 -21L41 -12L75 -52Q64 -1 56 8L60 5Q43 30 4 21Z",
          id === 29 ? ink : white,
        );
      } else {
        path(
          "M8 20 Q10 4 61 -43 Q63 3 49 25 Q22 45 8 20Z",
          id === 24 ? red : white,
          rim,
          9,
        );
        if (id === 24) path("M6 17L26 -18L28 -4L63 -52L41 -7L37 -14Z", red);
      }
    });
    if (id >= 27) {
      path("M-63 27Q0 54 63 27Q42 86 0 82Q-44 83 -63 27", ink, "#a91430", 4);
      for (let i = -5; i <= 5; i++) {
        const x = i * 9,
          y = 43 - i * i * 0.29;
        path("M" + (x - 4) + " " + y + " l4 14 4 -14Z", white);
        path(
          "M" + (x - 4) + " " + (y + 30 - Math.abs(i) * 2) + " l4 -13 4 13Z",
          white,
        );
      }
      if (id === 27)
        path("M-10 65Q4 55 27 67T61 52Q59 88 25 82T-10 65", "#ee3159");
    }
    return done();
  }
  if (
    id === 42 ||
    id === 100 ||
    id === 12 ||
    id === 20 ||
    id === 40 ||
    id === 81
  ) {
    pair(() => {
      if (id === 42 || id === 100)
        path("M15 26Q-1 4 13 -33L31 -47L61 -55L62 7Q60 39 38 41Z", ink);
      else
        path(
          "M9 -32L41 -58L63 -23L51 25L16 56M4 11L31 38L47 35",
          null,
          id === 20 ? "#80859b" : accent,
          3,
        );
      path("M11 -1L51 -14Q43 23 15 14Z", id === 81 ? "#210c17" : white, ink, 2);
    });
    if (id === 81) {
      oval(0, 60, 32, 33, skin);
      path("M-12 56L10 56", null, ink, 3);
    }
    return done();
  }
  if (id === 35) {
    oval(-27, -39, 26, 16, "#ddffffb0");
    oval(-48, -12, 6, 6, white);
    path("M-72 13Q0 85 72 13Q5 120 -72 13", "#acebd3");
    return done();
  }
  if (id === 99) {
    oval(0, 67, 111, 76, "#fffbea");
    oval(0, 29, 51, 36, "#420e24", ink, 3);
    oval(0, 47, 31, 14, "#fb6681");
    for (let i = -3; i <= 3; i++)
      path(
        "M" + (i * 11 - 5) + " " + (i * i * 0.9 - 5) + " l5 15 5 -15",
        white,
      );
    pair(() => {
      oval(49, -14, 8, 12, ink);
      oval(46, -18, 3, 3, white);
    });
    return done();
  }
  if (id === 93 || id === 84) {
    if (id === 84) oval(0, 3, 62, 84, "#ffe8b3");
    pair(() => {
      path("M7 0L54 -24L48 7L31 19L9 15Z", ink);
      oval(29, 3, 7, 6, id === 84 ? "#ff6005" : gold);
      path(
        "M59 6L46 24L27 33L49 32L42 53L71 33Z",
        id === 84 ? "#a25d38" : "#8a0819",
      );
    });
    path("M0 14L10 32L0 29L-10 32Z", ink);
    path("M-36 38Q0 54 36 38L26 64Q0 72 -26 64Z", white, ink, 4);
    for (let x = -21; x <= 21; x += 7) path("M" + x + " 47v17", null, ink, 2);
    return done();
  }
  if (id === 68) {
    path(
      "M-10 -100L-5 -37L-58 -21L-58 20L-27 35L-18 97H-108V-100Z",
      "#788caa",
      ink,
      3,
    );
    path("M-49 -39L-27 -44L-19 -99H-54Z", "#b9d8df");
    path("M-50 29L-16 51L-16 60L-51 39Z", ink);
  }
  if (id === 74) {
    path("M-76 -90H76L60 -19L19 -38L0 -19L-19 -38L-60 -19Z", gold, ink, 3);
    pair(() => path("M16 -66L56 -58L47 -38L18 -46Z", "#30315d"));
  }
  if (id === 49) {
    oval(0, -47, 12, 15, white);
    pair(() => oval(5, -47, 3, 4, ink));
  }
  if (id === 76 || id === 13)
    pair(() => path("M56 -43L90 -68L83 10L58 -11L69 -14Z", "#d5d9ed"));
  if (id === 32) star(0, 3, 89, gold, 8);
  if (id === 85) {
    rect(-200, -100, 400, 133, gold);
    pair(() => path("M10 -2L46 -14L39 12L13 11Z", ink));
    path("M-13 50Q0 45 14 50", null, ink, 3);
    return done();
  }
  if (id === 64) {
    oval(0, 41, 39, 35, "#f4ead9");
    oval(0, 29, 12, 9, ink);
  }
  if (id === 34) {
    oval(0, 43, 64, 39, "#91c454");
    pair(() => oval(11, 32, 4, 6, ink));
  }
  if (
    id === 2 ||
    id === 41 ||
    id === 48 ||
    id === 56 ||
    id === 72 ||
    id === 75 ||
    id === 73
  ) {
    oval(0, 54, 48, 46, skin);
    if (id === 2) {
      text("A", 0, -43, 45, white);
      pair(() => path("M58 -25L94 -44L85 -28L91 -31L64 -7Z", white));
    }
    if (id === 72) star(0, -30, 29, red, 8);
    if (id === 41) pair(() => path("M0 16L13 -17L70 -62L54 24L19 34Z", ink));
    if (id === 48 || id === 56)
      path(
        "M-8 -45L8 -45L13 -20L56 -20L48 14L13 20L13 41L44 80L-44 80L-13 41L-13 20L-48 14L-56 -20L-13 -20Z",
        skin,
        accent,
        6,
      );
  }
  if ([8, 15, 16, 57, 61, 97].includes(id)) {
    oval(
      0,
      9,
      59,
      78,
      id === 8 ? "#a42b48" : id === 97 ? "#3382c9" : accent,
      ink,
      3,
    );
    if (id === 8) path("M0 -59L9 -46L0 -31L-9 -46Z", gold);
  }
  if (id === 7)
    path(
      "M0 -56L24 -39L57 -99L61 -1L34 -16L0 -25L-34 -16L-61 -1L-57 -99L-24 -39Z",
      main,
      ink,
      2,
    );
  if (id === 39 || id === 60 || id === 64 || id === 10 || id === 88) {
    pair(() => {
      if (id !== 60 || g.c.getTransform().a > 0)
        oval(34, 3, 35, 27, id === 10 ? red : ink);
    });
  }
  if ([65, 66].includes(id))
    for (let k = -6; k <= 6; k++)
      path("M" + k * 14 + " -92 l5 31 -7 18 2 21", null, "#4f2916", 3);
  if (id === 74)
    for (let i = -3; i <= 3; i++)
      path("M" + i * 7 + " 60l0 31", null, "#45204c", 2.2);
  if (id === 79 || id === 96 || id === 33)
    for (let i = -6; i < 6; i++)
      path("M" + i * 19 + " -87l10 23 -11 23 -1 16", null, "#471d2970", 2);
  if (id === 95) {
    oval(0, 9, 58, 72, "#491649");
    path("M0 25L-7 34L7 34Z", ink);
  }
  if (id === 11) path("M-90 17L0 29L90 17V100H-90Z", ink);
  if (id === 58) {
    path("M-37 -51L-28 -6L-40 47L-20 18L-21 -6Z", ink);
    star(-28, 2, 34, gold, 6);
  }
  if ([6, 31, 43, 83].includes(id)) {
    rect(-200, -16, 400, 33, ink);
    if (id === 43) {
      rect(-68, -19, 136, 40, gold);
      rect(-61, -11, 122, 24, ink);
      rect(-55, -6, 110, 14, red);
      rect(-51, -4, 98, 5, "#ffbacc");
    } else pair(() => oval(34, 1, 26, 24, ink, id === 31 ? gold : accent, 4));
  } else
    pair(() => {
      const bright = [
        2, 8, 15, 16, 41, 45, 52, 57, 61, 64, 72, 73, 84, 95, 97,
      ].includes(id);
      const angry = heavy.includes(id) || [30, 41, 55, 93].includes(id);
      const cute = small.includes(id) || id === 65;
      const feminine = longHair.includes(id) || [16, 49, 68].includes(id);
      if (bright)
        path(
          "M11 -4L53 -18Q50 16 18 12Z",
          [15, 16, 61, 84].includes(id) ? red : white,
          ink,
          4,
        );
      else if (cute) {
        oval(33, 5, 14, 21, ink);
        oval(29, -3, 5, 6, white);
        oval(37, 14, 3, 3, "#ada6de");
      } else {
        path(
          angry
            ? "M8 1L54 -17Q57 25 25 23Q10 19 8 1"
            : "M10 -4Q27 -29 52 -13Q62 24 31 25Q10 25 10 -4",
          white,
          ink,
          3,
        );
        const iris = [49, 53, 30, 96, 34, 67, 73].includes(id)
          ? gold
          : [3, 5, 11, 13, 14, 17, 51, 58, 76, 77, 87].includes(id)
            ? "#328ad4"
            : [4, 18, 39, 44, 55, 62].includes(id)
              ? "#1c985d"
              : [7, 50, 57, 95].includes(id)
                ? red
                : ink;
        oval(27, angry ? 9 : 5, angry ? 8 : 11, angry ? 10 : 16, iris, ink, 2);
        if (iris !== ink) oval(27, angry ? 8 : 3, 5, angry ? 7 : 10, ink);
        oval(25, angry ? 6 : -1, 3, 4, white);
        if (feminine)
          path("M13 -5Q30 -26 51 -17L64 -24L53 -7Q35 -18 13 -5", ink);
      }
      if (!bright && !cute)
        path(
          angry
            ? "M4 -3L10 -17L53 -37L58 -29Z"
            : "M7 -14Q25 -41 53 -29L56 -23Q30 -30 7 -14",
          ink,
        );
    });
  if (id === 11) {
    pair(() => path("M5 35L44 24L22 44L34 43L10 63", null, accent, 3));
  } else if (id === 30 || id === 34) {
    path("M-51 22Q0 66 51 22Q0 117 -51 22Z", ink);
    for (let j = -4; j <= 4; j++) {
      const x = j * 9,
        y = 43 - j * j * 0.92;
      path("M" + x + " " + y + "l8 -1 -4 13Z", white);
    }
  } else if ([15, 16, 61, 97].includes(id)) {
    path("M-22 27H22L35 62L21 81H-21L-35 62Z", ink);
    for (let x = -12; x <= 12; x += 8) rect(x, 43, 4, 20, "#7c8d98");
  } else if (heavy.includes(id)) {
    path("M-31 48Q0 32 31 48L25 63Q4 56 -28 63Z", white, ink, 4);
    path("M-24 52L26 52", null, ink, 2);
  } else if ([3, 13, 38, 83, 90].includes(id)) {
    path(
      "M-46 32L-14 25L0 29L14 25L46 32L14 38L0 34L-14 38Z",
      id === 3 ? "#b05510" : ink,
    );
    path("M-40 44L0 63L40 44L24 77L0 86L-24 77Z", id === 3 ? "#b05510" : ink);
    path("M-10 43Q0 48 10 43", null, ink, 3);
  } else
    path(
      id % 3 === 0 ? "M-17 43Q0 58 20 34" : "M-14 43Q0 48 16 39",
      null,
      [5, 7, 39, 44, 49, 60, 62, 88].includes(id) ? "#8e0c31" : ink,
      4,
    );
  return done();
}
export function suitPrint(id, primary, secondary) {
  const main = hex(primary),
    accent = hex(secondary);
  const g = sheet(main);
  const { rect, path, oval, pair, star, text } = g;
  function done() {
    // Fold the pattern over the UV seam so the back badge is centred.
    const organic = [4, 34, 46, 63, 65, 66, 71, 79, 96, 99].includes(id);
    const spider = id >= 21 && id <= 29;
    const metal = [
      1, 9, 15, 16, 25, 52, 57, 58, 68, 72, 74, 75, 80, 92, 97, 98,
    ].includes(id);
    pair(() => {
      if (organic) {
        path(
          "M82 -57Q122 -29 161 -50L189 -25M108 18Q154 15 189 54M192 -77V42",
          null,
          "#24133455",
          4,
        );
        if (id === 65 || id === 66 || id === 79)
          for (let x = 80; x < 200; x += 19)
            path("M" + x + " -92l-6 40 12 28 -9 63", null, "#391b1766", 3);
        return;
      }
      path("M76 -90L119 -56L125 27L95 76L76 63L97 15L93 -38Z", accent, ink, 2);
      path(
        "M111 -90L180 -50L201 -66V-92Z",
        metal ? accent : "#ffffff35",
        ink,
        3,
      );
      path("M131 -36L160 -13L171 26L199 56M129 10L164 50L179 68", null, ink, 3);
      for (let j = 0; j < 3; j++)
        path("M95 " + (-20 + j * 16) + "l21 7", null, "#fff9", 3);
      // Continue the piping around each side without crossing the front insignia.
      path("M62 -76L78 -41L81 15L59 55L47 46L66 8L65 -32Z", "#090a2944");
      path(
        "M64 -74L81 -41L84 16L62 53M133 -33L158 -11L168 26",
        null,
        "#fff6",
        2,
      );
      path("M118 -39L122 18L112 37L132 24L137 -20Z", "#08052277", ink, 2);
      if (metal) {
        path("M134 -43L168 -26L175 -40L149 -60Z", ink);
        for (let i = 0; i < 3; i++)
          path(
            "M" + (146 + i * 8) + " " + (-51 + i * 4) + "l-4 8",
            null,
            cyan,
            3,
          );
      }
      if (spider) {
        oval(200, -7, 12, 26, id === 26 || id === 27 ? white : red);
        for (let i = 0; i < 4; i++)
          path(
            "M200 -8L168 " + (i * 13 - 30) + "L145 " + (i * 44 - 79),
            null,
            id === 26 || id === 27 ? white : red,
            5,
          );
      } else if (id === 5) {
        path("M201 -51H169L162 -37V23L201 49", ink, "#6b7693", 3);
        path("M201 -33H176L200 -3L176 26H201", red);
      } else if ([14, 70, 72].includes(id)) {
        path("M132 -52L201 -16L201 6L133 -27Z", red, gold, 4);
        star(200, -9, 37, gold, 8);
      } else if ([7, 94, 91].includes(id)) {
        const trim = id === 7 ? "#ff8595" : id === 94 ? "#69fcd4" : gold;
        path(
          "M201 52L178 9L155 -15L181 -10L162 -59L191 -24L201 -46",
          ink,
          trim,
          3,
        );
        path("M201 23L188 -6L201 -27", trim);
      } else if (id === 16) {
        path(
          "M201 16Q137 -14 146 -48Q169 -55 201 -9M201 20Q150 8 154 31Q173 48 201 25",
          gold,
          ink,
          4,
        );
      } else if ([42, 100].includes(id)) {
        path("M133 -70L201 36M201 36L218 55", null, ink, 17);
        oval(200, -5, 29, 35, ink, red, 5);
        rect(197, -38, 4, 66, red);
        path("M177 -13L191 -6L189 0Q179 4 177 -13", white);
      } else if (id >= 76 && id <= 78) {
        oval(200, -10, 32, 38, white, ink, 5);
      } else if (metal) {
        path("M201 -38H176L161 -11L187 34H201", ink);
        for (let j = 0; j < 4; j++)
          rect(180, -25 + j * 12, 21, 5, j === 0 ? cyan : accent);
      } else if (id === 2) star(200, -17, 34, white);
      else if (id >= 41 && id <= 60) {
        oval(200, -10, 25, 30, ink, gold, 3);
        path("M183 -30L217 10", null, red, 6);
      } else path("M201 -38L178 -14L201 16Z", accent, ink, 3);
    });
    if (id >= 76 && id <= 78)
      for (const x of [-200, 200]) text("4", x, -8, 60, ink);
    if (!organic) {
      // Edge highlights and recessed seams below the front badge.
      pair(() => {
        path("M39 19L54 30L38 60L15 52", null, "#09072088", 4);
        path("M39 22L50 31L38 54L19 49", null, "#ffffff65", 2);
      });
      const sheen = g.c.createLinearGradient(0, -82, 0, 64);
      sheen.addColorStop(0, "#00052444");
      sheen.addColorStop(0.39, "#ffffff18");
      sheen.addColorStop(0.7, "#ffffff00");
      sheen.addColorStop(1, "#0d05293d");
      rect(-201, -100, 402, 200, sheen);
    }
    return g.done();
  }
  if ([4, 33, 34, 46, 63, 71, 79, 96, 99].includes(id)) {
    if (id === 33) {
      for (let y = -96; y < 78; y += 32) rect(-201, y, 402, 17, accent);
    } else if (id === 99) oval(0, 0, 82, 149, white);
    else
      pair(() => {
        path(
          "M0 -52Q28 -82 70 -58 M2 -46L2 6Q56 26 69 -21 M3 26Q27 34 38 20 M3 47L27 46",
          null,
          "#160d3066",
          4,
        );
        if (id === 63) path("M4 -62L64 4L27 0L43 45L7 7L36 -9Z", accent);
        if (id === 79)
          path(
            "M29 -76L22 -38L35 -29L27 16L40 43M56 -72L61 -22L45 6L62 52",
            null,
            "#4c210d",
            3,
          );
      });
    rect(-200, 63, 400, 40, accent);
    return done();
  }
  if (id === 18) {
    rect(-200, -100, 400, 100, white);
    rect(-200, -60, 400, 164, accent);
    pair(() => path("M13 -70L42 -87L40 19L55 84L26 83Z", white));
    return done();
  }
  if (id >= 21 && id <= 29) {
    if (id === 23) rect(-201, -100, 402, 210, ink);
    if ([21, 22, 25].includes(id)) {
      webbing(g, id === 21 ? ink : accent);
      pair(() => path("M53 -70L36 46L0 89H201V-100H72Z", accent));
    }
    if (id === 23) path("M-124 -100L0 13L124 -100", white);
    const symbol =
      id === 21 ? ink : id === 25 ? gold : id === 29 ? ink : accent;
    pair(() => {
      for (let i = 0; i < 4; i++) {
        const y = -28 + i * 15;
        path(
          "M5 " +
            y +
            " L" +
            (29 + i * 4) +
            " " +
            (y - 10) +
            "L" +
            (44 + i * 4) +
            " " +
            (i < 2 ? y - 49 : y + 35),
          null,
          symbol,
          id === 21 ? 5 : 8,
        );
      }
    });
    oval(0, -33, 10, 14, symbol);
    oval(0, 1, 14, 30, symbol);
    return done();
  }
  if (id === 2) {
    rect(-200, 12, 400, 83, white);
    for (let x = -190; x < 200; x += 35) rect(x, 12, 18, 83, red);
    star(0, -28, 46, white);
  } else if ([1, 9, 98, 92].includes(id)) {
    pair(() =>
      path(
        "M0 47L24 56L76 -29L74 -71L36 -49L25 -8L0 11M0 71L35 76L78 20",
        null,
        ink,
        4,
      ),
    );
    oval(0, -20, 26, 33, cyan, ink, 6);
    oval(0, -20, 16, 22, white, "#63cfe6", 4);
  } else if (id === 3) {
    pair(() => {
      for (let y = -55; y <= 55; y += 54)
        oval(32, y, 16, 20, "#dce1ef", ink, 3);
    });
  } else if (id === 12 || id === 30 || id === 38) {
    pair(() => {
      for (let i = 0; i < 5; i++)
        path(
          "M" + i * 14 + " " + (-31 - i * 4) + " l10 -3 -2 34Z",
          id === 38 ? gold : white,
        );
    });
  } else if ([42, 100].includes(id)) {
    path("M69 -96L-69 79", null, "#44232d", 19);
    oval(0, 38, 23, 29, ink, red, 6);
    rect(-2, 10, 4, 56, red);
    pair(() => oval(10, 35, 5, 6, white));
  } else if (id === 82) {
    oval(0, -25, 33, 39, white);
    pair(() => oval(14, -26, 11, 12, ink));
    for (let i = -2; i <= 2; i++) rect(i * 9 - 3, 0, 6, 41, white);
  } else if (id === 93 || id === 89 || id === 47 || id === 87) {
    path("M-52 -99H52L0 42Z", id === 89 ? "#631733" : white, ink, 3);
    if (id !== 87)
      path("M-12 -99H12L6 -75L14 6L0 25L-14 6L-6 -75Z", id === 89 ? gold : red);
    pair(() =>
      path(
        "M80 -94L49 -45L66 -35L0 52L48 -90Z",
        id === 89 ? white : "#383747",
        ink,
        3,
      ),
    );
    if (id === 93)
      pair(() => {
        for (let j = 0; j < 3; j++) oval(27, j * 18 + 6, 5, 6, "#bbbcc8");
      });
  } else if (id === 7 || id === 94 || id === 91 || id === 45) {
    pair(() =>
      path(
        "M0 -57L59 -94L30 -31L77 -14L22 5L40 31L0 60",
        id === 7 ? "#f9334b" : id === 94 ? "#1bce91" : gold,
        ink,
        3,
      ),
    );
    oval(0, -33, 16, 20, ink, gold, 3);
    if (id === 45) pair(() => path("M-10 -21L10 -45", null, red, 6));
  } else if (
    id === 11 ||
    id === 58 ||
    id === 64 ||
    id === 68 ||
    id === 83 ||
    id === 88
  ) {
    pair(() =>
      path("M65 -89L24 -26L39 65", null, id === 64 ? ink : accent, 14),
    );
    path("M-76 46L73 -64", null, ink, 18);
    path("M-76 46L73 -64", null, "#754c41", 9);
    if (id === 11) star(28, -29, 21, red);
  } else if (id === 85) {
    pair(() =>
      path(
        "M0 -30Q45 -33 61 -78L56 -27L28 -8L60 -7L17 9L9 33L0 46Z",
        gold,
        ink,
        2,
      ),
    );
    path("M0 -42L-13 -60L1 -55L16 -63L7 -23L0 16L-6 -27", ink);
  } else if ([14, 70, 72].includes(id)) {
    rect(-200, -80, 400, 67, id === 14 ? red : accent);
    star(0, -10, 45, gold, 8);
  } else if (id === 16) {
    pair(() => {
      path("M0 -22L53 -82L72 -61L31 -6L8 32L0 16Z", gold, ink, 4);
      path("M10 -4L57 -63L38 -28Z", white);
      path("M0 44L33 9L52 7L0 69Z", gold, ink, 3);
    });
  } else if (id === 5) {
    pair(() => {
      path("M14 -64L52 -83L67 -56L34 -27L30 30L7 58", null, "#74869a", 4);
      path("M13 -62L49 -79L28 -42Z", "#39405a");
    });
    oval(0, -11, 30, 37, ink, "#7785a1", 3);
    path("M-19 -36H19L0 -11L19 14H-19L0 -11Z", "#ff243d");
    rect(-2, 26, 4, 37, "#bfc6d7");
  } else if (id === 39) {
    pair(() => path("M0 28L66 -81L41 -73L13 -27L0 -48", white, ink, 3));
    oval(0, 14, 10, 13, cyan, ink, 3);
  } else if (id === 67) {
    pair(() => path("M0 51Q4 -20 59 -76Q61 -17 0 51Z", "#89e06f", ink, 4));
    oval(0, -18, 12, 21, gold, ink, 4);
  } else if (id === 62) {
    pair(() =>
      path("M0 36L46 -36L36 -79L69 -50L57 -1L0 59", "#c2c9d6", ink, 4),
    );
    path("M0 -51L20 -23L0 13L-20 -23Z", accent, ink, 4);
  } else if ([15, 81].includes(id)) {
    pair(() => path("M4 42L53 -60L43 -90L0 -28Z", ink));

    if (id === 81) text("DD", 0, -12, 45, red);
  } else if (id >= 76 && id <= 79) {
    oval(0, -16, 32, 39, white, ink, 6);
    text("4", 0, -14, 63, ink);
  } else if ([13, 20, 80, 90].includes(id)) {
    pair(() => path("M0 -12L68 -95", null, gold, 7));
    oval(0, -8, 25, 29, gold, ink, 3);
    if (id === 20) oval(11, -14, 22, 24, main);
    else oval(0, -8, 11, 18, id === 13 ? "#53dd99" : ink);
  } else if (
    [
      41, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59,
      60,
    ].includes(id)
  ) {
    pair(() =>
      path("M74 -100L6 -19L55 73", null, id === 41 ? ink : accent, 18),
    );
    oval(0, -13, 21, 27, ink, gold, 4);
    pair(() => path("M-10 1L10 -27", null, red, 7));
  } else if (id === 32 || id === 17) {
    path("M19 -95L-44 6H0L-23 77L52 -25H8Z", id === 32 ? gold : white);
  } else if ([65, 66].includes(id)) {
    for (let x = -100; x < 100; x += 18)
      path("M" + x + " -97l10 77 -13 92", null, "#522014", 4);
  } else {
    pair(() =>
      path(
        id % 2
          ? "M0 -32L60 -85L53 -15L87 61L12 28L55 20L30 -33L0 -3"
          : "M0 -17L51 -88L64 -29L0 28",
        accent,
      ),
    );
    if ([8, 19, 61, 73, 74, 75, 91, 94, 97].includes(id))
      path("M0 -61L19 -17L0 19L-19 -17Z", gold, ink, 3);
  }
  rect(-200, 71, 400, 19, ink);
  rect(-16, 67, 32, 25, accent);
  return done();
}

// Wrap the drawing around the mesh. The seam runs down the back.
export function printedSolid(profile, map, material, segments = 64) {
  const positions = [],
    uv = [],
    indices = [];
  const steps = profile.length - 1;
  for (let j = 0; j <= steps; j++) {
    const [y, rx, rz, offset = 0] = profile[j];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments - 0.5) * 2 * Math.PI;
      positions.push(rx * Math.sin(a), y, offset + rz * Math.cos(a));
      uv.push(
        i / segments,
        (y - profile[0][0]) / (profile[steps][0] - profile[0][0]),
      );
      if (i && j) {
        const b = j * (segments + 1) + i;
        indices.push(
          b - segments - 2,
          b - segments - 1,
          b,
          b - segments - 2,
          b,
          b - 1,
        );
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  if (map) material.map = map;
  return new T.Mesh(geometry, material);
}
