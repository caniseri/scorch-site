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

export function matchup(yourSeed, friendSeed, improvement, fair) {
  const reference = Math.max(yourSeed, friendSeed);
  const runners = [yourSeed, friendSeed].map((seed, i) => {
    const start = fair ? reference - seed : 0;
    const time = i ? seed : seed - improvement;
    return { start, time, finish: start + time };
  });
  const [you, friend] = runners;
  const gap = friend.finish - you.finish;
  const lead = friend.start - you.start;
  return {
    runners,
    end: Math.max(you.finish, friend.finish),
    first: Math.min(you.finish, friend.finish),
    headStart: !lead
      ? "You start together."
      : (lead > 0 ? "You start " : "Your friend starts ") +
        durationLabel(Math.abs(lead)) +
        " earlier.",
    result:
      gap === 0
        ? "You finish together."
        : (gap > 0 ? "You win by " : "Your friend wins by ") +
          durationLabel(Math.abs(gap)) +
          ".",
  };
}

export function position(runner, seconds) {
  return Math.max(0, Math.min(1, (seconds - runner.start) / runner.time));
}
