// Build the link from public constants, never from the current query string or form.
export function shareLink(button, details) {
  const status = button.nextElementSibling;
  if (!navigator.share)
    button
      .querySelector("use")
      .setAttribute("href", "/assets/icons.svg?v=first5#copy");
  button.addEventListener("click", async () => {
    const { url, title, text } = details();
    status.textContent = "";
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Link copied";
    } catch {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = url;
      status.append(link);
    }
  });
}
