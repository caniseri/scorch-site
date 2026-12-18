import { durationLabel } from "./race-demo-model.mjs";

// A 5K head start is the difference between the two 5K seed times.
// The preview uses an illustrative 8 AM first start, not a scheduled race.
export function read5K(raw) {
  const value = raw.trim();
  const parts = /^(\d{1,2})(?::?([0-5]\d))?$/.exec(value);
  if (!parts) return null;
  const seconds = Number(parts[1]) * 60 + Number(parts[2] || 0);
  return seconds >= 600 && seconds <= 3600 ? seconds : null;
}

export function startClock(offset) {
  const mm = String(Math.floor(offset / 60)).padStart(2, "0");
  const ss = offset % 60;
  return "8:" + mm + (ss ? ":" + String(ss).padStart(2, "0") : "") + " AM";
}

export function matchup(yourSeed, rivalSeed, improvement, fair) {
  const reference = Math.max(yourSeed, rivalSeed);
  const runners = [yourSeed, rivalSeed].map((seed, i) => {
    const start = fair ? reference - seed : 0;
    const time = i ? seed : seed - improvement;
    return { start, time, finish: start + time };
  });
  const [you, rival] = runners;
  const gap = rival.finish - you.finish;
  const lead = rival.start - you.start;
  return {
    runners,
    end: Math.max(you.finish, rival.finish),
    first: Math.min(you.finish, rival.finish),
    headStart: !lead
      ? "You start together."
      : (lead > 0 ? "You start " : "Your rival starts ") +
        durationLabel(Math.abs(lead)) +
        " earlier.",
    result:
      gap === 0
        ? "You finish together."
        : (gap > 0 ? "You win by " : "Your rival wins by ") +
          durationLabel(Math.abs(gap)) +
          ".",
  };
}

export function position(runner, seconds) {
  return Math.max(0, Math.min(1, (seconds - runner.start) / runner.time));
}
