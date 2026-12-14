// Run against a Vite preview or public Pages URL in an isolated Chrome context.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
const base = process.argv[2] || "http://localhost:4174/skillswap-studio/";
const out = process.argv[3] || "art/build/qa";
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const errors = [];
let p;
async function context(width = 1440, height = 880, reduce = false) {
  p = await b.newPage({
    viewport: { width, height },
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("response", (r) => {
    if (!r.url().startsWith(base) || r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
}
const el = (selector) => p.locator(selector);
const click = (label) => p.getByText(label, { exact: true }).first().click();
const btn = (label) => p.getByRole("button", { name: label, exact: true }).first().click();
const nav = async (label) => {
  await el(".mast nav").getByText(label, { exact: true }).click();
  await p.waitForFunction(
    (label) => document.querySelector(".mast nav .chosen")?.textContent === label,
    label,
  );
  await p.waitForTimeout(300);
};
async function member(name) {
  await el('[aria-label^="Switch demo"]').click();
  await p.getByRole("menuitem").filter({ hasText: name }).click();
  await p.waitForSelector('[aria-label^="Switch demo"][aria-label*="' + name + '"]');
}
async function snap(name) {
  await p.waitForTimeout(450);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    name + " overflow",
  );
  await p.screenshot({ path: out + "/" + name + ".png" });
}
const state = () => p.evaluate(() => JSON.parse(localStorage.getItem("skillswap-state-v1")));
const live = async () => {
  await el(".stage").waitFor();
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForSelector("[data-renderer=live]");
  await p.waitForTimeout(1500);
};
async function open(title) {
  await el("#discover article").filter({ hasText: title }).locator(".book button").click();
  await el("[role=dialog]").waitFor();
}
const dialog = () => el("[role=dialog]");
const close = async () => {
  await p.keyboard.press("Escape");
  await dialog().waitFor({ state: "hidden" });
};
const flight = async (n) => {
  await el(".flight i").first().waitFor({ state: "attached" });
  assert.equal(await el(".flight i").count(), n);
};
async function book() {
  await open("Python Fundamentals");
  await btn("Choose a time");
  await dialog()
    .getByRole("button")
    .filter({ hasText: /60 minutes/ })
    .first()
    .click();
  await btn("Preview credits");
  await btn("Confirm · 3 credits");
  await flight(3);
  await dialog()
    .getByText(/Booking SK-/)
    .waitFor();
  assert.equal((await state()).ledger.at(-1).amount, -3);
  await click("View My Sessions");
  await el(".sessiontabs").waitFor();
  await el("article").filter({ hasText: "Python Fundamentals" }).first().waitFor();
}
const mode = process.argv[4] || "all";
try {
  if (["all", "desktop", "learner"].includes(mode)) {
    await context();
    await p.goto(base);
    await live();
    const original = await el("canvas").elementHandle();
    assert(await original.evaluate((c) => c.width > 0 && !!c.getContext("webgl2")));
    await snap("discovery");
    await p.mouse.move(1310, 500, { steps: 12 });
    await snap("motion");
    assert(!readFileSync(out + "/discovery.png").equals(readFileSync(out + "/motion.png")));
    assert.equal((await state()).currentMemberId, "noah");
    await btn("Explore Skills");
    await snap("catalogue");
    const query = p.getByPlaceholder(/Search a skill/);
    await query.fill("leo");
    await p.getByLabel("Filter category").selectOption("Music");
    await p.getByLabel("Filter difficulty").selectOption("Beginner");
    await p.getByLabel("Sort offers").selectOption("cost-asc");
    await p.waitForTimeout(450);
    assert.equal(await el("#discover article").count(), 1);
    assert.match(await el("#discover article").innerText(), /Acoustic Guitar/);
    await p.getByLabel("Filter difficulty").selectOption("All");
    await p.getByLabel("Sort offers").selectOption("cost-desc");
    await p.waitForTimeout(400);
    assert.match(await el("#discover article").first().innerText(), /Music Production/);
    await btn("Clear all filters");
    await open("Digital Illustration");
    assert(await dialog().getByRole("button", { name: "Choose a time" }).isDisabled());
    await close();
    await query.fill("Python");
    await el("#discover .save").first().click();
    await book();
    await snap("sessions");
    await btn("Calendar");
    await el('button[aria-label*=" sessions"]').first().click();
    await snap("calendar");
    await nav("Wallet");
    await live();
    await snap("wallet");
    const pos = await el(".turn").boundingBox();
    await p.mouse.move(pos.x + pos.width / 2, pos.y + pos.height / 2);
    await p.mouse.down();
    await p.mouse.move(pos.x + pos.width / 2 - 115, pos.y + pos.height / 2, { steps: 10 });
    await p.mouse.up();
    await snap("turn");
    assert(!readFileSync(out + "/wallet.png").equals(readFileSync(out + "/turn.png")));
    assert(await original.evaluate((c) => c === document.querySelector("canvas")));
    await btn("View activity");
    const download = p.waitForEvent("download");
    await btn("Export CSV");
    assert.match(readFileSync(await (await download).path(), "utf8"), /Python Fundamentals/);
    assert.equal(await el(".wallet").getAttribute("aria-label"), "7 credits. Open wallet");
    await p.reload();
    await live();
    assert.match(p.url(), /#\/wallet/);
    assert.equal((await state()).ledger.at(-1).amount, -3);
    await nav("My Sessions");
    await btn("Cancel session");
    await btn("Confirm cancellation");
    await flight(3);
    assert.equal((await state()).ledger.at(-1).amount, 3);
    console.log(
      "PASS filters, fully booked, purchase, calendar, persistent canvas, wallet drag, CSV, reload, full refund",
    );
    await p.close();
    assert.deepEqual(errors, []);
  }
  if (["all", "desktop", "mentor"].includes(mode)) {
    await context();
    await p.goto(base + "#/sessions");
    await live();
    await member("Zoya Rahman");
    await btn("Cancel session");
    await btn("Confirm cancellation");
    await flight(1);
    assert.equal((await state()).ledger.at(-1).amount, 1);
    await nav("Mentor Desk");
    await live();
    await snap("mentor");
    await btn("Complete & earn");
    await flight(2);
    assert.equal((await state()).ledger.at(-1).amount, 2);
    await member("Arjun Mehta");
    await nav("My Sessions");
    await el(".sessiontabs button").filter({ hasText: "Completed" }).click();
    await el("article").filter({ hasText: "Figma Essentials" }).getByText("Rate session").click();
    await p.getByLabel("5 stars", { exact: true }).click();
    await btn("Submit 5-star rating");
    await btn("Done");
    assert.equal((await state()).ratings.at(-1).value, 5);
    await nav("Mentor Desk");
    await btn("Create a skill offer");
    await p.getByLabel("Skill title").fill("Studio Mathematics");
    await btn("Remove time slot 1");
    await btn("Publish skill offer");
    await dialog()
      .getByText(/Add at least one/)
      .waitFor();
    await btn("Add another slot");
    await btn("Add another slot");
    await btn("Publish skill offer");
    await btn("Back to Mentor Desk");
    await nav("Marketplace");
    await open("Studio Mathematics");
    assert(await dialog().getByRole("button", { name: "Choose a time" }).isDisabled());
    await close();
    await btn("Use dark theme");
    const snapshot = await state();
    await p.reload();
    await live();
    assert.deepEqual(await state(), snapshot);
    assert.equal(snapshot.offers[0].slots.length, 2);
    await snap("dark");
    p.once("dialog", (d) => d.accept());
    await el('[aria-label^="Switch demo"]').click();
    await click("Reset demo data");
    await p.waitForSelector('[aria-label*="Current member Noah"]');
    assert.equal((await state()).offers.length, 20);
    console.log(
      "PASS switching, partial refund, completion, rating, offer validation and publishing, own offer, persistence and reset",
    );
    await p.close();
    assert.deepEqual(errors, []);
  }
  if (mode === "all" || mode === "mobile") {
    await context(375, 812, true);
    await p.goto(base);
    await live();
    await snap("mobile");
    const still = await el("canvas").screenshot();
    await p.mouse.move(20, 45);
    await p.waitForTimeout(300);
    assert(still.equals(await el("canvas").screenshot()), "reduced motion moved");
    await btn("Explore Skills");
    await snap("mobile-market");
    await book();
    await snap("mobile-sessions");
    await nav("Mentor Desk");
    await btn("Create a skill offer");
    await snap("mobile-form");
    assert(await dialog().evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    await close();
    await nav("Wallet");
    await snap("mobile-wallet");
    const a = await el("canvas").screenshot();
    await el(".turn").press("ArrowLeft");
    await p.waitForTimeout(220);
    assert(!a.equals(await el("canvas").screenshot()), "manual rotation failed");
    for (const [w, h] of [
      [768, 1024],
      [1024, 768],
      [1920, 1000],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await nav("Marketplace");
      await snap("width-" + w);
    }
    for (const path of ["sessions", "mentor", "wallet"]) {
      await p.goto(base + "#/" + path);
      await p.reload();
      await live();
      assert(p.url().endsWith("#/" + path));
      assert.equal((await state()).ledger.at(-1).amount, -3);
    }
    console.log(
      "PASS portrait booking, reduced motion, manual rotation, viewport sizes, direct links",
    );
    await p.close();
    assert.deepEqual(errors, []);
  }
  if (mode === "all" || mode === "fallback") {
    await context(375, 812);
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return id.includes("webgl") ? null : get.call(this, id, ...args);
      };
    });
    await p.goto(base);
    await p.waitForSelector("[data-renderer=failed]");
    await snap("fallback");
    assert(await el("picture img").evaluate((i) => i.naturalWidth > 0));
    await btn("Explore Skills");
    await book();
    await nav("Wallet");
    await snap("fallback-wallet");
    assert.equal((await state()).ledger.at(-1).amount, -3);
    assert.deepEqual(errors, []);
    console.log("PASS WebGL-disabled booking, loaded fallback and all network paths", base);
  }
} catch (e) {
  console.log(p?.url(), errors);
  if (p && !p.isClosed()) await p.screenshot({ path: out + "/error.png" });
  throw e;
} finally {
  await b.close();
}
