import { scroll } from "motion";
import { DAY, NIGHT, lightAt } from "./palette";
import { heldSun } from "./sun";
import { FRAGMENT, VERTEX } from "./wall-shader";

const FRAME_MS = 1000 / 30;
const SCALE = 0.5;

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Which hour the reader is at: each `[data-hour]` section is its hour when centred. */
function hourFromScroll(sections: { at: number; centre: number }[], middle: number) {
  if (sections.length === 0) return 0;
  if (middle <= sections[0].centre) return sections[0].at;
  for (let i = 1; i < sections.length; i++) {
    const [a, b] = [sections[i - 1], sections[i]];
    if (middle <= b.centre) return a.at + ((b.at - a.at) * (middle - a.centre)) / (b.centre - a.centre);
  }
  return sections[sections.length - 1].at;
}

/** Lights the canvas for as long as it is mounted. Returns a clean-up, or null without WebGL. */
export function mountWallLight(canvas: HTMLCanvasElement, still: boolean): (() => void) | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    // Without a GPU this would be drawn on the CPU and drag the page down. The
    // plain wall behind the canvas is the better page there.
    failIfMajorPerformanceCaveat: true,
  });
  const program = gl && compile(gl);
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

  let sections: { at: number; centre: number }[] = [];
  const measure = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    gl.viewport(0, 0, canvas.width, canvas.height);
    sections = [...document.querySelectorAll<HTMLElement>("[data-hour]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { at: Number(el.dataset.hour), centre: r.top + window.scrollY + r.height / 2 };
    });
  };

  let hour: number | null = null;
  const draw = (seconds: number) => {
    const target = heldSun() ?? hourFromScroll(sections, window.scrollY + window.innerHeight / 2);
    hour = hour === null || still ? target : hour + (target - hour) * 0.12;
    const light = lightAt(document.documentElement.classList.contains("dark") ? NIGHT : DAY, hour);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform1f(u.time, seconds);
    gl.uniform1f(u.at, hour);
    gl.uniform1f(u.slant, light.slant);
    gl.uniform1f(u.strength, light.strength);
    gl.uniform3f(u.shade, light.shade[0] / 255, light.shade[1] / 255, light.shade[2] / 255);
    gl.uniform3f(u.sun, light.sun[0] / 255, light.sun[1] / 255, light.sun[2] / 255);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < FRAME_MS - 2) return;
    last = now;
    draw(now / 1000);
  };
  // With motion reduced the leaves hold still, and the light only follows the page.
  const redraw = () => draw(12);

  const resized = new ResizeObserver(() => {
    measure();
    draw(still ? 12 : performance.now() / 1000);
  });
  resized.observe(canvas);
  resized.observe(document.body);
  const themed = new MutationObserver(redraw);
  let stopScroll = () => {};
  if (still) {
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    stopScroll = scroll(redraw);
    window.addEventListener("input", redraw);
  } else {
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    resized.disconnect();
    themed.disconnect();
    stopScroll();
    window.removeEventListener("input", redraw);
  };
}
