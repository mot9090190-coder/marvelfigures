import * as T from "./three.module.js";
import { classes, cls, names, price, skill } from "./core.mjs";

const ink = "#100f24",
  gold = "#ffde39";
function label(ctx, text, x, y, width, size, color = "white") {
  ctx.fillStyle = color;
  ctx.font = "italic " + size + "px hero, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y, width);
}
function printPanel(ctx, id, tint, side, image) {
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, w, h);
  if (image) {
    const scale = Math.max(w / image.width, h / image.height);
    ctx.drawImage(
      image,
      (w - image.width * scale) / 2,
      0,
      image.width * scale,
      image.height * scale,
    );
  }
  const wash = ctx.createLinearGradient(0, 0, w, h);
  wash.addColorStop(0, tint + "bc");
  wash.addColorStop(0.44, ink + "33");
  wash.addColorStop(1, ink);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#0003";
  for (let x = 0; x < w; x += 13)
    for (let y = 0; y < h; y += 13) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  const serial = String(id).padStart(3, "0");
  const name = names[id].toUpperCase();
  if (side === "insert") return;
  ctx.fillStyle = "#e51529";
  ctx.fillRect(17, 14, 163, 51);
  label(ctx, "MARVEL", 98, 42, 154, 41);
  label(ctx, "№ " + serial, w - 82, 40, 135, 34, gold);
  if (side === "front") {
    ctx.clearRect(26, 78, w - 52, h - 205);
    const shine = ctx.createLinearGradient(0, 0, w, h * 0.6);
    for (const [n, a] of [
      [0, 0.35],
      [0.23, 0.02],
      [0.24, 0.22],
      [0.31, 0.12],
      [0.32, 0],
      [0.71, 0],
      [1, 0.2],
    ])
      shine.addColorStop(n, "rgba(229,249,255," + a + ")");
    ctx.fillStyle = shine;
    ctx.fillRect(26, 78, w - 52, h - 205);
    ctx.strokeStyle = "#fffc";
    ctx.lineWidth = 5;
    ctx.strokeRect(26, 78, w - 52, h - 205);
    ctx.save();
    ctx.translate(w - 104, 111);
    ctx.rotate(0.12);
    ctx.fillStyle = gold;
    ctx.fillRect(-91, -30, 182, 60);
    label(ctx, price(id) + " A", 0, 3, 163, 39, ink);
    ctx.restore();
  } else if (side === "back") {
    ctx.fillStyle = "#0b0b20da";
    ctx.fillRect(18, 350, w - 36, 228);
    const unit = { id, order: [0, 1, 2], rank: [0, 0, 0], level: 1 };
    for (let i = 0; i < 3; i++) {
      const m = skill(unit, i);
      label(
        ctx,
        m.cost + "   " + m.title,
        w / 2,
        395 + i * 61,
        w - 65,
        35,
        ["white", "#d69aff", "#92faff"][i],
      );
    }
    ctx.fillStyle = "white";
    ctx.fillRect(w / 2 - 132, 594, 264, 64);
    ctx.fillStyle = ink;
    for (let i = 0; i < 59; i++)
      ctx.fillRect(w / 2 - 119 + i * 4, 600, 1 + ((i * id + i * i) % 3), 52);
  } else {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = ink + "ce";
    ctx.fillRect(-265, -47, 530, 94);
    label(ctx, name, 0, 0, 505, 56);
    ctx.restore();
  }
  ctx.fillStyle = ink;
  ctx.fillRect(0, h - 120, w, 120);
  label(ctx, name, w / 2, h - 83, w - 33, 49);
  ctx.fillStyle = tint;
  ctx.fillRect(0, h - 52, w, 52);
  label(ctx, classes[cls(id)].toUpperCase(), w / 2, h - 23, w - 20, 35, "#fff");
}

export function wrapFigure(figure, id, color) {
  const pack = new T.Group();
  const tint =
    "#" + new T.Color(color).lerp(new T.Color(0x0a0633), 0.38).getHexString();
  const art = new Image();
  const panels = [];
  function panel(side, w, x, z, angle) {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.canvas.width = Math.round((800 * w) / 6.1);
    ctx.canvas.height = 800;
    const map = new T.CanvasTexture(ctx.canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, 6.1),
      new T.MeshBasicMaterial({
        map,
        transparent: side === "front",
        side: T.FrontSide,
        forceSinglePass: true,
      }),
    );
    mesh.position.set(x, 2.42, z);
    mesh.rotation.y = angle;
    pack.add(mesh);
    panels.push((image) => {
      printPanel(ctx, id, tint, side, image);
      map.needsUpdate = true;
    });
  }
  panel("front", 4.15, 0, 1.65, 0);
  panel("insert", 4.15, 0, -1.64, 0);
  panel("back", 4.15, 0, -1.65, Math.PI);
  for (const s of [-1, 1]) panel("side", 3.3, s * 2.075, 0, (s * Math.PI) / 2);
  for (const y of [-0.61, 5.45]) {
    const end = new T.Mesh(
      new T.BoxGeometry(4.15, 0.048, 3.3),
      new T.MeshStandardMaterial({ color: tint }),
    );
    end.position.y = y;
    pack.add(end);
  }
  for (const sign of [-1, 1]) {
    const lining = new T.Mesh(
      new T.PlaneGeometry(3.3, 6.1),
      new T.MeshStandardMaterial({ color: tint }),
    );
    lining.position.set(sign * 2.07, 2.42, 0);
    lining.rotation.y = (-sign * Math.PI) / 2;
    pack.add(lining);
  }
  const tab = new T.Shape();
  tab.moveTo(-1.2, 0);
  tab.lineTo(-1.2, 0.57);
  tab.quadraticCurveTo(-1.2, 0.79, -0.96, 0.79);
  tab.lineTo(0.96, 0.79);
  tab.quadraticCurveTo(1.2, 0.79, 1.2, 0.57);
  tab.lineTo(1.2, 0);
  tab.closePath();
  const hole = new T.Path();
  hole.absellipse(0, 0.39, 0.49, 0.16, 0, Math.PI * 2);
  tab.holes.push(hole);
  const hanger = new T.Mesh(
    new T.ExtrudeGeometry(tab, { depth: 0.055, bevelEnabled: false }),
    new T.MeshStandardMaterial({ color: tint }),
  );
  hanger.position.set(0, 5.46, -1.63);
  pack.add(hanger);
  panels.forEach((draw) => draw());
  art.onload = () => panels.forEach((draw) => draw(art));
  art.src = "/" + id + ".webp";
  figure.scale.setScalar(0.92);
  figure.position.y = 0.05;
  pack.add(figure);
  pack.userData = { ...figure.userData, boxed: true };
  return pack;
}
