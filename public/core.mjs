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
export const stats = (id, l = 1) => [
  95 + (id % 7) * 4 + 6 * l + (cls(id) == 5 ? 32 : 0),
  16 + (id % 6) + l,
  4 + ((id * 7) % 12),
  6 + ((id * 11) % 16),
];
const moves = [
  "Когти|Оскал|Ядовитый след",
  "Прыжок|Обаяние|Звёздный дождь",
  "Искра|Отражение|Астральная волна",
  "Рывок|Контрудар|Вихрь",
  "Импульс|Барьер|Лазер",
  "Кулак|Броня|Обвал",
];
const custom = {
  1: "Репульсор|Энергокупол|Унилуч",
  21: "Паутина|Чутьё|Паучья сеть",
  4: "Крушение|Ярость|Землетрясение",
  42: "Катана|Регенерация|Двойной залп",
  80: "Разряд|Латы Дума|Вторжение",
  2: "Бросок щита|Блок|Звёздная серия",
  3: "Мьёльнир|Гром|Гроза",
};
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
  if (id === 42 && n === 1) effect = "heal";
  return {
    title: (custom[id] || moves[cls(id)]).split("|")[n],
    cost: [25, 55, 90][k],
    type: n,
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
  if (t.wait || t.cast || !Number.isInteger(k)) return;
  if (k >= 3 && t.units[k - 3]?.hp && t.active !== k - 3) {
    t.active = k - 3;
    t.wait = 7;
    return;
  }
  if (k < 0 || k > 2) return;
  let m = skill(front(t), k);
  if (t.power >= m.cost) {
    t.power -= m.cost;
    t.cast = { ...m, left: [1, 15, 20][m.type] };
  }
}
export function tick(teams) {
  for (let t of teams) {
    let other = teams.find((x) => x !== t),
      f = front(t),
      target = front(other);
    if (t.wait) {
      t.wait--;
      continue;
    }
    if (f.poison > 0 && --f.poison % 10 === 0) f.hp = Math.max(1, f.hp - 4);
    if (!t.cast) {
      t.power = Math.min(100, t.power + 1.65);
      continue;
    }
    let m = t.cast;
    m.left--;
    if (m.left === 0) {
      t.cast = null;
      t.wait = 6;
    } else if (m.type !== 2 || m.left % 5) continue;
    let amount = m.amount;
    if (m.effect === "heal")
      f.hp = Math.min(stats(f.id, f.level)[0], f.hp + amount);
    else if (m.effect === "shield") f.shield = amount;
    else if (m.effect === "mirror") f.mirror = 1;
    else {
      for (let victim of m.type === 2 ? other.units : [target]) {
        if (!victim.hp) continue;
        let dmg =
          m.type === 2
            ? Math.ceil(amount / (victim === target ? 4 : 12))
            : amount;
        if (cls(victim.id) === (cls(f.id) + 1) % 6 && (!m.type || !m.left))
          dmg += 3;
        let crit = Math.random() * 100 < stats(f.id)[3];
        if (crit) dmg = Math.round(dmg * 1.5);
        if (Math.random() * 100 < stats(victim.id)[2]) dmg = 0;
        if (victim.mirror && dmg) {
          victim.mirror = 0;
          f.hp = Math.max(0, f.hp - dmg);
          dmg = 0;
        }
        let absorbed = Math.min(victim.shield, dmg);
        victim.shield -= absorbed;
        dmg -= absorbed;
        victim.hp = Math.max(0, victim.hp - dmg);
        if (dmg && m.effect === "poison") victim.poison = 50;
        if (victim === target) {
          other.hit = {
            at: (other.hit?.at || 0) + 1,
            label: dmg ? (crit ? "Крит! " : "") + "−" + dmg : "Защита",
          };
          if (dmg && other.cast?.type === 1) {
            other.cast = null;
            other.hit.label += " • Сбито!";
          }
        }
      }
    }
    for (let side of teams)
      if (!front(side).hp) {
        let next = side.units.findIndex((x) => x.hp);
        if (next < 0) return teams.indexOf(side) === 0 ? 1 : 0;
        side.active = next;
        side.cast = null;
        side.wait = 12;
      }
  }
  return -1;
}
