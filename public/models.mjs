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
const palettes = [
  null,
  [0xc31b23, 0xffbf14],
  [0x1248ad, 0xc52237],
  [0x384268, 0xbec9d9],
  [0x50b433, 0x66298c],
  [0x191d2a, 0xd52232],
  [0x43236a, 0x16132e],
  [0xa6132d, 0x520d33],
  [0x219860, 0xffe03f],
  [0x393c49, 0xbdc4cd],
  [0x93232a, 0xd8ddea],
  [0x202230, 0x9198a7],
  [0x161329, 0x976dce],
  [0x14377a, 0xe21f2e],
  [0x144b86, 0xd72833],
  [0xb7282e, 0x444957],
  [0x242531, 0xffc848],
  [0x82ceff, 0xe0efff],
  [0x47b957, 0x743aa0],
  [0x9e1629, 0x16172e],
  [0xf5f7fb, 0xb6becc],
  [0xdd0a21, 0x194dcc],
  [0x13121b, 0xe42332],
  [0xf5f4ff, 0xdd1c69],
  [0x153786, 0xc82236],
  [0xcb1a28, 0xffc237],
  [0x101220, 0xf2efff],
  [0x12112b, 0xffffff],
  [0xb50917, 0x140d21],
  [0xeeeeff, 0x171528],
  [0x48a444, 0x8827ae],
  [0x2c7642, 0xf4a924],
  [0x097143, 0xf5f932],
  [0xb79054, 0x41773f],
  [0x49923e, 0xd8d4eb],
  [0x268155, 0x77377d],
  [0x80858e, 0x4a5461],
  [0x224634, 0x89a25e],
  [0xb55516, 0xe9b252],
  [0x161421, 0xe4e4ed],
  [0x147139, 0x53d652],
  [0xffbc19, 0x1b4191],
  [0xc11528, 0x15131c],
  [0x203bae, 0xffbd20],
  [0x2d8e5a, 0xf7e127],
  [0x171931, 0xf4dc88],
  [0x3456b1, 0x15235a],
  [0x393851, 0x2c2b3b],
  [0xb20e2b, 0x763da7],
  [0x286bbb, 0xf5f8f7],
  [0x6f392a, 0xe43986],
  [0xf4bf23, 0x2f9341],
  [0xa0a6b3, 0xb72224],
  [0x253279, 0xb11a2b],
  [0x86cefa, 0xe4ffff],
  [0xb36115, 0x532818],
  [0x8b2815, 0x542220],
  [0x293c71, 0x8b9abe],
  [0x233969, 0x9a9ba3],
  [0x643fa4, 0xf23d92],
  [0x242230, 0xeceeee],
  [0x932637, 0x343946],
  [0x47a651, 0x232138],
  [0x739779, 0xa32d21],
  [0x895331, 0xeb721c],
  [0x87512a, 0x61b03b],
  [0xb77a3b, 0x8bc339],
  [0x284737, 0xb2db68],
  [0x4253ae, 0x841943],
  [0x276fa6, 0x9e1b31],
  [0xfdcc37, 0xbc212e],
  [0xd2dbef, 0x88cbff],
  [0x14244b, 0xfbd140],
  [0x29473f, 0x394359],
  [0x8356af, 0xffb51a],
  [0x70238b, 0x283987],
  [0x114bb7, 0x151d38],
  [0x1954ca, 0xf2efff],
  [0xf94b12, 0xffdf26],
  [0xd46b24, 0x164fa8],
  [0x00643c, 0x929da9],
  [0x9c1424, 0x490d1e],
  [0x181824, 0xf8f8f8],
  [0x1e1b29, 0x7b2330],
  [0x191926, 0xff6700],
  [0x105639, 0xf9cc25],
  [0xfecd28, 0x26354c],
  [0x363140, 0x343f64],
  [0xc9192c, 0x691427],
  [0xf2eee3, 0x743655],
  [0x692637, 0xecac36],
  [0x135832, 0xe8b919],
  [0x858b97, 0xc90b10],
  [0x2a2b2d, 0xb51222],
  [0x0c221f, 0x14905c],
  [0x653087, 0xf98d1a],
  [0x5d752f, 0x483230],
  [0x593595, 0x259671],
  [0xbc1923, 0xe6a744],
  [0x69a9ea, 0xfafaff],
  [0xbd1330, 0x21202b],
];
function model(id) {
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
    if (long)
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
  const width = bulky ? 1.08 : tiny ? 0.52 : 0.7;
  const chest = solid(
    body,
    [
      [1.02, 0.23, 0.28],
      [1.14, 0.43, 0.33],
      [1.44, 0.47, 0.36],
      [1.78, 0.61, 0.44],
      [2.07, 0.74, 0.49],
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
      bare ? accent : main,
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
      boots,
      s * (width * 0.52 + 0.13),
      0.253,
      0.04,
    );
    shoe.rotation.y = s * 0.21;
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
  root.userData = { head, arms, body, id, flashMaterials: [...mats.values()] };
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
    let f = model(id);
    if (boxed) f = wrapFigure(f, id, palettes[id][0]);
    scene.add(f);
    f.userData.kind = kind;
    f.userData.birth = performance.now();
    return f;
  });
}
export function pose(side, event) {
  const actor = figures[side];
  if (!actor) return;
  const state = actor.userData;
  if (event.kind === "knockout") {
    state.ko = performance.now();
    return;
  }
  if (event.kind === "move") {
    state.attack = performance.now();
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
  const stance = cls(id);
  const breath = Math.sin(now * 0.0035 + id);
  const phase = T.MathUtils.clamp((now - (attack ?? -1000)) / 440, 0, 1);
  const recoil = Math.sin(
    Math.PI * T.MathUtils.clamp((now - (impact ?? -1000)) / 370, 0, 1),
  );
  const strike = Math.sin(Math.PI * phase);
  for (const material of actor.userData.flashMaterials) {
    material.emissive.setHex(reaction === "toxin" ? 0x64ff12 : 0xff410c);
    material.emissiveIntensity = ["toxin", "damage"].includes(reaction)
      ? recoil ** 3 * 0.86
      : 0;
  }
  const guard = charging || ["mirror", "shield", "heal"].includes(move?.effect);
  const rush = move?.type !== 2 && [0, 1, 3, 5].includes(stance) && !guard;
  const jump = rush && (stance === 1 || stance === 3);
  const evade = reaction === "dodge" ? recoil : 0;
  const hurt = ["damage", "toxin"].includes(reaction) ? recoil : 0;
  const brace = reaction === "block" || reaction === "reflect" ? recoil : 0;
  const windup = charging ? 0.91 + breath * 0.09 : 0;
  const extension = guard
    ? strike * 0.5
    : rush
      ? strike
      : Math.min(1, strike * 2);
  actor.position.x +=
    side * (evade * 0.49 + hurt * 0.28 - (rush ? 1.32 : 0.22) * strike);
  actor.position.y += jump ? 0.62 * strike : 0;
  body.position.y =
    (stance === 2 ? 0.15 : 0.035) * (1 + breath) + evade * 0.27 - 0.11 * windup;
  body.rotation.x =
    [0.18, 0.04, -0.05, 0.08, 0, 0.13][stance] +
    extension * 0.19 -
    hurt * 0.35 -
    windup * 0.12;
  body.rotation.z = side * (evade * 0.43 + hurt * 0.19 + breath * 0.028);
  body.rotation.y = side * (strike * (rush ? 0.65 : 0.26) - windup * 0.21);
  head.rotation.x = 0.06 * breath - hurt * 0.48 + windup * 0.24;
  head.rotation.y = -body.rotation.y * 0.65 + 0.07 * breath;
  arms.forEach((arm, i) => {
    const s = i === 0 ? -1 : 1;
    const lead = side === s;
    const reach =
      lead || move?.type === 2 || guard ? extension : -extension * 0.35;
    arm.rotation.x =
      -[0.83, 0.49, 0.94, 1.04, 0.52, 0.82][stance] +
      s * 0.12 * breath -
      reach * 0.99 -
      0.73 * (windup + brace) +
      hurt * 0.8;
    arm.rotation.z =
      s *
      ([0.52, 0.29, 0.96, 0.42, 0.3, 0.63][stance] +
        windup * 0.47 +
        hurt * 0.35 -
        reach * 0.29);
    arm.rotation.y = -s * (brace * 0.95 + reach * 0.28);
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
