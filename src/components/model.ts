import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Drive } from "./conveyor";
type Parent = T.Object3D;
type Mat = T.Material;
type Vec = [number, number, number];
const pi = Math.PI;
const sides = [-1, 1];
function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function grain(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number,
) {
  const image = c.getImageData(0, 0, w, h);
  for (let i = 0; i < image.data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    for (let j = i; j < i + 3; j++) image.data[j] += n;
  }
  c.putImageData(image, 0, 0);
}
function packageMap(color: string, product: string) {
  return paint(512, 512, (c) => {
    c.fillStyle = color;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 5) {
      c.fillStyle = "#00000008";
      c.fillRect(i, 0, 1, 512);
    }
    grain(c, 512, 512, 23);
    for (const y of [0, 441]) {
      c.fillStyle = "#ae722c88";
      c.fillRect(218, y, 76, 71);
      c.fillStyle = "#fff3";
      c.fillRect(225, y, 3, 71);
      c.strokeStyle = "#69351366";
      c.strokeRect(218, y, 76, 71);
    }
    c.fillStyle = "#faf9f1";
    c.fillRect(47, 175, 268, 158);
    c.fillStyle = "#111722";
    c.font = "bold 32px Arial";
    c.fillText(product, 61, 216);
    for (let i = 0; i < 73; i++) {
      c.fillRect(62 + 3.24 * i, 236, Math.random() * 3.1, 53);
    }
    c.font = "bold 16px monospace";
    c.fillText("IN - 1002     00 43219", 62, 315);
    c.fillStyle = color === "#2263ac" ? "#fff" : "#20202a";
    for (const x of [373, 428]) {
      c.fillRect(x, 344, 12, 65);
      c.beginPath();
      c.moveTo(x + 6, 307);
      c.lineTo(x - 15, 350);
      c.lineTo(x + 27, 350);
      c.fill();
    }
    c.fillRect(348, 417, 118, 10);
    c.strokeStyle = "#49270142";
    c.lineWidth = 5;
    c.strokeRect(0, 0, 512, 512);
  });
}
function beltMap() {
  const t = paint(512, 512, (c) => {
    c.fillStyle = "#20242a";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 4) {
      c.fillStyle = "#30353c";
      c.fillRect(0, i, 512, 1);
    }
    c.strokeStyle = "#555b64";
    c.lineWidth = 14;
    for (let i = -64; i < 512; i += 128) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 92, 256);
      c.lineTo(i, 512);
      c.stroke();
    }
    grain(c, 512, 512, 32);
  });
  t.wrapS = T.RepeatWrapping;
  t.repeat.x = 4;
  return t;
}
function envMap() {
  const map = paint(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    ["#c1d2e9", "#627d96", "#20304a", "#8293a7", "#303843"].forEach((s, i) =>
      g.addColorStop(i / 4, s),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 11; i++) {
      c.fillStyle = "#fff";
      c.fillRect(100 * i, 88, 70, 70);
      c.fillStyle = "#daeafa";
      c.fillRect(95 * i, 190, 26, 65);
    }
  });
  map.mapping = T.EquirectangularReflectionMapping;
  return map;
}
export function buildMachine(truck: boolean) {
  const root = new T.Group(),
    fixed = new T.Group();
  root.add(fixed);
  const environment = envMap();
  const geometries = new Map<string, T.BufferGeometry>();
  const materials = new Set<Mat>();
  const stock = (
    color: string,
    metalness = 0.12,
    roughness = 0.48,
    map?: T.Texture,
  ) => {
    const m = new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      map: map ?? null,
    });
    materials.add(m);
    return m;
  };
  const accent = "#F0A000";
  const orange = stock(accent, 0.34, 0.28),
    bright = stock(accent, 0.28, 0.3),
    metal = stock("#adbed0", 0.79, 0.29),
    silver = stock("#eef4ff", 0.86, 0.18),
    dark = stock("#293647", 0.64, 0.32),
    black = stock("#11151b"),
    red = stock("#c70f10"),
    yellow = stock(accent),
    white = stock("#f3f6fa", 0.25, 0.29),
    glass = stock("#17354a", 0.59, 0.1);
  const green = stock("#00b43f");
  green.emissive.set("#00ff57");
  const beltTexture = beltMap(),
    rubber = stock("#fff", 0.12, 0.76, beltTexture);
  rubber.bumpMap = beltTexture;
  rubber.bumpScale = 0.004;
  const blob = paint(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "#010713ee");
    gradient.addColorStop(0.52, "#010713a1");
    gradient.addColorStop(1, "#01071300");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
  });
  const shade = new T.MeshBasicMaterial({
    map: blob,
    transparent: true,
    depthWrite: false,
  });
  const shadow = new T.ShadowMaterial({ opacity: 0.43, depthWrite: false });
  const group = (parent: Parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function geometry(key: string, create: () => T.BufferGeometry) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key)!;
  }
  function mesh(
    parent: Parent,
    geo: T.BufferGeometry,
    material: Mat,
    x: number,
    y: number,
    z: number,
  ) {
    materials.add(material);
    const m = new T.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = material !== shade && material !== shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(
    p: Parent,
    m: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const geo = r
      ? geometry(
          [w, h, d, r].join(","),
          () => new RoundedBoxGeometry(w, h, d, 2, r),
        )
      : geometry("box", () => new T.BoxGeometry());
    const o = mesh(p, geo, m, x, y, z);
    if (!r) o.scale.set(w, h, d);
    return o;
  }
  function cyl(
    p: Parent,
    m: Mat,
    x: number,
    y: number,
    z: number,
    r: number,
    len: number,
    n = 24,
  ) {
    const geo = geometry("c" + n, () =>
      new T.CylinderGeometry(1, 1, 1, n).rotateX(pi / 2),
    );
    const o = mesh(p, geo, m, x, y, z);
    o.scale.set(r, r, len);
    return o;
  }
  function plane(
    p: Parent,
    m: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    flat = false,
  ) {
    const o = mesh(
      p,
      geometry("plane", () => new T.PlaneGeometry()),
      m,
      x,
      y,
      z,
    );
    o.scale.set(w, h, 1);
    if (flat) o.rotation.x = -pi / 2;
    o.castShadow = false;
    return o;
  }
  function bar(p: Parent, m: Mat, a: Vec, b: Vec, w: number) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const mid = start.clone().lerp(end, 0.5);
    const o = box(p, m, mid.x, mid.y, mid.z, w, start.distanceTo(end), w);
    o.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      end.sub(start).normalize(),
    );
  }
  const total = truck ? 6 : 4;
  const cartons = [
    "#c68b53",
    "#e2e2db",
    "#b47640",
    "#2263ac",
    "#da9e60",
    "#c99057",
  ]
    .slice(0, total)
    .map((color, i) => {
      const t = packageMap(
        color,
        ["FRAGILE", "PHARMA", "AUTO PARTS", "CARTON", "FRAGILE", "AUTO PARTS"][
          i
        ],
      );
      return {
        paper: stock(color, 0, 0.8),
        label: stock("#fff", 0, 0.83, t),
        tape: stock(i === 3 ? "#6398cb" : "#c79c62", 0.12, 0.31),
      };
    });
  function carton(parent: Parent, i: number, w: number, h: number, d: number) {
    const { paper, label, tape } = cartons[i];
    const g = group(parent);
    box(g, paper, 0, h / 2, 0, w, h, d, 0.014);
    plane(g, label, 0, h / 2, d / 2 + 0.001, w - 0.012, h - 0.012);
    plane(g, label, w / 2 + 0.001, h / 2, 0, d - 0.012, h - 0.012).rotation.y =
      pi / 2;
    box(g, tape, 0, h, 0, w * 0.15, 0.004, d);
    box(g, paper, 0, h + 0.003, 0, 0.006, 0.002, d);
    plane(g, shade, 0, 0.005, 0, w * 1.48, d * 1.48, true);
    return g;
  }
  const startX = truck ? -5.55 : -5.45,
    endX = truck ? -0.24 : 3.35;
  const rise = truck ? 1.22 : 0,
    base = truck ? 0.85 : 1.4;
  const angle = Math.atan2(rise, endX - startX);
  const length = Math.hypot(rise, endX - startX),
    pitch = length / total;
  const deck = group(fixed, startX, base);
  deck.rotation.z = angle;
  const width = truck ? 1.04 : 1.44;
  const face = width / 2;
  plane(root, shadow, 0, 0, 0, 45, 30, true);
  plane(root, shade, (startX + endX) / 2, 0.008, 0, length * 1.4, 3, true);
  for (const s of sides) {
    if (s === 1 || truck) {
      box(fixed, yellow, 0, 0.008, s * 1.88, 17, 0.009, 0.052);
      for (let i = -6; i <= 6; i++)
        box(fixed, yellow, i, 0.009, s * 1.99, 0.56, 0.01, 0.035);
    }
    const z = s * (face + 0.07);
    for (let k = 0; k < (truck ? 3 : 1); k++) {
      const l = length / (truck ? 3 : 1);
      box(
        deck,
        k === 1 ? bright : orange,
        l * (k + 0.5),
        -0.262,
        z - s * k * 0.023,
        l - 0.014,
        0.18 - k * 0.021,
        0.115,
        0.018,
      );
      box(deck, metal, l * (k + 0.5), -0.355 + k * 0.012, z, l, 0.036, 0.105);
      if (k) box(deck, dark, l * k, -0.225, z, 0.08, 0.31, 0.147);
    }
    box(deck, silver, length / 2, 0.128, z, length - 0.12, 0.055, 0.047, 0.01);
    box(deck, metal, length / 2, 0.076, z, length - 0.12, 0.022, 0.03);
    for (let i = 0; i < 8; i++) {
      const x = 0.13 + ((length - 0.26) * i) / 7;
      box(deck, dark, x, -0.036, z + s * 0.038, 0.043, 0.37, 0.054);
      for (const off of [-0.075, 0.075])
        cyl(deck, silver, x + off, -0.226, z + s * 0.067, 0.035, 0.027, 6);
    }
  }
  box(deck, black, length / 2, -0.055, 0, length, 0.1, width, 0.04);
  plane(deck, rubber, length / 2, 0, 0, length, width, true);
  const rollers: T.Group[] = [];
  const movingDeck = group(root, startX, base);
  movingDeck.rotation.z = angle;
  for (let i = 0; i < 15; i++) {
    const x = 0.1 + ((length - 0.2) * i) / 14;
    const g = group(movingDeck, x, -0.103, 0);
    rollers.push(g);
    cyl(g, silver, 0, 0, 0, 0.096, width + 0.052);
    cyl(g, metal, 0, 0, face + 0.035, 0.096, 0.06);
    cyl(g, dark, 0, 0, face + 0.07, 0.068, 0.028);
    cyl(g, silver, 0, 0, face + 0.087, 0.036, 0.016, 6);
    box(g, white, 0, 0.058, face + 0.092, 0.028, 0.064, 0.012);
  }
  for (let k = 0; k <= (truck ? 1 : 3); k++) {
    const t = truck ? 0.13 + k * 0.55 : 0.067 + k * 0.29;
    const x = startX + (endX - startX) * t,
      h = base + rise * t - 0.32;
    for (const s of sides) {
      const z = s * (face + 0.015);
      box(fixed, dark, x, h / 2, z, 0.125, h, 0.119);
      box(fixed, metal, x + 0.056, h / 2, z, 0.025, h, 0.114);
      box(fixed, black, x, 0.061, z, 0.32, 0.074, 0.255);
      box(fixed, metal, x, 0.112, z, 0.24, 0.036, 0.19);
      plane(root, shade, x, 0.012, z, 0.85, 0.6, true);
      bar(
        fixed,
        metal,
        [x, 0.23, z],
        [x + (k ? -0.48 : 0.48), h - 0.05, z],
        0.055,
      );
      if (truck)
        bar(
          fixed,
          dark,
          [x, 0.19, z],
          [x + (k ? -2.8 : 2.8), k ? 0.64 : 1.33, z],
          0.085,
        );
    }
    box(fixed, dark, x, 0.27, 0, 0.1, 0.1, width);
  }
  const motor = group(movingDeck, length * 0.75, -0.49, face + 0.06);
  box(motor, dark, 0, 0, 0, 0.47, 0.44, 0.38, 0.055);
  cyl(motor, metal, 0, 0, 0.23, 0.174, 0.16);
  cyl(motor, dark, 0, 0, 0.32, 0.137, 0.04);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.021;
    box(motor, black, x, 0, 0.344, 0.011, Math.sqrt(0.015 - x * x) * 2, 0.01);
  }
  for (let i = 0; i < 10; i++)
    box(motor, metal, -0.25 - i * 0.035, 0, 0, 0.019, 0.298, 0.26);
  const panel = group(deck, length * 0.23, -0.28, face + 0.18);
  box(panel, white, 0, 0, 0, 0.67, 0.43, 0.19, 0.03);
  box(panel, dark, -0.135, 0.02, 0.102, 0.254, 0.17, 0.025);
  box(panel, green, -0.14, 0.01, 0.117, 0.19, 0.047, 0.012);
  cyl(panel, yellow, 0.145, 0, 0.127, 0.117, 0.058);
  cyl(panel, red, 0.145, 0, 0.177, 0.077, 0.08);
  cyl(panel, green, -0.22, 0.155, 0.107, 0.031, 0.029);
  const boxHeight = truck ? 0.8 : 0.51;
  const parcels = Array.from({ length: total }, (_, i) =>
    carton(
      truck ? root : movingDeck,
      i,
      truck ? 0.7 : [0.72, 0.62, 0.87, 0.65][i],
      truck ? boxHeight : [0.55, 0.49, 0.65, 0.56][i],
      truck ? 0.96 : 1.12,
    ),
  );

  const timber = stock("#a47a54");
  function pallet(x: number, z: number) {
    for (let i = -1; i <= 1; i++)
      box(fixed, timber, x + i * 0.61, 0.097, z, 0.13, 0.19, 1.66);
    for (let i = -3; i <= 3; i++)
      box(fixed, timber, x, 0.212, z + i * 0.24, 1.57, 0.065, 0.2);
    plane(root, shade, x, 0.015, z, 2.65, 2.65, true);
  }
  let door: T.Group | undefined;
  const lamp = stock("#fff7c1");
  lamp.emissive.set("#ffdf76");
  if (!truck) {
    pallet(4.28, 0);
    for (const s of sides) {
      for (const t of sides)
        box(fixed, dark, 4.28 + s * 0.745, 0.764, t * 0.82, 0.055, 1.15, 0.055);
      box(fixed, silver, 4.28, 1.27, s * 0.82, 1.51, 0.053, 0.053);
      for (let i = -4; i <= 4; i++)
        box(fixed, metal, 4.28 + i * 0.16, 0.733, s * 0.82, 0.017, 1.04, 0.017);
      for (let j = 0; j < 5; j++)
        box(fixed, metal, 4.28, 0.365 + j * 0.19, s * 0.82, 1.48, 0.021, 0.021);
    }
    for (let i = 0; i < 7; i++)
      box(fixed, metal, 5.025, 0.33 + i * 0.16, 0, 0.025, 0.024, 1.64);
  } else {
    // Dock and shutter slats
    box(fixed, dark, -6.04, 0.29, 0, 1.04, 0.58, 3.3);
    box(fixed, metal, -6.42, 1.48, 0, 0.11, 2.96, 3.5);
    for (let i = 0; i < 14; i++)
      box(fixed, dark, -6.35, 0.68 + 0.172 * i, 0, 0.044, 0.025, 3.4);
    for (const s of sides)
      box(fixed, yellow, -6.28, 1.5, s * 1.67, 0.23, 3, 0.14);
    pallet(-4.87, -2.05);
    // The near wall is cut away below the sign so the load stays visible.
    plane(root, shade, 2.55, 0.012, 0, 7.68, 3.36, true);
    box(fixed, black, 2.57, 0.63, 0, 5.54, 0.28, 1.47);
    box(fixed, metal, 1.64, 0.89, 0, 3.68, 0.18, 1.95);
    box(fixed, orange, 1.64, 2, -0.91, 3.68, 2.2, 0.09);
    box(fixed, orange, 1.64, 3.09, 0, 3.74, 0.108, 1.98, 0.032);
    box(fixed, orange, 3.45, 2, 0, 0.11, 2.16, 1.94);
    box(fixed, orange, 1.64, 2.925, 0.935, 3.66, 0.44, 0.11);
    const nameplate = paint(1024, 128, (c) => {
      c.fillStyle = accent;
      c.fillRect(0, 0, 1024, 128);
      c.fillStyle = "#fff";
      c.font = "italic 900 91px Arial";
      c.textAlign = "center";
      c.fillText("MATERIAL FLOW", 512, 97);
    });
    plane(
      fixed,
      stock("#ffffff", 0.08, 0.42, nameplate),
      1.64,
      2.925,
      0.995,
      3.38,
      0.42,
    );
    for (let i = 0; i < 19; i++)
      box(fixed, bright, -0.13 + i * 0.192, 2, -0.853, 0.054, 2.09, 0.042);
    for (const x of [-0.167, 3.425])
      box(fixed, orange, x, 2, 0.936, 0.119, 2.21, 0.117);
    box(fixed, orange, 1.64, 1, 0.94, 3.68, 0.122, 0.09);
    for (let i = 0; i < 10; i++)
      box(fixed, white, 0.045 + i * 0.357, 1, 0.99, 0.115, 0.043, 0.014);
    door = group(root, -0.241, 3.04, 0);
    door.scale.y = 0.003;
    lamp.emissiveIntensity = 0.18;
    for (let i = 0; i < 14; i++)
      box(door, metal, 0, -0.074 - i * 0.146, 0, 0.05, 0.14, 1.81, 0.012);
    box(door, orange, 0, -2.038, 0, 0.075, 0.08, 1.85);
    // Cab with a curved roof, brow, wraparound glass, steps, mirrors and grille.
    box(fixed, white, 4.387, 1.186, 0, 1.617, 1.014, 1.856, 0.132);
    box(fixed, white, 4.282, 1.982, 0, 1.409, 1.093, 1.845, 0.154);
    box(fixed, white, 4.24, 2.526, 0, 1.427, 0.346, 1.87, 0.116);
    box(fixed, glass, 5.033, 1.997, 0, 0.135, 0.755, 1.728, 0.065).rotation.z =
      0.148;
    box(fixed, dark, 5.031, 2.39, 0, 0.22, 0.069, 1.864, 0.03);
    box(fixed, black, 5.192, 1.214, 0, 0.063, 0.577, 1.21, 0.025);
    for (let i = 0; i < 5; i++)
      box(fixed, metal, 5.24, 1.004 + i * 0.092, 0, 0.04, 0.032, 1.135);
    box(fixed, dark, 5.162, 0.687, 0, 0.198, 0.241, 1.887, 0.053);
    box(fixed, yellow, 5.275, 0.693, 0, 0.027, 0.135, 0.48);
    for (const s of sides) {
      box(fixed, glass, 4.435, 2, s * 0.918, 0.933, 0.714, 0.048, 0.023);
      box(fixed, dark, 4.23, 1.994, s * 0.945, 0.046, 0.698, 0.029);
      box(fixed, dark, 4.053, 1.386, s * 0.942, 0.209, 0.044, 0.048);
      box(fixed, white, 4.772, 2.2, s * 0.986, 0.094, 0.066, 0.439);
      box(fixed, dark, 4.777, 1.944, s * 1.18, 0.152, 0.52, 0.139, 0.053);
      box(fixed, lamp, 5.195, 0.925, s * 0.732, 0.113, 0.211, 0.31, 0.045);
      box(fixed, orange, 5.187, 1.103, s * 0.804, 0.082, 0.09, 0.154);
      box(fixed, metal, 3.909, 0.515, s * 0.816, 0.58, 0.071, 0.31);
      box(fixed, metal, 2.308, 0.49, s * 0.73, 0.962, 0.406, 0.31, 0.071);
      for (const x of [0.35, 1.18, 4.632]) {
        const z = 0.824 * s;
        cyl(fixed, black, x, 0.403, z, 0.405, 0.339, 40);
        cyl(fixed, dark, x, 0.403, z + s * 0.17, 0.332, 0.026, 40);
        cyl(fixed, metal, x, 0.403, z + s * 0.19, 0.249, 0.064, 32);
        cyl(fixed, dark, x, 0.403, z + s * 0.23, 0.175, 0.034);
        cyl(fixed, silver, x, 0.403, z + s * 0.253, 0.09, 0.043);
        for (let n = 0; n < 8; n++)
          cyl(
            fixed,
            silver,
            x + 0.135 * Math.sin((n * pi) / 4),
            0.403 + 0.135 * Math.cos((n * pi) / 4),
            z + s * 0.253,
            0.017,
            0.044,
            6,
          );
        plane(root, shade, x, 0.026, z, 0.984, 0.722, true);
      }
    }
  }
  // Collapse repeated static parts into instanced draws, keeping moving assemblies separate.
  fixed.updateMatrixWorld(true);
  const batches = new Map<string, T.Mesh[]>();
  fixed.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return;
    const key = obj.material.uuid + obj.geometry.uuid + obj.castShadow;
    const list = batches.get(key) ?? [];
    list.push(obj);
    batches.set(key, list);
  });
  const instances: T.InstancedMesh[] = [];
  batches.forEach((list) => {
    if (list.length < 2) return;
    const part = list[0];
    const batch = new T.InstancedMesh(
      part.geometry,
      part.material,
      list.length,
    );
    batch.castShadow = part.castShadow;
    batch.receiveShadow = true;
    list.forEach((obj, i) => {
      batch.setMatrixAt(i, obj.matrixWorld);
      obj.removeFromParent();
    });
    root.add(batch);
    instances.push(batch);
  });
  function update(state: Drive) {
    const run = Math.min(1, state.loading / 0.88);
    const distance = truck ? Math.min(5.5, run * 6.55) * pitch : state.distance;
    if (door) door.scale.y = Math.max(0.003, (state.loading - 0.88) / 0.12);
    beltTexture.offset.x = (-distance / length) * 4;
    rollers.forEach((g) => (g.rotation.z = -distance / 0.096));
    motor.position.y = -0.49 + Math.sin(distance * 94) * 0.012;
    green.emissiveIntensity =
      distance > 0 ? 1.5 + Math.sin(distance * 11) : 0.15;
    // The deck supplies the incline. Reuse each carton at the infeed
    // as soon as it reaches the end, keeping the spacing constant.
    parcels.forEach((parcel, i) => {
      if (!truck) {
        parcel.position.x = ((total - i - 0.5) * pitch + distance) % length;
        return;
      }
      const offset = run * 6.55 - i - 0.5;
      const along = 1 + Math.min(0, offset) / total;
      const t = Math.max(0, Math.min(1, offset));
      const x = 2.76 - (i % 3) * 1.09;
      const y = 1.07 + Math.floor(i / 3) * (boxHeight + 0.012);
      parcel.position.set(
        startX + along * (endX - startX) + (x - endX) * t * (2 - t),
        base + along * rise + (y - base - rise) * t * t,
        0,
      );
      parcel.rotation.z = angle * (1 - t);
      parcel.rotation.y = (-pi / 2) * t;
    });
  }
  function dispose() {
    geometries.forEach((g) => g.dispose());
    instances.forEach((b) => b.dispose());
    materials.forEach((m) => {
      if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    });
    environment.dispose();
  }
  return { root, environment, update, dispose };
}
