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
scene.add(new T.HemisphereLight(0xfffaff, 0xab83ce, 1.8));
for (let [x, y, z, c, v] of [
  [-4, 7, 4, 0xffefcd, 2.5],
  [5, 3, -3, 0x78eeff, 5],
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
  white = 0xffffff,
  skin = 0xf39e6e;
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
// Staggered rows of raised armour scales or fabric stitches on a unit sphere.
// All five panels share the surface transform of their parent body part.
function textureSuit(surface, rows, columns, id) {
  const armour = [
    1, 9, 25, 31, 43, 52, 57, 58, 68, 72, 73, 74, 80, 92, 97, 98,
  ].includes(id);
  const tile = armour
    ? new T.CylinderGeometry(1, 0.94, 0.22, 6).rotateX(Math.PI / 2)
    : new T.OctahedronGeometry(1);
  const fabric = new T.InstancedMesh(
    tile,
    new T.MeshStandardMaterial({
      roughness: armour ? 0.35 : 0.64,
      metalness: armour ? 0.48 : 0.03,
    }),
    rows * columns,
  );
  const stamp = new T.Object3D();
  const color = surface.material.color;
  const normal = new T.Vector3();
  for (let row = 0; row < rows; row++) {
    const latitude = ((row + 0.5) / rows) * 2.5 - 1.25;
    const radius = Math.cos(latitude);
    for (let i = 0; i < columns; i++) {
      const a = ((i + (row % 2) * 0.5) * Math.PI * 2) / columns;
      normal.set(
        radius * Math.sin(a),
        Math.sin(latitude),
        radius * Math.cos(a),
      );
      stamp.position.copy(normal).multiplyScalar(1.001);
      stamp.lookAt(normal.clone().multiplyScalar(2));
      stamp.scale.set(
        (radius * 2.8) / columns,
        1.1 / rows,
        armour ? 0.042 : 0.009,
      );
      stamp.updateMatrix();
      const index = row * columns + i;
      fabric.setMatrixAt(index, stamp.matrix);
      fabric.setColorAt(
        index,
        color.clone().multiplyScalar(0.75 + 0.095 * ((row + i + id) % 5)),
      );
    }
  }
  surface.add(fabric);
}

function model(id, detailed = false) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  let bulky = cls(id) === 5 || id === 4;
  const [main, accent] = palettes[id];
  let mats = new Map();
  function part(
    parent,
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    geo = new T.SphereGeometry(1, 20, 14),
  ) {
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.33,
          metalness: color === gold || id === 1 ? 0.35 : 0.09,
        }),
      );
    let mesh = new T.Mesh(geo, mats.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function drum(p, c, y, r, h) {
    return part(p, c, 0, y, 0, r, h, r, new T.CylinderGeometry(1, 1, 1, 64));
  }
  drum(root, black, 0.09, 1.45, 0.22);
  drum(root, accent, 0.2, 1.43, 0.08);
  drum(root, 0x272856, 0.27, 1.34, 0.1);
  let head = new T.Group();
  head.position.y = 3.48;
  body.add(head);
  const human = [
    3, 4, 5, 6, 7, 10, 11, 13, 14, 17, 18, 19, 31, 33, 37, 38, 39, 43, 44, 45,
    47, 49, 50, 51, 53, 55, 58, 59, 60, 62, 63, 65, 66, 67, 68, 69, 70, 71, 74,
    76, 77, 79, 82, 83, 85, 86, 87, 88, 89, 90, 91, 93, 96, 99,
  ].includes(id);
  const face = [
    4, 18, 49, 53, 62, 63, 65, 66, 68, 69, 70, 71, 74, 79, 93, 96, 99,
  ].includes(id)
    ? main
    : [10, 45, 58, 83, 86].includes(id)
      ? 0x88432d
      : skin;
  part(head, human ? face : main, 0, 0, 0, 1.22, 1.17, 1.04);
  if (id === 1 || id === 80 || id === 92) {
    part(head, accent, 0, -0.08, 0.47, 1.07, 1.02, 0.68);
    part(head, main, 0, 0.81, 0.74, 0.45, 0.46, 0.22);
    part(head, black, 0, -0.61, 1, 0.44, 0.04, 0.04);
  } else if (
    human &&
    ![47, 63, 65, 66, 68, 70, 71, 74, 79, 86, 89, 93, 96, 99].includes(id)
  ) {
    const hair = [3, 14, 55, 77].includes(id)
      ? gold
      : [5, 7, 44, 49].includes(id)
        ? 0x981d12
        : [17, 39, 45, 58].includes(id)
          ? white
          : black;
    if (
      [
        3, 5, 7, 11, 14, 18, 39, 44, 45, 49, 51, 55, 59, 62, 67, 77, 87, 88, 91,
      ].includes(id)
    ) {
      for (const sign of [-1, 1])
        part(head, hair, sign * 0.9, -0.04, -0.15, 0.39, 1.23, 0.77);
    }
    part(head, hair, 0, 0.71, -0.04, 1.23, 0.65, 1.09);
    for (let i = -3; i <= 3; i++)
      part(
        head,
        hair,
        i * 0.295,
        0.74 - Math.abs(i) * 0.045,
        0.83 - i * i * 0.04,
        0.32,
        0.37,
        0.26,
      ).rotation.z = -0.45;
    part(head, black, 0, -0.55, 0.9, 0.25, 0.045, 0.05);
  }
  let spider = id >= 21 && id <= 26;
  if (spider) {
    function web(points) {
      head.add(
        new T.Mesh(
          new T.TubeGeometry(
            new T.CatmullRomCurve3(points),
            36,
            0.014,
            5,
            false,
          ),
          new T.MeshBasicMaterial({ color: black }),
        ),
      );
    }
    function point(a, b) {
      return new T.Vector3(
        1.226 * Math.sin(a) * Math.cos(b),
        1.18 * Math.sin(a) * Math.sin(b),
        1.046 * Math.cos(a),
      );
    }
    for (let j = 0; j < 12; j++)
      web(
        Array.from({ length: 16 }, (_, i) =>
          point(i * 0.17, (j * Math.PI) / 6),
        ),
      );
    for (let j = 1; j <= 6; j++)
      web(
        Array.from({ length: 49 }, (_, i) =>
          point(
            j * 0.35 + 0.045 * Math.cos((i * Math.PI) / 2),
            (i * Math.PI) / 24,
          ),
        ),
      );
  }
  let arms = [];
  for (let s of [-1, 1]) {
    let eye = (c, z, w, h) => {
      let a = part(head, c, s * 0.505, 0, z, w, h, 0.12);
      a.rotation.y = s * 0.37;
      a.rotation.z = s * (spider ? 0.74 : 0.26);
    };
    if (id === 1 || id === 80 || id === 92) {
      eye(black, 1.075, 0.423, 0.153);
      eye(0xc3fdff, 1.125, 0.35, 0.092);
    } else if (human || id === 4) {
      eye(black, 0.955, 0.176, 0.26);
      part(head, white, s * 0.51, 0.09, 1.07, 0.055, 0.06, 0.03);
      part(head, black, s * 0.5, 0.3, 0.94, 0.32, 0.07, 0.07).rotation.z =
        s * 0.28;
    } else {
      eye(black, 0.96, 0.365, 0.61);
      eye(white, 1.015, 0.28, 0.5);
    }
    if ([1, 9, 15, 16, 20, 25, 35, 48, 72, 75, 98].includes(id))
      part(head, accent, s * 1.16, 0, 0, 0.18, 0.44, 0.44);
    if (id === 12 || id === 41 || id === 91)
      part(
        head,
        main,
        s * 0.82,
        1,
        0,
        0.33,
        0.95,
        0.27,
        new T.ConeGeometry(1, 1, 24),
      ).rotation.z = -s * 0.33;
    part(body, accent, s * 0.38, 1, 0, 0.286, 0.65, 0.31).rotation.z = s * 0.14;

    let arm = new T.Group();
    body.add(arm);
    arms.push(arm);
    arm.position.set(s * 0.65, 2, 0);
    arm.rotation.z = s * 0.34;
    part(arm, accent, 0, -0.32, 0, 0.26, 0.54, 0.28);

    let size = bulky ? 0.53 : 0.36;
    part(arm, main, 0, -0.83, 0.31, size, size, size);
    for (let i = -1; i < 2; i++)
      part(arm, main, i * 0.15, -0.8, 0.31 + size * 0.8, 0.106, 0.13, 0.12);
  }
  const torso = part(
    body,
    main,
    0,
    1.77,
    0,
    bulky ? 0.93 : 0.69,
    0.79,
    0.48,
    new T.SphereGeometry(1, 64, 40),
  );
  if (detailed) textureSuit(torso, 64, 64, id);
  drum(body, accent, 1.32, 0.56, 0.13);
  part(body, black, 0, 1.95, 0.46, 0.26, 0.26, 0.075);
  part(body, id === 1 ? 0x9afaff : accent, 0, 1.95, 0.51, 0.194, 0.194, 0.063);
  if (spider) {
    for (let s of [-1, 1])
      for (let i = -1; i <= 1; i++)
        part(
          body,
          black,
          s * 0.18,
          1.95 + i * 0.13,
          0.55,
          0.2,
          0.024,
          0.025,
        ).rotation.z = s * i * 0.56;
    part(body, black, 0, 1.95, 0.57, 0.09, 0.21, 0.04);
  }
  if (id === 2) {
    let shield = new T.Group();
    body.add(shield);
    shield.position.set(-0.92, 1.4, 0.78);
    [red, white, red, blue].forEach((c, i) =>
      part(shield, c, 0, 0, i * 0.06, 0.86 - i * 0.15, 0.86 - i * 0.15, 0.13),
    );
  }
  // Accessories follow the head, the torso or the attacking hand.
  function bar(parent, color, x, y, z, w, h, d, tilt = 0) {
    const piece = part(parent, color, x, y, z, w, h, d, new T.BoxGeometry());
    piece.rotation.z = tilt;
    return piece;
  }
  const steel = 0xa5b4cb;
  if ([3, 7, 8, 13, 20, 30, 48, 57, 73, 80, 91, 94, 97].includes(id)) {
    const cloth = id === 3 || id === 13 ? red : main;
    const cape = part(body, cloth, 0, 1.44, -0.56, 1.08, 1.14, 0.22);
    cape.rotation.x = 0.21;
    for (const sign of [-1, 1]) {
      part(body, gold, sign * 0.51, 2.14, 0.33, 0.12, 0.12, 0.06);
      part(body, cloth, sign * 0.78, 1.52, -0.5, 0.28, 1.14, 0.16).rotation.z =
        sign * 0.28;
    }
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
  if ([6, 31, 43, 58, 61, 83].includes(id)) {
    bar(head, black, 0, 0.015, 0.996, 1.83, 0.37, 0.22);
    bar(head, id === 43 ? red : accent, 0, 0.015, 1.115, 1.72, 0.15, 0.05);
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
  if (id === 99) {
    part(head, white, 0, -0.41, 0.53, 1.11, 0.73, 0.64);
    part(head, 0x59203b, 0, -0.35, 1.1, 0.63, 0.32, 0.1);
    for (let k = -3; k <= 3; k++)
      part(
        head,
        white,
        k * 0.145,
        -0.23,
        1.21,
        0.076,
        0.16,
        0.08,
        new T.ConeGeometry(1, 1, 8),
      ).rotation.z = Math.PI;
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
  }

  // Tailored seams, boots, wrist guards and a faction badge.
  const trim = bulky ? steel : accent;
  for (const s of [-1, 1]) {
    const arm = arms[s === -1 ? 0 : 1];
    const boot = part(
      body,
      main,
      s * 0.44,
      0.61,
      0.12,
      0.38,
      0.34,
      0.51,
      new T.SphereGeometry(1, 40, 28),
    );
    const pad = part(
      arm,
      main,
      0,
      0,
      0,
      0.34,
      0.34,
      0.38,
      new T.SphereGeometry(1, 40, 28),
    );
    if (detailed) {
      textureSuit(boot, 32, 32, id);
      textureSuit(pad, 32, 32, id);
    }
    part(body, black, s * 0.44, 0.398, 0.14, 0.38, 0.115, 0.51);
    for (const y of [0.59, 0.68])
      bar(body, trim, s * 0.44, y, 0.621, 0.32, 0.038, 0.04, s * 0.14);
    part(body, trim, s * 0.405, 0.98, 0.251, 0.217, 0.211, 0.106);
    bar(body, black, s * 0.405, 0.98, 0.36, 0.21, 0.046, 0.025, -s * 0.28);
    for (const y of [-0.28, -0.42]) drum(arm, trim, y, 0.282, 0.073);
    part(arm, accent, -s * 0.256, -0.78, 0.55, 0.16, 0.19, 0.138);
    for (const y of [1.32, 1.51, 1.7]) {
      bar(body, trim, s * 0.4, y, 0.39, 0.27, 0.062, 0.068, s * 0.45);
    }
    if ([5, 6, 10, 11, 31, 39, 42, 58, 61, 82, 83, 100].includes(id)) {
      bar(body, black, s * 0.49, 1.35, 0.4, 0.226, 0.34, 0.19);
      bar(body, accent, s * 0.49, 1.417, 0.5, 0.23, 0.107, 0.055);
    }
    if ([1, 9, 25, 80, 92, 98].includes(id)) {
      for (let i = 0; i < 3; i++) {
        bar(
          head,
          black,
          s * (0.7 - i * 0.055),
          -0.36 - i * 0.092,
          0.97,
          0.21,
          0.03,
          0.065,
          s * 0.23,
        );
      }
      part(
        arm,
        0x96ffff,
        0,
        -0.8,
        0.31 + (bulky ? 0.53 : 0.36),
        0.136,
        0.136,
        0.05,
      );
    }
    if ([10, 16, 37, 45].includes(id)) {
      for (let k = 0; k < 5; k++) {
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
    if ([27, 28, 29].includes(id)) {
      part(head, black, 0, -0.48, 0.945, 0.72, 0.243, 0.12);
      for (let tooth = 0; tooth < 6; tooth++) {
        part(
          head,
          white,
          s * (tooth + 0.5) * 0.096,
          -0.407,
          0.991,
          0.06,
          0.22,
          0.08,
          new T.ConeGeometry(1, 1, 9),
        ).rotation.z = Math.PI;
      }
    }
  }
  bar(body, black, 0, 1.32, 0.532, 0.41, 0.218, 0.064);
  bar(body, trim, 0, 1.32, 0.581, 0.28, 0.139, 0.054);
  if (id === 1 || id === 9 || id === 98) {
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      bar(
        body,
        white,
        0.21 * Math.sin(a),
        1.95 + 0.21 * Math.cos(a),
        0.554,
        0.031,
        0.07,
        0.021,
        -a,
      );
    }
  }
  if (id === 2 || id === 14 || id === 11) {
    const star = new T.Shape();
    for (let j = 0; j < 10; j++) {
      const radius = j % 2 === 0 ? 0.34 : 0.145,
        angle = (j * Math.PI) / 5;
      const x = Math.sin(angle) * radius,
        y = Math.cos(angle) * radius;
      if (j === 0) star.moveTo(x, y);
      else star.lineTo(x, y);
    }
    star.closePath();
    const relief = new T.ExtrudeGeometry(star, {
      depth: 0.028,
      bevelEnabled: false,
    });
    part(body, white, 0, 1.95, 0.573, 1, 1, 1, relief);
    if (id === 2) part(body, white, -0.92, 1.4, 1.087, 1, 1, 1, relief);
  }
  if (id >= 41 && id <= 59 && id !== 42) {
    for (const s of [-1, 1])
      bar(body, black, 0, 1.95, 0.579, 0.075, 0.41, 0.032, s * 0.785);
  }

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
    : ids.map((id) => '<img src="/' + id + '.webp">').join("");
  if (!renderer) return;
  figures = ids.map((id, i) => {
    if (keep(i)) return previous[i];
    let f = model(id, kind === "solo" && !boxed);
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
      solo = mode === "solo" || mode === "cinema";
    let { body, head, arms, birth, boxed } = f.userData;
    let scale = menu ? (i === 2 ? 1.06 : 0.88) : 0.95;
    f.position.set(
      solo ? 0 : side * (menu ? 3.25 : 2.05),
      boxed ? -2.85 : zoom ? -1.95 : -2.37 + (menu && side ? 0.49 : 0),
      menu && !side ? 1.9 : 0,
    );
    f.scale.setScalar(
      scale * T.MathUtils.clamp(0.2 + (now - birth) / 290, 0.2, 1),
    );
    f.rotation.y = solo
      ? (angle ?? (boxed ? -0.34 : Math.sin(now * 0.0008) * 0.45))
      : -side * (menu ? 0.37 : 0.78);
    if (mode === "battle") return animateFighter(f, now, side);
    if (mode === "cinema") {
      const speaking = now - birth < 1900;
      head.rotation.x = speaking ? 0.056 * Math.sin(now * 0.012) : 0;
      arms[0].rotation.x = speaking
        ? -1.4 + Math.sin(now * 0.007) * 0.39
        : -0.72;
      arms[1].rotation.x = -0.64;
      return;
    }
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
// Reuse the idle WebGL context to render only visible items on the shop wall.
const previews = new Map();
const pending = new Set();
let scheduled = false;
const shelfObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) pending.add(entry.target);
    else pending.delete(entry.target);
  }
  if (!scheduled && pending.size) {
    scheduled = true;
    requestAnimationFrame(renderPreview);
  }
});
export function stockShelf() {
  shelfObserver.disconnect();
  pending.clear();
  if (!renderer) return;
  for (const img of document.querySelectorAll(".toyWindow img")) {
    const id = Number(img.dataset.model);
    if (previews.has(id)) img.src = previews.get(id);
    else shelfObserver.observe(img);
  }
}
function renderPreview() {
  scheduled = false;
  if (figures.length || !pending.size) return;
  const img = pending.values().next().value;
  pending.delete(img);
  shelfObserver.unobserve(img);
  if (img.isConnected) {
    const id = Number(img.dataset.model);
    const f = model(id);
    f.position.y = -2.4;
    f.rotation.y = -0.32;
    f.userData.arms.forEach((a) => (a.rotation.x = -0.42));
    scene.add(f);
    const preview = new T.OrthographicCamera(
      -2.35,
      2.35,
      2.75,
      -2.75,
      0.1,
      100,
    );
    preview.position.set(0, 2, 20);
    preview.lookAt(0, 0, 0);
    renderer.setSize(235, 275, false);
    renderer.render(scene, preview);
    img.src = canvas.toDataURL("image/webp", 0.9);
    previews.set(id, img.src);
    dispose(f);
  }
  if (pending.size) {
    scheduled = true;
    requestAnimationFrame(renderPreview);
  }
}
