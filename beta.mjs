import { shareLink } from "./share.mjs";
import { campaign, requestFields, requestInvite } from "./beta-request.mjs?v=1";

const production = [
  "https://catchfire.run",
  "https://www.catchfire.run",
].includes(location.origin);
const preview = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
const access = document.querySelector("[data-beta-intake]");
if (access && (preview || production)) {
  const form = access.querySelector("form");
  const received = access.querySelector("[data-received]");
  const controls = form.querySelector("fieldset");
  const submit = form.querySelector("button[type=submit]");
  const title = submit.querySelector("span");
  const error = form.querySelector('[role="alert"]');
  const email = form.elements.email;
  const clear = () => {
    email.removeAttribute("aria-invalid");
    error.textContent = "";
  };
  const link = campaign(location.search);
  const extra = form.querySelector("details");
  extra.hidden = !!link.link_video;
  form.querySelector("[data-source]").hidden = !!link.link_source;
  if (link.link_source)
    extra.querySelector("summary").textContent =
      "Which film brought you here? (optional)";
  let flight = null;
  const idle = () => {
    flight = null;
    controls.disabled = false;
    submit.disabled = false;
    title.textContent = "Request a free invite";
    submit.setAttribute("aria-label", title.textContent);
    form.removeAttribute("aria-busy");
  };
  form.addEventListener("input", clear);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (flight || form.hidden) return;
    clear();
    const data = requestFields(new FormData(form), link);
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      data.email.split("@")[0].length > 64
    ) {
      error.textContent = "Enter a complete email address.";
      email.setAttribute("aria-invalid", "true");
      email.focus();
      return;
    }
    if (!production) {
      error.textContent = "Local preview only. No request was sent.";
      return;
    }
    const controller = new AbortController();
    flight = controller;
    const timer = setTimeout(() => controller.abort(), 12000);
    controls.disabled = true;
    submit.disabled = true;
    title.textContent = "Sending…";
    submit.setAttribute("aria-label", title.textContent);
    form.setAttribute("aria-busy", "true");
    let result;
    try {
      result = await requestInvite(data, controller.signal);
    } catch {
      result = "unavailable";
    } finally {
      clearTimeout(timer);
    }
    if (flight !== controller) return;
    idle();
    if (result !== "received") {
      error.textContent =
        result === "busy"
          ? "Too many requests. Try again in a minute or use email below."
          : result === "invalid"
            ? "Check your email address and phone choice, then try again."
            : "We couldn’t confirm your request. Retry or use email below.";
      error.focus();
      return;
    }
    form.reset();
    form.hidden = true;
    received.hidden = false;
    received.focus();
  });
  access.querySelector("[data-edit]").addEventListener("click", () => {
    received.hidden = true;
    form.hidden = false;
    extra.open = false;
    form.querySelector("input[type=radio]").focus();
  });
  addEventListener("pagehide", () => {
    flight?.abort();
    idle();
    form.reset();
    clear();
    extra.open = false;
    received.hidden = true;
    form.hidden = false;
  });
  shareLink(access.querySelector("[data-share]"), () => ({
    url: "https://catchfire.run/#beta",
    title: "Catchfire",
    text: "Want to race a 5K together? Join the Catchfire beta.",
  }));
  document.querySelector("[data-email]").hidden = true;
  access.querySelector("[data-preview]").hidden = production;
  access.hidden = false;
}
