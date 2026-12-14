import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { atmosphere, shade } from "./materials";

type Shot = [number, number, number, number, number, number, number];
// Eye, target, horizontal coverage at the subject
const views: Record<string, Shot> = {
  "/": [0, 3.15, 16, 0, 3.75, 0, 20],
  "/wallet": [-20.65, 3.17, 8, -20.65, 3, 0, 12],
  "/sessions": [12.82, 2.15, 1.8, 10.5, 3.36, -7, 13.4],
  "/mentor": [17.4, 3.42, 9.3, 17.4, 2.63, 0, 12.6],
};
const portrait: Record<string, Shot> = {
  "/": [3.88, 3.65, 15, 3.88, 4.04, 0, 8.8],
  "/wallet": [-18, 3.17, 8, -18, 3, 0, 8.2],
  "/sessions": [13, 2.6, 1.8, 13, 3.5, -6, 10],
  "/mentor": [20, 3.6, 10, 20, 2.76, 0, 8.25],
};
const V = T.Vector3;
export function start(
  canvas: HTMLCanvasElement,
  route: string,
  ready: (state: "live" | "failed") => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.12, 170);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = innerWidth < 800;
  const { sea, env, clock } = atmosphere(renderer, scene, compact);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.81;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const sun = new T.DirectionalLight(0xffe4ca, 3.3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 14,
    bottom: -14,
    near: 0.5,
    far: 65,
  });
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.00015;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target, new T.HemisphereLight(0xdcdcff, 0xffd4e1, 0.97));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const loaded = new Map<string, Promise<void>>();
  const eye = new V(),
    aim = new V(),
    dest = new V(),
    focus = new V();
  const pointer = new T.Vector2(),
    look = new V(),
    anchor = new V();
  const pages: { node: T.Object3D; base: T.Quaternion; side: number; index: number }[] = [];
  let axis: T.Object3D | undefined, token: T.Object3D | undefined, meridian: T.Object3D | undefined;
  let originX = 0;
  let alive = true,
    discarded = false,
    frame = 0,
    last = 0,
    time = 0,
    spin = 0,
    tilt = 0,
    dirty = true,
    first = true,
    shown = false,
    version = 0;
  let fov = 40,
    width = 0,
    height = 0,
    offset = 0,
    visible = true,
    scroll = 0,
    slow = 0;
  const ctrl = new AbortController(),
    options = { signal: ctrl.signal };
  const host = canvas.parentElement!;
  function load(name: string) {
    if (!loaded.has(name))
      loaded.set(
        name,
        loader
          .loadAsync(import.meta.env.BASE_URL + "atlas/" + name + ".glb")
          .then(({ scene: model }) => {
            model.traverse((node) => {
              if (node instanceof T.Mesh) {
                node.castShadow = !node.material.name.startsWith("Ridge");
                node.receiveShadow = true;
                if (node.material.metalness > 0.5 || node.material.name === "Nacre")
                  node.material.envMap = env.texture;
                shade(node.material);
              }
              if (/^(Recto|Verso)\d$/.test(node.name))
                pages.push({
                  node,
                  base: node.quaternion.clone(),
                  side: node.name.startsWith("R") ? 1 : -1,
                  index: Number(node.name.slice(-1)),
                });
              if (node.name === "Meridian") meridian = node;
              if (node.name === "Axis") axis = node;
              if (node.name === "Token") token = node;
            });
            if (!alive) {
              dispose(model);
              return;
            }
            model.name = name;
            scene.add(model);
            dirty = true;
          }),
      );
    return loaded.get(name)!;
  }
  function fail(error: unknown) {
    if (!alive) return;
    console.error("Living Atlas renderer stopped", error);
    discarded = true;
    ready("failed");
  }
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    const ratio = width / height;
    const tall = matchMedia("(max-width:729px), (max-aspect-ratio:11/10)").matches;
    const [x, y, z, u, v, w, span] = (tall ? portrait : views)[route] ?? views["/"]!;
    dest.set(x, y, z);
    focus.set(u, v, w);
    const coverage = tall
      ? Math.max(span, ratio * (route === "/" ? 13.9 : 8.3))
      : Math.max(span, ratio * (route === "/" ? 9.5 : 5.8));
    if (!tall && route != "/sessions") {
      const dx = (span - coverage) * 0.21;
      dest.x += dx;
      focus.x += dx;
    }
    fov = (2 * Math.atan(coverage / (2 * ratio * dest.distanceTo(focus))) * 180) / Math.PI;
    offset = tall ? -0.18 : 0;
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.35 : 1.55, 1850 / width));
    renderer.setSize(width, height, false);
    camera.aspect = ratio;
    if (first) {
      aim.copy(focus);
      eye.copy(dest);
      if (!motion.matches) {
        eye.z += 1.75;
        eye.x -= 0.52;
        eye.y += 0.38;
      }
      originX = eye.x;
      camera.fov = fov;
      first = false;
    }
    dirty = true;
  }
  function navigate(next: string) {
    originX = eye.x;
    route = next;
    const id = ++version;
    resize();
    spin = tilt = 0;
    const part = route === "/wallet" ? "mint" : route === "/mentor" ? "studio" : "coast";
    Promise.all([load("coast"), load(part)])
      .then(() => {
        if (id !== version || !alive || discarded) return;
        shown = true;
        dirty = true;
      })
      .catch(fail);
  }
  function move(e: PointerEvent) {
    pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  }
  function reset() {
    pointer.set(0, 0);
  }
  function turn(e: Event) {
    const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
    spin += x;
    tilt = T.MathUtils.clamp(tilt + y, -0.52, 0.52);
    dirty = true;
  }
  function onScroll() {
    scroll = Math.min(scrollY / (height || 1), 1);
    dirty = true;
  }
  function lost(event: Event) {
    event.preventDefault();
    fail("WebGL context lost");
  }
  window.addEventListener("pointermove", move, options);
  document.addEventListener("pointerleave", reset, options);
  window.addEventListener("atlas-turn", turn, options);
  window.addEventListener("scroll", onScroll, options);
  motion.addEventListener("change", resize, options);
  canvas.addEventListener("webglcontextlost", lost, options);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver((entries) => {
    visible = !!entries[0]?.isIntersecting;
    dirty = true;
  });
  visibility.observe(host);
  const q = new T.Quaternion(),
    zAxis = new V(0, 0, 1);
  let announced = false;
  function draw(now: number) {
    if (!alive || discarded) return;
    schedule();
    const reduced = motion.matches;
    if (!shown || !visible || document.hidden || !width || !height || (reduced && !dirty)) return;
    const elapsed = (now - last) / 1000;
    if (elapsed < (compact ? 0.032 : 0.016)) return;
    if (elapsed > 0.048 && elapsed < 0.15 && slow++ === 42 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1);
    }
    const dt = Math.min(0.08, elapsed);
    last = now;
    dirty = false;
    time = reduced ? 0 : time + dt;
    const damping = reduced ? 1 : 1 - Math.exp(-dt * 4.7);
    eye.lerp(dest, damping);
    aim.lerp(focus, damping);
    camera.fov += (fov - camera.fov) * damping;
    camera.setViewOffset(width, height, 0, height * offset, width, height);
    camera.position.copy(eye);
    if (!reduced) {
      // Bow out over the water while crossing the colonnade.
      camera.position.z +=
        Math.min(7, Math.abs(eye.x - dest.x) * 1.35) *
        Math.min(1, Math.abs(eye.x - originX) * 0.42);
      camera.position.x += pointer.x * 0.34 + Math.sin(time * 0.34) * 0.12;
      camera.position.y += pointer.y * 0.19 + Math.sin(time * 0.55) * 0.085 + scroll * 0.43;
      camera.position.z -= scroll * 1.54;
    }
    look.copy(aim);
    if (!reduced) {
      look.x += pointer.x * 0.115;
      look.y += pointer.y * 0.08;
    }
    camera.lookAt(look);
    sun.target.position.set(aim.x, 2, -1);
    sun.position.set(aim.x - 14, 13, 6.6 + Math.sin(time * 0.17) * 1.6);
    clock.value = time;
    for (const { node, base, index, side } of pages) {
      node.quaternion
        .copy(base)
        .multiply(
          q.setFromAxisAngle(
            zAxis,
            side * (index - 1) * 0.033 * Math.sin(time * 1.23 + index * 0.59 + side * 0.27),
          ),
        );
    }
    if (meridian) {
      meridian.rotation.y = 0.23 + Math.sin(time * 0.38) * 0.32;
      meridian.rotation.x = 0.97 + Math.sin(time * 0.51) * 0.12;
    }
    if (axis) axis.rotation.y = 0.32 * Math.sin(time * 0.72);
    if (token) {
      const yaw = 0.29 + spin + (reduced ? 0 : pointer.x * 0.58 + Math.sin(time * 0.83) * 0.25);
      token.rotation.y += (yaw - token.rotation.y) * damping;
      token.rotation.x += (tilt + (reduced ? 0 : -pointer.y * 0.28) - token.rotation.x) * damping;
    }
    // Keep the substantial secondary meshes out of both passes away from their rooms.
    for (const child of scene.children) {
      if (child.name === "mint") child.visible = eye.x < -6;
      if (child.name === "studio") child.visible = eye.x > 7;
    }
    renderer.render(scene, camera);
    if (!announced && renderer.info.render.triangles > 1000) {
      announced = true;
      ready("live");
    }
    const marker = host.querySelector<HTMLElement>("[data-anchor]");
    if (marker) {
      if (route === "/wallet") anchor.set(-18, 3, 0);
      else if (route === "/mentor") anchor.set(20, 2.2, 0);
      else if (route === "/sessions") anchor.set(13, 3.6, -5);
      else anchor.set(4, 4.12, 0);
      anchor.project(camera);
      marker.style.left = (anchor.x + 1) * 50 + "%";
      marker.style.top = (1 - anchor.y) * 50 + "%";
    }
  }
  function dispose(object: T.Object3D) {
    object.traverse((node) => {
      if (node instanceof T.Mesh) {
        node.geometry.dispose();
        node.material.dispose();
      }
    });
  }
  navigate(route);
  function loop(now: number) {
    try {
      draw(now);
    } catch (e) {
      fail(e);
    }
  }
  // Keep all frames inside the same error boundary, including context errors.
  function schedule() {
    frame = requestAnimationFrame(loop);
  }
  schedule();
  return {
    navigate,
    stop() {
      alive = false;
      ctrl.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      sea.dispose();
      env.dispose();
      sun.shadow.dispose();
      dispose(scene);
      renderer.dispose();
    },
  };
}
