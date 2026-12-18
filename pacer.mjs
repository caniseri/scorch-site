const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const buttons = document.querySelectorAll("[data-stride]");
const rail = document.querySelector(".rail");
const spriteAreas = new Set();
let animate = !reduced.matches;
let tick;
let frame = 0;

// Each side is a projected time gap. No geolocation or race feed is used.
const gaps = [
  [6, 6],
  [5, 4],
  [7, 3],
  [8, 5],
  [7, 7],
];
function advance() {
  frame = (frame + 1) % gaps.length;
  rail.querySelectorAll("[data-gap]").forEach((label, i) => {
    const gap = gaps[frame][i];
    label.textContent = gap;
    label.closest(".rail-runner").style.left =
      (i ? 1 : -1) * (16 + gap * 2.6) + 50 + "%";
  });
}
function syncMotion() {
  const running = animate && !document.hidden && spriteAreas.size > 0;
  // Freeze a pass in progress, too, not just the four stride frames.
  if (!running && document.body.hasAttribute("data-running")) {
    for (const runner of rail.querySelectorAll(".back, .front")) {
      runner.style.left =
        (parseFloat(getComputedStyle(runner).left) / rail.clientWidth) * 100 +
        "%";
    }
  }
  document.body.toggleAttribute("data-running", running);
  clearInterval(tick);
  if (running && spriteAreas.has(rail)) tick = setInterval(advance, 3400);
  for (const button of buttons) {
    button.hidden = reduced.matches;
    button.title = animate ? "Pause Pacer" : "Play Pacer";
    button.setAttribute("aria-label", button.title);
    button
      .querySelector("use")
      .setAttribute(
        "href",
        "/assets/icons.svg?v=pacer1#" + (animate ? "pause" : "play"),
      );
  }
}
for (const button of buttons)
  button.addEventListener("click", () => {
    animate = !animate;
    syncMotion();
  });
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) spriteAreas.add(entry.target);
    else spriteAreas.delete(entry.target);
  }
  syncMotion();
});
observer.observe(rail);
observer.observe(document.querySelector(".kit-preview"));
reduced.addEventListener("change", () => {
  animate = !reduced.matches;
  syncMotion();
});
document.addEventListener("visibilitychange", syncMotion);
syncMotion();

const kits = document.querySelectorAll("[data-kit]");
document.querySelector(".kits").hidden = false;
for (const choice of kits) {
  choice.addEventListener("click", () => {
    document.body.style.setProperty(
      "--look",
      Number(choice.dataset.kit) * 20 + "%",
    );
    document.querySelector("[data-colour]").textContent = choice.title;
    kits.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === choice)),
    );
  });
}

// Real, local cue samples. No preloading or autoplay, and only one voice at a time.
const voiceLine = document.querySelector(".voice-line");
const transcript = voiceLine.textContent;
let playing;
function stop() {
  if (!playing) return;
  const { audio, link } = playing;
  playing = null;
  audio.pause();
  link.classList.remove("playing");
  link
    .querySelector("use")
    .setAttribute("href", "/assets/icons.svg?v=pacer1#play");
  link.setAttribute("aria-label", "Play " + link.textContent.trim());
}
for (const link of document.querySelectorAll("[data-voice]")) {
  link.setAttribute("role", "button");
  link.setAttribute("aria-label", "Play " + link.textContent.trim());
  link.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      link.click();
    }
  });
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    const cancel = playing?.link === link;
    stop();
    if (cancel) return;
    voiceLine.textContent = transcript;
    const audio = new Audio(link.href);
    playing = { audio, link };
    audio.addEventListener(
      "ended",
      () => {
        if (playing?.audio === audio) stop();
      },
      { once: true },
    );
    link.classList.add("playing");
    link.setAttribute("aria-label", "Stop " + link.textContent.trim());
    link
      .querySelector("use")
      .setAttribute("href", "/assets/icons.svg?v=pacer1#pause");
    function failed() {
      if (playing?.audio !== audio) return;
      stop();
      voiceLine.textContent = "Couldn’t play that sample. Try again.";
    }
    audio.addEventListener("error", failed, { once: true });
    try {
      await audio.play();
    } catch {
      failed();
    }
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});

// With scripts off these remain five full steps. Enhancement keeps one screen open.
const tour = document.querySelector(".tour-steps");
const steps = [...tour.children];
function choose(selected) {
  for (const step of steps) {
    const button = step.querySelector("button");
    step.querySelector("div").hidden = step !== selected;
    button.setAttribute("aria-expanded", String(step === selected));
    button.setAttribute("aria-disabled", String(step === selected));
  }
}
for (const step of steps) {
  const heading = step.querySelector("h3");
  const button = document.createElement("button");
  button.append(...heading.childNodes);
  heading.append(button);
  button.setAttribute("aria-controls", step.querySelector("div").id);
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    choose(step);
    if (
      step.getBoundingClientRect().top <
      document.querySelector(".header").offsetHeight
    )
      step.scrollIntoView({ block: "start" });
  });
}
tour.classList.add("ready");
choose(steps[0]);
