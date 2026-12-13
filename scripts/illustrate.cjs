// Generate original concept views of the catalogue equipment with Three.js.
// Run via Node with playwright-core and Chrome available.
const { chromium } = require("playwright-core"),
  fs = require("fs"),
  sharp = require("sharp");
const products = require("../src/config/catalogue.json");
async function main() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    const moduleText = fs.readFileSync(
      "node_modules/three/build/three.module.js",
      "utf8",
    );
    await page.evaluate(async (src) => {
      const T = await import(
        URL.createObjectURL(new Blob([src], { type: "application/javascript" }))
      );
      const r = new T.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
      r.setSize(840, 560);
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFSoftShadowMap;
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-1.5, 1.5, 1, -1, 0.01, 100);
      scene.background = new T.Color(0xf2f4f7);
      const light = new T.DirectionalLight(0xfff6eb, 2.15);
      light.position.set(4, 10, 5);
      light.castShadow = true;
      Object.assign(light.shadow.camera, {
        left: -6,
        right: 6,
        top: 6,
        bottom: -6,
      });
      light.shadow.mapSize.set(1024, 1024);
      light.shadow.normalBias = 0.014;
      const fill = new T.DirectionalLight(0xdbeaff, 1.8);
      fill.position.set(-6, 4, -6);
      scene.add(new T.HemisphereLight(0xffffff, 0xb1bac4, 1.8), light, fill);
      const floor = new T.Mesh(
        new T.PlaneGeometry(50, 50),
        new T.ShadowMaterial({ opacity: 0.16 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);
      const silver = 0xbec9d2,
        steel = 0x566879,
        dark = 0x233244,
        rubber = 0x202630,
        orange = 0xff8a00;
      const materials = new Map(),
        cube = new T.BoxGeometry(),
        cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 28);
      let root;
      function part(c, x, y, z, w, h, d, round = false, parent = root) {
        if (!materials.has(c))
          materials.set(
            c,
            new T.MeshPhongMaterial({
              color: c,
              shininess: c === silver ? 45 : 10,
              specular: c === silver ? 0x888888 : 0x151515,
            }),
          );
        const o = new T.Mesh(round ? cylinder : cube, materials.get(c));
        o.position.set(x, y, z);
        o.scale.set(w, h, d);
        o.castShadow = o.receiveShadow = true;
        parent.add(o);
        return o;
      }
      function roll(x, y, z, d, w, c = silver, group = root) {
        const o = part(c, x, y, z, d, w, d, true, group);
        o.rotation.x = Math.PI / 2;
        return o;
      }
      const pair = [-1, 1],
        pi = Math.PI;
      function leg(x, y, z, mobile = false) {
        part(dark, x, y / 2, z, 0.093, y, 0.093);
        part(steel, x, 0.07, z, 0.16, 0.06, 0.16);
        if (mobile) roll(x, 0.08, z, 0.16, 0.08, rubber);
      }
      function build({ name: n, group: g }, i) {
        if (root) scene.remove(root);
        root = new T.Group();
        scene.add(root);
        const w = 0.86 + (i % 5) * 0.065,
          L = 4.5 + (i % 7) * 0.28,
          H = 0.91 + (i % 4) * 0.05;
        const c = /Aluminium|Stainless/.test(n) ? silver : orange;
        const mobile = /Flexible|Expandable|Portable|Mobile/.test(n);
        const overhead = /Overhead|Powder/.test(n),
          spiral = /Spiral/.test(n) && !/Screw/.test(n);
        const roller =
            /Roller|Skate|Gravity Floor/.test(n) && !/Roller Belt|FMRC/.test(n),
          slat = /Slat|Hinge|Chip|Scrap|Steel Belt|Vehicle/.test(n),
          modular = /Modular|Plastic|Wire/.test(n);
        const station =
          /Assembly|Assembling|Workstation|Inspection|Scanning|Coding/.test(
            n,
          ) && !overhead;
        function motor(x, y, z) {
          roll(x, y, z, 0.31, 0.35, steel);
          roll(x, y, z + 0.19, 0.24, 0.045, dark);
          for (let k = -3; k <= 3; k++)
            roll(x, y, z + k * 0.038, 0.334, 0.014, dark);
          roll(x, y, z + 0.22, 0.075, 0.05, silver);
        }
        if (/Metal Fabrication/.test(n)) {
          for (const x of pair)
            for (const z of pair) leg(x * 1.6, 2.8, z * 0.58);
          for (let k = 0; k < 5; k++)
            part(
              k === 4 ? orange : steel,
              0,
              0.18 + k * 0.63,
              0,
              3.34,
              0.1,
              1.22,
            );
          return;
        }
        if (n === "Conveyor Roller") {
          roll(0, 0.5, 0, 0.67, 4);
          roll(0, 0.5, 0, 0.31, 4.2, dark);
          roll(0, 0.5, 0, 0.16, 4.65);
          return;
        }
        if (/Hand Pallet/.test(n)) {
          for (const s of pair) {
            part(orange, 0.4, 0.18, s * 0.5, 3.4, 0.2, 0.3);
            roll(1.8, 0.12, s * 0.5, 0.24, 0.28, dark);
          }
          part(orange, -1.3, 0.44, 0, 0.48, 0.73, 1.4);
          roll(-1.7, 0.25, 0, 0.5, 0.4, dark);
          part(steel, -1.65, 1, 0, 0.22, 1.2, 0.22, true);
          part(dark, -1.83, 1.96, 0, 0.1, 1.5, 0.1).rotation.z = 0.23;
          roll(-2, 2.72, 0, 0.13, 1.1, dark);
          return;
        }
        if (/Scissor/.test(n)) {
          for (const s of pair)
            for (const a of pair)
              part(
                a === 1 ? orange : dark,
                0,
                1,
                s * 0.76,
                3,
                0.14,
                0.12,
              ).rotation.z = a * 0.56;
          for (const y of [0.13, 1.87])
            part(y > 1 ? orange : dark, 0, y, 0, 3.5, 0.23, 1.97);
          return;
        }
        if (overhead) {
          for (const x of [-L * 0.4, L * 0.4]) {
            for (const z of pair) leg(x, 2.95, z * 0.8);
            part(steel, x, 2.91, 0, 0.14, 0.17, 1.81);
          }
          for (const y of [2.5, 2.8]) part(c, 0, y, 0, L, 0.065, 0.32);
          part(steel, 0, 2.65, 0, L, 0.27, 0.09);
          for (let k = 0; k < 5; k++) {
            const x = L * (k - 2) * 0.19;
            for (const a of pair)
              roll(x + a * 0.095, 2.63, 0, 0.18, 0.37, dark);
            part(dark, x, 2.41, 0, 0.29, 0.16, 0.43);
            part(steel, x, 1.95, 0, 0.055, 0.81, 0.055);
            part(c, x, 1.56, 0, 0.075, 0.08, 1.07);
            for (const a of pair)
              part(dark, x, 1.34, a * 0.48, 0.036, 0.48, 0.038);
          }
          return;
        }
        if (/Screw/.test(n)) {
          const auger = new T.Group();
          root.add(auger);
          auger.rotation.z = /Vertical/.test(n) ? 0 : -1.29;
          auger.position.y = /Vertical/.test(n) ? 2.54 : 1.2;
          part(steel, 0, 0, 0, 0.22, 5, 0.22, true, auger);
          for (let j = 0; j < 130; j++) {
            const a = j * 0.35;
            part(
              silver,
              0.24 * Math.sin(a),
              j * 0.034 - 2.2,
              0.24 * Math.cos(a),
              0.48,
              0.06,
              0.17,
              false,
              auger,
            ).rotation.y = a - pi / 2;
          }
          for (const y of [-2.3, 2.3])
            part(c, 0, y, 0, 1.06, 0.2, 1.06, true, auger);
          return;
        }
        if (/Vertical/.test(n)) {
          for (const s of pair)
            for (const a of pair) leg(s * 0.93, 4.5, a * 0.8);
          for (const y of [0.2, 4.4]) part(c, 0, y, 0, 2, 0.2, 1.8);
          for (const s of pair) {
            part(steel, s * 0.92, 2.3, 0, 0.14, 4.4, 0.14);
            for (let k = 0; k < 12; k++)
              part(silver, s * 0.92, k * 0.34 + 0.35, 0, 0.03, 0.03, 1.6);
          }
          for (let y = 1; y < 4; y += /Continuous|Chain/.test(n) ? 1 : 4) {
            part(orange, 0, y, 0, 1.75, 0.16, 1.5);
            for (let k = -4; k <= 4; k++)
              roll(0.17 * k, y + 0.09, 0, 0.15, 1.35);
          }
          motor(0.68, 4.68, 0.45);
          return;
        }
        if (spiral || /Curve/.test(n)) {
          const N = spiral ? 125 : 19,
            radius = spiral ? 1.42 : 2.35;
          if (spiral) part(steel, 0, 2, 0, 0.8, 4, 0.8, true);
          for (let k = 0; k < N; k++) {
            const a = (k * (spiral ? 4 * pi : pi / 2)) / N;
            const o = new T.Group();
            root.add(o);
            o.position.set(
              radius * Math.sin(a),
              H + (spiral ? k * 0.024 : 0),
              radius * Math.cos(a),
            );
            o.rotation.y = a;
            if (roller) roll(0, 0, 0, 0.128, w, silver, o);
            else
              part(
                modular ? 0x326a97 : rubber,
                0,
                0,
                0,
                spiral ? 0.21 : 0.25,
                0.086,
                w,
                false,
                o,
              );
            for (const s of pair) {
              part(
                c,
                0,
                -0.09,
                s * w * 0.52,
                spiral ? 0.23 : 0.26,
                0.22,
                0.063,
                false,
                o,
              );
              part(silver, 0, 0.117, s * w * 0.52, 0.26, 0.042, 0.04, false, o);
              if (k % (spiral ? 16 : 6) === 0 && k < 63)
                leg(
                  (radius + s * w * 0.52) * Math.sin(a),
                  o.position.y - 0.18,
                  (radius + s * w * 0.52) * Math.cos(a),
                );
            }
          }
          return;
        }
        const trolley = /Trolley|Work Bench|Workstation/.test(n);
        const len = trolley ? 2.9 : /Rotary/.test(n) ? 2.25 : L;
        const tilt =
          /Inclined|Stacker|Truck|Z Type|Chip|Hinge \/|Bag Handling/.test(n)
            ? 0.245
            : 0;
        const h = /Floor|Tow Line|Inverted/.test(n) ? 0.38 : H + tilt * 1.45;
        const deck = new T.Group();
        root.add(deck);
        deck.position.y = h;
        deck.rotation.z = tilt;
        const b = (c, x, y, z, l, u, v) =>
          part(c, x, y, z, l, u, v, false, deck);
        if (/Rotary/.test(n)) {
          part(steel, 0, 0.38, 0, 1.1, 0.74, 1.1, true);
          part(orange, 0, 0.78, 0, 2.66, 0.14, 2.66, true);
        }
        if (!/Rotary|Rubber Conveyor Belt|Wire Mesh Belt/.test(n))
          for (const a of mobile ? [-0.43, 0, 0.43] : [-0.42, 0.42]) {
            const x = a * len,
              y = h + x * Math.tan(tilt) - 0.18;
            for (const s of pair) leg(x, y, s * w * 0.48, mobile || trolley);
            part(steel, x, y * 0.34, 0, 0.072, 0.072, w);
          }
        if (trolley) {
          b(steel, 0, 0, 0, len, 0.14, w);
          b(c, 0, -0.71, 0, len, 0.09, w);
        } else if (roller) {
          const N = Math.floor(len * (/Mini/.test(n) ? 10 : 6));
          for (let k = 0; k < N; k++) {
            const x = len * ((k + 0.5) / N - 0.5);
            if (/Wheel/.test(n))
              for (let j = -3; j <= 3; j++)
                roll(x, 0, (j * w) / 8, 0.137, 0.066, silver, deck);
            else roll(x, 0, 0, (len / N) * 0.89, w, silver, deck);
            roll(x, 0, 0, 0.048, w + 0.19, steel, deck);
          }
        } else if (/Pallet|Drag Chain|Accumulator|Inverted|Tow Line/.test(n)) {
          for (const s of pair)
            for (let k = 0; k < 40; k++)
              b(
                steel,
                ((k - 19.5) * len) / 40,
                0.035,
                s * w * 0.35,
                len / 41,
                0.1,
                0.16,
              );
        } else {
          b(rubber, 0, -0.07, 0, len, 0.14, w);
          if (slat || modular)
            for (let k = 0; k < 50; k++)
              b(
                slat ? silver : 0x327898,
                ((k - 24.5) * len) / 50,
                0.014,
                0,
                len / 52,
                0.03,
                w,
              );
          if (tilt && !/Truck/.test(n))
            for (let k = -4; k <= 4; k++)
              b(steel, (k * len) / 10, 0.052, 0, 0.04, 0.11, w * 0.94);
        }
        for (const s of pair) {
          b(c, 0, -0.101, s * (w / 2 + 0.035), len, 0.204, 0.069);
          b(steel, 0, -0.208, s * (w / 2 + 0.035), len, 0.03, 0.08);
          if (!trolley) {
            b(silver, 0, 0.14, s * (w / 2 + 0.024), len, 0.039, 0.036);
            for (let k = -4; k <= 4; k++) {
              const x = k * len * 0.117;
              b(steel, x, 0.033, s * (w / 2 + 0.054), 0.033, 0.245, 0.052);
              roll(x, -0.05, s * (w / 2 + 0.083), 0.04, 0.028, silver, deck);
            }
            if (/Flexible|Expandable/.test(n))
              for (let k = -4; k <= 4; k++)
                for (const m of pair)
                  b(
                    silver,
                    (k * len) / 10,
                    -0.4,
                    s * w * 0.52,
                    len * 0.13,
                    0.045,
                    0.04,
                  ).rotation.z = m * 0.68;
          }
        }
        if (/Telescopic|Truck/.test(n))
          for (let k = 0; k < 3; k++)
            b(
              k === 2 ? dark : orange,
              -len * 0.31,
              -0.27 - k * 0.12,
              0,
              len * (0.51 - 0.074 * k),
              0.107,
              w + 0.15 + 0.05 * k,
            );
        if (
          !/Gravity|Manual|Free Roller|Skate|Flexible Roller|Trolley|Work|Wire Mesh Belt|Rubber Conveyor Belt/.test(
            n,
          )
        ) {
          motor(len * 0.36, h + len * 0.36 * tilt - 0.29, w * 0.5 + 0.17);
          b(silver, -len * 0.31, -0.19, w * 0.55 + 0.11, 0.44, 0.36, 0.22);
          b(dark, -len * 0.33, -0.16, w * 0.55 + 0.23, 0.13, 0.079, 0.02);
          roll(
            -len * 0.29,
            -0.17,
            w * 0.55 + 0.24,
            0.066,
            0.05,
            0xc64120,
            deck,
          );
        }
        if (/Ball Type/.test(n)) {
          for (let j = -12; j <= 12; j++)
            for (let k = -2; k <= 2; k++)
              roll((j * len) / 26, 0.06, k * 0.18, 0.08, 0.08, silver, deck);
        }
        if (/Sort/.test(n)) {
          for (const a of pair) {
            b(silver, a * 0.14, 0.45, -w * 0.51, 0.06, 0.9, 0.06);
            b(orange, a * 0.14, 0.91, 0, 0.085, 0.08, w * 1.16);
          }
          b(silver, 0, 0.91, 0, 0.46, 0.15, 0.24);
          for (let j = -3; j <= 3; j++) {
            roll(
              len * 0.26 + j * 0.142,
              h - 0.03,
              0.94,
              0.13,
              1,
              steel,
            ).rotation.y = pi / 2;
          }
          for (const s of pair) leg(len * 0.26 + s * 0.5, h - 0.11, 1.22);
          b(orange, 0.5, 0.24, 0, 0.07, 0.15, w * 0.87).rotation.y = 0.53;
        }
        if (station) {
          for (const x of [-0.4, 0, 0.4])
            for (const s of pair)
              b(silver, x * len, 0.64, w * 0.55 * s, 0.055, 1.4, 0.055);
          for (const s of pair) {
            b(steel, 0, 1.33, s * w * 0.55, len * 0.88, 0.066, 0.065);
            b(silver, 0, 0, w * 0.69 * s, len, 0.066, 0.28);
          }
          for (const x of [-0.4, 0, 0.4])
            b(c, x * len, 1.35, 0, 0.16, 0.075, w * 1.18);
        }
      }
      window.renderProduct = (p, i, view) => {
        if (view === 0) build(p, i);
        const bounds = new T.Box3().setFromObject(root),
          center = bounds.getCenter(new T.Vector3());
        camera.position.copy(center).add(
          new T.Vector3(
            ...[
              [-6, 4, 7],
              [5, 3, 9],
              [-2, 11, 3],
            ][view],
          ),
        );
        camera.lookAt(center);
        camera.zoom = 1;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        let max = 0;
        root.traverse((o) => {
          if (o.geometry)
            for (const x of [-0.5, 0.5])
              for (const y of [-0.5, 0.5])
                for (const z of [-0.5, 0.5]) {
                  const pos = new T.Vector3(x, y, z)
                    .applyMatrix4(o.matrixWorld)
                    .project(camera);
                  max = Math.max(max, Math.abs(pos.x), Math.abs(pos.y));
                }
        });
        camera.zoom = 0.85 / max;
        camera.updateProjectionMatrix();
        r.render(scene, camera);
        return r.domElement.toDataURL("image/webp", 0.88).split(",")[1];
      };
    }, moduleText);
    for (const [i, p] of products.entries()) {
      const dir = "public/images/products/" + p.slug;
      fs.mkdirSync(dir, { recursive: true });
      if (fs.existsSync(dir + "/3.webp")) continue;
      for (let v = 0; v < 3; v++) {
        const data = await page.evaluate(
          ([p, i, v]) => window.renderProduct(p, i, v),
          [p, i, v],
        );
        const buf = Buffer.from(data, "base64");
        fs.writeFileSync(dir + "/" + (v + 1) + ".webp", buf);
        if (i % 25 === 0 && v === 0) {
          await sharp(buf)
            .resize(420)
            .jpeg()
            .toFile(".qa/art-" + i + ".jpg");
          console.log(i, p.name);
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
