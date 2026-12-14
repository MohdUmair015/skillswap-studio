import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const dir = "art/build/recording";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const viewport = { width: 1280, height: 800 };
  const p = await browser.newPage({ viewport, recordVideo: { dir, size: viewport } });
  const video = p.video();
  await p.goto(process.argv[2] || "http://localhost:4174/skillswap-studio/");
  await p.waitForSelector("[data-renderer=live]");
  await p.waitForTimeout(1500);
  await p.mouse.move(780, 435, { steps: 32 });
  await p.mouse.move(1160, 610, { steps: 22 });
  await p.waitForTimeout(500);
  for (const title of ["Wallet", "My Sessions", "Mentor Desk", "Marketplace"]) {
    await p.locator(".mast nav").getByText(title, { exact: true }).click();
    await p.waitForTimeout(1750);
    if (title === "Wallet") {
      const pos = await p.locator(".turn").boundingBox();
      const x = pos.x + pos.width * 0.55,
        y = pos.y + pos.height * 0.5;
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x - 350, y + 12, { steps: 62 });
      await p.mouse.up();
      await p.waitForTimeout(1200);
    }
  }
  await p.close();
  await video.saveAs("art/build/SkillSwap-tour.webm");
} finally {
  await browser.close();
}
