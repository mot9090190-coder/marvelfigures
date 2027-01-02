import {
  cases,
  visitor,
  people,
  cups,
  guests,
  endings,
  episode,
  rounds,
  intro,
  finale,
  calls,
} from "./story.mjs";
import { circuit } from "./signal.mjs";
import {
  points,
  districts,
  districtAt,
  explore,
  serviceKeys,
  spawn,
  streetPlan,
} from "./city.mjs";
import { portrait } from "./people.mjs";
import { names, special } from "./core.mjs";
import { endurance, tactic, rank, enemyLineup } from "./league.mjs";

const objectives = [
  "Поговори со свидетелем",
  "Осмотри место происшествия",
  "Сыграй с очевидцем",
  "Проверь оборудование",
  "Выиграй показания второго игрока",
  "Сопоставь улики",
  "Победи капитана клуба",
  "Объясни, что случилось",
  "Прими участие в турнире",
];
const slots = [2, 0, 3, 4, 4, 7, 5, 6, 9];
const puzzleTitles = [
  "Восстанови цепь",
  "Расставь события",
  "Повтори сигнал",
  "Найди совпадения",
];
const rules = [
  "Обычные правила",
  "Быстрый заряд",
  "Стартовый щит",
  "Двойная удача",
  "Без уклонений",
  "Медленный блиц",
  "Максимальный уровень",
];
const jobs = [
  [
    "Передай в гостиницу запасной ключ. Курьер уехал, а я дежурю здесь до вечера.",
    11,
    "Ключ для портье",
  ],
  [
    "Моя заявка на турнир пропала. Выиграй у местного тренера, он подтвердит, что наш клуб ещё играет.",
    15,
    "Вызов тренеру",
  ],
  [
    "Старый автомат снова работает! Принеси оттуда золотой жетон, проверим счётчик.",
    13,
    "Жетон из аркады",
  ],
  [
    "Мой сканер сломался. Сдай его в лабораторию и помоги с настройкой.",
    12,
    "Настройка сканера",
  ],
  [
    "У меня есть посылка в соседний район. Передашь её моему знакомому из клуба?",
    2,
    "Городская почта",
  ],
];
const art = [
  102, 103, 102, 106, 105, 106, 103, 102, 103, 104, 103, 102, 104, 105, 104,
];
export function adventure({
  p,
  save,
  screen,
  page,
  btn,
  coin,
  toast,
  go,
  startMatch,
  grant,
}) {
  const $ = (s) => document.querySelector(s);
  if (p.u == null) spawn(p, Math.min(14, episode(p)), 8);
  p.step ??= 0;
  p.leg ??= 0;
  p.errands ??= {};
  p.winBook ??= {};
  p.playSeconds ??= 0;
  p.routes ??= {};
  p.losses ??= {};
  let scene, dialog, stop, match, selected, puzzle, focus, timer, board;
  let last = performance.now();
  function recordTime() {
    const now = performance.now();
    if (
      p.visited &&
      !document.hidden &&
      !document.body.classList.contains("menu")
    )
      p.playSeconds += Math.min((now - last) / 1000, 30);
    last = now;
  }
  setInterval(recordTime, 10000);
  document.addEventListener("visibilitychange", () => {
    recordTime();
    save();
  });
  const index = () => Math.min(episode(p), 14);
  const goal = () =>
    districts[index()][
      p.console
        ? 7
        : p.field != null
          ? calls[index()][p.field + 2][0]
          : slots[p.step]
    ];
  const task = () =>
    p.console
      ? "Включи инвертор"
      : p.stage >= 5
        ? "Земля спасена"
        : p.field != null
          ? calls[index()][p.field + 2][1]
          : objectives[p.step];
  function close() {
    clearTimeout(timer);
    if (stop) {
      stop();
      stop = null;
    }
  }
  function town(initial) {
    screen(
      "town",
      `<canvas id="townCanvas"></canvas>
   <header>${btn("II", "pause")}<span class=coins>${coin}${p.coins}</span>${btn("А", "base", "gold")}</header>
   <button id=location data-go="atlas"></button>
   ${p.stage < 5 || p.console ? `<button class=track data-go="track"><strong>${task()}</strong><small>${goal().district} · ${goal().label} ›</small></button>` : ""}
   <footer>${btn("Задания", "quests")}${btn("Карта", "atlas")}<span id=clock></span>${btn("Онлайн", "net")}</footer>`,
    );
    stop = explore({ p, goal: goal(), visit, save, initial, go });
  }
  function navigate(point) {
    if (
      point.index !== districtAt(p) &&
      Math.hypot(p.u - point.x, p.v - point.y) > 5
    ) {
      focus = point;
      page(
        "Маршрут",
        `<h3>${point.district} · ${point.label}</h3><p>Можно пройти по улицам или воспользоваться подземной сетью.</p>${btn("К ближайшему люку", "shortcut", "gold")}${btn("Пешком", "walk")}`,
      );
    } else town(point);
  }
  function nearestHatch() {
    return districts
      .map((d) => d[8])
      .sort(
        (a, b) =>
          Math.hypot(p.u - a.x, p.v - a.y) - Math.hypot(p.u - b.x, p.v - b.y),
      )[0];
  }
  function atlas(area = districtAt(p), underground = false) {
    const active = goal();
    const map = cases
      .map((d, i) =>
        btn(
          `<span>${i + 1}. ${d.district}</span>`,
          (underground ? "travel" : "area") + i,
          i === area ? "gold" : "",
        ),
      )
      .join("");
    const row = (point) =>
      btn(point.label, "route" + point.id, point === active ? "gold" : "");
    page(
      underground ? "Подземная сеть" : "Карта города",
      `<p><span style="color:#5deaff">● Алекс</span> · <span style="color:#ffdf45">★ Задание</span></p>` +
        streetPlan(
          p,
          area,
          p.console || p.stage < 5 ? active : null,
          underground,
        ) +
        `<details class=directory><summary>Список районов</summary><div class=atlas>${map}</div></details>` +
        (underground
          ? (focus
              ? btn("Проехать до цели · " + focus.district, "express", "gold")
              : "") + "<p>Выбери район для поездки через люки</p>"
          : "<h3>" +
            (area + 1) +
            ". " +
            cases[area].district +
            "</h3>" +
            btn("К ближайшему люку", "hatch", "gold") +
            "<div class=addresses>" +
            districts[area]
              .filter((pt) => pt.person < 0)
              .map(row)
              .join("") +
            "<hr>" +
            districts[area]
              .filter((pt) => pt.person >= 0)
              .map(row)
              .join("") +
            "</div>"),
    );
  }
  function talk(lines, after, chapter = index()) {
    scene = { lines, after, chapter, page: 0 };
    speak();
  }
  function speak() {
    let [speaker, line] = scene.lines[scene.page];
    if (typeof speaker === "string" && visitor(Number(speaker) - 1))
      speaker = visitor(Number(speaker) - 1);
    const resident = typeof speaker === "string";
    const human = resident ? Number(speaker) : 0;
    const name = resident
      ? people[human - 1]
      : speaker === 0
        ? "Алекс Хантер"
        : names[speaker];
    const src =
      resident || speaker === 0
        ? portrait(human).toDataURL()
        : "/" + speaker + ".webp";
    screen(
      "cinema",
      `<div class=sceneArt style="background-image:url('/${art[scene.chapter]}.webp')"></div>
    <div class=sceneHeading>${cases[scene.chapter].district} ${btn("Пропустить", "skip")}</div>
    <img class="speaker ${resident || speaker === 0 ? "" : "guest"}" src="${src}" alt="${name}">
    <div class=dialog><strong>${name}</strong><p>${line}</p>${btn(scene.page === scene.lines.length - 1 ? "Завершить" : "Далее ›", "advance", "gold")}</div>`,
    );
  }
  function begin() {
    if (p.visited) return town();
    p.visited = true;
    save();
    talk(
      intro.map(([s, line]) => [s === 1 ? "1" : s, line]),
      () =>
        page(
          "Вест-Энд",
          "<p>Коснись дороги, чтобы бежать. Нажми на жёлтое задание для маршрута. Проведи влево для журнала или вправо для дуэли.</p>" +
            btn("В город", "town", "gold"),
        ),
    );
  }
  function journal() {
    recordTime();
    const i = index(),
      file = cases[i],
      active = p.stage < 5 || p.console;
    const clues = [
      file.evidence,
      file.testimony,
      file.finding,
      file.reveal,
    ].filter((_, n) => p.step >= [2, 3, 6, 8][n]);
    const open = Object.entries(p.errands).filter(
      ([, state]) => state === "active",
    );
    page(
      "Дело Хантера",
      `<p>Глава ${i + 1} из 15 · ${Math.floor(p.playSeconds / 60)} мин в игре</p><h3>${active ? file.title : "Земля спасена"}</h3>` +
        (active ? btn(task() + " › " + goal().label, "track", "gold") : "") +
        `<p>Кубки ${p.stage}/5 · Победы ${p.wins}</p>` +
        (p.field != null ? btn("Изменить план", "plan") : "") +
        (p.routes[i] != null
          ? "<p>" + calls[i][2 + p.routes[i]][2] + "</p>"
          : "") +
        (clues.length
          ? "<details><summary>Улики главы</summary>" +
            clues.map((s) => "<p>" + s + "</p>").join("") +
            "</details>"
          : "") +
        "<details><summary>Архив расследования</summary>" +
        cases
          .slice(0, Math.min(15, episode(p) + 1))
          .map((item, j) => btn(item.title, "replay" + j))
          .join("") +
        "</details><hr>" +
        "<h3>Поручения жителей</h3><p>Выполнено " +
        Object.values(p.errands).filter((x) => x === "done").length +
        "/75</p>" +
        (open.length
          ? open
              .map(([n]) =>
                btn(
                  people[n] +
                    " · " +
                    jobs[n % 5][2] +
                    " › " +
                    errandPoint(+n).label,
                  "delivery" + n,
                ),
              )
              .join("")
          : "<p>Поговори с местными игроками на улицах.</p>") +
        "<hr>Победи в трёх боях · " +
        Math.min(3, p.wins - p.claimed) +
        "/3<br>" +
        btn("Забрать 500 A", "claim"),
    );
  }
  function replay(i) {
    const file = cases[i],
      lines = [[String(i * 5 + 1), file.opening]];
    if (i < episode(p) || p.step >= 2) lines.push([0, file.evidence]);
    if (i < episode(p) || p.step >= 3)
      lines.push([String(i * 5 + 2), file.testimony]);
    if (i < episode(p) || p.step >= 6) lines.push([0, file.finding]);
    if (p.routes[i] != null)
      lines.push([calls[i][0], calls[i][1]], [0, calls[i][2 + p.routes[i]][2]]);
    if (i < episode(p) || p.step >= 8)
      lines.push([String(i * 5 + 5), file.reveal]);
    if (i < episode(p) && i % 3 === 2)
      lines.push([guests[Math.floor(i / 3)], endings[Math.floor(i / 3)]]);
    if (i === 14 && p.stage === 5 && !p.console)
      lines.push(...finale.map(([s, line]) => [s === 1 ? "1" : s, line]));
    talk(lines, journal, i);
  }
  function errandPoint(n) {
    const role = n % 5,
      area = Math.floor(n / 5);
    return districts[role === 4 ? (area + 1) % 15 : area][jobs[role][1]];
  }
  function completeErrand(n) {
    if (p.errands[n] !== "active") return town();
    p.errands[n] = "done";
    p.coins += 500;
    save();
    town();
    toast(people[n] + " · +500 A");
  }
  function delivery(n) {
    if (n % 5 === 1) return duel("errand", n);
    if (n % 5 === 2) return go("arcade");
    if (n % 5 === 3) return puzzleStart(n, () => completeErrand(n));
    const to = errandPoint(n);
    talk(
      [
        [
          0,
          (n % 5 === 0 ? "Вот ключ от номера." : "Для вас посылка.") +
            " Отправитель — " +
            people[n] +
            ".",
        ],
        [
          to.person >= 0 ? String(to.person + 1) : String(n + 1),
          n % 5 === 0
            ? "Портье подтвердил получение. Спасибо, Алекс!"
            : "Посылка в целости. Перевожу награду!",
        ],
      ],
      () => completeErrand(n),
    );
  }
  function visit(point) {
    selected = point;
    if (point.slot === 8) {
      atlas(point.index, true);
      return;
    }
    const deliveries = Object.keys(p.errands).filter(
      (n) => p.errands[n] === "active" && errandPoint(+n) === point,
    );
    const plot = point === goal() && (p.stage < 5 || p.console);
    if (
      point.person < 0 &&
      !plot &&
      !deliveries.length &&
      serviceKeys[point.slot]
    )
      return go(serviceKeys[point.slot]);
    let options = plot ? btn(task(), "investigate", "gold") : "";
    for (const n of deliveries)
      options += btn(jobs[n % 5][2] + " · Сдать", "hand" + n, "gold");
    if (point.person >= 0) {
      const n = point.person;
      const job = jobs[n % 5];
      const note =
        n % 5 === 4
          ? " Адресат — " +
            errandPoint(n).label +
            ", " +
            errandPoint(n).district +
            "."
          : "";
      const title = [
        "Свидетель",
        "Игрок лиги",
        "Техник",
        "Капитан клуба",
        "Связной",
      ][n % 5];
      options =
        `<img class=resident src="${visitor(n) ? "/" + visitor(n) + ".webp" : portrait(n + 1).toDataURL()}"><p>${n % 5 === 0 ? cases[point.index].job : title} · ${point.district}</p>` +
        options +
        btn("Сыграть партию", "friendly") +
        (p.errands[n] === "done"
          ? "<p>Спасибо за помощь, Алекс!</p>"
          : "<hr><p>" +
            job[0] +
            note +
            "</p>" +
            (p.errands[n]
              ? btn("К цели", "delivery" + n)
              : btn("Взять поручение · 500 A", "accept")));
    } else if (serviceKeys[point.slot] && (!plot || point.slot !== 9))
      options += btn("Войти", "enter");
    else if (!plot)
      options +=
        "<p>" +
        (point.index < episode(p)
          ? cases[point.index].finding
          : "Пока здесь тихо. Продолжай расследование.") +
        "</p>";
    page(point.label, options);
  }
  function advance() {
    p.step++;
    p.coins += 120;
    save();
    town();
    toast("+120 A · " + task());
  }
  function plan() {
    const [guest, question, ...routes] = calls[index()];
    page(
      "На связи · " + names[guest],
      "<p>" +
        question +
        "</p>" +
        routes
          .map(([slot, title], choice) =>
            btn(
              title +
                "<br><small>" +
                districts[index()][slot].label +
                " · " +
                (choice ? "Заряд +20" : "Щит +30") +
                "</small>",
              "branch" + choice,
            ),
          )
          .join("") +
        "<p>Выбранный бонус действует на старте каждого раунда местного турнира.</p>",
    );
  }
  function wire(mask, k) {
    const lines = ["V0", "H100", "V100", "H0"]
      .map((path, b) => (mask & (1 << b) ? "M50 50" + path : ""))
      .join(" ");
    return `<svg viewBox="0 0 100 100" width="100%" style="display:block" aria-label="Провод ${k + 1}"><path d="${lines}" stroke="#181136" stroke-width="15"/><path d="${lines}" stroke="currentColor" stroke-width="9"/><circle cx="50" cy="50" r="12" fill="currentColor" stroke="#181136" stroke-width="4"/>${k ? "" : '<circle cx="50" cy="50" r="18" stroke="#fff" stroke-width="4" fill="none"/>'}</svg>`;
  }
  function network(fixed = -1) {
    const lit = board.powered(),
      tiles = board.tiles();
    if (lit.size === tiles.length) {
      p.routes[index()] = p.field;
      delete p.field;
      save();
      return talk([[0, calls[index()][p.routes[index()] + 2][2]]], advance);
    }
    page(
      task(),
      "<p>Поворачивай провода касанием. Соедини все участки с источником в левом верхнем углу.</p>" +
        `<div class=wireGrid style="grid-template-columns:repeat(${board.size},1fr)">` +
        tiles
          .map((symbol, k) =>
            btn(
              wire(symbol, k),
              "wire" + k,
              (lit.has(k) ? "lit " : "") + (k === fixed ? "fixed" : ""),
            ),
          )
          .join("") +
        "</div><p>На связи " +
        lit.size +
        " из " +
        tiles.length +
        "</p>" +
        btn("Поправить один провод", "wireHint") +
        btn("Изменить план", "plan"),
    );
  }
  function investigate() {
    const i = index(),
      file = cases[i],
      speaker = String(selected.person + 1);
    if (p.console) {
      page(
        "Инвертор",
        "<p>" +
          file.evidence +
          "</p>" +
          btn("Красный", "wrong") +
          btn("Синий", "reverse"),
      );
      return;
    }
    if (p.field != null) {
      board = circuit(i, p.field);
      return network();
    }
    switch (p.step) {
      case 0:
        talk(
          [
            [speaker, file.opening],
            [0, "Проверю это место. С чего начать?"],
            [speaker, file.site + ". Найди улику «" + file.object + "»."],
          ],
          advance,
        );
        break;
      case 1:
        talk(
          [
            [0, file.object + ". " + file.evidence],
            [0, "Кто-то в местном клубе должен знать больше."],
          ],
          advance,
        );
        break;
      case 2:
      case 4:
      case 6:
        duel("witness", selected.person);
        break;
      case 3:
        talk(
          [
            [
              speaker,
              "Чтобы увидеть вторую запись, нужно восстановить сигнал.",
            ],
            [0, "Я займусь пультом. Потом сыграем за доступ в архив."],
          ],
          () => puzzleStart(i, advance),
        );
        break;
      case 5:
        talk(
          [
            [0, file.finding],
            [calls[i][0], calls[i][1]],
          ],
          plan,
        );
        break;
      case 7:
        page(
          file.question,
          "<p>" +
            file.finding +
            "</p>" +
            file.answers.map((a, j) => btn(a, "answer" + j)).join("") +
            btn("Журнал", "quests"),
        );
        break;
      case 8:
        arena();
        break;
    }
  }
  function puzzleStart(seed, after) {
    const mode = seed % 4;
    const target = Array.from(
      { length: mode === 2 ? 5 : 9 },
      (_, k) => (k * 5 + seed * 7) % 9,
    );
    const cells =
      mode === 0
        ? Array(9).fill(false)
        : mode === 3
          ? [0, 1, 2, 3, 3, 2, 1, 0]
          : target.slice();
    if (mode === 0)
      for (let j = 0; j < 3 + (seed % 3); j++) flip(cells, target[j]);
    if (mode === 3)
      for (let j = 7; j > 0; j--) {
        const r = (seed * 3 + j * 7) % (j + 1);
        [cells[r], cells[j]] = [cells[j], cells[r]];
      }
    puzzle = {
      seed,
      mode,
      target,
      cells,
      after,
      chosen: [],
      done: [],
      attempt: 0,
    };
    puzzlePage();
  }
  function flip(cells, k) {
    for (let j = 0; j < 9; j++)
      if (
        Math.abs((j % 3) - (k % 3)) +
          Math.abs(Math.floor(j / 3) - Math.floor(k / 3)) <=
        1
      )
        cells[j] = !cells[j];
  }
  function puzzlePage() {
    const { mode, target, cells, chosen, done, attempt } = puzzle;
    const icons = ["★", "◉", "◆", "✚"];
    const buttons = Array.from({ length: mode === 3 ? 8 : 9 }, (_, k) => {
      const cleared = done.includes(k),
        lit = chosen.includes(k);
      const label =
        mode === 0
          ? cells[k]
            ? "●"
            : "○"
          : mode === 3
            ? lit || cleared
              ? icons[cells[k]]
              : "?"
            : mode === 2
              ? k + 1
              : cells[k] + 1;
      return btn(
        label,
        "press" + k,
        (mode === 0 ? cells[k] : lit || cleared) ? "gold" : "",
      );
    }).join("");
    page(
      puzzleTitles[mode],
      "<p>" +
        [
          "Погаси все лампочки. Касание меняет выбранную и соседние по вертикали и горизонтали.",
          "Нажми цифры в порядке от 1 до 9.",
          "Запомни последовательность и набери её на панели.",
          "Открой все пары одинаковых символов.",
        ][mode] +
        "</p>" +
        (mode === 2
          ? "<h2 id=signal>" +
            (chosen.length
              ? chosen.map((k) => k + 1).join(" · ")
              : target.map((k) => k + 1).join(" · ")) +
            "</h2>"
          : "") +
        '<div class="puzzle ' +
        (mode === 3 ? "pairs" : "") +
        '">' +
        buttons +
        "</div>" +
        btn("Сначала", "resetPanel") +
        (attempt >= 5 ? btn("Подсказка", "hint") : ""),
    );
    if (mode === 2 && !chosen.length)
      timer = setTimeout(() => ($("#signal").textContent = "• • • • •"), 2600);
  }
  function press(k) {
    const { cells, chosen, done, target, mode, after } = puzzle;
    puzzle.attempt++;
    if (mode === 0) {
      flip(cells, k);
      if (!cells.some(Boolean)) return after();
    } else if (mode === 3) {
      if (done.includes(k) || chosen.includes(k) || chosen.length === 2) return;
      chosen.push(k);
      if (chosen.length === 2) {
        if (cells[chosen[0]] === cells[k]) {
          done.push(...chosen);
          chosen.length = 0;
          if (done.length === 8) return after();
        } else {
          puzzlePage();
          timer = setTimeout(() => {
            chosen.length = 0;
            puzzlePage();
          }, 700);
          return;
        }
      }
    } else {
      if (mode === 1 ? cells[k] === chosen.length : target[chosen.length] === k)
        chosen.push(k);
      else {
        chosen.length = 0;
        toast("Начни последовательность заново");
      }
      if (chosen.length === target.length) return after();
    }
    puzzlePage();
  }
  function arena() {
    const i = index(),
      cup = cups[p.stage];
    if (p.stage >= 5)
      return page(
        "Зал славы",
        btn("Тренировка", "train") + btn("Журнал", "quests"),
      );
    if (p.step !== 8 || districtAt(p) !== i)
      return page(
        cup,
        "<p>" +
          task() +
          " · " +
          goal().label +
          "</p>" +
          btn("К цели", "track", "gold"),
      );
    duel("league", i * 5 + (p.leg % 5));
  }
  function duel(kind, n) {
    const i = kind === "league" ? index() : Math.floor(n / 5);
    const league = kind === "league";
    const round = league ? p.leg + 5 : n % 5;
    const last = league && p.leg === rounds(i) - 1;
    const champion = last && i % 3 === 2;
    const rival = champion
      ? ["Гоблин", "Магнето", "Танос", "Альтрон", "Доктор Дум"][p.stage]
      : people[n];
    const lineup = enemyLineup(i, round, champion);
    const rule = league && i > 0 ? (p.leg + i) % rules.length : 0;
    const level = rule === 6 ? 20 : rank(i, round);
    const key = [kind, i, round].join("-");
    match = {
      kind,
      n,
      i,
      level,
      lineup,
      rule,
      last,
      champion,
      rival,
      key,
      perk: league ? p.routes[i] : null,
    };
    const line =
      kind === "witness"
        ? [
            "Сыграем. Если победишь, отдам запись.",
            "Журнал клуба получит только победитель.",
            "Я отвечаю за отбор. Покажи свою команду.",
          ][[2, 4, 6].indexOf(p.step)]
        : null;
    const ready = () =>
      page(
        league ? cups[p.stage] : "Партия с жителем",
        (league
          ? `<p>${cases[i].district} · Раунд ${p.leg + 1}/${rounds(i)}</p>`
          : "") +
          "<h3>" +
          rival +
          "</h3><b>" +
          rules[rule] +
          "</b><p>Ур. " +
          level +
          " · " +
          lineup.map((id) => names[id]).join(" • ") +
          "</p>" +
          (endurance(match) > 1
            ? "<p>Здоровье обеих команд ×" +
              endurance(match).toLocaleString("ru") +
              "</p>"
            : "") +
          (champion
            ? "<p>" +
              tactic(match) +
              "</p><p>Приз · " +
              names[special[p.stage]] +
              "</p>"
            : "") +
          (match.perk != null
            ? "<p>Поддержка · " +
              (match.perk ? "Заряд +20" : "Щит +30") +
              "</p>"
            : "") +
          btn("В бой", "playMatch", "gold") +
          (p.losses[key] >= 2
            ? btn("С тренером · заряженный старт", "coach")
            : "") +
          btn("Правила", "rules"),
      );
    if (line) talk([[String(n + 1), line]], ready);
    else ready();
  }
  function result(win, reward) {
    const { kind, n, i, last, champion, rival, key } = match;
    match = null;
    if (!win) {
      p.losses[key] = (p.losses[key] || 0) + 1;
      save();
      page(
        "Поражение",
        "<p>" +
          reward +
          " · " +
          rival +
          "</p>" +
          btn("Реванш", "rematch", "gold") +
          btn("В город", "town"),
      );
      dialog = () => duel(kind, n);
      return;
    }
    delete p.losses[key];
    p.winBook[n] = (p.winBook[n] || 0) + 1;
    const results = (msg = "", next = "town") =>
      page(
        "Победа!",
        "<p>" +
          rival +
          " · " +
          reward +
          "</p>" +
          msg +
          btn(next === "arena" ? "Следующий раунд" : "В город", next, "gold"),
      );
    if (kind === "league") {
      if (!last) {
        p.leg++;
        save();
        return results("", "arena");
      }
      const prize = special[p.stage];
      const act = p.stage;
      p.round++;
      p.leg = 0;
      p.step = 0;
      if (champion) {
        grant(prize);
        p.stage++;
        p.round = 0;
        if (p.stage === 5) p.console = true;
      }
      save();
      const message = champion
        ? "<h3>Новая фигурка · " + names[prize] + "</h3>"
        : "";
      const nextChapter = p.console
        ? "У входа в портал ждал инвертор. Осталось выбрать сигнал."
        : "Следующая остановка — " + cases[index()].district + ".";
      const lines = champion
        ? [
            [guests[act], endings[act]],
            [0, nextChapter],
          ]
        : [
            [0, cases[i].reveal],
            [0, nextChapter],
          ];
      return talk(lines, () => results(message), i);
    }
    save();
    if (kind === "witness") {
      const file = cases[i];
      const line =
        p.step === 2
          ? file.testimony
          : p.step === 4
            ? "Твой пропуск готов. Вторая запись здесь — " + file.scene + "."
            : "Вот моя печать. Расскажи связному, что узнал.";
      p.step++;
      save();
      return talk([[String(n + 1), line]], () => results());
    }
    if (kind === "errand") return completeErrand(n);
    results();
  }
  function handle(key, n) {
    switch (key) {
      case "start":
        begin();
        break;
      case "atlas":
        atlas();
        break;
      case "hatch":
        focus = null;
        town(nearestHatch());
        break;
      case "shortcut":
        town(nearestHatch());
        break;
      case "walk":
        town(focus);
        focus = null;
        break;
      case "express":
        spawn(p, focus.index);
        town(focus);
        focus = null;
        break;
      case "travel":
        spawn(p, n);
        focus = null;
        save();
        town();
        toast(cases[n].district);
        break;
      case "area":
        atlas(n);
        break;
      case "route":
        navigate(points[n]);
        break;
      case "quests":
        journal();
        break;
      case "replay":
        replay(n);
        break;
      case "track":
        navigate(goal());
        break;
      case "advance":
        if (++scene.page === scene.lines.length) scene.after();
        else speak();
        break;
      case "skip":
        scene.after();
        break;
      case "investigate":
        investigate();
        break;
      case "plan":
        plan();
        break;
      case "branch":
        p.field = n;
        save();
        navigate(goal());
        break;
      case "wire":
        board.turn(n);
        network();
        break;
      case "wireHint":
        network(board.hint());
        break;
      case "coach":
        match.coach = true;
        startMatch();
        break;
      case "enter":
        go(serviceKeys[selected.slot]);
        break;
      case "accept":
        p.errands[selected.person] = "active";
        save();
        journal();
        break;
      case "delivery":
        navigate(errandPoint(n));
        break;
      case "hand":
        delivery(n);
        break;
      case "friendly":
        duel("friendly", selected.person);
        break;
      case "answer": {
        const file = cases[index()];
        if (n !== file.answer) toast("Проверь улики в журнале");
        else talk([[String(selected.person + 1), file.reveal]], advance);
        break;
      }
      case "wrong":
        toast("Красный откроет портал. Проверь схему.");
        break;
      case "reverse":
        p.console = false;
        save();
        talk(
          finale.map(([s, line]) => [s === 1 ? "1" : s, line]),
          journal,
        );
        break;
      case "arena":
        arena();
        break;
      case "playMatch":
        startMatch();
        break;
      case "rematch":
        dialog();
        break;
      case "press":
        press(n);
        break;
      case "resetPanel":
        puzzleStart(puzzle.seed, puzzle.after);
        break;
      case "hint":
        if (puzzle.mode === 0) {
          const { seed, after } = puzzle;
          puzzleStart(seed, after);
          toast(
            "После сброса нажми позиции " +
              puzzle.target
                .slice(0, 3 + (seed % 3))
                .map((x) => x + 1)
                .join(", "),
          );
        } else if (puzzle.mode === 3) toast("Ищи одинаковые пары по строкам");
        else
          toast(
            "Следующая цифра · " +
              (puzzle.mode === 2
                ? puzzle.target[puzzle.chosen.length] + 1
                : puzzle.chosen.length + 1),
          );
        break;
      default:
        return false;
    }
    return true;
  }
  function arcadeReward() {
    const n = Object.keys(p.errands).find(
      (n) =>
        p.errands[n] === "active" &&
        n % 5 === 2 &&
        errandPoint(+n) === selected,
    );
    if (n != null) {
      completeErrand(+n);
      return true;
    }
    return false;
  }
  return {
    close,
    town,
    result,
    handle,
    arcadeReward,
    get match() {
      return match;
    },
    clear() {
      match = null;
    },
  };
}
