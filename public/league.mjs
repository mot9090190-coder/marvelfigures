import { team, action, front, skill, cls, special } from "./core.mjs";

// Tournament formats never affect network duels or the practice table.
const rivals = [
  "Зелёный гоблин отравляет первым попаданием. Смени бойца, чтобы остановить действие яда.",
  "Магнето начинает матч с отражением. Сними его слабой атакой.",
  "Танос вступает в бой с полной шкалой. Побереги щит на конец матча.",
  "Альтрон восстанавливает броню после потери половины здоровья.",
  "У Дума есть запасной генератор. Первый нокаут перезапустит его броню на треть здоровья.",
];
export const tactic = (match) =>
  match.champion ? rivals[Math.floor(match.i / 3)] : "";
export function endurance(match) {
  if (match.kind === "league")
    return match.champion ? 1.8 : match.i === 0 ? 1.25 : 1.5;
  return match.kind === "witness" && match.i > 0 ? 1.2 : 1;
}
export function localTeams(players, match) {
  const sides = [
    team(players.map((f) => (match.rule === 6 ? { ...f, level: 20 } : f))),
    team(
      match.lineup.map((id) => ({
        id,
        level: match.level,
        rank: [0, 0, 0],
        order: [0, 1, 2],
      })),
    ),
  ];
  for (const side of sides) {
    side.rule = match.rule;
    for (const f of side.units) {
      f.hp = f.maxHp = Math.round(f.hp * endurance(match));
      if (match.rule === 2) f.shield = 25;
    }
  }
  if (match.perk === 0) front(sides[0]).shield += 30;
  if (match.perk === 1) sides[0].power = 20;
  if (match.coach) {
    sides[0].power = 100;
    for (const f of sides[0].units) f.shield += 45;
  }
  if (match.champion) {
    const id = special[Math.floor(match.i / 3)];
    const leader = sides[1].units.find((f) => f.id === id);
    if (id === 30) leader.venom = true;
    if (id === 48) leader.mirror = 1;
    if (id === 74) leader.surge = true;
    if (id === 92) leader.repair = true;
    if (id === 80) leader.reboot = true;
  }
  return sides;
}
export function opponent(match) {
  const style = (match.n + match.i) % 3;
  let goal = match.i > 0 ? style : 0,
    changes = 0;
  return ([human, ai]) => {
    if (ai.freeze || ai.cast || ai.wait) return;
    const target = front(human),
      fighter = front(ai);
    if (fighter.id === 67 && ai.power < 10) {
      const next = ai.units.findIndex((u) => u.hp && u.id !== 67);
      if (next >= 0) {
        action(ai, next + 3);
        return;
      }
    }
    if (
      match.i > 2 &&
      changes < 2 &&
      ai.power > 20 &&
      (cls(target.id) + 1) % 6 === cls(fighter.id)
    ) {
      const counter = ai.units.findIndex(
        (f) => f.hp && f.id !== 67 && (cls(f.id) + 1) % 6 === cls(target.id),
      );
      if (counter >= 0) {
        changes++;
        action(ai, counter + 3);
        return;
      }
    }
    const quick = skill(fighter, 0);
    if (
      target.mirror ||
      target.hp + target.shield <= quick.amount ||
      (human.cast?.type === 1 && match.i >= 4 && human.cast.left < 10)
    )
      goal = 0;
    if (goal === 1) {
      const { effect } = skill(fighter, 1);
      if (
        (effect === "heal" && fighter.hp >= fighter.maxHp * 0.85) ||
        fighter.mirror ||
        fighter.shield > 15
      )
        goal = 2;
    }
    if (ai.power < [match.i === 0 ? 36 : 30, 58, 93][goal]) return;
    action(ai, goal);
    const roll = Math.random();
    goal = roll < 0.3 ? style : roll < 0.6 ? 0 : roll < 0.79 ? 1 : 2;
  };
}

export function trainSquad(players, chapter, win) {
  const pace = Math.min(20, 1 + Math.floor(chapter * 1.32));
  const gains = [];
  for (const f of players) {
    if (f.level >= 20) continue;
    const bonus = Math.max(0, pace - f.level) * 8;
    const gain = Math.min(
      win ? 15 + bonus : 8 + Math.floor(bonus / 2),
      (20 - f.level) * 100 - f.xp,
    );
    f.xp += gain;
    while (f.xp >= 100 && f.level < 20) {
      f.xp -= 100;
      f.level++;
    }
    gains.push(gain);
  }
  if (!gains.length) return "Команда достигла 20-го уровня";
  const min = Math.min(...gains),
    max = Math.max(...gains);
  return "+" + min + (min === max ? "" : "–" + max) + " ОП";
}

const roster = [
  [21, 22, 23, 24, 25, 26],
  [5, 6, 10, 11, 19, 82],
  [30, 31, 36, 37, 38, 40],
  [34, 46, 53, 55, 65, 66],
  [41, 43, 44, 45, 50, 51],
  [48, 52, 54, 56, 57, 58],
  [13, 14, 20, 70, 71, 72],
  [61, 62, 63, 64, 67, 68],
  [69, 73, 74, 75, 78, 79],
  [1, 9, 15, 16, 32, 98],
  [39, 42, 60, 81, 87, 88],
  [8, 92, 93, 97, 11, 9],
  [2, 7, 12, 76, 77, 90],
  [3, 4, 18, 84, 91, 96],
  [80, 94, 95, 27, 28, 29],
];
export const rank = (i, n) => Math.min(20, 1 + Math.floor(i * 1.32 + n * 0.28));
export function enemyLineup(i, n, champion = false) {
  const list = roster[i],
    team = [list[n % 6], list[(n + 3) % 6], 1 + ((i * 13 + n * 17) % 100)];
  if (team.slice(0, 2).includes(team[2])) team[2] = list[(n + 1) % 6];
  if (champion) {
    const boss = special[Math.floor(i / 3)];
    return [...team.filter((id) => id !== boss).slice(0, 2), boss];
  }
  return team.slice(0, i === 0 ? Math.min(3, n + 1) : 3);
}
