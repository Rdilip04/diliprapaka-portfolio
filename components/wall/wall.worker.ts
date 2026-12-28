import { DAY, NIGHT, lightAt } from "./palette";
import { FRAGMENT, VERTEX } from "./wall-shader";

/** Where the page is, sent whenever that changes. */
export interface Aim {
  /** Which hour the reader is at. */
  hour: number;
  dark: boolean;
  /** The size to draw at, in pixels. */
  width: number;
  height: number;
}
export interface Start {
  canvas: OffscreenCanvas;
  /** With motion reduced the leaves hold still, and the light only follows the page. */
  still: boolean;
  aim: Aim;
}

/** The leaves only stir, so 30 frames a second is plenty until you scroll. */
const IDLE_MS = 1000 / 30;
const MOVING_MS = 1000 / 60;
/** How long the light takes to catch up with the page. */
const CATCH_UP_MS = 220;

/**
 * Asking for the result holds up the graphics card, and with it the whole page,
 * until the shaders are built. So wait to be told they are done, then ask.
 */
async function compile(gl: WebGLRenderingContext) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((later) => setTimeout(later, 16));
  }
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Starts the light. Returns what to call when the page moves, or null without WebGL. */
async function light({ canvas, still, aim }: Start) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    // Without a GPU this would be drawn on the CPU and drag the page down. The
    // plain wall behind the canvas is the better page there.
    failIfMajorPerformanceCaveat: true,
  });
  const program = gl && (await compile(gl));
  if (!gl || !program) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("u_size"), time: at("u_time"), at: at("u_at"), slant: at("u_slant"),
    strength: at("u_strength"), shade: at("u_shade"), sun: at("u_sun"),
  };

  let hour = aim.hour;
  const draw = (seconds: number) => {
    const { slant, strength, shade, sun } = lightAt(aim.dark ? NIGHT : DAY, hour);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform1f(u.time, seconds);
    gl.uniform1f(u.at, hour);
    gl.uniform1f(u.slant, slant);
    gl.uniform1f(u.strength, strength);
    gl.uniform3f(u.shade, shade[0] / 255, shade[1] / 255, shade[2] / 255);
    gl.uniform3f(u.sun, sun[0] / 255, sun[1] / 255, sun[2] / 255);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let last = performance.now();
  const seconds = () => (still ? 12 : last / 1000);
  const follow = (to: Aim) => {
    const sized = canvas.width !== to.width || canvas.height !== to.height;
    if (sized) {
      [canvas.width, canvas.height] = [to.width, to.height];
      gl.viewport(0, 0, to.width, to.height);
    }
    const themed = to.dark !== aim.dark;
    aim = to;
    if (still) hour = to.hour;
    if (still || sized || themed) draw(seconds());
  };
  const tick = (now: number) => {
    requestAnimationFrame(tick);
    const moving = Math.abs(aim.hour - hour) > 0.002;
    if (now - last < (moving ? MOVING_MS : IDLE_MS) - 2) return;
    hour += (aim.hour - hour) * (1 - Math.exp((last - now) / CATCH_UP_MS));
    last = now;
    draw(seconds());
  };

  follow(aim);
  draw(seconds());
  if (!still) requestAnimationFrame(tick);
  return follow;
}

let follow: ((to: Aim) => void) | null = null;
let latest: Aim | undefined;
addEventListener("message", async ({ data }: MessageEvent<Start | Aim>) => {
  if (!("canvas" in data)) {
    latest = data;
    return follow?.(data);
  }
  follow = await light(data);
  if (!follow) return;
  // The page may have moved while the light was getting ready.
  if (latest) follow(latest);
  postMessage("lit");
});
