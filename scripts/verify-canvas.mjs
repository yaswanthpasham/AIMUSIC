import { chromium } from "playwright";

const viewports = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 }
];

const browser = await chromium.launch();

try {
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport });
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForSelector("canvas", { timeout: 30000 });
    await page.waitForTimeout(1200);

    const result = await page.evaluate(() => {
      const canvases = Array.from(document.querySelectorAll("canvas"));
      const samples = [
        [0.5, 0.5],
        [0.42, 0.5],
        [0.58, 0.5],
        [0.5, 0.38],
        [0.5, 0.62],
        [0.35, 0.42],
        [0.65, 0.58]
      ];

      for (const canvas of canvases) {
        const rect = canvas.getBoundingClientRect();
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");

        if (!gl) {
          continue;
        }

        const pixel = new Uint8Array(4);
        let litSamples = 0;

        for (const [sx, sy] of samples) {
          const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(canvas.width * sx)));
          const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(canvas.height * sy)));
          gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (pixel[3] > 0 && pixel[0] + pixel[1] + pixel[2] > 8) {
            litSamples += 1;
          }
        }

        return {
          ok: rect.width > 200 && rect.height > 200 && canvas.width > 200 && canvas.height > 200 && litSamples > 0,
          width: canvas.width,
          height: canvas.height,
          rect: { width: Math.round(rect.width), height: Math.round(rect.height) },
          litSamples,
          canvasCount: canvases.length
        };
      }

      return { ok: false, reason: "No WebGL canvas", canvasCount: canvases.length };
    });

    if (!result.ok) {
      throw new Error(`${viewport.name} canvas check failed: ${JSON.stringify(result)}`);
    }

    console.log(
      `${viewport.name}: canvas ${result.width}x${result.height}, rect ${result.rect.width}x${result.rect.height}, lit samples ${result.litSamples}, total canvases ${result.canvasCount}`
    );
    await page.close();
  }
} finally {
  await browser.close();
}
