import test from "node:test";
import assert from "node:assert/strict";
import { campaign, requestFields, requestInvite } from "../beta-request.mjs";
function form() {
  return new Map(
    Object.entries({
      email: " runner@example.invalid ",
      platform: "ios",
      source: "friend",
      video: "fair_start",
      city: "avoid",
      pace: "avoid",
    }),
  );
}
test("allowlisted campaign values win, never transmit unsolicited data", () => {
  const link = campaign(
    "?utm_source=instagram&utm_medium=story&utm_content=six_minutes&fbclid=secret&email=other",
  );
  assert.deepEqual(requestFields(form(), link), {
    email: "runner@example.invalid",
    device: "ios",
    company: "",
    link_source: "instagram",
    link_video: "six_minutes",
    placement: "story",
    reported_source: null,
    reported_video: null,
  });
});
test("generic channel, untagged entry and ambiguous URLs", () => {
  const shared = requestFields(
    form(),
    campaign("?utm_source=youtube&utm_medium=channel"),
  );
  assert.equal(shared.link_video, null);
  assert.equal(shared.reported_video, "fair_start");
  assert.equal(shared.reported_source, null);
  for (const bad of [
    "",
    "?utm_content=fair_start",
    "?utm_source=instagram&utm_source=youtube",
    "?utm_source=constructor",
    "?utm_source=runner@example.invalid",
  ]) {
    const data = requestFields(form(), campaign(bad));
    assert.equal(data.link_source, null);
    assert.equal(data.link_video, null);
    assert.equal(data.reported_source, "friend");
  }
  assert.equal(
    campaign("?utm_source=instagram&utm_medium=channel").placement,
    null,
  );
  assert.equal(
    campaign("?utm_source=youtube&utm_medium=channel&utm_content=the_challenge")
      .link_video,
    "the_challenge",
  );
});
test("verify the service response before confirming a request", async () => {
  for (const [code, json, result] of [
    [200, true, "received"],
    [200, false, "unavailable"],
    [200, "true", "unavailable"],
    [503, true, "unavailable"],
    [400, false, "invalid"],
    [429, false, "busy"],
  ]) {
    const response = await requestInvite({}, undefined, async (url, init) => {
      assert.equal(init.method, "POST");
      assert.equal(init.credentials, "omit");
      assert.equal(init.referrerPolicy, "no-referrer");
      assert.equal(new URL(url).search, "");
      return Response.json({ received: json }, { status: code });
    });
    assert.equal(response, result);
  }
  await assert.rejects(
    requestInvite({}, undefined, async () => new Response("not JSON")),
  );
  await assert.rejects(
    requestInvite({}, undefined, async () => {
      throw Error("timeout");
    }),
  );
});
test("an autofilled honeypot never transmits the supplied value", () => {
  const inputs = form();
  inputs.set("company", "Sensitive company name");
  assert.equal(requestFields(inputs, campaign("")).company, "filled");
});
