"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFinePointer, useReducedMotionPref } from "@/lib/use-media";
import { haptic } from "@/lib/haptics";

type PermissionCapable = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * Optional device-tilt parallax for phones/tablets. Opt-in only, with the iOS
 * permission flow (must be triggered from a tap). Hidden when unsupported, on
 * fine pointers, or with reduced motion.
 */
export function GyroParallax({ children }: { children: ReactNode }) {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"off" | "on" | "denied">("off");

  useEffect(() => {
    // capability check must run client-side
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(typeof window !== "undefined" && "DeviceOrientationEvent" in window);
  }, []);

  useEffect(() => {
    if (state !== "on") return;
    const el = ref.current;
    let raf = 0;
    const onOrient = (e: DeviceOrientationEvent) => {
      const gx = Math.max(-20, Math.min(20, e.gamma ?? 0)) / 20; // left/right
      const gy = Math.max(-20, Math.min(20, (e.beta ?? 45) - 45)) / 20; // front/back around a natural hold
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el?.style.setProperty(
          "transform",
          `translate3d(${gx * 10}px, ${gy * 8}px, 0) rotateX(${-gy * 4}deg) rotateY(${gx * 5}deg)`,
        );
      });
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("deviceorientation", onOrient);
      el?.style.removeProperty("transform");
    };
  }, [state]);

  const enable = async () => {
    haptic(8);
    if (state === "on") return setState("off");
    const DOE = DeviceOrientationEvent as PermissionCapable;
    try {
      if (typeof DOE.requestPermission === "function") {
        const res = await DOE.requestPermission();
        setState(res === "granted" ? "on" : "denied");
      } else {
        setState("on");
      }
    } catch {
      setState("denied");
    }
  };

  const showToggle = supported && !fine && !reduced;

  return (
    <div className="[perspective:1200px]">
      <div ref={ref} className="transition-transform duration-300 ease-out will-change-transform">
        {children}
      </div>
      {/* space reserved on touch screens (no layout shift when the toggle appears) */}
      <div className="mt-3 hidden min-h-11 motion-reduce:hidden pointer-coarse:block">
        {showToggle && (
          <button
            type="button"
            onClick={enable}
            aria-pressed={state === "on"}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 font-mono text-[0.7rem] text-muted transition-transform active:scale-95"
          >
            <span className={`size-1.5 rounded-full ${state === "on" ? "bg-accent" : "bg-subtle"}`} />
            {state === "on" ? "Tilt parallax on" : state === "denied" ? "Motion access denied" : "Enable tilt parallax"}
          </button>
        )}
      </div>
    </div>
  );
}
