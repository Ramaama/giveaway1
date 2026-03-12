import test from "node:test";
import assert from "node:assert/strict";

import { createInitialState, findFoodPosition, setDirection, stepGame } from "../src/snake-game.js";

test("moves one cell in the current direction after the game starts", () => {
  let state = createInitialState(8);
  state = setDirection(state, "right");
  state = stepGame(state, () => 0);

  assert.deepEqual(state.snake[0], { x: 5, y: 4 });
  assert.equal(state.score, 0);
});

test("grows and increments score after eating food", () => {
  let state = createInitialState(8);
  state = {
    ...state,
    food: { x: 5, y: 4 }
  };

  state = setDirection(state, "right");
  state = stepGame(state, () => 0);

  assert.equal(state.snake.length, 4);
  assert.equal(state.score, 1);
  assert.notDeepEqual(state.food, { x: 5, y: 4 });
});

test("prevents reversing into the opposite direction", () => {
  let state = createInitialState(8);
  state = setDirection(state, "left");

  assert.equal(state.pendingDirection, "right");
});

test("ends the game when hitting a wall", () => {
  let state = createInitialState(4);
  state = {
    ...state,
    isStarted: true,
    pendingDirection: "right",
    snake: [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }]
  };

  state = stepGame(state, () => 0);

  assert.equal(state.isGameOver, true);
});

test("places food on an unoccupied cell", () => {
  const food = findFoodPosition(
    2,
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 }
    ],
    () => 0
  );

  assert.deepEqual(food, { x: 1, y: 1 });
});
