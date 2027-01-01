import {
  names,
  ids,
  classes,
  cls,
  price,
  special,
  stats,
  team,
  action,
  tick,
  skill,
  front,
} from "./core.mjs";
import { show, strike } from "./models.mjs";
const $ = (s) => document.querySelector(s),
  main = $("main");
const fresh = (id) => ({
  id,
  level: 1,
  xp: 0,
  rank: [0, 0, 0],
  order: [0, 1, 2],
  copies: 0,
});
const p = JSON.parse(localStorage.figures || "null") || {
  coins: 850,
  units: { 1: fresh(1), 4: fresh(4), 21: fresh(21) },
  squad: [1, 21, 4],
  stage: 0,
  round: 0,
  wins: 0,
  claimed: 0,
  time: 9 * 60,
  x: 575,
  y: 710,
  visited: false,
};
const save = () => (localStorage.figures = JSON.stringify(p));
const coin = '<span class="coin">A</span> ';
const image = (id) => '<img class=face src="/' + id + '.webp">';
const btn = (label, key, c = "") =>
  '<button class="' + c + '" data-go="' + key + '">' + label + "</button>";
const colors = [
  "#9fe052",
  "#ffa2ce",
  "#ce9aff",
  "#ff836e",
  "#67ddff",
  "#ffcb43",
];
const boss = () => special[p.stage] || 80;
const areas = [
  "Крыши Манхэттена",
  "Институт Икс",
  "Космический кубок",
  "Завод роботов",
  "Замок Дума",
];
const story = [
  "Над городом открылся разлом. Гоблин продаёт обломки разведчика на турнире. Забери его передатчик.",
  "На передатчике координаты школы мутантов. Магнето перехватил сигнал вторжения.",
  "Сигнал идёт с орбиты. У Таноса есть карта кораблей.",
  "Флот пуст! Роботами управляет Альтрон с Земли. Найди терминал запуска.",
  "На терминале герб Латверии. Дум откроет портал в полночь. Выиграй последний турнир и отключи портал!",
  "Портал закрыт. Ты спас Землю! Теперь можно собрать всю коллекцию.",
];
let view = "",
  timer,
  socket,
  notice,
  filter = -1,
  selected,
  shop = false,
  paused = false,
  teams,
  online,
  lastHit = [],
  lastFront = [],
  waiting = false,
  practice = false;
function toast(msg) {
  clearTimeout(notice);
  $("aside").textContent = msg;
  notice = setTimeout(() => ($("aside").textContent = ""), 2400);
}
function screen(v, html, models = []) {
  clearInterval(timer);
  view = v;
  main.className = "";
  document.body.className = v;
  main.innerHTML = html;
  main.scrollTop = 0;
  show(v, models);
  paused = false;
}
function header(back = "town") {
  return (
    "<header>" +
    btn("‹ Назад", back) +
    "<span class=coins>" +
    coin +
    p.coins +
    "</span>" +
    btn("A • База", "base", "gold") +
    "</header>"
  );
}
function page(title, content, back = "town") {
  screen(
    "page",
    header(back) +
      "<div class=panel><h2>" +
      title +
      "</h2>" +
      content +
      "</div>",
  );
}
$("#city").innerHTML = Array.from(
  { length: 33 },
  (_, i) =>
    '<i style="left:' +
    i * 3.1 +
    "%;width:" +
    (3 + (i % 4)) +
    "%;height:" +
    (16 + ((i * 17) % 28) + Math.abs(i - 16) * 1.4) +
    '%"></i>',
).join("");
function menu() {
  socket?.disconnect();
  screen(
    "menu",
    "<div class=logo><b>MARVEL</b><strong>FIGURES</strong></div><nav>" +
      btn(p.visited ? "Продолжить" : "Начать игру", "start", "play") +
      btn("⚔ Онлайн", "net") +
      btn("Фигурки", "library") +
      "</nav>",
    [21, 4, 1],
  );
}
const hour = () => Math.floor(p.time / 60);
const night = () => hour() < 6 || hour() >= 18;
const places = [
  ["Магазин", "day", 103, "06–18"],
  ["Арена", "arena", 106, "Турнир"],
  ["Лунная лавка", "night", 104, "18–06"],
  ["Отель", "hotel", 105, "Смена времени"],
  ["База", "base", 102, "Коллекция"],
  ["Тренировка", "train", 41, "Бой с ИИ"],
  ["Лаборатория", "lab", 92, "Улучшения"],
  ["Аркада", "arcade", 99, "Мини-игра"],
  ["Онлайн", "net", 42, "Дуэль"],
];
let target;
function town() {
  target = null;
  screen(
    "town",
    "<div id=world>" +
      [0, 1, 2, 3]
        .map(
          (i) =>
            '<div class=road style="top:' +
            (i * 305 + 40) +
            'px;width:100%;height:90px"></div><div class=road style="left:' +
            (i * 315 + 50) +
            'px;height:100%;width:90px"></div>',
        )
        .join("") +
      places
        .map(
          ([label, key, img, n], i) =>
            '<button class=block data-place="' +
            i +
            '" style="left:' +
            (175 + (i % 3) * 315) +
            "px;top:" +
            (150 + Math.floor(i / 3) * 305) +
            'px"><img src="' +
            img +
            '.webp"><span>' +
            label +
            "<small>" +
            n +
            "</small></span></button>",
        )
        .join("") +
      '<img id=avatar src="' +
      p.squad[0] +
      '.webp"></div><header>' +
      btn("II", "pause") +
      "<span class=coins>" +
      coin +
      p.coins +
      "</span>" +
      btn("А", "base", "gold") +
      "</header><footer>" +
      btn("‹ Задания", "quests") +
      "<span id=clock></span>" +
      btn("Онлайн ›", "net") +
      "</footer>",
  );
  main.className = "map";
  function draw() {
    main.classList.toggle("night", night());
    $("#world").style.transform = "translate(" + -p.x + "px," + -p.y + "px)";
    $("#avatar").style.left = p.x + "px";
    $("#avatar").style.top = p.y + "px";
    $("#clock").textContent =
      (night() ? "☾ " : "☀ ") +
      hour() +
      ":" +
      String(p.time % 60).padStart(2, "0");
  }
  draw();
  let count = 0;
  timer = setInterval(() => {
    if (++count % 20 === 0) {
      p.time = (p.time + 2) % 1440;
      save();
      draw();
    }
    if (!target) return;
    let dx = target.x - p.x,
      dy = target.y - p.y,
      d = Math.hypot(dx, dy);
    if (d < 10) {
      let key = target.key;
      target = null;
      save();
      if (key) go(key);
      return;
    }
    p.x += (dx / d) * 10;
    p.y += (dy / d) * 10;
    draw();
  }, 33);
}
let startX;
main.onpointerdown = (e) => (startX = e.clientX);
main.onpointerup = (e) => {
  if (view === "town" && Math.abs(e.clientX - startX) > 80)
    go(e.clientX < startX ? "quests" : "net");
};
main.onclick = (e) => {
  let b = e.target.closest("button");
  if (b?.dataset.go) return go(b.dataset.go);
  if (view !== "town" || !e.target.closest("#world")) return;
  let r = $("#world").getBoundingClientRect();
  target = b
    ? {
        x: b.offsetLeft + 82,
        y: b.offsetTop + 246,
        key: places[b.dataset.place][1],
      }
    : { x: e.clientX - r.left, y: e.clientY - r.top };
};
document.onkeydown = (e) => {
  if (view === "town") {
    let d = {
      ArrowLeft: [-60, 0],
      ArrowRight: [60, 0],
      ArrowUp: [0, -60],
      ArrowDown: [0, 60],
    }[e.key];
    if (d)
      target = {
        x: Math.max(20, Math.min(1130, p.x + d[0])),
        y: Math.max(60, Math.min(1080, p.y + d[1])),
      };
    if (e.key === "Escape") go("pause");
  }
};
function collection(mode) {
  shop = mode;
  let list = ids.filter(
    (i) =>
      (filter < 0 || cls(i) === filter) &&
      (!mode ||
        (mode === "base"
          ? p.units[i]
          : (!special.includes(i) || p.units[i]) &&
            (special.includes(i) || i % 2 === (mode === "day" ? 1 : 0)))),
  );
  page(
    ({ base: "База", day: "Магазин", night: "Лунная лавка" }[mode] ||
      "Все фигурки") +
      " • " +
      Object.keys(p.units).length +
      "/100",
    "<p>Мой отряд</p>" +
      p.squad.map((id) => btn(image(id), "unit" + id)).join("") +
      "<hr>" +
      btn("Все", "all", filter < 0 ? "gold" : "") +
      classes
        .map((n, i) => btn(n, "filter" + i, filter === i ? "gold" : ""))
        .join("") +
      "<hr><div class=grid>" +
      list
        .map(
          (i) =>
            '<button class=card style="--t:' +
            colors[cls(i)] +
            '" data-go="unit' +
            i +
            '"><img loading=lazy src="' +
            i +
            '.webp">' +
            names[i] +
            "<small>" +
            (mode === "day" || mode === "night"
              ? price(i) + " A"
              : p.units[i]
                ? "Ур. " + p.units[i].level
                : special.includes(i)
                  ? "Турнир"
                  : "№ " + i) +
            "</small></button>",
        )
        .join("") +
      "</div>",
    mode ? "town" : "menu",
  );
}
function inspect(id, boxed = false) {
  selected = id;
  let f = p.units[id] || fresh(id),
    owned = !!p.units[id],
    buy = ["day", "night"].includes(shop),
    locked = special.includes(id) && !owned;
  let html =
    "<h2>" +
    names[id] +
    "</h2><b>" +
    classes[cls(id)] +
    " • Ур. " +
    f.level +
    " • " +
    f.xp +
    "/100 ОП</b><p>Сейчас / уровень 20</p>" +
    stats(id, f.level)
      .map(
        (v, i) =>
          ["♥", "⚔", "Уклон.", "Крит"][i] + " " + v + "/" + stats(id, 20)[i],
      )
      .join("　") +
    "<hr>";
  for (let i = 0; i < 3; i++) {
    let m = skill(f, i);
    html +=
      '<p style="color:' +
      ["#ddd", "#e499ff", "#75faff"][m.type] +
      '">' +
      m.cost +
      " ⚡ " +
      m.title +
      " • " +
      {
        heal: "Лечение",
        poison: "Яд",
        strike: "Удар",
        area: "По отряду",
        mirror: "Отражение",
        shield: "Щит",
      }[m.effect] +
      " " +
      (m.effect === "mirror" ? "" : m.amount) +
      " " +
      "★".repeat(f.rank[m.type]) +
      "</p>";
    if (owned)
      html +=
        btn("Улучшить", "rank" + i, f.rank[m.type] === 3 ? "gold" : "") +
        btn("⇆ 100 A", "swap" + i);
  }
  if (owned)
    html +=
      "<p>Дубликаты • " +
      f.copies +
      "<br>⇆ меняет местами с соседним слотом. Ранний слот снижает силу до 50%.</p>" +
      p.squad
        .map((x, i) => btn(image(x), "equip" + i, x === id ? "gold" : ""))
        .join("") +
      "<p>Выбери место в отряде</p>";
  html += buy
    ? btn("Купить • " + price(id) + " A", "buy", "gold")
    : "<p>" +
      (locked
        ? "Награда турнира"
        : (special.includes(id)
            ? "Обе лавки"
            : id % 2
              ? "Магазин"
              : "Лунная лавка") +
          " • " +
          price(id) +
          " A") +
      "</p>";
  screen(
    "solo",
    header("backlist") +
      (boxed
        ? '<div class="box" style="--t:' +
          colors[cls(id)] +
          ";background-image:url(" +
          id +
          '.webp)"><b>' +
          names[id] +
          "</b><span>" +
          price(id) +
          " A</span></div>"
        : "<div class=space></div>") +
      "<div class=panel>" +
      btn(boxed ? "Фигурка" : "Упаковка", boxed ? "unbox" : "box") +
      html +
      "</div>",
    boxed ? [] : [id],
  );
}
function grant(id) {
  if (p.units[id]) p.units[id].copies++;
  else p.units[id] = fresh(id);
}
function spend(cost) {
  if (p.coins < cost) {
    toast("Не хватает монет");
    return false;
  }
  p.coins -= cost;
  return true;
}
function go(key) {
  let n = Number(key.match(/\d+/)?.[0]),
    f = p.units[selected];
  switch (key.replace(/\d+/g, "")) {
    case "menu":
      menu();
      break;
    case "start":
      if (p.visited) return town();
      p.visited = true;
      save();
      page(
        "Вторжение",
        story[0] +
          "<p>Касайся улицы для движения или здания для входа. Арена на севере. Проведи влево для заданий, вправо для дуэли.</p>" +
          btn("В город", "town", "gold"),
      );
      break;
    case "town":
      socket?.disconnect();
      town();
      break;
    case "pause":
      page(
        "Пауза",
        btn("Продолжить", "town", "gold") +
          btn("Правила боя", "rules") +
          btn("Главное меню", "menu"),
      );
      break;
    case "rules":
      page(
        "Преимущество +3",
        classes.join(" → ") +
          " → Зверюга<p>Дождись нужной отметки. Серый приём мгновенный. Фиолетовый можно сорвать ударом. Голубой действует до конца отсчёта. Нажми портрет для смены бойца.</p>",
      );
      break;
    case "hotel":
      page("Отель", btn("До утра", "sleep6") + btn("До вечера", "sleep18"));
      break;
    case "sleep":
      p.time = n * 60;
      save();
      town();
      break;
    case "quests":
      page(
        "Задания",
        "<h3>" +
          (areas[p.stage] || "Земля спасена") +
          "</h3>" +
          story[p.stage] +
          "<p>Турниры " +
          p.stage +
          "/5 • " +
          p.round +
          "/3</p>" +
          btn("На арену", "arena", "gold") +
          "<hr>Победи в трёх боях • " +
          Math.min(3, p.wins - p.claimed) +
          "/3<br>" +
          btn("Забрать 500 A", "claim"),
      );
      break;
    case "claim":
      if (p.wins - p.claimed >= 3) {
        p.claimed += 3;
        p.coins += 500;
        save();
        go("quests");
      } else toast("Задание ещё выполняется");
      break;
    case "arena":
      page(
        areas[p.stage] || "Чемпион",
        story[p.stage] +
          (p.stage < 5
            ? "<p>" +
              image(boss()) +
              " Приз • " +
              names[boss()] +
              "</p>" +
              btn("Бой " + (p.round + 1) + "/3", "fight", "gold")
            : btn("Свободный бой", "train")) +
          btn("Правила", "rules"),
      );
      break;
    case "lab":
      page(
        "Лаборатория",
        "Выбери фигурку на базе. Меняй слоты за 100 монет и расходуй дубликаты для улучшения до золотой рамки.<br>" +
          btn("В мастерскую", "base"),
      );
      break;
    case "day":
    case "night":
      if (night() !== (key === "night"))
        return toast("Закрыто. Сменить время можно в отеле.");
      filter = -1;
      collection(key);
      break;
    case "base":
    case "library":
      filter = -1;
      collection(key === "base" ? key : false);
      break;
    case "filter":
    case "all":
      filter = key === "all" ? -1 : n;
    case "backlist":
      collection(shop);
      break;
    case "box":
      inspect(selected, true);
      break;
    case "unbox":
      inspect(selected);
      break;
    case "unit":
      inspect(n);
      break;
    case "buy":
      if (spend(price(selected))) {
        grant(selected);
        save();
        inspect(selected);
        toast("Покупка в коллекции");
      }
      break;
    case "equip": {
      let old = p.squad.indexOf(selected);
      if (old >= 0) p.squad[old] = p.squad[n];
      p.squad[n] = selected;
      save();
      inspect(selected);
      break;
    }
    case "rank":
      if (f.rank[f.order[n]] >= 3) return toast("Максимум");
      if (!f.copies) return toast("Нужен дубликат этой фигурки");
      f.copies--;
      f.rank[f.order[n]]++;
      save();
      inspect(selected);
      break;
    case "swap":
      if (spend(100)) {
        let j = (n + 1) % 3;
        [f.order[j], f.order[n]] = [f.order[n], f.order[j]];
        save();
        inspect(selected);
      }
      break;
    case "arcade": {
      page(
        "Поймай монету",
        '<p>Успей коснуться золотой монеты за 10 секунд</p><div id=field style="height:40vh;position:relative">' +
          btn(coin, "catch", "gold") +
          "</div>",
      );
      let jump = () =>
        ($("#field button").style.cssText =
          "position:absolute;left:" +
          Math.random() * 72 +
          "%;top:" +
          Math.random() * 72 +
          "%");
      jump();
      let left = 10;
      timer = setInterval(() => {
        if (--left) jump();
        else town();
      }, 1000);
      break;
    }
    case "catch":
      p.coins += 65;
      save();
      town();
      toast("+65 A");
      break;
    case "fight":
    case "train":
      practice = key === "train";
      localBattle();
      break;
    case "move":
      if (!paused) {
        if (online) socket.emit("move", n);
        else action(teams[0], n);
      }
      break;
    case "stop":
      paused = !paused;
      $("#stop").textContent = paused ? "▶" : "II";
      break;
    case "exit":
      socket?.disconnect();
      town();
      break;
    case "net":
      page(
        "Онлайн-дуэль",
        "У всех фигурок первый уровень. Отправь код другу.<p>" +
          btn("Создать комнату", "create", "gold") +
          '</p><input maxlength=6 inputmode=numeric placeholder="Код комнаты">' +
          btn("Войти", "join"),
      );
      break;
    case "create":
    case "join":
      connect(key === "join" ? $("input").value : "");
      break;
  }
}
function localBattle() {
  online = false;
  let enemy = practice
    ? [12, 22, 3]
    : [
        [31, 36, 30],
        [46, 55, 48],
        [68, 73, 74],
        [9, 93, 92],
        [97, 95, 80],
      ][p.stage];
  let lineup = practice ? enemy : enemy.slice(0, p.round + 1);
  teams = [
    team(p.squad.map((id) => p.units[id])),
    team(
      lineup.map((id) => ({
        ...fresh(id),
        level: practice ? 1 : 1 + p.stage * 3 + p.round,
      })),
    ),
  ];
  battle();
  let goal = 0;
  timer = setInterval(() => {
    if (paused) return;
    let ai = teams[1];
    if (!ai.cast && ai.power >= [34, 60, 93][goal]) {
      action(ai, goal);
      goal = Math.floor(Math.random() * 3);
    }
    paint(tick(teams));
  }, 100);
}
function connect(code) {
  socket?.disconnect();
  socket = io();
  socket.emit("join", code, p.squad);
  let side;
  page("Подключение", btn("Отмена", "exit"));
  socket.on("room", (c, i) => {
    side = i;
    waiting = true;
    page("Код • " + c, "Ждём второго игрока…<br>" + btn("Отмена", "exit"));
  });
  socket.on("state", (data, winner) => {
    teams = side ? data.reverse() : data;
    online = true;
    if (waiting) {
      waiting = false;
      battle();
    }
    paint(winner < 0 ? -1 : winner === side ? 0 : 1);
  });
  socket.on("missing", () => {
    socket.disconnect();
    go("net");
    toast("Комната не найдена");
  });
  socket.on("gone", () => {
    go("exit");
    toast("Соперник вышел");
  });
  socket.on("disconnect", (reason) => {
    if (reason !== "io client disconnect") {
      socket.disconnect();
      town();
      toast("Связь потеряна");
    }
  });
}
function battle() {
  lastFront = [];
  lastHit = [0, 0];
  screen(
    "battle",
    '<div class=hud id=enemy style="top:1%"></div><div class=hud id=own style="bottom:1%"></div>',
  );
  paint(-1);
}
function burst(side) {
  for (let j = 0; j < 30; j++) {
    const dot = document.createElement("i");
    dot.style.cssText =
      "position:absolute;pointer-events:none;top:47%;background:white;width:11px;height:11px;box-shadow:0 0 12px cyan;left:" +
      (side ? 72 : 28) +
      "%";
    main.append(dot);
    dot.animate(
      [
        { transform: "scale(1)" },
        {
          transform:
            "translate(" +
            Math.cos(j) * 125 +
            "px," +
            Math.sin(j) * 150 +
            "px) rotate(245deg)",
          opacity: 0,
        },
      ],
      650,
    ).onfinish = () => dot.remove();
  }
}
function paint(winner) {
  if (winner >= 0) {
    clearInterval(timer);
    burst(1 - winner);
    pop(1 - winner, "Нокаут!");
    main.querySelectorAll("button").forEach((b) => (b.disabled = true));
    setTimeout(() => finish(winner === 0), 700);
    return;
  }
  let active = teams.map((t) => front(t).id);
  show("battle", active);
  teams.forEach((t, i) => {
    let f = front(t);
    if (lastFront[i] && lastFront[i] !== f.id) {
      if (!t.units.find((u) => u.id === lastFront[i]).hp) burst(i);
      pop(i, "✦ " + names[f.id]);
    }
    if (t.hit && lastHit[i] !== t.hit.at) {
      pop(i, t.hit.label);
      strike(1 - i);
      lastHit[i] = t.hit.at;
    }
    let node = $(i ? "#enemy" : "#own");
    let bar = "<progress></progress>";
    let html =
      "<div class=row>" +
      t.units
        .map((u, j) =>
          btn(
            image(u.id) + " " + u.hp,
            i ? "ignore" : "move" + (3 + j),
            j === t.active ? "gold" : "",
          ),
        )
        .join("") +
      (i
        ? (online ? "" : "<button data-go=stop id=stop>II</button>") +
          btn("×", "exit")
        : "") +
      "</div>" +
      names[f.id] +
      " • " +
      classes[cls(f.id)] +
      (f.shield ? " ♦ " + f.shield : "") +
      (f.mirror ? " ◇" : "") +
      (f.poison ? " ☠" : "") +
      bar;
    if (!i)
      html +=
        "<div class=moves>" +
        f.order
          .map((_, j) => {
            let m = skill(f, j);
            return (
              '<button style="background:' +
              ["#625e75", "#8e38bc", "#116e99"][m.type] +
              '" data-go="move' +
              j +
              '" ' +
              (t.wait || t.cast || t.power < m.cost ? "disabled" : "") +
              ">" +
              m.title +
              "<br>" +
              m.cost +
              " ⚡</button>"
            );
          })
          .join("") +
        "</div>";
    if (lastFront[i] !== f.id || node.dataset.status !== html) {
      if (node.matches(":active")) return;
      node.dataset.status = html;
      node.innerHTML = html;
    }
    const gauge = node.querySelector("progress");
    gauge.className = t.cast ? "cast" : "";
    gauge.max = t.cast ? (t.cast.type === 1 ? 15 : 20) : 100;
    gauge.value = t.cast
      ? t.cast.type === 1
        ? 15 - t.cast.left
        : t.cast.left
      : t.power;
    if (!i && t.wait > 0 && !lastFront.length) {
      pop(0, "В бой!");
    }
  });
  lastFront = active;
}
function pop(i, label) {
  let el = document.createElement("div");
  el.className = "pop";
  el.style.left = i ? "59%" : "10%";
  el.textContent = label;
  main.append(el);
  setTimeout(() => el.remove(), 900);
}
function finish(win) {
  clearInterval(timer);
  socket?.disconnect();
  let msg = "";
  if (!online) {
    for (let id of p.squad) {
      let f = p.units[id];
      f.xp += win ? 80 : 30;
      if (f.xp >= 100 && f.level < 20) {
        f.xp -= 100;
        f.level++;
      }
      if (f.level === 20) f.xp = 0;
    }
    msg = win ? "+80 ОП • +350 A" : "+30 ОП";
    if (win) {
      p.coins += 350;
      p.wins++;
      if (!practice && ++p.round === 3) {
        grant(boss());
        msg +=
          "<h3>Получена фигурка • " +
          names[boss()] +
          "</h3>" +
          story[++p.stage];
        p.round = 0;
      }
    }
    save();
  }
  page(
    win ? "Победа!" : "Поражение",
    msg +
      "<p>" +
      btn("В город", "town") +
      btn("На арену", "arena", "gold") +
      "</p>",
  );
}
menu();
