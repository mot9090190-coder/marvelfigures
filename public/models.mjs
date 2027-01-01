import * as T from "./three.module.js";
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
function model(id) {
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
    part(body, main, s * 0.44, 0.61, 0.12, 0.38, 0.34, 0.51);
    let arm = new T.Group();
    body.add(arm);
    arms.push(arm);
    arm.position.set(s * 0.65, 2, 0);
    arm.rotation.z = s * 0.34;
    part(arm, accent, 0, -0.32, 0, 0.26, 0.54, 0.28);
    part(arm, main, 0, 0, 0, 0.33, 0.34, 0.37);
    let size = bulky ? 0.53 : 0.36;
    part(arm, main, 0, -0.83, 0.31, size, size, size);
    for (let i = -1; i < 2; i++)
      part(arm, main, i * 0.15, -0.8, 0.31 + size * 0.8, 0.106, 0.13, 0.12);
  }
  part(body, main, 0, 1.77, 0, bulky ? 0.93 : 0.69, 0.79, 0.48);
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

  root.userData = { head, arms, body };
  return root;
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
  let key = kind + ids.join();
  if (key === stamp) return;
  stamp = key;
  angle = null;
  dragX = null;
  mode = kind;
  for (let f of figures) {
    scene.remove(f);
    f.traverse((m) => {
      m.geometry?.dispose();
      m.material?.dispose();
    });
  }
  figures = [];
  canvas.hidden = !ids.length;
  document.querySelector("#fallback").innerHTML = renderer
    ? ""
    : ids.map((id) => '<img src="/' + id + '.webp">').join("");
  if (!renderer) return;
  figures = ids.map((id) => {
    let f = model(id);
    scene.add(f);
    f.userData.birth = performance.now();
    return f;
  });
}
export function strike(i) {
  if (figures[i]) figures[i].userData.attack = performance.now();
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
  let width = Math.max(
    mode === "menu" ? 11 : mode === "battle" ? 8 : 5,
    (5 * w) / h,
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
    let { body, head, arms, attack, birth } = f.userData;
    let hit = Math.max(
      0,
      Math.sin(Math.min(Math.PI, (now - (attack || -1000)) * 0.008)),
    );
    let scale = menu ? (i === 2 ? 1.06 : 0.88) : 0.95;
    f.position.set(
      solo ? 0 : side * ((menu ? 3.25 : 2.05) - hit * 1.14),
      -2.37 + (menu && side ? 0.49 : 0),
      menu && !side ? 1.9 : 0,
    );
    f.scale.setScalar(scale * Math.min(1, 0.2 + (now - birth) / 290));
    f.rotation.y = solo
      ? (angle ?? Math.sin(now * 0.0008) * 0.45)
      : -side * (menu ? 0.37 : 0.78);
    head.rotation.y = 0.09 * Math.sin(i + now * 0.002);
    body.rotation.x = -0.035 + hit * 0.22;
    arms.forEach(
      (a, j) =>
        (a.rotation.x =
          -0.44 + 0.17 * Math.sin(now * 0.003 + i + j * 3) - hit * 1.2),
    );
  });
  renderer.render(scene, cam);
}
requestAnimationFrame(render);
