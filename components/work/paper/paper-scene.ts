// Runs inside paper.worker.ts, never on the page itself: starting WebGL and
// building the paper took over half a second, and the page froze for it.
import {
  AmbientLight, BufferAttribute, BufferGeometry, DirectionalLight, DoubleSide, Euler, Mesh, MeshLambertMaterial, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShadowMaterial, SRGBColorSpace, Texture, Vector3, WebGLRenderer,
} from "three";
import { loadCrumple, pose } from "./crumple";

/** How far the canvas reaches past the poster on each side, as a share of it. Matches .paper in the CSS. */
const MARGIN = 0.26;
/** The ball's width: as much of the poster as leaves room round it. */
const ballSize = (width: number, height: number) => Math.min(height * 0.7, width * 0.74);

export interface PaperSize {
  /** The canvas, in CSS pixels. */
  width: number;
  height: number;
  /** Device pixels to a CSS pixel. */
  ratio: number;
}

export interface PaperScene {
  size: (to: PaperSize) => void;
  /** Moves to `to` (0 flat, 1 ball) and settles there. */
  crumple: (to: number, seconds: number) => Promise<void>;
  /** Leans the ball towards a point, each from -1 to 1. */
  lean: (x: number, y: number) => void;
  dispose: () => void;
}

/** Let go of, a ball springs open and then takes its time to lie flat. */
const ease = (t: number) => 1 - (1 - t ** 1.5) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Lambert lighting set so a flat sheet shows its print at exactly its own colours. */
const TOWARDS_LIGHT = new Vector3(0.4, 0.5, 1).normalize();
const FILL = 0.42;

function paperMaterial() {
  const material = new MeshLambertMaterial({ side: DoubleSide, flatShading: true, vertexColors: true, alphaTest: 0.5, shadowSide: DoubleSide });
  material.onBeforeCompile = (shader) => {
    // The back of a poster is bare paper.
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.86, 0.85, 0.81);",
    );
  };
  return material;
}

async function loadPrint(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("no print");
  const map = new Texture(await createImageBitmap(await response.blob(), { imageOrientation: "flipY" }));
  map.flipY = false;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

let shared: { renderer: WebGLRenderer; surface: OffscreenCanvas } | undefined;

/** One renderer draws every poster, so WebGL starts and the shaders are built once. */
function press() {
  if (!shared) {
    const surface = new OffscreenCanvas(1, 1);
    const renderer = new WebGLRenderer({ canvas: surface, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    shared = { renderer, surface };
  }
  return shared;
}

export async function mountPaper(
  canvas: OffscreenCanvas,
  { print, crumple, turn, size }: { print: string; crumple: string; turn: readonly [number, number, number]; size: PaperSize },
): Promise<PaperScene> {
  const [recording, map] = await Promise.all([loadCrumple(crumple), loadPrint(print)]);
  const { renderer, surface } = press();
  const page = canvas.getContext("bitmaprenderer");
  if (!page) throw new Error("no canvas");

  const scene = new Scene();
  const camera = new PerspectiveCamera();
  const daylight = (Math.PI * (1 - FILL)) / TOWARDS_LIGHT.z;
  const sun = new DirectionalLight(0xffffff, daylight);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 9;
  // Enough that a flat sheet, blurred this much, never shades itself.
  sun.shadow.bias = -0.008;
  sun.shadow.normalBias = 2;
  const { points, frames, facets, radius } = recording;
  const geometry = new BufferGeometry();
  const position = new Float32Array(points * 3);
  const light = new Float32Array(points * 3);
  const uv = Float32Array.from({ length: points * 2 }, (_, i) => frames[0][Math.floor(i / 2) * 4 + (i % 2)] + 0.5);
  geometry.setIndex(new BufferAttribute(facets, 1));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("color", new BufferAttribute(light, 3));
  const material = paperMaterial();
  material.map = map;
  const sheet = new Mesh(geometry, material);
  sheet.castShadow = sheet.receiveShadow = true;
  sheet.frustumCulled = false;
  const shade = new ShadowMaterial({ color: 0x1b2358, opacity: 0.3 });
  const wall = new Mesh(new PlaneGeometry(1, 1), shade);
  wall.receiveShadow = true;
  scene.add(new AmbientLight(0xffffff, Math.PI * FILL), sun, sun.target, sheet, wall);

  const crumpled = new Quaternion().setFromEuler(new Euler(...turn));
  const flat = new Quaternion();
  const leaning = new Quaternion();
  const point = new Vector3();
  let at = 1;
  let [leanX, leanY, toX, toY] = [0, 0, 0, 0];
  let [width, height] = [1, 1];
  let full = size;
  let frame = 0;
  let run: { from: number; to: number; start: number; ms: number; done: () => void } | null = null;

  const draw = () => {
    pose(recording, at, position, light);
    // The ball is drawn larger than a true one would be, so it holds its own on the wall.
    const loose = Math.min(1, (1 - at) * 1.25);
    const ball = ballSize(width, height) / (2 * radius);
    sheet.scale.set(lerp(ball, width, loose), lerp(ball, height, loose), lerp(ball, (width + height) / 2, loose));
    sheet.quaternion.copy(flat).slerp(crumpled, 1 - loose);
    leaning.setFromEuler(new Euler(leanY * 0.5 * at, leanX * 0.5 * at, 0));
    sheet.quaternion.premultiply(leaning);

    let lowest = 0;
    for (let p = 0; p < points; p++) {
      point.fromArray(position, p * 3).multiply(sheet.scale).applyQuaternion(sheet.quaternion);
      lowest = Math.min(lowest, point.z);
    }
    sheet.position.z = -lowest;
    // Folds shade each other, so a ball needs more light to look the colour of its poster.
    sun.intensity = daylight * (1 + 0.45 * (1 - loose));
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    // Another poster may have used the renderer since.
    const [w, h] = [Math.round(full.width * full.ratio), Math.round(full.height * full.ratio)];
    if (surface.width !== w || surface.height !== h) renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    page.transferFromImageBitmap(surface.transferToImageBitmap());
  };

  const tick = (now: number) => {
    frame = 0;
    if (run) {
      // A frame can be stamped just before the run was asked for.
      const t = Math.min(1, Math.max(0, (now - run.start) / run.ms));
      at = lerp(run.from, run.to, ease(t));
      if (t === 1) {
        run.done();
        run = null;
      }
    }
    leanX += (toX - leanX) * 0.12;
    leanY += (toY - leanY) * 0.12;
    draw();
    if (run || Math.abs(toX - leanX) + Math.abs(toY - leanY) > 0.002) wake();
  };
  const wake = () => {
    frame ||= requestAnimationFrame(tick);
  };

  const resize = (to: PaperSize) => {
    if (to.width === 0) return;
    full = to;
    const { width: w, height: h } = to;
    [width, height] = [w / (1 + 2 * MARGIN), h / (1 + 2 * MARGIN)];
    const distance = Math.max(w, h) * 2.4;
    camera.fov = (2 * Math.atan(h / 2 / distance) * 180) / Math.PI;
    camera.aspect = w / h;
    camera.position.z = distance;
    camera.near = distance * 0.3;
    camera.far = distance * 1.5;
    camera.updateProjectionMatrix();
    wall.scale.set(w, h, 1);
    const reach = Math.max(w, h) * 0.75;
    sun.position.copy(TOWARDS_LIGHT).multiplyScalar(reach * 2);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.4, far: reach * 4 });
    sun.shadow.camera.updateProjectionMatrix();
    draw();
  };
  resize(size);

  return {
    size: resize,
    crumple: (to, seconds) =>
      new Promise((done) => {
        run = { from: at, to, start: performance.now(), ms: seconds * 1000, done };
        wake();
      }),
    lean: (x, y) => {
      [toX, toY] = [x, y];
      wake();
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      sun.shadow.dispose();
      geometry.dispose();
      wall.geometry.dispose();
      material.dispose();
      shade.dispose();
      map.dispose();
    },
  };
}
