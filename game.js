import { canMove, generateMaze } from "./maze.js";

const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const maze = generateMaze(14, 14);
const player = { x: 0, y: 0 };
const tileWidth = 64;
const tileHeight = 32;
const wallHeight = 30;
const colors = { floor: "#596f50", alternate: "#637958", wall: "#344237", side: "#26332b" };

function project(x, y) {
  return { x: (x - y) * tileWidth / 2, y: (x + y) * tileHeight / 2 };
}

function polygon(points, color) {
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) context.lineTo(point.x, point.y);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function drawFloor(x, y, cell, offset) {
  const center = project(x + .5, y + .5);
  polygon([
    { x: center.x + offset.x, y: center.y + offset.y - tileHeight / 2 },
    { x: center.x + offset.x + tileWidth / 2, y: center.y + offset.y },
    { x: center.x + offset.x, y: center.y + offset.y + tileHeight / 2 },
    { x: center.x + offset.x - tileWidth / 2, y: center.y + offset.y }
  ], (x + y) % 2 ? colors.floor : colors.alternate);
  return cell;
}

function wallAt(x1, y1, x2, y2, offset) {
  const a = project(x1, y1);
  const b = project(x2, y2);
  return {
    depth: (a.y + b.y) / 2,
    draw() {
      polygon([
        { x: a.x + offset.x, y: a.y + offset.y },
        { x: b.x + offset.x, y: b.y + offset.y },
        { x: b.x + offset.x, y: b.y + offset.y - wallHeight },
        { x: a.x + offset.x, y: a.y + offset.y - wallHeight }
      ], colors.wall);
      context.strokeStyle = colors.side;
      context.stroke();
    }
  };
}

function drawPlayer(point) {
  context.fillStyle = "#d7ed8a";
  context.beginPath();
  context.ellipse(point.x, point.y - 8, 8, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#f4d8a0";
  context.beginPath();
  context.arc(point.x, point.y - 17, 5, 0, Math.PI * 2);
  context.fill();
}

function render() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(bounds.width * ratio) || canvas.height !== Math.round(bounds.height * ratio)) {
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);

  // La caméra garde le personnage au centre du canvas.
  const playerPoint = project(player.x + .5, player.y + .5);
  const offset = { x: bounds.width / 2 - playerPoint.x, y: bounds.height / 2 - playerPoint.y };
  const scene = [];

  for (let y = 0; y < maze.length; y++) {
    for (let x = 0; x < maze[y].length; x++) {
      const cell = drawFloor(x, y, maze[y][x], offset);
      const addWall = (side, a, b) => {
        if (cell[side]) scene.push(wallAt(...a, ...b, offset));
      };
      if (y === 0) addWall("n", [x, y], [x + 1, y]);
      if (x === 0) addWall("w", [x, y], [x, y + 1]);
      addWall("e", [x + 1, y], [x + 1, y + 1]);
      addWall("s", [x, y + 1], [x + 1, y + 1]);
    }
  }

  const hero = { depth: playerPoint.y + .5, draw: () => drawPlayer({
    x: playerPoint.x + offset.x,
    y: playerPoint.y + offset.y
  }) };
  scene.push(hero);
  scene.sort((a, b) => a.depth - b.depth);
  for (const item of scene) item.draw();
}

function move(side) {
  if (canMove(maze, player.x, player.y, side)) {
    const direction = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }[side];
    player.x += direction[0];
    player.y += direction[1];
    render();
  }
}

const keys = { ArrowUp: "n", ArrowRight: "e", ArrowDown: "s", ArrowLeft: "w" };
window.addEventListener("keydown", event => {
  if (keys[event.key]) {
    event.preventDefault();
    move(keys[event.key]);
  }
});

let repeat;
document.querySelectorAll("[data-direction]").forEach(button => {
  const stop = () => clearInterval(repeat);
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    move(button.dataset.direction);
    stop();
    repeat = setInterval(() => move(button.dataset.direction), 160);
  });
  for (const name of ["pointerup", "pointerleave", "pointercancel"]) button.addEventListener(name, stop);
});

new ResizeObserver(render).observe(canvas);
render();
