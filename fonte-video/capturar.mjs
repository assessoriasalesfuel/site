// Captura o intro.html quadro a quadro num navegador sem janela (Edge/Chrome)
// e monta o vídeo com o ffmpeg.
//
// Uso:
//   node capturar.mjs                       -> gera ../assets/video-salesfuel.mp4
//   node capturar.mjs --stills 1.2,5,9.4    -> salva quadros PNG em ./quadros/ para conferência
//
// Requisitos: Node 22+, Microsoft Edge ou Google Chrome, ffmpeg no PATH.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const stillsArg = args.includes("--stills") ? args[args.indexOf("--stills") + 1] : null;
const OUT = args.includes("--out") ? args[args.indexOf("--out") + 1] : join(here, "..", "assets", "video-salesfuel.mp4");
const FPS = 30;              // 30 quadros por segundo, todos nítidos (sem mistura de quadros)
const PORT = 9333;

const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const exe = browsers.find((b) => existsSync(b));
const profile = join(tmpdir(), "salesfuel-capture-profile");
const br = spawn(exe, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--window-size=1080,1920", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--disable-gpu-vsync", "--no-first-run", "--no-default-browser-check", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 60 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === "page"); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
});
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => (await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await cdp("Page.navigate", { url: pathToFileURL(join(here, "intro.html")).href });
for (let i = 0; i < 80; i++) { if ((await evaluate("document.readyState")) === "complete") break; await sleep(150); }
await evaluate("document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(()=>{})))).then(() => { measure(); return true; })");
await sleep(500);
const DUR = await evaluate("window.DUR");

async function frameAt(t, format = "jpeg") {
  await evaluate(`render(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const shot = await cdp("Page.captureScreenshot", { format, quality: format === "jpeg" ? 96 : undefined, captureBeyondViewport: false });
  return Buffer.from(shot.data, "base64");
}

if (stillsArg) {
  const dir = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : join(here, "quadros"); mkdirSync(dir, { recursive: true });
  for (const s of stillsArg.split(",").map(Number)) {
    writeFileSync(join(dir, `q_${s.toFixed(2).padStart(5, "0")}.png`), await frameAt(s, "png"));
  }
  console.log("quadros salvos em", dir);
} else {
  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-vf", "scale=720:1280:flags=lanczos,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-profile:v", "high", "-tune", "animation",
    "-movflags", "+faststart", "-an", OUT,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const N = Math.round(DUR * FPS);
  for (let i = 0; i < N; i++) {
    const buf = await frameAt(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 120 === 0) console.log(`quadro ${i}/${N}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("vídeo salvo em", OUT);
}
ws.close(); br.kill();
process.exit(0);
