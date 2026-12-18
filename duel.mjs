import { read5K, matchup, startClock, position } from "./matchup.mjs";
import { durationLabel, createPlayback } from "./race-demo-model.mjs";

const duel = document.querySelector(".duel");
const get = (selector) => duel.querySelector(selector);
const inputs = [...duel.querySelectorAll(".entry input")];
const modes = duel.querySelectorAll("[data-start]");
const starts = duel.querySelectorAll("[data-start-time]");
const lanes = duel.querySelectorAll(".duel-lane");
const change = get("#improvement");
const play = get("[data-run]");
const seek = get("[data-seek]");
const finish = get("[data-finish]");
const hint = get("#time-hint");
const example = hint.textContent;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let fair = true;
let race;
let elapsed = 0;

function button(active) {
  const done = race && elapsed >= race.end;
  const label = active
    ? "Pause"
    : done
      ? "Replay"
      : elapsed
        ? "Resume"
        : "Start race";
  play.querySelector("span").textContent = label;
  play.setAttribute("aria-label", label);
  const name = active ? "pause" : done ? "rotate-ccw" : "play";
  play
    .querySelector("use")
    .setAttribute("href", "/assets/icons.svg?v=first5#" + name);
}

function render(seconds) {
  elapsed = Math.min(seconds, race.end);
  const done = elapsed >= race.end;
  const call = done ? race.result : race.headStart;
  if (get("[data-call]").textContent !== call)
    get("[data-call]").textContent = call;
  get("[data-elapsed]").textContent = durationLabel(Math.floor(elapsed));
  seek.value = Math.floor(elapsed);
  seek.setAttribute(
    "aria-valuetext",
    get("[data-elapsed]").textContent + " since first start",
  );
  race.runners.forEach((runner, i) => {
    const lane = lanes[i];
    const pct = position(runner, elapsed);
    const status =
      elapsed < runner.start
        ? "In " + durationLabel(Math.ceil(runner.start - elapsed))
        : pct === 1
          ? durationLabel(runner.time)
          : (pct * 5).toFixed(2) + " km";
    lane.querySelector("[data-stat]").textContent = status;
    lane.classList.toggle("in-stride", elapsed >= runner.start && pct < 1);
    lane.style.setProperty("--distance", pct * 100 + "%");
  });
}
const playback = createPlayback({
  requestFrame: (callback) => requestAnimationFrame(callback),
  cancelFrame: (id) => cancelAnimationFrame(id),
  step(ms) {
    // Slow the last stretch down to make even a close finish legible.
    const delta = Math.min(100, ms) / 1000;
    const gap = race.first - elapsed;
    const rate =
      gap > 45 ? race.first / 9 : gap > -30 ? 20 : (race.end - race.first) / 3;
    render(elapsed + delta * rate);
    return elapsed >= race.end;
  },
  onState(active) {
    duel.classList.toggle("playing", active);
    button(active);
  },
});
function reset() {
  playback.pause();
  const times = inputs.map((input) => read5K(input.value));
  elapsed = 0;
  button(false);
  const valid = !times.includes(null);
  const seconds = Number(change.value);
  const description = seconds
    ? Math.abs(seconds) + "s " + (seconds > 0 ? "faster" : "slower")
    : "On pace";
  change.setAttribute("aria-valuetext", description);
  get("[data-change]").textContent = description;
  inputs.forEach((input, i) =>
    input.setAttribute("aria-invalid", String(!times[i])),
  );
  hint.textContent = valid
    ? example
    : "Enter 10:00 to 60:00, e.g. 25:30 or 2530.";
  for (const control of [play, seek, finish, change]) control.disabled = !valid;
  get(".field").classList.toggle("invalid", !valid);
  if (!valid) {
    get("[data-call]").textContent = "Check your 5K times.";
    get("[data-elapsed]").textContent = "";
    seek.value = 0;
    starts.forEach((el) => (el.textContent = ""));
    return;
  }
  race = matchup(...times, seconds, fair);
  starts.forEach(
    (el, i) => (el.textContent = startClock(race.runners[i].start)),
  );
  seek.max = race.end;
  render(0);
}

for (const input of inputs) {
  input.addEventListener("focus", () => input.select());
  input.addEventListener("input", reset);
  input.addEventListener("blur", () => {
    const time = read5K(input.value);
    if (time) input.value = durationLabel(time);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") input.blur();
  });
}
for (const mode of modes)
  mode.addEventListener("click", () => {
    fair = mode.dataset.start === "fair";
    modes.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === mode)),
    );
    get("[data-rule]").textContent = fair
      ? "Slower runners get a head start. First across the line wins."
      : "Both runners start together. First across the line wins.";
    reset();
  });
change.addEventListener("input", reset);
play.addEventListener("click", () => {
  if (playback.playing) return playback.pause();
  const group = get(".group-replay");
  if (group.open) group.open = false;
  if (elapsed >= race.end) render(0);
  if (reduced.matches) {
    render(race.end);
    button(false);
  } else playback.play();
});
function jump(seconds) {
  playback.pause();
  render(seconds);
  button(false);
}
seek.addEventListener("input", () => jump(Number(seek.value)));
finish.addEventListener("click", () => jump(race.end));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) playback.pause();
});
reduced.addEventListener("change", () => playback.pause());
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) playback.pause();
}).observe(get(".field"));
get(".group-replay").addEventListener("toggle", (event) => {
  if (event.target.open) playback.pause();
});
get(".match").hidden = false;
get(".choice").hidden = false;
reset();
