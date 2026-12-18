import test from "node:test";
import assert from "node:assert/strict";
import { read5K, startClock, matchup, position } from "../matchup.mjs";

test("5K times accept minutes, mm:ss or phone keypad mmss without normalizing invalid seconds", () => {
  for (const [value, seconds] of [
    ["10", 600],
    [" 30:04 ", 1804],
    ["3015", 1815],
    ["60:00", 3600],
  ])
    assert.equal(read5K(value), seconds);
  for (const value of [
    "",
    "9:59",
    "60:01",
    "22:60",
    "22:2",
    "12.45",
    "22a",
    "-12:00",
    "119",
    "25:00:00",
  ])
    assert.equal(read5K(value), null);
});

test("the seed sets the start, not the simulated race-day time", () => {
  const race = matchup(1800, 1440, 15, true);
  assert.deepEqual(
    race.runners.map((r) => startClock(r.start)),
    ["8:00 AM", "8:06 AM"],
  );
  assert.equal(race.result, "You win by 0:15.");
  assert.equal(race.runners[0].time, 1785);
  assert.equal(position(race.runners[1], 360), 0);
  assert.equal(position(race.runners[0], 360), 360 / 1785);
  assert.equal(position(race.runners[0], race.end), 1);
  assert.equal(position(race.runners[1], race.first), 1425 / 1440);
  assert.equal(
    matchup(1800, 1440, -15, true).result,
    "Your friend wins by 0:15.",
  );
  assert.equal(
    matchup(1800, 1440, 15, false).result,
    "Your friend wins by 5:45.",
  );
});
test("reversed starts, ties and second-precision offsets", () => {
  const race = matchup(1440, 1801, 0, true);
  assert.equal(startClock(race.runners[0].start), "8:06:01 AM");
  assert.equal(race.result, "You finish together.");
  assert.equal(race.headStart, "Your friend starts 6:01 earlier.");
  assert.equal(matchup(1200, 1200, 0, true).headStart, "You start together.");
  assert.equal(matchup(3600, 600, 0, false).end, 3600);
});
