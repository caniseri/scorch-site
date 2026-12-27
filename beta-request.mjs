export const endpoint =
  "https://kdmrabimbnetxhxdhwep.supabase.co/functions/v1/catchfire-beta";
const placements = { instagram: ["bio", "story"], youtube: ["channel"] };
const films = ["six_minutes", "fair_start", "the_challenge"];

// Capture only known link labels. Never forward referrers, full URLs or click IDs.
export function campaign(search) {
  const params = new URLSearchParams(search);
  const read = (name, allowed) => {
    const values = params.getAll(name);
    return values.length === 1 && allowed.includes(values[0])
      ? values[0]
      : null;
  };
  const link_source = read("utm_source", Object.keys(placements));
  return {
    link_source,
    placement: link_source ? read("utm_medium", placements[link_source]) : null,
    link_video: link_source ? read("utm_content", films) : null,
  };
}
export function requestFields(data, link) {
  return {
    email: data.get("email").trim(),
    device: data.get("platform"),
    company: data.get("company") ? "filled" : "",
    ...link,
    reported_source: link.link_source ? null : data.get("source") || null,
    reported_video: link.link_video ? null : data.get("video") || null,
  };
}
export async function requestInvite(payload, signal, send = fetch) {
  const response = await send(endpoint, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (response.status === 429) return "busy";
  if (response.status === 400) return "invalid";
  if (response.status !== 200) return "unavailable";
  const data = await response.json();
  return data?.received === true ? "received" : "unavailable";
}
