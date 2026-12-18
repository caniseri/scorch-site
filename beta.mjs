import { shareLink } from "./share.mjs";

const access = document.querySelector(".access");
// Local usability review only. The public site keeps its email fallback until
// privacy review and a deployed, tested intake service have both cleared.
if (["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)) {
  const form = access.querySelector("form");
  const received = access.querySelector("[data-received]");
  const email = form.elements.email;
  const error = access.querySelector("#email-error");
  const clear = () => {
    email.removeAttribute("aria-invalid");
    error.textContent = "";
  };
  email.addEventListener("input", clear);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim()) ||
      email.value.split("@")[0].length > 64
    ) {
      error.textContent = "Enter a complete email address.";
      email.setAttribute("aria-invalid", "true");
      email.focus();
      return;
    }
    const channel =
      form.elements.platform.value === "ios" ? "TestFlight" : "Google Play";
    received.querySelector("[data-next]").textContent =
      "In the live signup, the next step would be an email with " +
      channel +
      " instructions. No request was sent.";
    form.reset();
    form.hidden = true;
    received.hidden = false;
    received.focus();
  });
  function reset() {
    form.reset();
    clear();
    form.hidden = false;
    received.hidden = true;
  }
  access.querySelector("[data-edit]").addEventListener("click", () => {
    reset();
    form.querySelector("input").focus();
  });
  addEventListener("pagehide", reset);
  shareLink(access.querySelector("[data-share]"), () => ({
    url: "https://catchfire.run/#beta",
    title: "Catchfire",
    text: "Want to race a 5K together? Join the Catchfire beta.",
  }));
  document.querySelector("[data-email]").hidden = true;
  access.hidden = false;
}
