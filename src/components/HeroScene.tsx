import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import type { start } from "@/atlas/world";
function turn(x: number, y = 0) {
  window.dispatchEvent(new CustomEvent("atlas-turn", { detail: { x, y } }));
}
export default function HeroScene({ route, onExplore }: { route: string; onExplore: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<ReturnType<typeof start> | null>(null);
  const active = useRef(route);
  const [status, setStatus] = useState<"loading" | "live" | "failed">("loading");
  const [attempt, retry] = useState(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    active.current = route;
    world.current?.navigate(route);
  }, [route]);
  useEffect(() => {
    let alive = true;
    import("@/atlas/world")
      .then((module) => {
        if (alive && canvas.current)
          world.current = module.start(canvas.current, active.current, setStatus);
      })
      .catch((error) => {
        console.error("Atlas unavailable", error);
        if (alive) setStatus("failed");
      });
    return () => {
      alive = false;
      world.current?.stop();
      world.current = null;
    };
  }, [attempt]);
  const name = route === "/" ? "discovery" : route.slice(1);
  const image = import.meta.env.BASE_URL + "atlas/" + name;
  return (
    <div className="scenery" data-scene-ready={status === "live"} data-renderer={status}>
      <picture>
        <source
          media="(max-width:729px), (max-aspect-ratio:11/10)"
          srcSet={image + "-portrait.webp"}
        />
        <img alt="" fetchPriority="high" src={image + ".webp"} />
      </picture>
      <canvas ref={canvas} key={attempt} aria-hidden="true" />
      {status === "failed" && (
        <button
          className="retry"
          onClick={() => {
            setStatus("loading");
            retry(attempt + 1);
          }}
        >
          Still view · Retry 3D
        </button>
      )}
      {route !== "/wallet" && status === "live" && (
        <button data-anchor className="inscription" onClick={onExplore}>
          <span>
            {route === "/"
              ? "Open the skill catalogue"
              : route === "/sessions"
                ? "Open your timeline"
                : "See your offers"}{" "}
            ↓
          </span>
        </button>
      )}
      {route === "/wallet" && status === "live" && (
        <button
          className="turn"
          data-anchor
          aria-label="Rotate credit token. Drag or use arrow keys"
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              turn(
                e.key === "ArrowLeft" ? -0.55 : e.key === "ArrowRight" ? 0.55 : 0,
                e.key === "ArrowUp" ? -0.2 : e.key === "ArrowDown" ? 0.2 : 0,
              );
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pointer.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (pointer.current) {
              turn(
                (e.clientX - pointer.current.x) * 0.018,
                (e.clientY - pointer.current.y) * 0.009,
              );
              pointer.current = { x: e.clientX, y: e.clientY };
            }
          }}
          onLostPointerCapture={() => (pointer.current = null)}
          onClick={(e) => {
            if (e.detail === 0) turn(Math.PI);
          }}
        >
          <span>
            <MoveHorizontal size={15} />
            Drag to rotate
          </span>
        </button>
      )}
    </div>
  );
}
