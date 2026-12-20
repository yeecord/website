// Plays the mascot rig on a canvas: skins the outline each frame and runs the two state machine layers of mascot/scene.rml.
type Key = [
  frame: number,
  value: number,
  type: string,
  x1?: number,
  y1?: number,
  x2?: number,
  y2?: number,
];
type Track = { object: number; property: Property; keys: Key[] };
type Anim = { duration: number; loop: boolean; tracks: Track[] };
type Fill = {
  color: number[];
  feather?: { strength: number; x: number; y: number };
  gradient?: { from: number[]; to: number[]; stops: number[][] };
};
type Shape = {
  name: string;
  paths: { points: number[]; weights: number[][] }[];
  fills: Fill[];
};
type Bone = {
  name: string;
  parent: number;
  attachment?: number;
  x: number;
  y: number;
  length: number;
  rotation: number;
  bind: Mat;
};
export type Rig = {
  rig: { x: number; y: number };
  bones: Bone[];
  shapes: Shape[];
  animations: Record<string, Anim>;
};

type Property = "x" | "y" | "rotation" | "scaleX" | "scaleY" | "length";
type Transform = Record<Property, number>;
/** Rive's Mat2D order: x axis (a, b), y axis (c, d), translation (e, f). */
type Mat = [number, number, number, number, number, number];

const multiply = ([a, b, c, d, e, f]: Mat, [g, h, i, j, k, l]: Mat): Mat => [
  a * g + c * h,
  b * g + d * h,
  a * i + c * j,
  b * i + d * j,
  a * k + c * l + e,
  b * k + d * l + f,
];
const compose = (
  x: number,
  y: number,
  rotation: number,
  sx: number,
  sy: number,
): Mat => {
  const cos = Math.cos(rotation),
    sin = Math.sin(rotation);

  return [cos * sx, sin * sx, -sin * sy, cos * sy, x, y];
};
const invert = ([a, b, c, d, e, f]: Mat): Mat => {
  const det = a * d - b * c;

  return [
    d / det,
    -b / det,
    -c / det,
    a / det,
    (c * f - d * e) / det,
    (b * e - a * f) / det,
  ];
};
const rgba = ([r, g, b, a]: number[]) => `rgba(${r},${g},${b},${a})`;

/**
 * Dual complex number skinning, the 2D form of dual quaternion skinning (Kavan et al. 2008): each bone's rigid transform
 * becomes a half-angle rotation r and a dual part t·conj(r)/2, the parts are blended and the rotation renormalised, so a
 * blended point keeps its distance from the joint instead of collapsing toward it as linear blending does. Bones are
 * assumed rigid where points blend; scaled face bones only ever carry single-bone points.
 */
function blend(
  skins: Mat[],
  w: number[],
  x: number,
  y: number,
): [number, number] {
  let rr = 0,
    ri = 0,
    dr = 0,
    di = 0,
    ar = 0,
    ai = 0;

  for (let j = 0; j < w.length; j += 2) {
    const [a, b, , , e, f] = skins[w[j] ?? 0] ?? [1, 0, 0, 1, 0, 0];
    const weight = w[j + 1] ?? 0;
    const half = Math.atan2(b, a) / 2;
    let qr = Math.cos(half),
      qi = Math.sin(half);

    if (j === 0) {
      ar = qr;
      ai = qi;
    } else if (qr * ar + qi * ai < 0) {
      qr = -qr;
      qi = -qi;
    }

    rr += qr * weight;
    ri += qi * weight;
    // (e + i f) / 2 · conj(qr + i qi)
    dr += ((e * qr + f * qi) / 2) * weight;
    di += ((f * qr - e * qi) / 2) * weight;
  }

  const n = Math.hypot(rr, ri) || 1;
  const [qr, qi, pr, pi] = [rr / n, ri / n, dr / n, di / n];
  // x' = q² x + 2 qε q
  const [cr, ci] = [qr * qr - qi * qi, 2 * qr * qi];

  return [
    cr * x - ci * y + 2 * (pr * qr - pi * qi),
    ci * x + cr * y + 2 * (pr * qi + pi * qr),
  ];
}

type Vec = [number, number];

/** Each side of the neck has its own arc. An offset from a centreline folds when the bend radius falls below the neck radius. */
class NeckEdge {
  private readonly shares: number[];

  private constructor(
    private readonly start: number,
    end: number,
    points: number[],
  ) {
    const distances: number[] = [];
    let length = 0;

    for (let i = start + 2; i <= end; i += 2) {
      length += Math.hypot(
        points[i] - points[i - 2],
        points[i + 1] - points[i - 1],
      );
      distances.push(length);
    }

    this.shares = distances.map((distance) => distance / length);
  }

  static of({ points, weights }: Shape["paths"][number], bones: Bone[]) {
    const edges: NeckEdge[] = [];
    let start = -1;

    for (let i = 1; i < weights.length; i += 3) {
      const onNeck = weights[i].some(
        (value, j) => j % 2 === 0 && /^Neck\d+$/.test(bones[value].name),
      );

      if (onNeck && start < 0) {
        start = (i - 3) * 2;
      } else if (!onNeck && start >= 0) {
        edges.push(new NeckEdge(start, i * 2, points));
        start = -1;
      }
    }

    return edges;
  }

  /** Fit the edge to the tangents at the rigid jaw and torso, preserving the drawn contour at rest. */
  bend(out: number[], mix: number) {
    const start = this.start,
      end = start + this.shares.length * 2;
    const x0 = out[start],
      y0 = out[start + 1],
      x3 = out[end],
      y3 = out[end + 1];
    const reach = Math.hypot(x3 - x0, y3 - y0) / 2;
    const handle = (i: number, adjacent: number): Vec => {
      const dx = out[i] - out[adjacent],
        dy = out[i + 1] - out[adjacent + 1];
      const scale = reach / (Math.hypot(dx, dy) || 1);

      return [out[i] + dx * scale, out[i + 1] + dy * scale];
    };
    const [x1, y1] = handle(start, start - 2);
    const [x2, y2] = handle(end, end + 2);

    for (let j = 0; j < this.shares.length - 1; j++) {
      const i = start + 2 * (j + 1);
      const t = this.shares[j],
        s = 1 - t;
      const a = s ** 3,
        b = 3 * s * s * t,
        c = 3 * s * t * t,
        d = t ** 3;

      out[i] += (a * x0 + b * x1 + c * x2 + d * x3 - out[i]) * mix;
      out[i + 1] += (a * y0 + b * y1 + c * y2 + d * y3 - out[i + 1]) * mix;
    }
  }
}

/** cubic-bezier easing, solved for x by bisection. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (t: number, p1: number, p2: number) =>
    3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;

  return (x: number) => {
    let lo = 0,
      hi = 1,
      t = x;

    for (let i = 0; i < 24; i++) {
      if (curve(t, x1, x2) < x) {
        lo = t;
      } else {
        hi = t;
      }

      t = (lo + hi) / 2;
    }

    return curve(t, y1, y2);
  };
}

class Timeline {
  private readonly eases = new Map<Key, (t: number) => number>();

  constructor(private readonly anim: Anim) {
    for (const { keys } of anim.tracks) {
      for (const key of keys) {
        const [, , type, x1 = 0, y1 = 0, x2 = 1, y2 = 1] = key;

        if (type === "cubic") {
          this.eases.set(key, bezier(x1, y1, x2, y2));
        }
      }
    }
  }

  apply(frame: number, pose: Transform[], rig: Transform) {
    const time = this.anim.loop
      ? frame % this.anim.duration
      : Math.min(frame, this.anim.duration);

    for (const { object, property, keys } of this.anim.tracks) {
      const target = object === -1 ? rig : pose[object];

      if (!target) {
        continue;
      }

      target[property] = this.sample(keys, time);
    }
  }

  private sample(keys: Key[], time: number) {
    const first = keys[0];

    if (!first || time <= first[0]) {
      return first?.[1] ?? 0;
    }

    for (let i = 0; i < keys.length - 1; i++) {
      const from = keys[i],
        to = keys[i + 1];

      if (!from || !to || time >= to[0]) {
        continue;
      }

      const t = (time - from[0]) / (to[0] - from[0]);
      const eased =
        from[2] === "hold"
          ? 0
          : from[2] === "cubic"
            ? (this.eases.get(from)?.(t) ?? t)
            : t;

      return from[1] + (to[1] - from[1]) * eased;
    }

    return keys.at(-1)?.[1] ?? 0;
  }

  done(frame: number) {
    return !this.anim.loop && frame >= this.anim.duration;
  }
}

type Playing = { timeline: Timeline; frame: number };

type Pose = { pose: Transform[]; rig: Transform };
const properties: Property[] = [
  "x",
  "y",
  "rotation",
  "scaleX",
  "scaleY",
  "length",
];

function mixTransform(target: Transform, from: Transform, weight: number) {
  for (const key of properties) {
    target[key] += (from[key] - target[key]) * weight;
  }
}

export type Trigger = "happy" | "stretch";
export type Face = "normal" | "dead";
const FACE_PARTS = new Set(["Eyes", "Mouth", "Tongue"]);
/** The part of the 512 × 512 artboard to show. */
export type View = { x: number; y: number; width: number; height: number };

export class MascotPlayer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly timelines: Record<string, Timeline>;
  private readonly binds: Mat[];
  private readonly neckEdges = new Map<number[], NeckEdge[]>();
  private readonly head: number;
  /** Per shape, the bone every point is rigid to, whose frame its gradients turn with, or -1. */
  private readonly rigidBones: number[];
  private readonly idle: Playing;
  private body: Playing;
  private blink: Playing;
  private fade?: { from: Pose; elapsed: number; duration: number };
  private readonly triggers = new Set<Trigger>();
  private face: Face = "normal";
  private running = false;
  private airborne = false;
  private ducking = false;
  private bodyPath: Path2D | undefined;
  private maskContext: CanvasRenderingContext2D | null = null;
  private hovering = false;
  private frameId = 0;
  private last = 0;
  private scale = 1;
  private readonly onMove = (e: PointerEvent) => this.setHovering(this.hit(e));
  private readonly onPress = (e: PointerEvent) => {
    if (e.button === 0 && this.hit(e)) {
      this.fire("stretch");
    }
  };
  private readonly onLeave = () => this.setHovering(false);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly data: Rig,
    private readonly view: View = { x: 0, y: 0, width: 512, height: 512 },
  ) {
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("no 2d context");
    }

    this.ctx = ctx;
    this.timelines = Object.fromEntries(
      Object.entries(data.animations).map(([name, anim]) => [
        name,
        new Timeline(anim),
      ]),
    );
    this.binds = data.bones.map((b) => invert(b.bind));
    this.head = data.bones.findIndex((b) => b.name === "Head");

    for (const shape of data.shapes) {
      for (const path of shape.paths) {
        const edges = NeckEdge.of(path, data.bones);

        if (edges.length) {
          this.neckEdges.set(path.points, edges);
        }
      }
    }
    this.rigidBones = data.shapes.map(({ paths }) => {
      const bones = new Set(
        paths.flatMap(({ weights }) =>
          weights.map((w) => (w.length === 2 ? (w[0] ?? -1) : -1)),
        ),
      );

      return bones.size === 1 ? ([...bones][0] ?? -1) : -1;
    });
    this.idle = this.play("Idle");
    this.body = this.idle;
    this.blink = this.play("Wait 4s");
    canvas.addEventListener("pointerdown", this.onPress);
    canvas.addEventListener("pointermove", this.onMove);
    canvas.addEventListener("pointerleave", this.onLeave);
  }

  destroy() {
    this.stop();
    this.canvas.removeEventListener("pointerdown", this.onPress);
    this.canvas.removeEventListener("pointermove", this.onMove);
    this.canvas.removeEventListener("pointerleave", this.onLeave);
  }

  fire(trigger: Trigger) {
    this.triggers.add(trigger);
  }

  start() {
    if (this.frameId) {
      return;
    }

    this.last = performance.now();

    const tick = (now: number) => {
      this.step(Math.min(0.1, (now - this.last) / 1000));
      this.last = now;
      this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  setRunning(running: boolean) {
    this.running = running;
  }

  setAirborne(airborne: boolean) {
    this.airborne = airborne;
  }

  setDucking(ducking: boolean) {
    this.ducking = ducking;
  }

  setFace(face: Face) {
    this.face = face;

    if (!this.frameId) {
      this.still();
    }
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  /** Draws the rest pose once, for reduced motion. */
  still() {
    const { pose, rig } = this.rest();

    this.render(pose, rig);
  }

  private rest() {
    return {
      pose: this.data.bones.map((b): Transform => ({
        x: b.x,
        y: b.y,
        rotation: b.rotation,
        scaleX: 1,
        scaleY: 1,
        length: b.length,
      })),
      rig: { ...this.data.rig, rotation: 0, scaleX: 1, scaleY: 1, length: 0 },
    };
  }

  private play(name: string): Playing {
    const timeline = this.timelines[name];

    if (!timeline) {
      throw new Error(`no animation ${name}`);
    }

    return { timeline, frame: 0 };
  }

  private step(seconds: number) {
    this.body.frame += seconds * 60;
    this.blink.frame += seconds * 60;

    const current = this.rest();
    const { pose, rig } = current;

    this.body.timeline.apply(this.body.frame, pose, rig);
    if (this.fade) {
      const fade = this.fade;

      fade.elapsed += seconds;
      if (fade.elapsed >= fade.duration) {
        this.fade = undefined;
      } else {
        const weight = (1 - fade.elapsed / fade.duration) ** 2;

        mixTransform(rig, fade.from.rig, weight);
        pose.forEach((bone, i) =>
          mixTransform(bone, fade.from.pose[i], weight),
        );
      }
    }

    this.transitions(current);
    this.triggers.clear();
    this.blink.timeline.apply(this.blink.frame, pose, rig);
    this.render(pose, rig);
  }

  /** Fades from the pose on screen, so an interruption also eases bones the next animation does not key back to rest. */
  private go(next: Playing, ms: number, current: Pose) {
    this.body = next;
    this.fade = {
      from: structuredClone(current),
      elapsed: 0,
      duration: ms / 1000,
    };
  }

  /** Mirrors the Dino state machine in scene.rml, plus the Dead slump that goes with the knocked-out face drawn here and a blink when ducking or stretching. */
  private transitions(current: Pose) {
    const { body, blink, timelines } = this;
    const at = body.timeline;
    const moving =
      at === timelines.Run ||
      at === timelines.Jump ||
      at === timelines.Duck ||
      at === timelines.Dead;
    const game =
      this.face === "dead"
        ? "Dead"
        : this.running
          ? this.airborne
            ? "Jump"
            : this.ducking
              ? "Duck"
              : "Run"
          : undefined;

    if (blink.timeline.done(blink.frame)) {
      this.blink = this.play(
        blink.timeline === timelines.Blink
          ? this.pick()
          : blink.timeline === timelines["Blink twice"]
            ? "Wait 4s"
            : "Blink",
      );
    }

    if (game && at !== timelines[game]) {
      const next = this.play(game);
      const duration = { Run: 100, Duck: 110, Jump: 80, Dead: 180 };

      if (
        (game === "Duck" && at === timelines.Run) ||
        (game === "Run" && at === timelines.Duck)
      ) {
        next.frame = body.frame;
      }

      this.go(next, duration[game], current);
      if (game === "Duck") {
        this.blinkNow();
      }
    } else if (!game && moving) {
      this.go(this.idle, 150, current);
    } else if (!moving) {
      if (at !== timelines.Stretch && this.triggers.has("stretch")) {
        this.go(this.play("Stretch"), 100, current);
        this.blinkNow();
      } else if (at === timelines.Idle && this.triggers.has("happy")) {
        this.go(this.play("Happy"), 80, current);
      } else if (at !== timelines.Idle && at.done(body.frame)) {
        this.go(this.idle, 150, current);
      }
    }
  }

  private blinkNow() {
    const { blink, timelines } = this;

    if (
      blink.timeline !== timelines.Blink &&
      blink.timeline !== timelines["Blink twice"]
    ) {
      this.blink = this.play("Blink");
    }
  }

  /** The blink state's random exits and their weights. */
  private pick() {
    const choices: [string, number][] = [
      ["Wait 2s", 2],
      ["Wait 4s", 3],
      ["Wait 6s", 2],
      ["Blink twice", 1],
    ];
    let roll = Math.random() * 8;

    for (const [name, weight] of choices) {
      roll -= weight;

      if (roll < 0) {
        return name;
      }
    }

    return "Wait 4s";
  }

  private render(pose: Transform[], rig: Transform) {
    const { ctx, canvas, data, view } = this;
    const dpr = globalThis.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    this.scale = width / view.width;

    const rigWorld = compose(rig.x, rig.y, 0, rig.scaleX, rig.scaleY);
    const worlds: Mat[] = [];

    pose.forEach((t, i) => {
      const bone = data.bones[i];
      const parentIndex = bone?.parent ?? -1;
      const parent = worlds[bone?.attachment ?? parentIndex];
      const x = parentIndex >= 0 ? (pose[parentIndex]?.length ?? 0) : t.x;
      const local = compose(
        x,
        parentIndex >= 0 ? 0 : t.y,
        t.rotation,
        t.scaleX,
        t.scaleY,
      );

      worlds.push(multiply(parent ?? rigWorld, local));
    });

    const skins = worlds.map((w, i) => multiply(w, this.binds[i] ?? w));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(
      this.scale,
      0,
      0,
      this.scale,
      -view.x * this.scale,
      -view.y * this.scale,
    );

    // Skins map rest artboard points; a gradient is written in rest rig space, so it goes through the rest rig first.
    const restRig = compose(data.rig.x, data.rig.y, 0, 1, 1);

    for (const [index, shape] of [...data.shapes.entries()].reverse()) {
      const path = new Path2D();
      const centres = shape.paths.map(({ points, weights }) =>
        this.trace(path, points, weights, skins),
      );

      if (this.face === "dead" && FACE_PARTS.has(shape.name)) {
        this.drawDead(shape, centres);
        continue;
      }

      if (shape.name === "Body") {
        this.bodyPath = path;
      }

      const bone = skins[this.rigidBones[index] ?? -1];
      const space = bone ? multiply(bone, restRig) : rigWorld;

      for (const fill of shape.fills) {
        this.paint(path, fill, space);
      }
    }
  }

  /** Skins every control point, draws the closed cubic outline through them, and returns the outline's centre. */
  private trace(
    path: Path2D,
    points: number[],
    weights: number[][],
    skins: Mat[],
  ): [number, number] {
    const out: number[] = [];

    for (let i = 0; i < points.length; i += 2) {
      const x = points[i] ?? 0,
        y = points[i + 1] ?? 0,
        w = weights[i / 2] ?? [];

      const [a, b, c, d, e, f] = skins[w[0] ?? 0] ?? [1, 0, 0, 1, 0, 0];
      const skinned: Vec =
        w.length <= 2
          ? [a * x + c * y + e, b * x + d * y + f]
          : blend(skins, w, x, y);

      out.push(...skinned);
    }

    const edges = this.neckEdges.get(points);

    if (edges) {
      const [cos] = skins[this.head];
      const mix = 1 - Math.max(0, cos) ** 2;

      for (const edge of edges) {
        edge.bend(out, mix);
      }
    }

    const n = out.length / 6;
    const p = (v: number, k: number) => out[(v % n) * 6 + k] ?? 0;
    path.moveTo(p(0, 2), p(0, 3));

    for (let v = 0; v < n; v++) {
      path.bezierCurveTo(
        p(v, 4),
        p(v, 5),
        p(v + 1, 0),
        p(v + 1, 1),
        p(v + 1, 2),
        p(v + 1, 3),
      );
    }

    path.closePath();

    let cx = 0,
      cy = 0;

    for (let v = 0; v < n; v++) {
      cx += p(v, 2) / n;
      cy += p(v, 3) / n;
    }

    return [cx, cy];
  }

  /** The knocked-out face: a cross over each eye and a small round mouth, in the face's own ink. */
  private drawDead(shape: Shape, centres: [number, number][]) {
    const { ctx } = this;
    const ink = rgba(shape.fills[0]?.color ?? [54, 47, 54, 1]);

    if (shape.name === "Eyes") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";

      for (const [x, y] of centres) {
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 8);
        ctx.lineTo(x + 8, y + 8);
        ctx.moveTo(x + 8, y - 8);
        ctx.lineTo(x - 8, y + 8);
        ctx.stroke();
      }
    } else if (shape.name === "Mouth") {
      ctx.fillStyle = ink;

      for (const [x, y] of centres) {
        ctx.beginPath();
        ctx.ellipse(x, y - 2, 10, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /** Paints one fill; `space` places its gradient: the rig, or the bone the whole shape is rigid to. */
  private paint(path: Path2D, { color, feather, gradient }: Fill, space: Mat) {
    const { ctx, scale } = this;

    if (gradient) {
      const [a, b, c, d, e, f] = space;
      const [x0 = 0, y0 = 0] = gradient.from,
        [x1 = 0, y1 = 0] = gradient.to;
      const fill = ctx.createLinearGradient(
        a * x0 + c * y0 + e,
        b * x0 + d * y0 + f,
        a * x1 + c * y1 + e,
        b * x1 + d * y1 + f,
      );

      for (const [offset = 0, ...rgb] of gradient.stops) {
        fill.addColorStop(offset, rgba(rgb));
      }

      ctx.fillStyle = fill;
      ctx.fill(path);
      return;
    }

    if (!feather) {
      ctx.fillStyle = rgba(color);
      ctx.fill(path);
      return;
    }

    // An inner feather: clip to the shape, then cast a blurred shadow of everything outside it, shifted by the offset.
    // The outside is a mask with the whole shape cut out under the nonzero rule, so overlapping parts count as inside.
    const { canvas } = this;
    const margin = Math.ceil(
      (feather.strength * 3 +
        Math.max(Math.abs(feather.x), Math.abs(feather.y))) *
        scale,
    );
    const mask = this.mask(
      canvas.width + margin * 2,
      canvas.height + margin * 2,
    );
    const transform = ctx.getTransform();

    mask.setTransform(1, 0, 0, 1, 0, 0);
    mask.globalCompositeOperation = "source-over";
    mask.fillStyle = "#000";
    mask.fillRect(0, 0, mask.canvas.width, mask.canvas.height);
    mask.setTransform(
      transform.a,
      transform.b,
      transform.c,
      transform.d,
      transform.e + margin,
      transform.f + margin,
    );
    mask.globalCompositeOperation = "destination-out";
    mask.fill(path);

    ctx.save();
    ctx.clip(path);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.shadowColor = rgba(color);
    ctx.shadowBlur = feather.strength * scale;
    // Draw the mask a canvas-width off to the left and throw its shadow back, so only the shadow lands.
    ctx.shadowOffsetX = feather.x * scale + mask.canvas.width;
    ctx.shadowOffsetY = feather.y * scale;
    ctx.drawImage(mask.canvas, -margin - mask.canvas.width, -margin);
    ctx.restore();
  }

  /** A scratch canvas for feather masks, grown to the size asked for. */
  private mask(width: number, height: number) {
    this.maskContext ??= document.createElement("canvas").getContext("2d");

    if (!this.maskContext) {
      throw new Error("no 2d context");
    }

    const { canvas } = this.maskContext;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    return this.maskContext;
  }

  private hit(e: PointerEvent) {
    const dpr = globalThis.devicePixelRatio || 1;

    return (
      this.bodyPath !== undefined &&
      this.ctx.isPointInPath(this.bodyPath, e.offsetX * dpr, e.offsetY * dpr)
    );
  }

  private setHovering(hovering: boolean) {
    if (hovering && !this.hovering) {
      this.fire("happy");
    }

    this.hovering = hovering;
  }
}
