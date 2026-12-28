"use client";

import { EMAIL } from "@/lib/contact";

// The last resort, for when the site itself cannot start. Its styles, fonts and
// pictures may be what failed, so this page brings its own and loads nothing.
// They may also still be here, so its class names are used nowhere else.
const STYLES = `
  body { margin: 0; min-height: 100vh; display: grid; align-content: center; box-sizing: border-box; padding: 2.5rem max(1.5rem, 6vw); background: #b3c1e8; color: #14181f; font: 1.25rem/1.5 system-ui, sans-serif; }
  .fallen { width: fit-content; max-width: 100%; rotate: -1.4deg; filter: drop-shadow(-4px 7px 5px rgb(27 35 88 / 0.42)); }
  .fallen-paper { padding: 0.55rem; background: #f4f3ee; clip-path: polygon(0 2%, 14% 0, 31% 2.2%, 52% 0.4%, 71% 2%, 88% 0, 100% 1.6%, 99.2% 24%, 100% 47%, 99% 71%, 100% 98%, 83% 100%, 64% 98%, 43% 99.8%, 22% 98.2%, 0.6% 100%, 0 76%, 0.8% 51%, 0 27%); }
  h1 { margin: 0; padding: clamp(1.75rem, 5vw, 4rem) clamp(1.5rem, 5vw, 4.5rem); background: #3a36f0; color: #ffcf2e; clip-path: polygon(0.4% 1%, 20% 2.4%, 46% 0.6%, 69% 2.6%, 99.4% 0.8%, 98.8% 33%, 99.6% 62%, 99% 98.6%, 74% 97.4%, 48% 99.2%, 25% 97.6%, 0.8% 99%, 1.2% 58%, 0.2% 30%); font-size: clamp(3rem, 10vw, 8rem); font-weight: 900; line-height: 0.95; letter-spacing: -0.045em; }
  p { max-width: 28em; margin: 2.25rem 0 0; }
  .fallen-ways { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 2rem; margin-top: 1.5rem; }
  button { min-height: 3rem; padding: 0 1.75rem; border: 0; border-radius: 99rem; background: #14181f; color: #f7f8fa; font: 500 1rem system-ui, sans-serif; cursor: pointer; transition: scale 0.15s, background-color 0.15s; }
  button:hover { background: #2521b0; }
  button:active { scale: 0.97; }
  a { display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; font-size: 1rem; font-weight: 500; text-decoration: underline; text-underline-offset: 0.25em; }
  :focus-visible { outline: 3px solid #2521b0; outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { button { transition: none; } }
`;

export default function GlobalError() {
  return (
    <html lang="en">
      <head>
        <title>Something went wrong · Dilip Rapaka</title>
        <style>{STYLES}</style>
      </head>
      <body>
        <main role="alert">
          <div className="fallen">
            <div className="fallen-paper">
              <h1>The wall<br />came down.</h1>
            </div>
          </div>
          <p>My portfolio didn’t load properly. If trying again doesn’t fix it, email me and I’ll send you my work.</p>
          <div className="fallen-ways">
            <button type="button" onClick={() => window.location.reload()}>Try again</button>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
        </main>
      </body>
    </html>
  );
}
