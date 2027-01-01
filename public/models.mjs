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
const palettes = {
  1: [red, gold],
  2: [blue, red],
  3: [0x42435b, gold],
  4: [0x55b836, 0x592692],
  21: [red, blue],
  22: [black, red],
  23: [white, 0xee2288],
  24: [blue, red],
  25: [red, gold],
  26: [black, white],
  27: [black, white],
  28: [red, black],
  41: [gold, blue],
  42: [red, black],
  74: [0x8752b9, gold],
  80: [0x00643c, 0x8e9aa9],
  92: [0x83899b, red],
  99: [0x6aaaea, white],
};
function model(id) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  let bulky = cls(id) === 5 || id === 4;
  let [main, accent] = palettes[id] || [
    new T.Color().setHSL((id * 0.618) % 1, 0.8, 0.37),
    [gold, red, black, white, blue][id % 5],
  ];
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
  let human =
    ![1, 2, 4, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 42, 80, 92, 99].includes(
      id,
    ) && id % 3 !== 0;
  part(head, human ? skin : main, 0, 0, 0, 1.22, 1.17, 1.04);
  if (id === 1 || id === 80 || id === 92) {
    part(head, accent, 0, -0.08, 0.47, 1.07, 1.02, 0.68);
    part(head, main, 0, 0.81, 0.74, 0.45, 0.46, 0.22);
    part(head, black, 0, -0.61, 1, 0.44, 0.04, 0.04);
  } else if (human || id === 4) {
    let hair = id === 3 ? gold : black;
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
    if (id === 1 || id % 5 === 0)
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
  root.userData = { head, arms, body };
  return root;
}
let figures = [],
  mode,
  stamp;
export function show(kind, ids) {
  let key = kind + ids.join();
  if (key === stamp) return;
  stamp = key;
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
      ? Math.sin(now * 0.0008) * 0.85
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
