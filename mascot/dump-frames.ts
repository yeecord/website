// bun mascot/dump-frames.ts <out-dir> [<earlier out-dir to compare against>]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { VIEW } from "../src/home/DinoMascot";
import { MascotPlayer } from "../src/home/mascot/player";
import { rig } from "../src/home/mascot/rig";

class Outline {
  d = "";

  moveTo(x: number, y: number) {
    this.d += `M${x} ${y}`;
  }

  lineTo(x: number, y: number) {
    this.d += `L${x} ${y}`;
  }

  bezierCurveTo(...points: number[]) {
    this.d += "C" + points.map((n) => +n.toFixed(2)).join(" ");
  }

  closePath() {
    this.d += "Z";
  }
}

// The player draws at 1:1. Each tile supplies the canvas viewport and clips at the same edges.
class Recorder extends Outline {
  canvas = { width: 0, height: 0 };
  svg = "";
  fillStyle = "";
  strokeStyle = "";
  lineWidth = 0;
  shadowColor = "";
  shadowBlur = 0;
  shadowOffsetX = 0;
  shadowOffsetY = 0;
  private static id = 0;
  private clipPath = "";

  clearRect() {
    this.svg = "";
  }

  setTransform() {}
  save() {}
  restore() {}
  fillRect() {}
  getTransform() {
    return { a: 1, b: 0, c: 0, d: 1, e: -VIEW.x, f: -VIEW.y };
  }

  beginPath() {
    this.d = "";
  }

  stroke() {
    this.svg += `<path d="${this.d}" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}" stroke-linecap="round"/>`;
  }

  ellipse(x: number, y: number, rx: number, ry: number) {
    this.svg += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${this.fillStyle}"/>`;
  }

  fill(path?: Outline) {
    if (path && !this.canvas.width) {
      const fill = String(this.fillStyle);

      this.svg += `<path d="${path.d}" fill="${fill}"/>`;
    }
  }

  createLinearGradient(x1: number, y1: number, x2: number, y2: number) {
    const id = "g" + Recorder.id++;
    const stops: string[] = [];

    return {
      addColorStop(offset: number, color: string) {
        stops.push(`<stop offset="${offset}" stop-color="${color}"/>`);
      },
      toString: () => {
        this.svg += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.join("")}</linearGradient>`;
        return `url(#${id})`;
      },
    };
  }

  clip(path: Outline) {
    this.clipPath = path.d;
  }

  // The canvas offsets the shadow by the mask width to hide the original mask.
  drawImage(mask: { width: number }) {
    const id = "f" + Recorder.id++;

    this.svg += `<filter id="${id}" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${this.shadowBlur / 2}"/>
      <feOffset dx="${this.shadowOffsetX - mask.width}" dy="${this.shadowOffsetY}" result="blur"/>
      <feComposite in="SourceAlpha" in2="blur" operator="out" result="edge"/>
      <feFlood flood-color="${this.shadowColor}"/>
      <feComposite in2="edge" operator="in"/>
    </filter><path d="${this.clipPath}" filter="url(#${id})"/>`;
  }
}

Object.assign(globalThis, {
  window: { devicePixelRatio: 1 },
  Path2D: Outline,
  document: { createElement: () => ({ getContext: () => new Recorder() }) },
});

const poses = {
  idle: [
    0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 240, 244, 249,
  ],
  happy: [0, 3, 6, 10, 13, 16, 20, 24, 28, 32, 38, 43, 48, 58, 70, 82],
  stretch: [0, 3, 5, 8, 12, 18, 24, 30, 44, 56, 76, 96, 110, 130, 150, 162],
  run: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 48],
  jump: [0, 1, 2, 3, 4, 5, 8, 12, 16, 20, 24, 25, 26, 28, 30, 36],
  duck: [0, 1, 2, 3, 4, 5, 6, 9, 12, 15, 18, 21, 24, 26, 28, 30],
  dead: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 25, 27, 29, 31, 34],
};

const width = VIEW.width * 2,
  height = (VIEW.height + 60) * 2;
const [output = "out", before] = process.argv.slice(2);
const compare = join(output, "../compare");
const highlights: Record<string, number[]> = {
  idle: [0, 90],
  happy: [6, 16],
  stretch: [12, 44],
  run: [6, 18],
  jump: [8, 20],
  duck: [2, 12, 26],
  dead: [5, 18, 29],
};
const keyframes: string[] = [];

function tile(index: number, name: string, frame: number, svg: string) {
  const x = (index % 4) * VIEW.width,
    y = Math.floor(index / 4) * (VIEW.height + 60);

  return `<g transform="translate(${x} ${y})">
    <text x="16" y="36" font-size="24" font-family="monospace" fill="#354356">${name} · ${frame}f</text>
    <svg y="48" width="${VIEW.width}" height="${VIEW.height}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}" overflow="hidden">
      <rect x="${VIEW.x}" y="${rig.rig.y}" width="${VIEW.width}" height="2" fill="#bec6d3"/>${svg}
    </svg></g>`;
}

function render(file: string, content: string, h = height) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${h}">
    <rect width="100%" height="100%" fill="#f6f7fa"/>${content}</svg>`;

  execFileSync("rsvg-convert", ["-o", file], { input: svg });
}

function sheet(file: string, tiles: string[]) {
  render(join(output, file), `<g transform="scale(.5)">${tiles.join("")}</g>`);
  if (before) {
    mkdirSync(compare, { recursive: true });
    const rows = [before, output].map((dir, i) => {
      const png = readFileSync(join(dir, file)).toString("base64");
      const y = i * (height + 40);

      return `<text x="8" y="${y + 28}" font-family="sans-serif" font-size="20">${i ? "After" : "Before"}</text>
        <image y="${y + 40}" width="${width}" height="${height}" xlink:href="data:image/png;base64,${png}"/>`;
    });

    render(join(compare, file), rows.join(""), (height + 40) * 2);
  }
}

mkdirSync(output, { recursive: true });
for (const [name, frames] of Object.entries(poses)) {
  const ctx = new Recorder();
  const canvas = Object.assign(new EventTarget(), {
    clientWidth: VIEW.width,
    clientHeight: VIEW.height,
    getContext: () => ctx,
  });
  const player: MascotPlayer = Reflect.construct(MascotPlayer, [
    canvas,
    rig,
    VIEW,
  ]);
  const tiles: string[] = [];

  if (["jump", "duck", "dead"].includes(name)) {
    player.setRunning(true);
    for (let i = 0; i < 10; i++) {
      player["step"](1 / 60);
    }
  }

  if (name === "happy" || name === "stretch") {
    player.fire(name);
  } else if (name === "dead") {
    player.setFace("dead");
    player.setRunning(false);
  } else if (name === "jump") {
    player.setAirborne(true);
  } else if (name === "duck") {
    player.setDucking(true);
  } else if (name === "run") {
    player.setRunning(true);
  }

  for (let frame = 0; frame <= Math.max(...frames); frame++) {
    if (frame === 24 && ["jump", "duck", "dead"].includes(name)) {
      player.setAirborne(false);
      player.setDucking(false);
      player.setFace("normal");
    }
    if (name === "run" && frame === 39) {
      player.setRunning(false);
    }

    player["step"](frame ? 1 / 60 : 0);

    if (frames.includes(frame)) {
      tiles.push(tile(tiles.length, name, frame, ctx.svg));
      if (highlights[name].includes(frame)) {
        keyframes.push(tile(keyframes.length, name, frame, ctx.svg));
      }
    }
  }

  sheet(name + ".png", tiles);
}

sheet("keyframes.png", keyframes);
