import { test } from "node:test";
import assert from "node:assert/strict";
import { calls, cases, people, rounds } from "../public/story.mjs";
import { points, districts, districtAt, spawn } from "../public/city.mjs";
import { special, ids, action, tick, skill, team } from "../public/core.mjs";
import { circuit } from "../public/signal.mjs";
import {
  trainSquad,
  enemyLineup,
  localTeams,
  opponent,
  rank,
} from "../public/league.mjs";

const fresh = (id) => ({
  id,
  level: 1,
  xp: 0,
  order: [0, 1, 2],
  rank: [0, 0, 0],
});

test("all 240 addresses have independent entrances in the intended district", () => {
  assert.equal(points.length, 240);
  assert.equal(new Set(points.map((p) => [p.x, p.y].join("/"))).size, 240);
  assert.equal(people.length, 75);
  for (const pt of points) {
    const p = {};
    spawn(p, pt.index, pt.slot);
    assert.equal(districtAt(p), pt.index);
    assert.ok(pt.label);
    assert.equal(points[pt.id], pt);
    if (pt.person >= 0) assert.equal(pt.label, people[pt.person]);
  }
});
test("every branch has a valid destination and a solvable circuit", () => {
  assert.equal(calls.length, cases.length);
  for (const [i, file] of cases.entries()) {
    assert.ok(file.answers[file.answer]);
    for (const b of [0, 1]) {
      assert.ok(districts[i][calls[i][b + 2][0]]);
      const board = circuit(i, b),
        size = board.size ** 2;
      assert.ok(board.powered().size < size);
      const tiles = board.tiles();
      for (let j = 0; j < 4; j++) board.turn(0);
      assert.deepEqual(board.tiles(), tiles);
      for (let j = 0; j < size; j++) board.hint();
      assert.equal(board.powered().size, size);
    }
  }
});
test("the 100 figures have 300 playable moves", () => {
  assert.equal(ids.length, 100);
  for (const id of ids)
    for (const slot of [0, 1, 2]) {
      const f = fresh(id),
        m = skill(f, slot);
      assert.ok(m.title && m.amount > 0);
      const a = team([f]),
        b = team([fresh(1)]);
      a.power = 100;
      a.wait = 0;
      action(a, slot);
      assert.ok(a.cast);
      for (let i = 0; i < 20; i++) tick([a, b]);
      assert.equal(a.cast, null);
    }
});
test("all chapter and league matches terminate with legal rosters", () => {
  let games = 0,
    champions = [];
  for (let i = 0; i < cases.length; i++)
    for (let j = -3; j < rounds(i); j++) {
      const league = j >= 0,
        n = league ? j + 5 : j + 4,
        champion = league && i % 3 === 2 && j === rounds(i) - 1;
      const lineup = enemyLineup(i, n, champion);
      assert.equal(new Set(lineup).size, lineup.length);
      assert.ok(lineup.every((id) => ids.includes(id)));
      if (champion) champions.push(lineup.at(-1));
      const setup = {
        kind: league ? "league" : "witness",
        champion,
        lineup,
        n,
        i,
        level: rank(i, n),
        rule: league && i > 0 ? (j + i) % 7 : 0,
      };
      const sides = localTeams([1, 21, 4].map(fresh), setup),
        decide = opponent(setup);
      let winner = -1;
      for (let t = 0; t < 4000 && winner < 0; t++) {
        action(sides[0], 0);
        decide(sides);
        winner = tick(sides);
      }
      assert.ok(winner >= 0);
      games++;
    }
  assert.equal(games, 135);
  assert.deepEqual(champions, special);
});
test("catch-up XP cannot exceed level 20", () => {
  const a = fresh(21),
    b = { ...fresh(1), level: 19, xp: 99 };
  trainSquad([a, b], 14, true);
  assert.equal(a.level, 2);
  for (let i = 0; i < 200; i++) trainSquad([a, b], 14, true);
  assert.deepEqual([a.level, a.xp, b.level, b.xp], [20, 0, 20, 0]);
});
test("Doom only reboots once and the perk stays local", () => {
  const match = {
    champion: true,
    i: 14,
    level: 20,
    lineup: [80],
    kind: "league",
    rule: 4,
    perk: 1,
  };
  const sides = localTeams([fresh(1)], match);
  const [a, b] = sides;
  assert.equal(a.power, 20);
  assert.equal(team([fresh(1)]).power, 0);
  for (let j = 0; j < 2; j++) {
    b.units[0].hp = 1;
    a.power = 100;
    a.wait = 0;
    action(a, 0);
    assert.equal(tick(sides), j === 0 ? -1 : 0);
    if (j === 0) assert.equal(b.units[0].hp, Math.ceil(b.units[0].maxHp / 3));
  }
});
