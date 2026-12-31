export const DIRECTIONS = {
  n: { x: 0, y: -1, opposite: "s" },
  e: { x: 1, y: 0, opposite: "w" },
  s: { x: 0, y: 1, opposite: "n" },
  w: { x: -1, y: 0, opposite: "e" }
};

// Creuse un labyrinthe parfait : chaque case est visitée une seule fois.
export function generateMaze(width, height, random = Math.random) {
  const maze = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({ n: true, e: true, s: true, w: true, visited: false }))
  );
  const stack = [[0, 0]];
  maze[0][0].visited = true;

  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const options = Object.entries(DIRECTIONS)
      .filter(([, d]) => maze[y + d.y]?.[x + d.x] && !maze[y + d.y][x + d.x].visited);
    if (!options.length) {
      stack.pop();
      continue;
    }

    const [side, direction] = options[Math.floor(random() * options.length)];
    const next = maze[y + direction.y][x + direction.x];
    maze[y][x][side] = false;
    next[direction.opposite] = false;
    next.visited = true;
    stack.push([x + direction.x, y + direction.y]);
  }

  for (const row of maze) for (const cell of row) delete cell.visited;
  return maze;
}

export function canMove(maze, x, y, side) {
  const direction = DIRECTIONS[side];
  const cell = maze[y]?.[x];
  return Boolean(direction && cell && !cell[side] && maze[y + direction.y]?.[x + direction.x]);
}
