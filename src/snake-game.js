export const GRID_SIZE = 16;

const DIRECTIONS = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 }
};

const OPPOSITES = {
  down: "up",
  left: "right",
  right: "left",
  up: "down"
};

export function createInitialState(gridSize = GRID_SIZE) {
  const middle = Math.floor(gridSize / 2);
  const snake = [
    { x: middle, y: middle },
    { x: middle - 1, y: middle },
    { x: middle - 2, y: middle }
  ];

  return {
    direction: "right",
    food: findFoodPosition(gridSize, snake),
    gridSize,
    isGameOver: false,
    isStarted: false,
    pendingDirection: "right",
    score: 0,
    snake
  };
}

export function setDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  const activeDirection = state.isStarted ? state.pendingDirection : state.direction;

  if (OPPOSITES[activeDirection] === nextDirection) {
    return state;
  }

  return {
    ...state,
    isStarted: true,
    pendingDirection: nextDirection
  };
}

export function stepGame(state, random = Math.random) {
  if (state.isGameOver || !state.isStarted) {
    return state;
  }

  const direction = state.pendingDirection;
  const movement = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = {
    x: head.x + movement.x,
    y: head.y + movement.y
  };

  const eatsFood = positionsEqual(nextHead, state.food);
  const nextSnake = eatsFood
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  if (isWallCollision(nextHead, state.gridSize) || isSelfCollision(nextHead, nextSnake)) {
    return {
      ...state,
      direction,
      isGameOver: true
    };
  }

  return {
    ...state,
    direction,
    food: eatsFood ? findFoodPosition(state.gridSize, nextSnake, random) : state.food,
    score: eatsFood ? state.score + 1 : state.score,
    snake: nextSnake
  };
}

export function findFoodPosition(gridSize, snake, random = Math.random) {
  const occupied = new Set(snake.map(toKey));
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const cell = { x, y };
      if (!occupied.has(toKey(cell))) {
        freeCells.push(cell);
      }
    }
  }

  if (freeCells.length === 0) {
    return snake[0];
  }

  const index = Math.floor(random() * freeCells.length);
  return freeCells[index];
}

export function positionsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isWallCollision(position, gridSize) {
  return position.x < 0 || position.y < 0 || position.x >= gridSize || position.y >= gridSize;
}

function isSelfCollision(head, snake) {
  return snake.slice(1).some((segment) => positionsEqual(segment, head));
}

function toKey(position) {
  return `${position.x},${position.y}`;
}
