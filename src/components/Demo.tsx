"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Drive } from "./conveyor";
import "./demo.css";

const Machine = dynamic(() => import("./Machine"), { ssr: false });

export default function Demo({ truck = false }: { truck?: boolean }) {
  const id = truck ? "truck" : "projects";
  const outer = useRef<HTMLElement>(null);
  const drive = useRef<Drive>({ distance: 0, loading: 0 });
  const [complete, setComplete] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(0);

  useEffect(() => {
    const section = outer.current!;
    const state = drive.current;
    // Only load Three.js near the viewport. Warmup never starts playback.
    let disposed = false;
    let trigger: { kill: () => void } | undefined;
    function prepare() {
      if (!disposed) setNear(true);
    }
    function watch() {
      window.removeEventListener("scroll", watch);
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([{ gsap }, { ScrollTrigger }]) => {
          if (disposed) return;
          gsap.registerPlugin(ScrollTrigger);
          trigger = ScrollTrigger.create({
            trigger: section,
            start: "top bottom+=280",
            end: "bottom top-=280",
            pin: false,
            onEnter: prepare,
            onEnterBack: prepare,
          });
          if (ScrollTrigger.isInViewport(section)) prepare();
        })
        .catch(prepare);
    }
    if (window.scrollY > 0) watch();
    else window.addEventListener("scroll", watch, { passive: true });

    const header = document.querySelector("header");
    let previousY = Math.max(0, window.scrollY);
    let previousTime = performance.now();
    let idle: number | undefined;

    function pause() {
      if (idle === undefined) return;
      window.clearTimeout(idle);
      idle = undefined;
      setSpeed(0);
    }

    function onScroll() {
      const y = Math.max(0, window.scrollY);
      const delta = y - previousY;
      const now = performance.now();
      const elapsed = now - previousTime;
      previousY = y;
      previousTime = now;
      if (delta <= 0) return pause();

      const { top, bottom } = section.getBoundingClientRect();
      const visible = window.innerHeight - top;
      if (visible <= 0) return pause();

      // A fresh crossing from above restarts the loop. A partial upward
      // scroll leaves the last pose intact for the next downward step.
      if (visible <= delta) {
        state.distance = 0;
        state.loading = 0;
        setComplete(false);
      }
      if (bottom <= (header?.offsetHeight ?? 0)) {
        if (truck && state.loading < 1) {
          state.loading = 1;
          state.render?.();
          setComplete(true);
        }
        return pause();
      }
      const metres = Math.min(delta, visible) * 0.01;
      state.distance += metres;
      if (truck) {
        if (state.loading >= 1) return pause();
        // Use only forward travel. Finish while the cutaway is still visible.
        state.loading = Math.min(
          1,
          Math.max(
            0,
            ((state.distance * 100) / section.offsetHeight - 0.28) / 0.91,
          ),
        );
        if (state.loading === 1) setComplete(true);
      }
      state.render?.();
      if (truck && (state.loading === 0 || state.loading === 1)) return pause();

      // The timeout only clears the readout. No frames run between scrolls.
      const seconds = Math.max(16, Math.min(elapsed, 120)) / 1000;
      setSpeed(Math.max(0.1, Math.round((metres / seconds) * 10) / 10));
      window.clearTimeout(idle);
      idle = window.setTimeout(pause, 120);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      disposed = true;
      trigger?.kill();
      window.removeEventListener("scroll", watch);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [truck]);
  return (
    <section
      className="track"
      ref={outer}
      id={id}
      aria-label={
        truck ? "Truck loading simulation" : "Warehouse conveyor simulation"
      }
    >
      <div className={near ? "demo visibleDemo" : "demo"}>
        {near && <Machine truck={truck} drive={drive} onReady={setReady} />}
        <div className="wrap demoInner">
          <div className="demoHeading">
            <div className="eyebrow">Interactive 3D / 0{truck ? 2 : 1}</div>
            <h2>
              {truck ? "Truck Loading" : "Warehouse Loading"}
              <br /> Conveyor
            </h2>
          </div>
          <div className="hud">
            <div className="status">
              <span>Status</span>
              <b>
                <i />
                {speed > 0 ? "RUNNING" : "PAUSED"}
              </b>
            </div>
            <div>
              <span>Belt Speed</span>
              <strong>{speed.toFixed(1)} m/s</strong>
            </div>
          </div>
          {!ready && <span className="loading">Preparing 3D demo…</span>}
          <div className={complete ? "driveHint finished" : "driveHint"}>
            {complete
              ? "LOADING COMPLETE - READY TO DISPATCH"
              : "SCROLL KARO - CONVEYOR TUMHARE SCROLL SE CHALEGA"}
          </div>
        </div>
      </div>
    </section>
  );
}
