import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import puppeteer from "puppeteer-core";
import fs from "node:fs";
// Use a unique prefix per build. Completed runs can be resumed.
const [phase = "audit", count = "3"] = process.argv.slice(2);
const url = "http://127.0.0.1:3217/";
for (let i = 1; i <= +count; i++)
  for (const mode of ["mobile", "desktop"]) {
    if (
      fs.existsSync(phase + mode + i + ".json") &&
      !JSON.parse(fs.readFileSync(phase + mode + i + ".json")).runtimeError
    )
      continue;
    const b = await puppeteer.launch({
      executablePath:
        process.env.CHROME_PATH ||
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      args: ["--disable-extensions", "--no-first-run"],
    });
    try {
      const name = phase + mode + i;
      const { lhr, artifacts } = await lighthouse(
        url,
        { port: +new URL(b.wsEndpoint()).port, output: "json" },
        mode === "desktop" ? desktop : undefined
      );
      fs.writeFileSync(name + ".json", JSON.stringify(lhr));
      fs.writeFileSync(name + ".trace", JSON.stringify(artifacts.Trace || {}));
      console.log(
        name,
        Object.values(lhr.categories).map((x) => x.score),
        [
          "first-contentful-paint",
          "largest-contentful-paint",
          "total-blocking-time",
          "speed-index",
          "cumulative-layout-shift",
          "total-byte-weight",
          "mainthread-work-breakdown",
          "bootup-time",
        ].map((k) => lhr.audits[k]?.numericValue),
        lhr.runtimeError
      );
    } finally {
      await b.close();
    }
  }
