import test from "node:test";
import assert from "node:assert/strict";
import { points, player, fresh, move, bonus } from "../src/game.js";
test("Kombinationen und Bonus", () => {
  assert.deepEqual(
    points([6, 6, 6, 6, 6]),
    [0, 0, 0, 0, 0, 30, 30, 30, 0, 0, 0, 50, 30],
  );
  assert.equal(points([1, 1, 3, 3, 3])[8], 25);
  assert.deepEqual(points([2, 3, 4, 5, 5]).slice(9, 11), [30, 0]);
  assert.deepEqual(points([2, 3, 4, 5, 6]).slice(9, 11), [30, 40]);
  assert.equal(bonus({ s: [3, 6, 9, 12, 15, 18] }), 35);
});
test("Partie mit acht Spielern, Zugrechte und Würfel halten", () => {
  const s = fresh("Gastgeber", 0);
  for (let i = 1; i < 8; i++) s.p.push(player("Gast " + i, i));
  s.phase = "game";
  for (let i = 0; i < 104; i++) {
    const id = i % 8;
    assert.ok(!move(s, (i + 1) % 8, "roll"));
    assert.ok(!move(s, id, "score", 0));
    assert.ok(move(s, id, "roll"));
    const n = s.d[0];
    move(s, id, "hold", 0);
    move(s, id, "roll");
    move(s, id, "roll");
    assert.equal(s.d[0], n);
    assert.ok(!move(s, id, "roll"));
    if (i >= 8) assert.ok(!move(s, id, "score", 0));
    assert.ok(move(s, id, "score", Math.floor(i / 8)));
  }
  assert.equal(s.phase, "end");
  assert.ok(!move(s, 0, "roll"));
});
