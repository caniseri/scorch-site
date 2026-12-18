const select = document.querySelector('select[name="city"]');
const rows = [...document.querySelectorAll("[data-city]")];
function restore() {
  const requested = new URL(location.href).searchParams.get("city");
  select.value = rows.some((row) => row.dataset.city === requested)
    ? requested
    : "";
  filter();
}
select.parentElement.hidden = false;
function filter() {
  let count = 0;
  for (const row of rows) {
    row.hidden = !!select.value && row.dataset.city !== select.value;
    row.open = false;
    if (!row.hidden) count++;
  }
  if (count === 1) rows.find((row) => !row.hidden).open = true;
  document.querySelector("[data-count]").textContent =
    count === 1 ? "1 course" : count + " courses";
}
select.addEventListener("change", () => {
  filter();
  const next = new URL(location.href);
  if (select.value) next.searchParams.set("city", select.value);
  else next.searchParams.delete("city");
  history.replaceState(null, "", next);
});
window.addEventListener("popstate", restore);
restore();
