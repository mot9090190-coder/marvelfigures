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
  roundTick as tick,
  skill,
  front,
} from "./core.mjs";
import { episode, cups as areas } from "./story.mjs";
import { localTeams, opponent, trainSquad } from "./league.mjs";
import { adventure } from "./adventure.mjs";
import { effects, combatEvents } from "./combat.mjs";
import { show, magnify, pose } from "./models.mjs";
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
const image = (id) => '<img class=face src="/toy-' + id + '.webp">';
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
  campaign.close();
  view = v;
  main.className = "";
  document.body.className = v;
  if (main.contains(canvas)) main.before(canvas, fallback);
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
      btn("Все фигурки", "library") +
      "</nav>",
    [21, 4, 1],
  );
}
const hour = () => Math.floor(p.time / 60);
const night = () => hour() < 6 || hour() >= 18;
const campaign = adventure({
  p,
  save,
  screen,
  page,
  btn,
  coin,
  toast,
  go,
  grant,
  startMatch: () => {
    practice = false;
    localBattle();
  },
});
function town() {
  campaign.town();
}
main.onclick = (e) => {
  const action = e.target.closest("[data-go]")?.dataset.go;
  if (action) go(action);
};
document.onkeydown = (e) => {
  if (
    e.key === "Escape" &&
    view !== "town" &&
    view !== "menu" &&
    view !== "battle" &&
    view !== "cinema"
  )
    go("town");
};
let catalogue = [],
  query = "",
  listScroll = 0,
  boxed = false,
  detail = "skills";
const canvas = $("canvas"),
  fallback = $("#fallback");
const normalize = (text) =>
  text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^а-я0-9]/g, "");
function stock(id, mode) {
  if (!mode) return true;
  if (mode === "base") return !!p.units[id];
  if (special.includes(id)) return !!p.units[id];
  return id % 2 === (mode === "day" ? 1 : 0);
}
function drawCards() {
  catalogue = ids.filter(
    (i) =>
      stock(i, shop) &&
      (filter < 0 || cls(i) === filter) &&
      normalize(names[i] + i).includes(normalize(query)),
  );
  $(".grid").innerHTML =
    catalogue
      .map((i) => {
        if (shop === "day" || shop === "night") {
          return `<button class="retail" data-go="unit${i}" style="--t:${colors[cls(i)]};--art:url('/${i}.webp')">
             <span class="hook"></span><span class="boxTop"><b>MARVEL</b> № ${i}</span>
             <span class="toyWindow"><img loading="lazy" src="/toy-${i}.webp"><em>${price(i)} A</em></span>
             <strong>${names[i]}</strong><small>${classes[cls(i)]}</small></button>`;
        }
        let status = p.units[i]
          ? "Ур. " + p.units[i].level
          : special.includes(i)
            ? "Турнир"
            : "№ " + i;
        return `<button class=card data-go="unit${i}" style="--t:${colors[cls(i)]}"><img loading=lazy src="/toy-${i}.webp">${names[i]}<small>${status}</small></button>`;
      })
      .join("") || "<p>Фигурки не найдены</p>";
}
function collection(mode) {
  shop = mode;
  const store = mode === "day" || mode === "night";
  page(
    ({ base: "База", day: "Магазин", night: "Лунная лавка" }[mode] ||
      "Все фигурки") +
      " • " +
      Object.keys(p.units).length +
      "/100",
    (mode === "base"
      ? "<p>Мой отряд</p>" +
        p.squad.map((id) => btn(image(id), "unit" + id)).join("") +
        "<hr>"
      : "") +
      (mode ? btn("Все фигурки", "library") : btn("Моя коллекция", "base")) +
      '<input id=search type=search placeholder="Имя или номер" aria-label="Поиск фигурок">' +
      "<div class=filters>" +
      btn("Все классы", "all", filter < 0 ? "gold" : "") +
      classes
        .map((n, i) => btn(n, "filter" + i, filter === i ? "gold" : ""))
        .join("") +
      "</div>" +
      (store ? "<div class='grid shelf'></div>" : "<div class=grid></div>"),
    mode ? "town" : "menu",
  );
  $("#search").value = query;
  $("#search").oninput = (e) => {
    query = e.target.value;
    drawCards();
  };
  drawCards();
  if (store) {
    main.classList.add("store", mode);
    const panel = $(".panel");
    const headline = panel.querySelector("h2");
    const controls = document.createElement("details");
    controls.innerHTML = "<summary>Поиск и классы</summary>";
    controls.append($("#search"), $(".filters"));
    headline.after(controls);
    const featured = mode === "night" ? 42 : 21;
    const display = document.createElement("div");
    display.className = "showcase";
    display.innerHTML = btn(
      '<img src="/toy-' +
        featured +
        '.webp"><strong>' +
        names[featured] +
        "</strong><em>" +
        price(featured) +
        " A</em>",
      "unit" + featured,
    );
    $(".grid").before(display);
  }
  main.scrollTop = listScroll;
}
function abilities(f, owned) {
  return (
    f.order
      .map((n, k) => {
        const m = skill(f, k),
          v = m.amount;
        const info = {
          healTeam: "Лечит каждого союзника на " + Math.ceil(v / 2) + ".",
          guardTeam: "Щит всей команде на " + Math.ceil(v * 0.66) + ".",
          regen:
            "Четыре импульса лечения всей команды по " + Math.ceil(v / 6) + ".",
          strike: "Наносит " + v + " урона активному врагу.",
          poison:
            "Наносит " +
            v +
            " урона и отравляет цель на 5 секунд. Яд снимает до 20 здоровья.",
          shield: "Поглощает до " + v + " урона.",
          heal: "Восстанавливает до " + v + " здоровья.",
          mirror: "Возвращает противнику урон следующего попадания.",
          area:
            m.type !== 2
              ? "Урон " +
                v +
                " активному и " +
                Math.ceil(v / 3) +
                " каждому в резерве."
              : "Четыре волны по " +
                Math.ceil(v / 4) +
                " урона активной цели и по " +
                Math.ceil(v / 12) +
                " каждому в резерве.",
        };
        const kind = ["Мгновенно", "Блиц • 1,5 с", "Серия • 2 с"][m.type];
        const upgrade = f.rank[n] === 3 ? "Золото" : "Улучшить";
        return `<article class="move ${f.rank[n] === 3 ? "max" : ""}" style="--t:${["#dbdbea", "#d499ff", "#75faff"][m.type]}">
      <strong>${m.title}</strong><b>${m.cost} ⚡</b>
      <small>${kind} ${"★".repeat(f.rank[n])}</small>
      <p>${info[m.effect]} ${m.type === 1 ? "Полученный урон прерывает заряд." : ""}</p>
      ${btn("▶ Показать", "demo" + k)}
      ${owned ? btn(upgrade, "rank" + k) + btn("В слот " + (((k + 1) % 3) + 1) + " • 100 A", "swap" + k) : ""}</article>`;
      })
      .join("") +
    (owned
      ? "<small>Дубликаты • " +
        f.copies +
        ". Перенос на каждый слот раньше снижает силу на 25%.</small>"
      : "")
  );
}
function attributes(f) {
  const values = stats(f.id, f.level),
    max = stats(f.id, 20);
  return (
    "<div class=attributes><span></span><b>Ур. 1</b><b>Ур. " +
    f.level +
    "</b><b>Ур. 20</b>" +
    ["Здоровье", "Сила атаки", "Уклонение", "Удача"]
      .map((name, i) => {
        const suffix = i > 1 ? "%" : "";
        return `<span>${name}</span><span>${stats(f.id)[i]}${suffix}</span><span>${values[i]}${suffix}</span><span>${max[i]}${suffix}</span>`;
      })
      .join("") +
    "</div><p>Удача даёт шанс на удар с уроном ×1,5.</p><p>Преимущество +3 против класса «" +
    classes[(cls(f.id) + 1) % 6] +
    "»</p>"
  );
}
function inspect(id) {
  selected = id;
  const f = p.units[id] || fresh(id),
    owned = !!p.units[id],
    type = classes[cls(id)],
    index = catalogue.indexOf(id);
  const canBuy = (shop === "day" || shop === "night") && stock(id, shop);
  const location = special.includes(id)
    ? owned
      ? "Обе лавки"
      : "Турнир «" + areas[special.indexOf(id)] + "»"
    : id % 2
      ? "Магазин • 06–18"
      : "Лунная лавка • 18–06";
  const pack = boxed
    ? `<div class=pack><img src="/${id}.webp"><strong>${names[id]}</strong><b>№ ${id} • ${type}</b><em>${price(id)} A</em></div>`
    : "";
  const squad = owned
    ? "<p>Выбери место в отряде</p>" +
      p.squad
        .map((x, i) => btn(image(x), "equip" + i, x === id ? "gold" : ""))
        .join("")
    : "";
  const arrows = index >= 0 && catalogue.length > 1;
  screen(
    "solo",
    header("backlist") +
      '<div class=viewer style="--t:' +
      colors[cls(id)] +
      '">' +
      btn("Фигурка", "unbox", boxed ? "" : "gold") +
      btn("В коробке", "box", boxed ? "gold" : "") +
      '<div class="stage ' +
      (boxed ? "wrapped" : "") +
      '">' +
      pack +
      (!boxed ? btn("＋", "zoom", "zoom") : "") +
      (arrows ? btn("‹", "prev", "prev") + btn("›", "next", "next") : "") +
      "</div>" +
      "<div class=panel><h2>" +
      names[id] +
      "</h2><b>" +
      type +
      " • " +
      (owned
        ? "Ур. " +
          f.level +
          " • " +
          (f.level === 20 ? "Максимум" : f.xp + "/100 ОП")
        : "№ " + id) +
      "</b><p>" +
      location +
      "</p>" +
      (canBuy
        ? btn(
            (owned ? "Дубликат" : "Купить") + " • " + price(id) + " A",
            "buy",
            "gold",
          )
        : "<b>" + coin + price(id) + "</b>") +
      "<hr>" +
      btn("Способности", "skills", detail === "skills" ? "gold" : "") +
      btn("Параметры", "stats", detail === "stats" ? "gold" : "") +
      (detail === "skills" ? abilities(f, owned) : attributes(f)) +
      squad +
      "</div></div>",
    [id],
  );
  $(".stage").append(canvas, fallback);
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
function demo(slot) {
  const actor = p.units[selected] || fresh(selected);
  const defender = fresh(selected === 80 ? 1 : 80);
  const sides = [team([actor]), team([defender])];
  sides[0].power = 100;
  for (const side of sides) side.wait = 0;
  const m = skill(actor, slot);
  if (m.effect === "heal") front(sides[0]).hp = 10;

  screen(
    "battle",
    "<header>" +
      btn("‹ Назад", "returnDemo") +
      "<b>" +
      m.title +
      "</b></header>" +
      effects +
      "<footer>" +
      btn("Повторить", "demo" + slot) +
      btn("К фигурке", "returnDemo", "gold") +
      "</footer>",
    [selected, defender.id],
  );
  let steps = -4;
  timer = setInterval(() => {
    ++steps;
    if (steps === 1) action(sides[0], slot);
    if (steps === 28 && ["mirror", "shield"].includes(m.effect)) {
      sides[1].power = 100;
      action(sides[1], 0);
    }
    if (tick(sides) >= 0 || steps === 72) clearInterval(timer);
    combatEvents(sides, pop);
  }, 100);
}

function go(key) {
  let n = Number(key.match(/\d+/)?.[0]),
    f = p.units[selected];
  const command = key.replace(/\d+/g, "");
  if (campaign.handle(command, n)) return;
  switch (command) {
    case "zoom":
      $(".zoom").textContent = magnify() ? "−" : "＋";
      break;
    case "demo":
      demo(n);
      break;
    case "returnDemo":
      inspect(selected);
      break;
    case "menu":
      menu();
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
          " → Зверюга<p>Дождись нужной отметки. Серый приём мгновенный. Фиолетовый можно сорвать ударом. Голубой действует до конца отсчёта. Нажми портрет в резерве для смены бойца. Энергия сохраняется, смена занимает 1,1 с. После 120 секунд активного боя все теряют 15 здоровья каждые 2 секунды.</p>",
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
    case "claim":
      if (p.wins - p.claimed >= 3) {
        p.claimed += 3;
        p.coins += 500;
        save();
        go("quests");
      } else toast("Задание ещё выполняется");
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
      query = "";
      listScroll = 0;
      filter = -1;
      collection(key);
      break;
    case "base":
    case "library":
      query = "";
      listScroll = 0;
      filter = -1;
      collection(key === "base" ? key : false);
      break;
    case "filter":
    case "all":
      listScroll = 0;
      filter = key === "all" ? -1 : n;
    case "backlist":
      collection(shop);
      break;
    case "prev":
    case "next":
      inspect(
        catalogue[
          (catalogue.indexOf(selected) +
            (key === "prev" ? -1 : 1) +
            catalogue.length) %
            catalogue.length
        ],
      );
      break;
    case "stats":
    case "skills":
      detail = key;
      inspect(selected);
      break;
    case "box":
    case "unbox":
      boxed = key === "box";
      inspect(selected);
      break;
    case "unit":
      listScroll = main.scrollTop;
      boxed = shop === "day" || shop === "night";
      detail = "skills";
      inspect(n);
      break;
    case "buy":
      if (
        stock(selected, shop) &&
        (shop === "day" || shop === "night") &&
        spend(price(selected))
      ) {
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
      if (campaign.arcadeReward()) return;
      save();
      town();
      toast("+65 A");
      break;
    case "train":
      campaign.clear();
      practice = true;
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
      campaign.clear();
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
  const setup = campaign.match || {
    i: 0,
    n: 0,
    lineup: [12, 22, 3],
    level: 1,
    rule: 0,
  };
  teams = localTeams(
    p.squad.map((id) => p.units[id]),
    setup,
  );
  battle();
  const decide = opponent(setup);
  timer = setInterval(() => {
    if (paused) return;
    decide(teams);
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

  screen(
    "battle",
    effects +
      '<div class=hud id=enemy style="top:1%"></div><div class=hud id=own style="bottom:1%"></div>',
  );
  if (!online) paint(-1);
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
    combatEvents(teams, pop);
    clearInterval(timer);
    setTimeout(() => {
      pose(1 - winner, { kind: "knockout" });
      burst(1 - winner);
      pop(1 - winner, "Нокаут!");
    }, 620);
    main.querySelectorAll("button").forEach((b) => (b.disabled = true));
    setTimeout(() => finish(winner === 0), 1350);
    return;
  }
  let active = teams.map((t) => front(t).id);
  if (teams[0].freeze > 3 && lastFront.length) {
    for (const [i, id] of lastFront.entries())
      if (teams[i].units.find((u) => u.id === id)?.hp === 0) active[i] = id;
  }
  show("battle", active);
  combatEvents(teams, pop);
  teams.forEach((t, i) => {
    let f = front(t);
    if (lastFront[i] && lastFront[i] !== active[i]) {
      if (!t.units.find((u) => u.id === lastFront[i]).hp) burst(i);
      pop(i, "✦ " + names[f.id]);
      document.querySelectorAll(".aura")[i]?.animate(
        [
          { opacity: 0, scale: 0.2 },
          {
            opacity: 1,
            background:
              "radial-gradient(ellipse,white,#61edff8a 45%,transparent 70%)",
            scale: 1.3,
          },
          { opacity: 0, scale: 1.6 },
        ],
        560,
      );
    }
    let node = $(i ? "#enemy" : "#own");
    let bar =
      '<div class="chargeRail"><progress></progress><span></span></div>';
    let html =
      "<div class=row>" +
      t.units
        .map((u, j) =>
          btn(
            image(u.id) + "<b>" + (u.hp || "×") + "</b>",
            i ? "ignore" : "move" + (3 + j),
            j === t.active
              ? "gold portrait"
              : u.hp
                ? "portrait"
                : "portrait out",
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
              (t.freeze || t.wait || t.cast || t.power < m.cost
                ? "disabled"
                : "") +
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
    node.querySelectorAll(".portrait").forEach((b, j) => {
      b.disabled = !!(
        i ||
        j === t.active ||
        !t.units[j].hp ||
        t.freeze ||
        t.cast ||
        t.wait
      );
      b.title = names[t.units[j].id];
    });
    const gauge = node.querySelector("progress");
    gauge.nextElementSibling.textContent = t.cast
      ? t.cast.title
      : Math.floor(t.power) + " / 100";
    gauge.className = t.cast ? (t.cast.type === 1 ? "cast" : "stream") : "";
    gauge.max = t.cast ? t.cast.duration : 100;
    gauge.value = t.cast
      ? t.cast.type === 1
        ? t.cast.duration - t.cast.left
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
    msg =
      trainSquad(
        p.squad.map((id) => p.units[id]),
        episode(p),
        win,
      ) + (win ? " • +350 A" : "");
    if (win) {
      p.coins += 350;
      p.wins++;
    }
    save();
    if (!practice && campaign.match) return campaign.result(win, msg);
  }
  const results = () =>
    page(
      win ? "Победа!" : "Поражение",
      msg +
        "<p>" +
        btn("В город", "town") +
        btn("На арену", "arena", "gold") +
        "</p>",
    );
  results();
}
menu();
