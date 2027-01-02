import { sequence } from "./choreography.mjs";
import {
  facePrint,
  suitPrint,
  printedSolid,
  heavy,
  small,
  hairColor,
  longHair,
} from "./prints.mjs";
import * as T from "./three.module.js";
import { wrapFigure } from "./packaging.mjs";
import { cls } from "./core.mjs";
const canvas = document.querySelector("canvas");
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
} catch {}
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
cam.position.set(0, 3, 20);
cam.lookAt(0, 0, 0);
scene.add(new T.HemisphereLight(0xfffaff, 0xb4a8e1, 2.05));
for (let [x, y, z, c, v] of [
  [-4, 7, 4, 0xffefcd, 1.95],
  [5, 3, -3, 0x78eeff, 2.4],
  [0, 1, 5, 0xffffff, 0.6],
]) {
  let light = new T.DirectionalLight(c, v);
  light.position.set(x, y, z);
  scene.add(light);
}
const black = 0x13152b,
  red = 0xd40821,
  gold = 0xffb711,
  blue = 0x164fc6,
  white = 0xffffff;
import { palettes } from "./palette.mjs";
function model(id, battle = false) {
  const root = new T.Group(),
    body = new T.Group(),
    head = new T.Group(),
    arms = [];
  root.add(body);
  body.add(head);
  const [main, accent] = palettes[id],
    bulky = heavy.includes(id),
    tiny = small.includes(id);
  const steel = 0xadbccf;
  const mats = new Map();
  function material(color) {
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.61,
          metalness: 0.025,
        }),
      );
    return mats.get(color);
  }
  function add(p, mesh, x, y, z) {
    p.add(mesh);
    mesh.position.set(x, y, z);
    return mesh;
  }
  function part(
    p,
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    geo = new T.SphereGeometry(1, 24, 16),
  ) {
    const mesh = add(p, new T.Mesh(geo, material(color)), x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  function solid(p, profile, color, x, y, z, map) {
    const mat = map
      ? new T.MeshStandardMaterial({ roughness: 0.68 })
      : material(color);
    if (map) mats.set(map, mat);
    return add(p, printedSolid(profile, map, mat), x, y, z);
  }
  function crest(p, color, shape, x, y, z, depth = 0.16) {
    const profile = new T.Shape();
    for (const [a, b] of shape) profile.lineTo(a, b);
    profile.closePath();
    const geo = new T.ExtrudeGeometry(profile, {
      depth,
      bevelSize: 0.026,
      bevelThickness: 0.03,
      bevelSegments: 3,
    });
    return add(p, new T.Mesh(geo, material(color)), x, y, z);
  }
  function drum(c, y, r, h) {
    if (!battle)
      part(root, c, 0, y, 0, r, h, r, new T.CylinderGeometry(1, 1, 1, 64));
  }
  drum(black, 0.09, 1.4, 0.17);
  drum(accent, 0.18, 1.36, 0.09);
  drum(main, 0.237, 1.29, 0.04);
  const helmet = [
    1, 9, 15, 31, 36, 48, 52, 56, 57, 72, 75, 80, 92, 98,
  ].includes(id);
  const jaw = helmet || bulky;
  head.position.y = bulky ? 3.55 : 3.5;
  const size = bulky ? 0.94 : tiny ? 1.08 : 1;
  const skull = solid(
    head,
    [
      [-1.16, 0, 0],
      [-1.14, 0.35, 0.38, 0.12],
      [-1.08, 0.63, 0.59, 0.12],
      [-0.91, jaw ? 1.07 : 0.91, 0.8, 0.09],
      [-0.66, jaw ? 1.19 : 1.11, 0.97, 0.06],
      [-0.37, 1.23, 1.075, 0.02],
      [0.04, 1.27, 1.12],
      [0.45, 1.23, 1.07],
      [0.71, 1.1, 0.96],
      [0.94, 0.89, 0.8],
      [1.11, 0.55, 0.5],
      [1.19, 0, 0],
    ],
    white,
    0,
    0,
    0,
    facePrint(id, main, accent),
  );
  skull.scale.set(size, helmet ? 1.025 : 0.97, size);
  const hair = hairColor(id);
  if (hair !== null) {
    const long = longHair.includes(id);
    solid(
      head,
      [
        [-0.65, 0.04, 0.04],
        [-0.25, 1.08, 0.72],
        [0.46, 1.28, 1.07],
        [0.91, 1.17, 0.99],
        [1.19, 0.81, 0.72],
        [1.33, 0.01, 0.01],
      ],
      hair,
      0,
      0.03,
      -0.18,
    );
    if (long) {
      // Fill the rear of the bob between the temple locks.
      solid(
        head,
        [
          [-1.29, 0.05, 0.04, -0.04],
          [-1.21, 0.69, 0.26],
          [-0.95, 1.02, 0.4],
          [-0.49, 1.15, 0.51],
          [0.03, 1.18, 0.58],
          [0.51, 1.09, 0.54],
          [0.87, 0.85, 0.41],
          [1.08, 0.16, 0.1],
        ],
        hair,
        0,
        0,
        -0.66,
      );
      for (const sign of [-1, 1]) {
        const lock = solid(
          head,
          [
            [-1.62, 0.01, 0.01],
            [-1.4, 0.43, 0.54],
            [-0.1, 0.42, 0.69],
            [0.58, 0.34, 0.54],
            [1, 0.01, 0.01],
          ],
          hair,
          0.97 * sign,
          0,
          -0.32,
        );
        lock.rotation.z = 0.15 * sign;
      }
    }
    const fringe = bulky
      ? [
          [-1.23, 0.29],
          [-1.27, 1.04],
          [-0.77, 0.98],
          [-0.94, 1.3],
          [-0.18, 1.14],
          [0.1, 1.34],
          [0.53, 1.16],
          [1.19, 1.23],
          [1.26, 0.27],
          [0.86, 0.64],
          [0.39, 0.44],
          [0.12, 0.64],
          [-0.32, 0.4],
          [-0.74, 0.67],
        ]
      : [
          [-1.2, 0.2],
          [-1.31, 0.92],
          [-0.82, 1.04],
          [-0.95, 1.3],
          [-0.16, 1.21],
          [0.73, 1.4],
          [0.59, 1.21],
          [1.39, 0.99],
          [1.08, 0.91],
          [1.2, 0.35],
          [0.7, 0.68],
          [0.43, 0.44],
          [0.28, 0.74],
          [-0.61, 0.27],
          [-0.45, 0.65],
          [-0.89, 0.57],
        ];
    const style =
      longHair.includes(id) && id !== 3
        ? [
            [-1.23, -0.25],
            [-1.37, 0.65],
            [-0.97, 1.08],
            [-0.48, 1.32],
            [0.29, 1.3],
            [0.94, 1.21],
            [1.27, 0.61],
            [1.22, -0.19],
            [0.93, 0.45],
            [0.64, 0.68],
            [0.14, 0.89],
            [-0.19, 0.6],
            [-0.76, 0.35],
            [-0.61, 0.6],
            [-0.98, 0.48],
          ]
        : fringe;
    const cut = [5, 7, 44, 45, 49, 59, 62, 67, 77, 88, 94].includes(id)
      ? [
          [-1.27, -0.33],
          [-1.36, 0.56],
          [-1.12, 1.04],
          [-0.51, 1.39],
          [0.36, 1.4],
          [1.06, 1.09],
          [1.34, 0.54],
          [1.27, -0.33],
          [0.85, 0.51],
          [0.33, 0.78],
          [0, 0.53],
          [-0.39, 0.8],
          [-0.91, 0.47],
        ]
      : [11, 13, 19, 31, 50, 76, 82, 83, 90].includes(id)
        ? [
            [-1.15, 0.07],
            [-1.26, 0.63],
            [-0.89, 1.15],
            [-0.33, 1.31],
            [0.2, 1.29],
            [0.74, 1.46],
            [0.62, 1.25],
            [1.23, 1.12],
            [1.26, 0.57],
            [1.06, 0.07],
            [0.85, 0.62],
            [0.05, 0.51],
            [-0.43, 0.69],
            [-0.95, 0.6],
          ]
        : style;
    const tuft = crest(head, hair, cut, 0, 0, 0.66, 0.32);
    tuft.scale.x = id % 2 ? -1 : 1;
    if (id === 51)
      crest(
        head,
        white,
        [
          [-0.31, 1.24],
          [0.03, 0.65],
          [0.35, 0.55],
          [0.23, 1.24],
        ],
        0,
        0,
        1.02,
      );
  }
  const boots = [
    2, 3, 8, 10, 14, 15, 21, 25, 41, 43, 44, 51, 72, 76, 77,
  ].includes(id)
    ? accent
    : main;
  const glove = [2, 3, 8, 14, 41, 43, 50, 51, 72].includes(id) ? accent : main;
  const bare = [4, 18, 33, 34, 46, 63, 65, 66, 79, 96, 99].includes(id);
  const fitted = [
    5, 7, 14, 16, 18, 39, 44, 45, 49, 51, 59, 60, 62, 67, 68, 77, 87, 88, 94,
    100,
  ].includes(id);
  const width = bulky
    ? 1.08
    : tiny
      ? 0.52
      : fitted
        ? id === 18
          ? 0.82
          : 0.65
        : 0.7;
  const pants = id === 74 ? 0x202041 : bare ? accent : main;
  // Keep the garment continuous through the waist, including in side views.
  const tailored = fitted && ![44, 51].includes(id);
  const armor = [14, 16, 62, 68, 94].includes(id);
  const feet = [];
  solid(
    body,
    tailored
      ? [
          [0.87, 0.15, 0.16],
          [0.91, 0.34, 0.28, -0.04],
          [0.98, 0.48, 0.39, -0.07],
          [1.06, 0.545, 0.424, -0.058],
          [1.13, 0.56, 0.43, -0.055],
          [1.2, 0.525, 0.411, -0.037],
          [1.27, 0.465, 0.355],
          [1.32, 0.4, 0.315],
        ]
      : [
          [0.92, 0.29, 0.25],
          [1.03, 0.46, 0.35],
          [1.19, fitted ? 0.52 : 0.47, fitted ? 0.4 : 0.36],
          [1.32, 0.42, 0.32],
        ],
    pants,
    0,
    0,
    -0.03,
  ).scale.x = width / 0.7;
  if (![65, 66, 71, 99].includes(id)) {
    part(
      body,
      id === 74 ? gold : black,
      0,
      1.25,
      0,
      width * 0.74,
      0.1,
      bulky ? 0.55 : 0.39,
    );
    part(
      body,
      id === 74 ? gold : accent,
      0,
      1.25,
      bulky ? 0.53 : 0.38,
      0.14,
      0.1,
      0.045,
    );
  }
  const chest = solid(
    body,
    tailored
      ? [
          [1.02, 0.23, 0.26],
          [1.2, 0.425, 0.345],
          [1.35, 0.397, 0.34],
          [1.46, 0.41, 0.35],
          [1.59, 0.465, 0.395, 0.02],
          [1.69, 0.52, 0.46, 0.065],
          [1.79, 0.575, 0.526, 0.106],
          [1.88, 0.61, armor ? 0.562 : 0.55, 0.108],
          [1.96, 0.64, 0.549, 0.084],
          [2.06, 0.677, 0.506, 0.04],
          [2.16, 0.693, 0.46, 0.012],
          [2.22, 0.675, 0.41],
          [2.37, 0.31, 0.29],
          [2.4, 0.01, 0.01],
        ]
      : [
          [1.02, 0.23, 0.28],
          [1.14, 0.43, 0.33],
          [1.44, fitted ? 0.4 : 0.47, 0.36],
          [1.78, fitted ? 0.56 : 0.61, fitted ? 0.48 : 0.44, fitted ? 0.05 : 0],
          [2.07, fitted ? 0.68 : 0.74, fitted ? 0.5 : 0.49],
          [2.22, 0.7, 0.42],
          [2.37, 0.31, 0.29],
          [2.4, 0.01, 0.01],
        ],
    white,
    0,
    0,
    0,
    suitPrint(id, main, accent),
  );
  chest.scale.set(width / 0.7, 1, bulky ? 1.45 : 1);
  for (const s of [-1, 1]) {
    const leg = solid(
      body,
      [
        [-0.55, 0.18, 0.185],
        [-0.05, 0.21, 0.23],
        [0.46, 0.25, 0.24],
      ],
      pants,
      s * width * 0.52,
      0.88,
      0,
    );
    leg.rotation.z = s * 0.245;
    const shoe = solid(
      body,
      [
        [0, 0.29, 0.38, 0.085],
        [0.04, 0.32, 0.43, 0.11],
        [0.18, 0.324, 0.437, 0.12],
        [0.32, 0.288, 0.31, 0.035],
        [0.54, 0.22, 0.23],
        [0.57, 0.21, 0.21],
      ],
      id === 74 ? gold : boots,
      s * (width * 0.52 + 0.13),
      0.253,
      0.04,
    );
    shoe.rotation.y = s * 0.21;
    feet.push({ shoe, leg, s });
    if (!bare) {
      part(leg, id === 74 ? gold : accent, 0, -0.11, 0, 0.224, 0.047, 0.25);
      part(leg, black, s * 0.19, 0.15, 0, 0.065, 0.22, 0.105);
      part(leg, accent, s * 0.233, 0.15, 0.02, 0.033, 0.17, 0.06);
    }
    if (bulky) shoe.scale.set(1.35, 1.04, 1.28);
    const arm = add(body, new T.Group(), s * width * 0.88, 2.1, 0);
    arms.push(arm);
    arm.rotation.z = s * 0.31;
    const muscle = bulky ? 1.76 : 1;
    const mechanical = (id === 11 || id === 58) && s === 1;
    const sleeve = solid(
      arm,
      [
        [-0.8, 0.16, 0.16, 0.12],
        [-0.55, 0.19, 0.19, 0.04],
        [-0.29, 0.23, 0.23],
        [0, 0.26, 0.265],
        [0.14, 0.2, 0.2],
        [0.225, 0.01, 0.01],
      ],
      mechanical ? steel : main,
      0,
      0,
      0,
    );
    sleeve.scale.set(muscle, 1, muscle);
    if (!bare) {
      part(
        arm,
        id === 74 ? gold : accent,
        0,
        -0.28,
        0,
        0.245 * muscle,
        0.06,
        0.248 * muscle,
      );
      part(arm, black, 0, -0.39, 0.015, 0.222 * muscle, 0.027, 0.24 * muscle);
    }
    const forearm = solid(
      arm,
      [
        [-1.02, 0.21, 0.21, 0.2],
        [-0.87, 0.24, 0.24, 0.15],
        [-0.52, 0.27, 0.27, 0.03],
      ],
      mechanical ? steel : glove,
      0,
      0,
      0,
    );
    forearm.scale.set(muscle, 1, muscle);
    const fist = solid(
      arm,
      [
        [-0.29, 0.03, 0.02],
        [-0.24, 0.23, 0.24],
        [-0.11, 0.29, 0.29],
        [0.13, 0.29, 0.28],
        [0.265, 0.2, 0.2],
        [0.29, 0.02, 0.02],
      ],
      glove,
      0,
      -1,
      0.24,
    );
    fist.scale.setScalar(muscle);
    part(
      arm,
      glove,
      -s * 0.215 * muscle,
      -0.92,
      0.24 + 0.21 * muscle,
      0.11 * muscle,
      0.168 * muscle,
      0.115 * muscle,
    );
    if (helmet || [12, 41, 81, 64, 30, 91, 7, 94, 69].includes(id)) {
      if ([1, 9, 15, 52, 57, 72, 80, 92, 98].includes(id))
        part(head, main, s * 1.2, 0.02, 0, 0.16, 0.35, 0.3);
      if ([12, 41, 64, 30, 81, 7, 94].includes(id)) {
        const h = id === 81 ? 0.29 : id === 41 ? 0.94 : 0.65;
        const crestShape = [
          [0.53, 0.56],
          [id === 41 ? 1.56 : 1.08, 0.78 + h],
          [1.16, 0.26],
          [0.81, 0.06],
        ];
        crest(
          head,
          id === 41 ? black : main,
          crestShape.map(([x, y]) => [x * s, y]),
          0,
          0,
          id === 41 ? 0.69 : 0.1,
          0.28,
        );
      }
      if (id === 91 || id === 94 || id === 75) {
        const curve = new T.CatmullRomCurve3([
          new T.Vector3(s * 0.55, 0.61, 0.44),
          new T.Vector3(s * 1.16, 1, 0.34),
          new T.Vector3(s * 1.21, 1.4, -0.11),
          new T.Vector3(s * 0.93, 1.56, -0.26),
        ]);
        part(
          head,
          id === 91 ? gold : accent,
          0,
          0,
          0,
          1,
          1,
          1,
          new T.TubeGeometry(curve, 24, 0.125, 12),
        );
      }
    }
    if ([3, 10, 16, 37].includes(id)) {
      if (id === 3)
        crest(
          head,
          steel,
          [
            [s * 0.98, 0.2],
            [s * 1.61, 1.07],
            [s * 1.46, 0.38],
            [s * 1.21, 0.04],
          ],
          0,
          0,
          0.04,
        );
      else
        for (let k = 0; k < 5; k++)
          part(
            body,
            k % 2 === 0 ? accent : steel,
            s * (1.39 - k * 0.045),
            2.44 - k * 0.28,
            -0.63,
            0.22,
            1.06,
            0.112,
          ).rotation.z = -s * (0.81 + k * 0.085);
    }
  }
  if ([23, 80, 20, 73].includes(id)) {
    const hood = part(head, main, 0, 0.05, -0.34, 1.47, 1.39, 1.21);
    hood.rotation.x = 0.14;
  }
  if (id === 7 || id === 45) {
    const color = id === 7 ? red : gold;
    crest(
      head,
      color,
      [
        [-1.19, 1.2],
        [-0.49, 0.75],
        [0, 0.99],
        [0.49, 0.75],
        [1.19, 1.2],
        [0.91, 0.35],
        [0.35, 0.55],
        [0, 0.27],
        [-0.35, 0.55],
        [-0.91, 0.35],
      ],
      0,
      0,
      1.05,
      0.06,
    );
  }
  if (id === 30) {
    crest(
      head,
      accent,
      [
        [-1.2, 0.44],
        [-0.86, 1.3],
        [0, 1.5],
        [1.64, 0.95],
        [1.32, 1.01],
        [0.49, 0.83],
        [-0.51, 0.75],
      ],
      0,
      0,
      0.84,
    );
  }
  if ([34, 40, 53, 64, 96].includes(id)) {
    const tail = new T.CatmullRomCurve3([
      new T.Vector3(0, 1.25, -0.32),
      new T.Vector3(-1.2, 0.6, -1),
      new T.Vector3(-1.78, 1.62, -0.67),
      new T.Vector3(-1.83, 2.56, 0.04),
      new T.Vector3(-1.48, 2.9, 0.32),
    ]);
    part(
      body,
      main,
      0,
      0,
      0,
      1,
      1,
      1,
      new T.TubeGeometry(tail, 40, id === 53 ? 0.07 : 0.18, 12),
    );
    if (id === 40)
      part(
        body,
        accent,
        -1.49,
        2.79,
        0.33,
        0.25,
        0.61,
        0.23,
        new T.ConeGeometry(1, 1, 12),
      ).rotation.z = Math.PI;
  }
  if (id === 67)
    for (const s of [-1, 1]) {
      bar(head, black, 0.46 * s, 1.14, 0.3, 0.065, 0.77, 0.09, -0.4 * s);
      part(head, accent, 0.61 * s, 1.48, 0.3, 0.104, 0.113, 0.1);
    }
  if (id === 47) {
    for (const s of [-1, 1]) {
      const wheel = part(
        body,
        black,
        s * 0.83,
        0.65,
        0,
        1,
        1,
        1,
        new T.TorusGeometry(0.65, 0.104, 8, 32),
      );
      wheel.rotation.y = Math.PI / 2;
    }
    bar(body, 0x4478aa, 0, 1, -0.55, 1.55, 1.81, 0.21);
  }
  if (id === 36 || id === 69)
    crest(
      head,
      id === 69 ? red : steel,
      [
        [-0.2, 0.58],
        [0, 1.45],
        [0.2, 0.58],
      ],
      0,
      0,
      0.79,
    );
  if (id === 78 || id === 95 || id === 84)
    for (let i = -2; i <= 2; i++)
      crest(
        head,
        i % 2 ? gold : 0xff6011,
        [
          [-0.39, 0.48],
          [0.15, 1.73 - Math.abs(i) * 0.21],
          [0.33, 0.42],
        ],
        i * 0.42,
        0,
        0.1,
      );
  if (id === 2) {
    const shield = add(arms[0], new T.Group(), -0.22, -0.81, 0.63);
    for (const [j, color] of [red, white, red, blue].entries())
      part(
        shield,
        color,
        0,
        0,
        j * 0.05,
        0.855 - j * 0.15,
        0.855 - j * 0.15,
        0.138,
      );
    crest(
      shield,
      white,
      Array.from({ length: 10 }, (_, j) => {
        const r = j % 2 ? 0.137 : 0.323;
        return [
          r * Math.sin((Math.PI * j) / 5),
          r * Math.cos((Math.PI * j) / 5),
        ];
      }),
      0,
      0,
      0.267,
      0.012,
    );
    shield.name = "capShield";
    shield.rotation.x = 0.48;
  }

  // Accessories follow the head, the torso or the attacking hand.
  function bar(parent, color, x, y, z, w, h, d, tilt = 0) {
    const piece = part(parent, color, x, y, z, w, h, d, new T.BoxGeometry());
    piece.rotation.z = tilt;
    return piece;
  }

  if ([3, 7, 8, 13, 20, 30, 35, 45, 48, 57, 73, 80, 91, 94, 97].includes(id)) {
    const cloth =
      id === 3 || id === 13
        ? red
        : id === 30 || id === 35 || id === 48
          ? accent
          : main;
    const cape = part(body, cloth, 0, 1.44, -0.56, 1.08, 1.14, 0.22);
    cape.rotation.x = 0.21;
    for (const sign of [-1, 1]) {
      part(body, gold, sign * 0.51, 2.14, 0.33, 0.12, 0.12, 0.06);
      part(body, cloth, sign * 0.78, 1.52, -0.5, 0.28, 1.14, 0.16).rotation.z =
        sign * 0.28;
    }
  }
  if ([13, 35, 45, 73, 94].includes(id)) {
    for (const s of [-1, 1])
      crest(
        body,
        id === 13 ? red : id === 35 ? accent : main,
        [
          [0.18, 2.21],
          [1.45, 2.94],
          [1.18, 2.04],
          [1.47, 0.25],
          [0.27, 0.77],
        ].map(([x, y]) => [x * s, y]),
        0,
        0,
        -0.67,
        0.15,
      );
  }
  if (id === 91 || id === 94 || id === 75) {
    for (const s of [-1, 1]) {
      if (id === 75)
        crest(
          head,
          accent,
          [
            [0.83, 0.23],
            [1.34, -0.06],
            [1.72, 1.66],
            [1.1, 1.24],
          ].map(([x, y]) => [x * s, y]),
          0,
          0,
          0.73,
          0.22,
        );
      else
        for (let j = 0; j < (id === 94 ? 3 : 1); j++)
          crest(
            head,
            id === 91 ? gold : 0x0d352e,
            [
              [0.2, 0.53],
              [0.6, 1.02],
              [0.86 + j * 0.55, 2.13 - j * 0.49],
              [0.86 + j * 0.12, 0.91],
              [1.22, 0.3],
            ].map(([x, y]) => [x * s, y]),
            0,
            0,
            0.95 - j * 0.19,
            0.14,
          );
    }
  }
  if (id === 35) {
    const orb = new T.Mesh(
      new T.SphereGeometry(1.33, 48, 36),
      new T.MeshPhongMaterial({
        color: 0xabfaff,
        transparent: true,
        opacity: 0.48,
        shininess: 75,
      }),
    );
    add(head, orb, 0, 0, 0);
  }
  if (id === 3) {
    bar(arms[1], 0x663516, 0.18, -0.53, 0.69, 0.13, 1.47, 0.13);
    bar(arms[1], steel, 0.18, 0.12, 0.69, 0.95, 0.56, 0.52);
    for (const x of [-0.25, 0.61])
      bar(arms[1], 0xe8efff, x, 0.12, 0.69, 0.09, 0.59, 0.54);
  }
  if ([42, 100, 83, 88, 62].includes(id)) {
    for (const s of [-1, 1]) {
      bar(body, black, s * 0.58, 2.37, -0.66, 0.19, 3.15, 0.17, -s * 0.62);
      bar(body, gold, s * 1.12, 3.12, -0.66, 0.59, 0.1, 0.21, -s * 0.62);
      for (let k = 0; k < 5; k++)
        bar(
          body,
          steel,
          s * (1.2 + k * 0.072),
          3.24 + k * 0.102,
          -0.66,
          0.206,
          0.036,
          0.19,
          -s * 0.62,
        );
    }
  }
  if (id === 41) {
    for (const arm of arms)
      for (let k = -1; k <= 1; k++)
        part(arm, steel, k * 0.15, -0.88, 1.06, 0.046, 0.067, 0.71);
  }
  if (id === 31 || id === 25) {
    for (const s of [-1, 1])
      for (const y of [-1, 1]) {
        const curve = new T.CatmullRomCurve3([
          new T.Vector3(0, 1.9, -0.4),
          new T.Vector3(s * 1.35, 2.2 + y * 0.3, -0.8),
          new T.Vector3(s * 1.93, 2.25 + y * 1.18, 0),
          new T.Vector3(s * 1.63, 2.13 + y * 1.2, 0.7),
        ]);
        part(
          body,
          id === 25 ? gold : steel,
          0,
          0,
          0,
          1,
          1,
          1,
          new T.TubeGeometry(curve, 30, 0.105, 10),
        );
        for (const t of [-1, 1])
          bar(
            body,
            black,
            s * 1.63 + t * 0.14,
            2.13 + y * 1.2,
            0.84,
            0.09,
            0.31,
            0.1,
            t * 0.45,
          );
      }
  }
  if (id === 74) {
    part(arms[0], gold, 0, -0.82, 0.31, 0.55, 0.56, 0.56);
    [red, blue, 0x1aff52, 0xa245fd, 0xff8100, 0xfff252].forEach((c, i) =>
      part(
        arms[0],
        c,
        ((i % 3) - 1) * 0.22,
        -0.97 + Math.floor(i / 3) * 0.26,
        0.82,
        0.1,
        0.1,
        0.09,
      ),
    );
  }
  if ([65, 66].includes(id)) {
    for (let k = -2; k <= 2; k++) {
      bar(
        head,
        main,
        k * 0.33,
        1.01,
        0,
        0.28,
        0.62 + 0.19 * Math.cos(k * 4),
        0.46,
        -k * 0.15,
      );
      part(head, accent, k * 0.33, 1.3, 0.09, 0.16, 0.08, 0.13);
    }
  }
  if (id === 99)
    part(
      head,
      main,
      0,
      1.23,
      -0.12,
      0.31,
      0.77,
      0.49,
      new T.ConeGeometry(1, 1, 12),
    );
  if (id === 6) {
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(0.12, -1.99, 0.65),
      new T.Vector3(0.43, -0.99, 0.65),
      new T.Vector3(0.12, 0.23, 0.65),
    ]);
    part(
      arms[1],
      main,
      0,
      0,
      0,
      1,
      1,
      1,
      new T.TubeGeometry(curve, 30, 0.058, 10),
    );
    bar(arms[1], white, 0.12, -0.87, 0.65, 0.02, 2.2, 0.02);
  }
  if ([41, 91, 94, 75, 78, 95, 84, 67, 30].includes(id))
    head.scale.setScalar(0.91);
  if (tiny) body.scale.setScalar(0.88);
  root.userData = {
    feet,
    head,
    arms,
    body,
    id,
    flashMaterials: [...mats.values()],
  };
  return root;
}
let zoom = false;
export function magnify() {
  zoom = !zoom;
  return zoom;
}
let angle = null,
  dragX;
document.addEventListener("pointerdown", (e) => {
  if (
    mode !== "solo" ||
    !e.target.closest(".stage") ||
    e.target.closest("button")
  )
    return;
  dragX = e.clientX;
  angle = figures[0]?.rotation.y || 0;
});
document.addEventListener("pointermove", (e) => {
  if (dragX == null) return;
  angle += (e.clientX - dragX) * 0.022;
  dragX = e.clientX;
});
for (const event of ["pointerup", "pointercancel"])
  document.addEventListener(event, () => (dragX = null));
let figures = [],
  mode,
  stamp;
export function show(kind, ids) {
  const boxed = kind === "solo" && !!document.querySelector(".wrapped");
  let key = kind + ids.join() + boxed;
  if (key === stamp) return;
  stamp = key;
  zoom = false;
  angle = null;
  dragX = null;
  mode = kind;
  const previous = figures;
  const keep = (i) =>
    kind === "battle" &&
    previous[i]?.userData.id === ids[i] &&
    previous[i].userData.kind === "battle";
  previous.forEach((actor, i) => {
    if (!keep(i)) dispose(actor);
  });
  figures = [];
  canvas.hidden = !renderer || !ids.length;
  document.querySelector("#fallback").innerHTML = renderer
    ? ""
    : ids.map((id) => `<img src="/toy-${id}.webp">`).join("");
  if (!renderer) return;
  figures = ids.map((id, i) => {
    if (keep(i)) return previous[i];
    let f = model(id, kind === "battle");
    if (boxed) f = wrapFigure(f, id, palettes[id][0]);
    scene.add(f);
    f.userData.kind = kind;
    f.userData.birth = performance.now();
    return f;
  });
}
export function pose(side, event) {
  const actor = figures[side];
  if (!actor) {
    const img = document.querySelector("#fallback").children[side];
    if (!img) return;
    const d = side ? -1 : 1;
    if (event.kind === "move") {
      if (event.move.type === 2 && event.move.left !== 15) return;
      const { melee, self } = sequence(event.id, event.move);
      img.animate(
        [
          { transform: "none" },
          { transform: "rotate(" + -d * 14 + "deg)", offset: 0.3 },
          {
            transform:
              "translate(" +
              d * (melee ? 62 : 5) +
              "%," +
              (self ? -18 : -6) +
              "%) rotate(" +
              d * 11 +
              "deg)",
            offset: 0.57,
          },
          { transform: "none" },
        ],
        900,
      );
    } else
      img.animate(
        [
          { translate: "0" },
          { translate: -d * 13 + "% -5%", filter: "brightness(2)" },
          { translate: "0" },
        ],
        360,
      );
    return;
  }
  const state = actor.userData;
  if (event.kind === "knockout") {
    state.ko = performance.now();
    return;
  }
  if (event.kind === "move") {
    if (event.move.type === 2 && event.move.left !== 15) return;
    state.attack = performance.now();
    state.script = sequence(state.id, event.move);
    state.move = event.move;
  } else {
    state.reaction = event.kind;
    state.impact = performance.now();
  }
}
export function charging(side, active) {
  if (figures[side]) figures[side].userData.charging = active;
}
function animateFighter(actor, now, side) {
  const { head, body, arms, id, attack, move, impact, reaction, charging } =
    actor.userData;
  if (actor.userData.ko) {
    const fall = Math.max(0, Math.min(1, (now - actor.userData.ko) / 580));
    actor.scale.multiplyScalar(1 - fall ** 3);
    body.rotation.z = side * fall ** 2;
    return;
  }
  const { melee, self, kind } = actor.userData.script || {};
  const spider = id >= 21 && id <= 26;
  const tank = heavy.includes(id);
  const fly = [
    1, 8, 10, 14, 16, 37, 44, 45, 48, 70, 71, 72, 77, 78, 95,
  ].includes(id);
  const spell = cls(id) === 2;
  const stance = cls(id);
  const breath = Math.sin(
    now * (tank ? 0.003 : 0.004 + (id % 5) * 0.00029) + id,
  );
  const phase = T.MathUtils.clamp(
    (now - (attack ?? -4000)) / (move?.type === 2 ? 2460 : 1050),
    0,
    1,
  );
  const hit = move?.type === 2 ? 0.24 : 0.57;
  const prep = Math.sin(Math.PI * Math.min(1, phase / (hit * 0.78)));
  const strike =
    phase < hit
      ? Math.pow(phase / hit, 3)
      : Math.pow((1 - phase) / (1 - hit), move?.type === 2 ? 0.26 : 1.7);
  const recoil = Math.sin(
    Math.PI * T.MathUtils.clamp((now - (impact ?? -1000)) / 390, 0, 1),
  );
  const dodge = reaction === "dodge" ? recoil : 0;
  const hurt = ["damage", "toxin"].includes(reaction) ? recoil : 0;
  const block = ["block", "reflect"].includes(reaction) ? recoil : 0;
  const wind = charging ? 0.85 : prep;
  const aerial = ["flip", "dive", "upper", "slam", "glide"].includes(kind);
  const turn = kind === "kick" || kind === "sweep" || kind === "slash";
  const hop = phase < 0.68 ? Math.sin((phase / 0.68) * Math.PI) : 0;
  for (const mat of actor.userData.flashMaterials) {
    mat.emissive.setHex(reaction === "toxin" ? 0x76ee04 : 0xff3908);
    mat.emissiveIntensity = hurt ** 3 * 0.78;
  }
  actor.position.x +=
    side *
    (dodge * 0.62 + hurt * 0.32 + 0.16 * wind - (melee ? 2.46 : 0.13) * strike);
  actor.position.y +=
    (aerial ? hop * 1.08 : 0) + (fly ? 0.33 + breath * 0.15 : 0);
  if (kind === "warp") actor.scale.multiplyScalar(1 - prep * 0.85);
  body.position.y = (spider ? -0.14 : 0) + 0.045 * breath - 0.14 * wind;
  body.rotation.z =
    side *
    (dodge * 0.38 +
      hurt * 0.29 +
      breath * 0.055 -
      wind * 0.12 +
      strike * 0.13 +
      (kind === "flip" ? Math.min(phase / 0.65, 1) * Math.PI * 2 : 0));
  body.rotation.x =
    (spider ? 0.36 : tank ? 0.19 : 0.05) + strike * 0.13 - hurt * 0.28;
  body.rotation.y =
    side *
    (strike * (melee ? 0.7 : 0.26) -
      wind * 0.32 +
      breath * 0.08 +
      (turn ? Math.min(phase / 0.65, 1) * Math.PI * 2 : 0));
  head.rotation.y = -0.3 * side * strike + 0.1 * breath;
  head.rotation.x = 0.045 * breath - hurt * 0.4 + wind * 0.16;
  const shield = actor.getObjectByName("capShield");
  if (shield)
    shield.visible = !(
      ["shield", "bounce"].includes(kind) &&
      phase > 0.28 &&
      phase < 0.95
    );
  actor.userData.feet.forEach(({ shoe, leg, s }) => {
    const kick = turn && s === side ? strike : 0;
    leg.rotation.x = s * (spider ? 0.56 : tank ? 0.28 : 0.18) - kick * 1.3;
    shoe.position.z = 0.04 - s * (spider ? 0.52 : 0.26) + kick;
    shoe.position.y = 0.253 + kick * 0.83;
  });
  arms.forEach((arm, i) => {
    const s = i ? 1 : -1,
      lead = s === side;
    const reach = (lead || self || move?.type === 2 ? 1 : -0.4) * strike;
    arm.rotation.x =
      -(spider ? 0.53 : tank ? 0.78 : spell ? 1.13 : 0.58 + (id % 5) * 0.09) +
      (lead ? -0.18 : 0.15) +
      s * 0.16 * breath -
      reach * 0.99 -
      (wind + block) * 0.94 +
      hurt * 0.71;
    arm.rotation.z =
      s *
      ((spider ? 0.94 : tank ? 0.63 : spell ? 0.82 : 0.32) +
        wind * 0.53 +
        hurt * 0.3 +
        reach * (self ? 0.72 : -0.24));
    arm.rotation.y = -s * (block * 0.94 + reach * 0.36);
  });
}

function render(now) {
  requestAnimationFrame(render);
  if (!figures.length) return;
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  let ratio = Math.min(1.5, devicePixelRatio);
  if (
    canvas.width !== Math.floor(w * ratio) ||
    canvas.height !== Math.floor(h * ratio)
  )
    renderer.setSize(w * ratio, h * ratio, false);
  const height = figures[0].userData.boxed ? 7.65 : zoom ? 2.7 : 5.35;
  let width = Math.max(
    mode === "menu" ? 11 : mode === "battle" ? 8 : height,
    (height * w) / h,
  );
  cam.left = -width / 2;
  cam.right = width / 2;
  cam.top = (width * h) / w / 2;
  cam.bottom = -cam.top;
  cam.updateProjectionMatrix();
  figures.forEach((f, i) => {
    let side = i === 0 ? -1 : i === 1 ? 1 : 0;
    let menu = mode === "menu",
      solo = mode === "solo";
    let { body, head, arms, birth, boxed } = f.userData;
    let scale = menu ? (i === 2 ? 1.06 : 0.88) : 0.95;
    f.position.set(
      solo ? 0 : side * (menu ? 3.25 : 2.02),
      boxed ? -2.85 : zoom ? -1.95 : -2.37 + (menu && side ? 0.49 : 0),
      menu && !side ? 1.9 : 0,
    );
    f.scale.setScalar(
      scale * T.MathUtils.clamp(0.2 + (now - birth) / 290, 0.2, 1),
    );
    f.rotation.y = solo
      ? (angle ?? (boxed ? -0.34 : Math.sin(now * 0.0008) * 0.45))
      : -side * (menu ? 0.31 : 0.56);
    if (mode === "battle") return animateFighter(f, now, side);
    head.rotation.y = 0.09 * Math.sin(i + now * 0.002);
    body.rotation.x = -0.035;
    arms.forEach(
      (a, j) =>
        (a.rotation.x = -0.44 + 0.17 * Math.sin(now * 0.003 + i + j * 3)),
    );
  });
  renderer.render(scene, cam);
}
requestAnimationFrame(render);
function dispose(root) {
  scene.remove(root);
  root.traverse((m) => {
    m.geometry?.dispose();
    m.material?.map?.dispose();
    m.material?.dispose();
    if (m.isInstancedMesh) m.dispose();
  });
}
