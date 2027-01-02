import http from "node:http";
import { readFile } from "node:fs/promises";
import { Server } from "socket.io";
import { team, action, roundTick as tick, ids } from "./public/core.mjs";
const server = http.createServer(async (req, res) => {
  let path = req.url.split("?")[0].slice(1) || "index.html";
  if (!/^[\w.-]+$/.test(path)) return res.writeHead(404).end();
  let file = path.startsWith("three.")
    ? "node_modules/three/build/" + path
    : path.endsWith(".woff2")
      ? "node_modules/@fontsource/russo-one/files/russo-one-" + path
      : "public/" + path;
  try {
    let data = await readFile(file);
    res.setHeader(
      "content-type",
      {
        mjs: "text/javascript",
        js: "text/javascript",
        css: "text/css",
        webp: "image/webp",
        woff2: "font/woff2",
      }[path.split(".").pop()] || "text/html",
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
const io = new Server(server, { maxHttpBufferSize: 4096 });
const rooms = new Map();
io.on("connection", (socket) => {
  let room, side;
  socket.on("join", (code, list) => {
    if (
      room ||
      !Array.isArray(list) ||
      list.length !== 3 ||
      new Set(list).size !== 3 ||
      !list.every((i) => ids.includes(i))
    )
      return;
    if (!code) {
      do code = String(Math.floor(100000 + Math.random() * 900000));
      while (rooms.has(code));
      rooms.set(code, { players: [], teams: [] });
    }
    let r = rooms.get(code);
    if (!r || r.players.length >= 2) return socket.emit("missing");
    room = r;
    side = r.players.length;
    r.players.push(socket);
    r.teams.push(
      team(
        list.map((id) => ({ id, level: 1, rank: [0, 0, 0], order: [0, 1, 2] })),
      ),
    );
    socket.emit("room", code, side);
    if (side === 1)
      r.timer = setInterval(() => {
        let winner = tick(r.teams);
        for (let p of r.players) p.emit("state", r.teams, winner);
        if (winner >= 0) {
          clearInterval(r.timer);
          rooms.delete(code);
          r.done = true;
        }
      }, 100);
    socket.on("move", (k) => {
      if (r.timer && !r.done) action(r.teams[side], k);
    });
    socket.on("disconnect", () => {
      if (r.done) return;
      r.done = true;
      rooms.delete(code);
      clearInterval(r.timer);
      r.players[1 - side]?.emit("gone");
    });
  });
});
server.listen(process.env.PORT || 3000, "0.0.0.0");
