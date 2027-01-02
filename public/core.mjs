export const names =
  "—|Железный человек|Капитан Америка|Тор|Халк|Чёрная вдова|Соколиный глаз|Алая Ведьма|Вижн|Воитель|Сокол|Зимний солдат|Чёрная пантера|Доктор Стрэндж|Капитан Марвел|Человек-муравей|Оса|Ртуть|Женщина-Халк|Шан-Чи|Лунный рыцарь|Человек-паук|Майлз Моралес|Гвен-паук|Паук 2099|Железный паук|Чёрный паук|Веном|Карнаж|Анти-Веном|Зелёный гоблин|Доктор Осьминог|Электро|Песочный человек|Ящер|Мистерио|Носорог|Стервятник|Крэйвен|Чёрная кошка|Скорпион|Росомаха|Дэдпул|Циклоп|Джин Грей|Шторм|Зверь|Профессор Икс|Магнето|Мистик|Гамбит|Шельма|Колосс|Ночной Змей|Айсмен|Саблезубый|Джаггернаут|Апокалипсис|Кейбл|Псайлок|Домино|Звёздный Лорд|Гамора|Дракс|Ракета|Грут|Малыш Грут|Мантис|Небула|Йонду|Адам Уорлок|Серебряный Сёрфер|Нова|Ронан|Танос|Галактус|Мистер Фантастик|Невидимая Леди|Человек-факел|Существо|Доктор Дум|Сорвиголова|Каратель|Блэйд|Призрачный гонщик|Железный кулак|Люк Кейдж|Джессика Джонс|Электра|Кингпин|Вонг|Локи|Альтрон|Красный Череп|Хела|Дормамму|Мерзость|Канг|Халкбастер|Джефф|Леди Дэдпул".split(
    "|",
  );
export const ids = names.map((_, i) => i).slice(1),
  classes = ["Зверюга", "Милаха", "Маг", "Супергерой", "Техник", "Силач"];
const groups = [
  [27, 28, 29, 34, 38, 40, 41, 46, 53, 55, 65, 84, 96],
  [15, 16, 23, 39, 60, 64, 66, 67, 99],
  [7, 13, 20, 35, 44, 45, 47, 48, 50, 59, 70, 75, 80, 90, 91, 94, 95],
  [
    2, 3, 5, 6, 10, 11, 12, 14, 17, 19, 21, 22, 24, 25, 26, 42, 43, 49, 51, 54,
    62, 71, 72, 77, 78, 81, 82, 83, 85, 87, 88, 100,
  ],
  [1, 8, 9, 30, 31, 32, 37, 58, 61, 68, 69, 76, 92, 93, 97, 98],
  ids,
];
export const cls = (id) => groups.findIndex((g) => g.includes(id)),
  special = [30, 48, 74, 92, 80],
  price = (id) =>
    id === 42 ? 10000 : special.includes(id) ? 5000 : 250 + ((id * 137) % 3200);
// Progression profiles: gains at level 20, by class.
const growth = [
  [127, 20, 7, 6],
  [100, 17, 10, 9],
  [107, 22, 6, 10],
  [112, 21, 8, 7],
  [120, 19, 7, 8],
  [141, 19, 4, 6],
];
export function stats(id, l = 1) {
  const t = (Math.max(1, Math.min(l, 20)) - 1) / 19;
  const base = [
    101 + (id % 7) * 4 + (cls(id) === 5 ? 32 : 0),
    17 + (id % 6),
    4 + ((id * 7) % 12),
    6 + ((id * 11) % 16),
  ];
  const gain = growth[cls(id)];
  return base.map(
    (v, j) =>
      v +
      Math.round(
        t *
          (gain[j] +
            [((id % 5) - 2) * 4, (id % 3) - 1, id % 3, (id + 1) % 3][j]),
      ),
  );
}
const moves = [
  null,
  "Репульсор|Энергокупол|Унилуч",
  "Бросок щита|Вибраниум|Рикошет",
  "Мьёльнир|Гром Асгарда|Гроза",
  "Крушение|Каменная кожа|Землетрясение",
  "Жало вдовы|Подсечка|Красная комната",
  "Стрела|Взрывной болт|Град стрел",
  "Сглаз|Зеркало хаоса|Алая буря",
  "Фазовый удар|Уплотнение|Луч разума",
  "Пулемёт|Бронепластина|Ракетный залп",
  "Взмах крыла|Пике|Краснокрыл",
  "Стальной кулак|Зимний бросок|Засада",
  "Когти пантеры|Импульс костюма|Гнев Ваканды",
  "Кнут магии|Зеркальное измерение|Кольца света",
  "Фотон|Звёздный таран|Сверхновая",
  "Укус муравья|Микродоза|Муравьиный рой",
  "Жало осы|Пыльца|Жёлтая эскадрилья",
  "Спринт|Обгон|Сверхзвук",
  "Выпад|Железная хватка|Сейсмошок",
  "Удар ладони|Двойной выпад|Десять колец",
  "Полумесяц|Лунная призма|Кара Хонсу",
  "Паутина|Паучий кульбит|Паучья сеть",
  "Прыжок Майлза|Биоразряд|Электросеть",
  "Прыжок Гвен|Второе дыхание|Барабанная дробь",
  "Когти 2099|Нырок|Неоновый след",
  "Паучья лапа|Стальной захват|Четыре лезвия",
  "Чёрная нить|Захват симбиота|Теневой шквал",
  "Щупальце|Ядовитый укус|Мы — Веном",
  "Алый шип|Заражение|Багровый дождь",
  "Белый хлыст|Антитела|Очищение",
  "Тыквобомба|Глайдер|Парад тыкв",
  "Манипулятор|Стена лап|Октоатака",
  "Искровой удар|Поле тока|Перегрузка",
  "Песчаный молот|Дюна|Песчаная буря",
  "Хвост ящера|Токсин|Рептилии",
  "Зелёный дым|Мираж|Театр иллюзий",
  "Рог|Толстая шкура|Разбег",
  "Крыло стервятника|Кокон|Налёт",
  "Копьё охотника|Дротик|Сафари",
  "Мягкая лапа|Девять жизней|Чёрная полоса",
  "Удар хвостом|Яд скорпиона|Ураган клешней",
  "Адамантий|Регенерация|Берсерк",
  "Катана|Самоисцеление|Двойной залп",
  "Оптический удар|Визор|Красный горизонт",
  "Телекинез|Пси-зеркало|Пламя Феникса",
  "Молния|Око бури|Ураган",
  "Прыжок Зверя|Сыворотка|Звериный натиск",
  "Внушение|Ментальная петля|Церебро",
  "Магнитный толчок|Полярность|Металлический град",
  "Маскировка|Чужой удар|Смена лиц",
  "Карта|Обратная ставка|Взрывная колода",
  "Касание|Похищение силы|Взлёт",
  "Стальное плечо|Закалка|Стальной дождь",
  "Телепорт|Дымная метка|Скачки",
  "Сосулька|Ледяная глыба|Метель",
  "Клыки|Бешенство|Дикая охота",
  "Плечо титана|Шлем|Неудержимый",
  "Печать веков|Вечная броня|Четыре всадника",
  "Плазма|Щит времени|Артиллерия",
  "Пси-клинок|Пси-отдача|Танец лезвий",
  "Счастливый выстрел|Везение|Цепная реакция",
  "Бластер|Реактивные ботинки|Космический микс",
  "Клинок Гаморы|Изумрудный удар|Танец мечей",
  "Кинжал|Стойкость|Гнев Разрушителя",
  "Ореховая пушка|Ремкомплект|Большая пушка",
  "Ветка|Споры|Лес корней",
  "Росток|Фотосинтез|Я есть Грут",
  "Эмпатия|Общий барьер|Волна исцеления",
  "Киберудар|Пересборка|Синий разряд",
  "Стрела яка|Свист|Красная траектория",
  "Золотой импульс|Отдача души|Космическая волна",
  "Доска|Серебряный вираж|Космический прибой",
  "Шлем Новы|Звёздный рывок|Корпус Нова",
  "Молот Кри|Суд|Приговор",
  "Кулак титана|Камень силы|Бесконечность",
  "Голод|Зеркало миров|Пожиратель планет",
  "Длинная рука|Эластичность|Пружина",
  "Силовая сфера|Невидимая стена|Сжатие",
  "Огненный шар|Вспышка|Солнечная корона",
  "Каменный кулак|Гранит|Время крушить",
  "Разряд|Латы Дума|Вторжение",
  "Дубинка|Эхолокация|Адская кухня",
  "Точный выстрел|Граната|Заградительный огонь",
  "Серебряный меч|Дневной свет|Серебряный вихрь",
  "Цепь|Адское пламя|Огненный след",
  "Ладонь дракона|Удар ци|Сила Кунь-Луня",
  "Хук|Прочная кожа|Гарлемский гром",
  "Апперкот|Силовой прыжок|Удар с высоты",
  "Сай|Парные клинки|Красный вихрь",
  "Трость|Тяжёлый костюм|Уличный разгром",
  "Искры портала|Обратный портал|Библиотека чар",
  "Кинжал обмана|Двойник|Армия иллюзий",
  "Плазменная дуга|Вибраниумный корпус|Легион дронов",
  "Выстрел Гидры|Укрытие|Тессеракт",
  "Некромеч|Печать Хель|Чёрные клинки",
  "Уголь тьмы|Портал тьмы|Тёмное измерение",
  "Коготь мутанта|Гамма-яд|Гамма-волна",
  "Хроноудар|Стазис|Война времён",
  "Поршень|Модуль Вероники|Тяжёлый залп",
  "Водяной шар|Пузырёк|Цунами",
  "Розовый клинок|Быстрое лечение|Алый салют",
];
export function skill(f, k) {
  let n = f.order[k],
    id = f.id,
    amount = Math.round(
      stats(id, f.level)[1] *
        [1, 1.65, 2.7][n] *
        (1 + 0.15 * f.rank[n]) *
        (k < n ? 1 - 0.25 * (n - k) : 1),
    );
  let effect =
    n === 1
      ? ["poison", "heal", "mirror", "strike", "shield", "shield"][cls(id)]
      : n === 2
        ? "area"
        : "strike";
  if (n === 1) {
    if ([29, 41, 42, 46, 100].includes(id)) effect = "heal";
    if ([2, 8, 49, 54, 77].includes(id)) effect = "shield";
    if ([18, 32, 55, 69, 73, 74].includes(id)) effect = "strike";
  }
  if (id === 67) effect = ["healTeam", "guardTeam", "regen"][n];
  const type =
    id === 67
      ? [0, 0, 2][n]
      : n === 1 &&
          [
            2, 4, 8, 11, 12, 15, 17, 21, 30, 36, 41, 42, 50, 55, 64, 66, 71, 77,
            81, 86, 89, 99,
          ].includes(id)
        ? 0
        : n === 2 &&
            [
              3, 4, 7, 10, 11, 18, 33, 36, 44, 47, 52, 56, 73, 74, 75, 79, 85,
              86, 87, 89, 95, 96,
            ].includes(id)
          ? 1
          : n;
  return {
    slot: n,
    title: moves[id].split("|")[n],
    cost: [25, 55, 90][k],
    type,
    amount,
    effect,
  };
}
export function team(list) {
  return {
    units: list.map((f) => ({
      ...f,
      hp: stats(f.id, f.level)[0],
      shield: 0,
      mirror: 0,
      poison: 0,
    })),
    active: 0,
    power: 0,
    wait: 30,
  };
}
export const front = (t) => t.units[t.active];
export function action(t, k) {
  if (t.freeze || t.wait || t.cast || !Number.isInteger(k)) return;
  if (k >= 3 && t.units[k - 3]?.hp && t.active !== k - 3) {
    t.active = k - 3;
    t.wait = 11;
    return;
  }
  if (k < 0 || k > 2) return;
  let m = skill(front(t), k);
  if (t.power >= m.cost) {
    t.power -= m.cost;
    const duration = [1, t.rule === 5 ? 23 : 15, 20][m.type];
    t.cast = { ...m, duration, left: duration };
  }
}
export function tick(teams) {
  // Both the server and the local simulation publish the exact impacts of this tick.
  for (const side of teams) side.events = [];
  for (const side of teams) {
    side.elapsed = (side.elapsed || 0) + 1;
    if (side.elapsed >= 1200 && side.elapsed % 20 === 0)
      for (const u of side.units)
        if (u.hp) {
          u.hp = Math.max(0, u.hp - 15);
          if (u === front(side))
            side.events.push({ kind: "damage", label: "Износ −15" });
        }
  }
  if (teams.some((t) => !front(t).hp)) {
    for (const t of teams)
      if (!front(t).hp) {
        const next = t.units.findIndex((u) => u.hp);
        if (next < 0) return 1 - teams.indexOf(t);
        t.active = next;
        t.cast = null;
        t.wait = 12;
      }
  }
  for (let t of teams) {
    let other = teams.find((x) => x !== t),
      f = front(t),
      target = front(other);
    if (t.wait) {
      t.wait--;
      continue;
    }
    if (f.poison > 0 && --f.poison % 10 === 0) {
      const loss = Math.min(f.hp - 1, 4);
      f.hp -= loss;
      t.events.push({ kind: "toxin", label: "−" + loss });
    }
    if (!t.cast) {
      t.power = Math.min(100, t.power + (t.rule === 1 ? 1.13 : 0.78));
      continue;
    }
    let m = t.cast;
    m.left--;
    if (m.left === 0) {
      t.cast = null;
      t.wait = 11;
    } else if (m.type !== 2 || m.left % 5) continue;
    t.events.push({ kind: "move", move: m, id: f.id });
    let amount = m.amount;
    if (["healTeam", "guardTeam", "regen"].includes(m.effect)) {
      for (const ally of t.units)
        if (ally.hp) {
          if (m.effect === "guardTeam")
            ally.shield = Math.max(ally.shield, Math.ceil(amount * 0.66));
          else
            ally.hp = Math.min(
              ally.maxHp ?? stats(ally.id, ally.level)[0],
              ally.hp + Math.ceil(amount / (m.effect === "regen" ? 6 : 2)),
            );
        }
    } else if (m.effect === "heal")
      f.hp = Math.min(f.maxHp ?? stats(f.id, f.level)[0], f.hp + amount);
    else if (m.effect === "shield") f.shield = amount;
    else if (m.effect === "mirror") f.mirror = 1;
    else {
      for (let victim of m.effect === "area" ? other.units : [target]) {
        if (!victim.hp) continue;
        let dmg =
          m.type === 2
            ? Math.ceil(amount / (victim === target ? 4 : 12))
            : m.effect === "area" && victim !== target
              ? Math.ceil(amount / 3)
              : amount;
        if (cls(victim.id) === (cls(f.id) + 1) % 6 && (m.type !== 2 || !m.left))
          dmg += 3;
        let crit =
          Math.random() * 100 <
          stats(f.id, f.level)[3] * (t.rule === 3 ? 2 : 1);
        if (crit) dmg = Math.round(dmg * 1.5);
        const dodge =
          t.rule !== 4 &&
          Math.random() * 100 < stats(victim.id, victim.level)[2];
        if (dodge) dmg = 0;
        const reflected = victim.mirror && dmg > 0;
        if (victim.mirror && dmg) {
          victim.mirror = 0;
          f.hp = Math.max(0, f.hp - dmg);
          t.events.push({ kind: "damage", label: "−" + dmg });
          dmg = 0;
        }
        let absorbed = Math.min(victim.shield, dmg);
        victim.shield -= absorbed;
        dmg -= absorbed;
        victim.hp = Math.max(0, victim.hp - dmg);
        if (dmg && (m.effect === "poison" || f.venom)) {
          victim.poison = 50;
          f.venom = false;
        }
        if (victim.repair && victim.hp > 0 && victim.hp <= victim.maxHp / 2) {
          victim.repair = false;
          victim.shield += 55;
          other.events.push({ kind: "block", label: "Ремонт +55" });
        }
        if (victim === target) {
          const hit = {
            kind: dodge
              ? "dodge"
              : reflected
                ? "reflect"
                : dmg
                  ? "damage"
                  : "block",
            label: dmg
              ? (crit ? "Крит! " : "") + "−" + dmg
              : dodge
                ? "Уклонение"
                : reflected
                  ? "Отражение"
                  : "Защита",
          };
          other.events.push(hit);
          if (dmg && other.cast?.type === 1) {
            other.cast = null;
            hit.label += " • Сбито!";
          }
        }
      }
    }
    for (let side of teams)
      if (!front(side).hp) {
        if (front(side).reboot) {
          const robot = front(side);
          robot.reboot = false;
          robot.hp = Math.ceil(robot.maxHp / 3);
          side.events.push({ kind: "block", label: "Перезапуск!" });
          side.cast = null;
          side.wait = 10;
          continue;
        }
        let next = side.units.findIndex((x) => x.hp);
        if (next < 0) return teams.indexOf(side) === 0 ? 1 : 0;
        side.active = next;
        if (front(side).surge) {
          side.power = 100;
          front(side).surge = false;
        }
        side.cast = null;
        side.wait = 12;
      }
  }
  return -1;
}

// Hold the same simulation frames on both clients during the camera cut.
export function roundTick(teams) {
  if (teams[0].freeze) {
    for (const side of teams) {
      side.freeze--;
      side.events = [];
    }
    return -1;
  }
  const winner = tick(teams);
  if (
    teams.some((t) =>
      t.events.some(
        (e) => e.kind === "move" && (e.move.type !== 2 || e.move.left === 15),
      ),
    )
  )
    for (const side of teams) side.freeze = 10;
  return winner;
}
