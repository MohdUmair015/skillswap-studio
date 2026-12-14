import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
const base = process.argv[2] || "http://localhost:5174/skillswap-studio/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1600, height: 960 },
      deviceScaleFactor: mobile ? 2 : 1,
      reducedMotion: "reduce",
    });
    for (const name of ["discovery", "wallet", "mentor", "sessions"]) {
      await p.goto(base + "#/" + (name === "discovery" ? "" : name));
      await p.reload();
      await p.waitForSelector("[data-renderer=live]", { timeout: 16000 });
      await p.addStyleTag({
        content: `.mast,.stage-foot,.chapter,.turn,.scenery:after,.scenery picture{display:none!important}`,
      });
      const path = "art/build/" + name + (mobile ? "-portrait" : "") + "-live.png";
      await p.locator("canvas").screenshot({ path });
      execFileSync("cwebp", [
        "-quiet",
        "-q",
        "88",
        path,
        "-o",
        "public/atlas/" + name + (mobile ? "-portrait" : "") + ".webp",
      ]);
    }
    await p.close();
  }
} finally {
  await browser.close();
}
