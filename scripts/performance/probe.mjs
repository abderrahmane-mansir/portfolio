import puppeteer from "puppeteer-core";
import fs from "node:fs";
const name = process.argv[2] || "audit",
  url = "http://127.0.0.1:3217/";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const mode of ["desktop", "mobile"]) {
  const b = await puppeteer.launch({
    executablePath:
      process.env.CHROME_PATH ||
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    args: ["--disable-extensions", "--no-first-run"],
    timeout: 90000,
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(75000);
    p.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 250)));
    const mobile = mode === "mobile";
    await p.setViewport(
      mobile
        ? {
            width: 412,
            height: 823,
            deviceScaleFactor: 1.75,
            isMobile: true,
            hasTouch: true,
          }
        : { width: 1366, height: 768 }
    );
    await p.emulateMediaFeatures([
      { name: "prefers-color-scheme", value: "dark" },
    ]);
    const c = await p.createCDPSession();
    if (mobile) await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await c.send("Network.enable");
    await c.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: mobile ? 150 : 40,
      downloadThroughput: mobile ? 204800 : 1280000,
      uploadThroughput: mobile ? 96000 : 640000,
    });
    await p.evaluateOnNewDocument(() => {
      const data = (window.sample = { portrait: 0, masks: 0 });
      // The main link must be readable and hit-testable, even with the intro present.
      const tick = () => {
        const a = document.querySelector('main a[href="/projects"]');
        if (a) {
          const r = a.getBoundingClientRect();
          let el = a,
            opacity = 1;
          while (el) {
            opacity *= +getComputedStyle(el).opacity;
            el = el.parentElement;
          }
          if (
            opacity >= 0.6 &&
            a.contains(document.elementFromPoint(r.x + 5, r.y + 5))
          ) {
            data.usable = performance.now();
            return;
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const orig = CanvasRenderingContext2D.prototype.getImageData;
      CanvasRenderingContext2D.prototype.getImageData = function (...a) {
        if (!this.canvas.isConnected && a[2] > 5 && a[2] < 150) data.masks++;
        return orig.apply(this, a);
      };
      // Count the real composite to the default framebuffer, excluding bloom targets.
      for (const proto of [
        WebGLRenderingContext.prototype,
        WebGL2RenderingContext.prototype,
      ]) {
        for (const method of ["drawElements", "drawArrays"]) {
          const draw = proto[method];
          proto[method] = function (...args) {
            const v = draw.apply(this, args);
            if (this.canvas.closest?.('main [role="img"]')) data.portrait++;
            if (
              !data.first &&
              this.canvas.classList?.contains("touch-none") &&
              !this.isContextLost() &&
              !this.getParameter(this.FRAMEBUFFER_BINDING)
            ) {
              data.first = performance.now();
              requestAnimationFrame(() => (data.present = performance.now()));
            }
            return v;
          };
        }
      }
      document.addEventListener(
        "click",
        (e) => {
          if (e.target.closest('a[href="/projects"]'))
            data.click = performance.now();
        },
        true
      );
    });
    await p.goto(url, { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => sample.usable);
    await wait(4400);
    await p.screenshot({ path: name + mode + "-home.png" });
    const start = await p.evaluate(() => sample.portrait);
    await wait(1300);
    const idleDraws = (await p.evaluate(() => sample.portrait)) - start;
    const nav = 'nav[aria-label="Primary"] a[href="/projects"]';
    if (mobile) await p.tap(nav);
    else {
      await p.hover(nav);
      await wait(200);
      await p.click(nav);
    }
    await p.waitForFunction(() => sample.present);
    await wait(3600);
    const data = await p.evaluate(() => ({
      ...sample,
      lights: sample.first - sample.click,
      nextFrame: sample.present - sample.click,
      marks: performance
        .getEntriesByType("mark")
        .filter((m) => m.name.startsWith("portfolio"))
        .map((m) => [m.name, m.startTime]),
    }));
    data.idleDraws = idleDraws;
    console.log(name, mode, data);
    fs.writeFileSync(name + mode + "-probe.json", JSON.stringify(data));
    await p.screenshot({ path: name + mode + "-lights.png" });
  } catch (e) {
    process.exitCode = 1;
    console.error(mode, e.message);
  } finally {
    await b.close();
  }
}
