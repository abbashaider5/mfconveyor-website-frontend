import * as T from "three";

// The same 3D model can be drawn on a 2D canvas on devices without WebGL 2.
// Project the visible faces of each part, keeping the canvas textures and drive timing.
export function softwareRenderer(
  canvas: HTMLCanvasElement,
  root: T.Group,
  cam: T.OrthographicCamera,
) {
  const ctx = canvas.getContext("2d")!;
  const toScreen = new T.Matrix4(),
    instance = new T.Matrix4(),
    transform = new T.Matrix4();
  const axes = [
    [0, 4, 8],
    [8, 4, 0],
    [0, 8, 4],
  ];
  let pixels = ctx.createImageData(1, 1);
  let zBuffer = new Float32Array(1);
  const maps = new Map<HTMLCanvasElement, ImageData>();
  const bounds = new T.Vector3();
  function part(mesh: T.Mesh, world: T.Matrix4) {
    const mat = mesh.material as T.MeshStandardMaterial;
    if (mat instanceof T.ShadowMaterial) return;
    const geo = mesh.geometry;
    const flat = geo.type === "PlaneGeometry",
      round = geo.type === "CylinderGeometry";
    if (!geo.boundingBox) geo.computeBoundingBox();
    geo.boundingBox!.getSize(bounds);
    transform.multiplyMatrices(toScreen, world);
    const a = transform.elements.slice();
    const scales = bounds.toArray();
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) a[i * 4 + j] *= scales[i];
    const texture = mat.map?.image as HTMLCanvasElement | undefined;
    if (texture && !maps.has(texture))
      maps.set(
        texture,
        texture
          .getContext("2d")!
          .getImageData(0, 0, texture.width, texture.height),
      );
    const map = texture ? maps.get(texture) : undefined;
    const x = a[12],
      y = a[13],
      depth = a[14];
    for (const [u, v, n] of axes) {
      if (flat && n !== 8) continue;
      const direction = a[n + 2] < 0 ? -1 : 1;
      const px = x + (a[n] * direction) / 2,
        py = y + (a[n + 1] * direction) / 2;
      const det = a[u] * a[v + 1] - a[u + 1] * a[v];
      if (Math.abs(det) < 0.06 || (round && n === 0)) continue;
      const color = mat.color
        .clone()
        .multiplyScalar(n === 4 ? 1.2 : n === 8 ? 0.88 : 0.6)
        .convertLinearToSRGB();
      // Each face projects to a parallelogram. Invert the basis at each
      // covered pixel so near and far parts of a long beam occlude correctly.
      const dx = (Math.abs(a[u]) + Math.abs(a[v])) / 2;
      const dy = (Math.abs(a[u + 1]) + Math.abs(a[v + 1])) / 2;
      const left = Math.max(0, Math.ceil(px - dx)),
        right = Math.min(pixels.width - 1, px + dx);
      const bottom = Math.min(pixels.height - 1, py + dy),
        data = pixels.data;
      const faceZ = depth + Math.abs(a[n + 2]) / 2;
      for (let iy = Math.max(0, Math.ceil(py - dy)); iy <= bottom; iy++) {
        for (let ix = left; ix <= right; ix++) {
          const s = ((ix - px) * a[v + 1] - (iy - py) * a[v]) / det;
          const t = ((iy - py) * a[u] - (ix - px) * a[u + 1]) / det;
          if (
            Math.abs(s) > 0.5 ||
            Math.abs(t) > 0.5 ||
            (round && n === 8 && s * s + t * t > 0.25)
          )
            continue;
          const pos = iy * pixels.width + ix,
            z = faceZ + s * a[u + 2] + t * a[v + 2];
          if (z < zBuffer[pos]) continue;
          const j = pos * 4;
          if (map) {
            const tx = (s + 0.5) * mat.map!.repeat.x + mat.map!.offset.x;
            const i =
              (Math.floor((tx - Math.floor(tx)) * map.width) +
                Math.min(map.height - 1, Math.floor((0.5 - t) * map.height)) *
                  map.width) *
              4;
            if (!map.data[i + 3]) continue;
            data[j] = map.data[i];
            data[j + 1] = map.data[i + 1];
            data[j + 2] = map.data[i + 2];
            data[j + 3] = map.data[i + 3];
          } else {
            data[j] = color.r * 255;
            data[j + 1] = color.g * 255;
            data[j + 2] = color.b * 255;
            data[j + 3] = 255;
          }
          zBuffer[pos] = z;
        }
      }
    }
  }
  return () => {
    cam.updateMatrixWorld();
    root.updateMatrixWorld();
    toScreen
      .makeScale(cam.zoom, -cam.zoom, 1)
      .setPosition(canvas.width / 2, canvas.height / 2, 0)
      .multiply(cam.matrixWorldInverse);
    if (!canvas.width || !canvas.height) return;
    if (pixels.width !== canvas.width || pixels.height !== canvas.height) {
      pixels = ctx.createImageData(canvas.width, canvas.height);
      zBuffer = new Float32Array(canvas.width * canvas.height);
    }
    zBuffer.fill(-Infinity);
    pixels.data.fill(0);
    root.traverseVisible((obj) => {
      if (obj instanceof T.InstancedMesh) {
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, instance);
          part(obj, instance.premultiply(obj.matrixWorld));
        }
      } else if (obj instanceof T.Mesh) part(obj, obj.matrixWorld);
    });
    ctx.putImageData(pixels, 0, 0);
  };
}
