// Four bits represent north, east, south and west connectors.
const step = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];
const rotate = (m) => ((m << 1) & 15) | (m >> 3);
export function circuit(chapter, branch) {
  let seed = 73 + chapter * 191 + branch * 613;
  const rnd = (k) => {
    seed = (seed * 16807) % 2147483647;
    return seed % k;
  };
  const size = chapter < 4 ? 3 : chapter < 10 ? 4 : 5;
  const solution = Array(size * size).fill(0);
  const neighbor = (i, d) => {
    const [dy, dx] = step[d],
      y = Math.floor(i / size) + dy,
      x = (i % size) + dx;
    return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x;
  };
  // A random spanning tree provides a solution even on a 5×5 board.
  const stack = [0];
  while (stack.length) {
    const i = stack.at(-1),
      opts = [0, 1, 2, 3].filter((d) => solution[neighbor(i, d)] === 0);
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const d = opts[rnd(opts.length)],
      j = neighbor(i, d);
    solution[i] |= 1 << d;
    solution[j] |= 1 << ((d + 2) % 4);
    stack.push(j);
  }
  const cells = solution.map((m) => {
    for (let i = rnd(4); i > 0; i--) m = rotate(m);
    return m;
  });
  if (cells.every((m, i) => m === solution[i])) cells[0] = rotate(cells[0]);
  function powered() {
    const seen = new Set([0]);
    for (const i of seen)
      for (let d = 0; d < 4; d++) {
        const j = neighbor(i, d);
        if (cells[i] & (1 << d) && cells[j] & (1 << ((d + 2) % 4))) seen.add(j);
      }
    return seen;
  }
  function turn(i) {
    cells[i] = rotate(cells[i]);
  }
  function hint() {
    const i = cells.findIndex((m, i) => m !== solution[i]);
    if (i >= 0) cells[i] = solution[i];
    return i;
  }
  return {
    size,
    turn,
    hint,
    powered,
    tiles: () => cells.slice(),
  };
}
