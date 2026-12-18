// Render at the social card's native size with the site's own typography and campaign artwork.
// Run with PREVIEW_URL set to the local site and PLAYWRIGHT_MODULE to a local Playwright install.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const origin = new URL(process.env.PREVIEW_URL || "http://127.0.0.1:4185");
if (!["localhost", "127.0.0.1"].includes(origin.hostname))
  throw Error("Local preview required");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.goto(origin.href);
  for (const [key, image, lead, finish, eyebrow] of [
    [
      "race",
      "race-morning",
      "When did you last",
      "win a race?",
      "Run solo. Race together.",
    ],
    [
      "courses",
      "solo-morning",
      "14 mapped 5Ks.",
      "11 cities.",
      "Pick your next course.",
    ],
  ]) {
    await page.setContent(`<!DOCTYPE html><html lang="en">
   <head><link rel="stylesheet" href="/styles.css"><style>
    body{background:#090909;padding:62px 66px}
    main{position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#080808 0%,#080808d9 29%,#08080866 54%,transparent 76%),url('/assets/${image}.webp') 66% 10%/cover}
    .brand{font-size:34px;letter-spacing:0;gap:10px}
    .brand img{width:46px;height:46px;image-rendering:pixelated}
    h1{margin:118px 0 32px;font-size:68px;line-height:1.06;letter-spacing:0;color:white}
    span{color:#ff661b;font-size:84px}
    p{font-size:29px;color:white;font-weight:500}
   </style></head>
   <body><main></main><div class="brand"><img src="/assets/mark.png" alt="">CATCHFIRE</div>
   <h1>${lead}<br><span>${finish}</span></h1><p>${eyebrow}</p></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "assets/share-" + key + ".jpg",
      quality: 93,
    });
  }
} finally {
  await browser.close();
}
