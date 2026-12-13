import type { Drive } from "./conveyor";
export interface MachineProps {
  truck: boolean;
  drive: React.MutableRefObject<Drive>;
  onReady: (v: boolean) => void;
}
import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei/core/Environment";
import * as T from "three";
import { buildMachine } from "./model";
import { softwareRenderer } from "./software";

function frame(
  cam: T.OrthographicCamera,
  size: { width: number; height: number },
  truck: boolean,
) {
  const phone = size.width < 740 && size.height > size.width;
  const target = new T.Vector3(truck ? -0.39 : -0.13, truck ? 1.43 : 1.03, 0);
  cam.position.set(truck ? 3.1 : phone ? 10 : 6, phone ? 7.2 : 5.3, 11);
  cam.lookAt(target);
  cam.zoom = Math.min(
    size.width / (truck ? 12.75 : phone ? 9.6 : 10.7),
    size.height / (truck ? 8.2 : 8.45),
  );
  cam.updateProjectionMatrix();
}

function Assembly({ truck, drive, onReady }: MachineProps) {
  const model = useMemo(() => buildMachine(truck), [truck]);
  const { camera, invalidate, size } = useThree();
  useLayoutEffect(() => {
    frame(camera as T.OrthographicCamera, size, truck);
    invalidate();
  }, [camera, size, truck, invalidate]);
  useLayoutEffect(() => {
    const state = drive.current;
    state.render = () => {
      model.update(state);
      invalidate();
    };
    state.render();
    onReady(true);
    return () => {
      state.render = undefined;
      model.dispose();
    };
  }, [model, drive, invalidate, onReady]);
  return (
    <>
      <Environment map={model.environment} environmentIntensity={0.81} />
      <hemisphereLight args={["#e6f0ff", "#97969b", 1.05]} />
      <directionalLight
        position={[3, 9, 5]}
        color="#fff1db"
        intensity={2.05}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.018}
        shadow-bias={-0.0003}
      />
      <directionalLight
        position={[-4, 5, -3]}
        intensity={2.1}
        color="#d7eaff"
      />
      <primitive object={model.root} dispose={null} />
    </>
  );
}
function Software({ truck, drive, onReady }: MachineProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!,
      cam = new T.OrthographicCamera();
    const model = buildMachine(truck),
      state = drive.current;
    const draw = softwareRenderer(canvas, model.root, cam);
    state.render = () => {
      model.update(state);
      draw();
    };
    const observer = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      frame(cam, canvas, truck);
      state.render?.();
    });
    observer.observe(canvas);
    onReady(true);
    return () => {
      observer.disconnect();
      model.dispose();
      state.render = undefined;
    };
  }, [truck, drive, onReady]);
  return <canvas ref={ref} className="w-full h-full" />;
}
let available: boolean | undefined;
function supportsWebGL() {
  if (available === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    available = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return available;
}
export default function Machine(props: MachineProps) {
  return (
    <div className="machine" aria-hidden="true">
      {supportsWebGL() ? (
        <Canvas
          orthographic
          frameloop="demand"
          shadows="soft"
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, toneMapping: T.NoToneMapping }}
          camera={{ near: 0.1, far: 100 }}
        >
          <Assembly {...props} />
        </Canvas>
      ) : (
        <Software {...props} />
      )}
    </div>
  );
}
