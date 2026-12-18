import { shareLink } from "../share.mjs";
import { labels, nearestCity, outline } from "./atlas.mjs";

const select = document.querySelector('select[name="city"]');
const rows = [...document.querySelectorAll("[data-city]")];
const map = document.querySelector(".atlas");
const near = document.querySelector("[data-near]");
const status = document.querySelector("#city-message");
const count = document.querySelector("[data-count]");
const cityNames = [...new Set(rows.map((row) => row.dataset.city))];
let selected = "";
let request = 0;
let features;

function locationFor(city, course) {
  const url = new URL("/pilot-routes/", location.origin);
  if (city) url.searchParams.set("city", city);
  url.hash = course || "courses";
  return url;
}

function filter(city, course = null) {
  request++;
  near.disabled = false;
  status.textContent = "";
  select.value = selected = city;
  const matches = rows.filter((row) => !city || row.dataset.city === city);
  for (const row of rows) {
    row.hidden = !matches.includes(row);
    row.open =
      !row.hidden && (course ? row.id === course : matches.length === 1);
  }
  for (const button of map.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.value === city));
  }
  count.textContent =
    matches.length +
    (matches.length === 1 ? " course" : " courses") +
    (city ? " in " + city : "");
}

function choose(city) {
  filter(city);
  const url = locationFor(city);
  if (url.href !== location.href) history.pushState(null, "", url);
}

function restore() {
  const url = new URL(location.href);
  const requested = url.searchParams.get("city");
  const row = rows.find((row) => "#" + row.id === url.hash);
  filter(
    row?.dataset.city || (cityNames.includes(requested) ? requested : ""),
    row?.id,
  );
  if (row) row.scrollIntoView({ behavior: "instant" });
}

select.parentElement.hidden = false;
select.addEventListener("change", () => choose(select.value));
for (const row of rows) {
  // Only a deliberately shared link targets a specific course. Opening a row
  // should not leave a stale deep link or encode an inferred city.
  row.addEventListener("toggle", () => {
    if (!row.open && location.hash === "#" + row.id)
      history.replaceState(null, "", locationFor(selected));
  });
  const button = row.querySelector("[data-share]");
  button.hidden = false;
  shareLink(button, () => ({
    title: row.querySelector("b").textContent,
    text: "Want to run this 5K together?",
    url: locationFor(row.dataset.city, row.id).href,
  }));
}
window.addEventListener("popstate", restore);
restore();

function svg(tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

const compact = matchMedia("(max-width:1060px)");
function drawCities() {
  const connectors = map.querySelector("svg");
  connectors.replaceChildren();
  for (const city of cityNames) {
    const [lon, lat] = features.find((f) => f.properties.city === city).geometry
      .coordinates[0];
    const x = ((lon + 155) / 340) * 100,
      y = 50 + (((10 - lat) / 340) * 100 * map.clientWidth) / map.clientHeight;
    const [short, dx, dy, mx, my] = labels[city];
    const left = compact.matches ? mx : dx;
    // Keep tap targets inside the map and clear of their leaders on phones.
    const top = compact.matches
      ? Math.max((100 * 27) / map.clientHeight, my)
      : dy;
    let button = [...map.querySelectorAll("button")].find(
      (b) => b.value === city,
    );
    if (!button) {
      button = document.createElement("button");
      button.value = city;
      button.title = city;
      button.setAttribute("aria-label", city);
      button.addEventListener("click", () =>
        choose(city === selected ? "" : city),
      );
      map.append(button);
      map.append(document.createElement("i"));
    }
    const mark = button.nextElementSibling;
    mark.style.left = x + "%";
    mark.style.top = y + "%";
    button.setAttribute("aria-pressed", String(city === selected));
    button.textContent = compact.matches ? short : city;
    button.style.left = left + "%";
    button.style.top = top + "%";
    connectors.append(
      svg("line", { x1: x + "%", y1: y + "%", x2: left + "%", y2: top + "%" }),
    );
  }
}

function diagram(row, line) {
  const { points, first, last, close } = outline(line);
  const chart = svg("svg", { viewBox: "0 0 320 220", "aria-hidden": "true" });
  const path = points
    .map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1))
    .join(" ");
  chart.append(
    svg("polyline", {
      points: path,
      fill: "none",
      stroke: "#ff793c",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-width": 4,
    }),
  );
  const circle = ([cx, cy], r, stroke, fill) =>
    svg("circle", { cx, cy, r, stroke, fill, "stroke-width": 3 });
  chart.append(circle(first, 7, "#fff", "#101010"));
  chart.append(
    circle(
      close ? first : last,
      close ? 3 : 6,
      close ? "#ff793c" : "#101010",
      "#ff793c",
    ),
  );
  const figure = row.querySelector("figure");
  const caption = figure.querySelector("figcaption");
  caption.textContent = close
    ? "Start and finish close together"
    : "Start and finish";
  caption.className = close ? "together" : "separate";
  if (!close) {
    const start = document.createElement("span");
    start.textContent = "Start";
    const finish = document.createElement("span");
    finish.textContent = "Finish";
    caption.replaceChildren(start, finish);
  }
  figure.prepend(chart);
  figure.hidden = false;
  const small = svg("svg", {
    viewBox: "0 0 320 220",
    "aria-hidden": "true",
    class: "thumbnail",
  });
  small.append(
    svg("polyline", {
      points: path,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 12,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  );
  row.querySelector("summary").prepend(small);
}

near.addEventListener("click", () => {
  const ticket = ++request;
  near.disabled = true;
  status.textContent = "Looking for a course within 50 km…";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (ticket !== request) return;
      near.disabled = false;
      const city = nearestCity(features, coords.latitude, coords.longitude);
      if (city) {
        history.replaceState(null, "", locationFor(""));
        filter(city);
      }
      status.textContent = city
        ? "Nearest course city: " + city + "."
        : "No courses within 50 km. Pick any city.";
    },
    () => {
      if (ticket !== request) return;
      near.disabled = false;
      status.textContent = "Location unavailable. Choose a city instead.";
    },
    { timeout: 8000, enableHighAccuracy: false, maximumAge: 60000 },
  );
});

async function load() {
  const response = await fetch("/pilot-routes/courses.geojson", {
    credentials: "omit",
  });
  if (!response.ok) throw Error("Course data unavailable");
  features = (await response.json()).features;
  for (const row of rows) {
    const course = features.find((feature) => feature.id === row.id);
    if (course) diagram(row, course.geometry.coordinates);
  }
  map.hidden = false;
  drawCities();
  new ResizeObserver(drawCities).observe(map);
  near.hidden = !navigator.geolocation;
  const row = rows.find((r) => location.hash === "#" + r.id);
  if (row) row.scrollIntoView({ behavior: "instant" });
}
load().catch(() => {
  status.textContent =
    "Map unavailable. Meeting points and directions are listed below.";
});
