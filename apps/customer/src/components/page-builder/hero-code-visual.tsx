"use client";

import { useEffect, useState } from "react";

const codeLines = [
  { text: "const orvanta = {", color: "text-purple-300" },
  { text: '  vision: "Simplifying Technology",', color: "text-emerald-300" },
  { text: '  platform: "Digital Innovation",', color: "text-emerald-300" },
  { text: "  solutions: [", color: "text-purple-300" },
  { text: '    "Web Development",', color: "text-amber-200" },
  { text: '    "Smart Applications",', color: "text-amber-200" },
  { text: '    "Scalable Systems"', color: "text-amber-200" },
  { text: "  ],", color: "text-purple-300" },
  { text: '  status: "building the future"', color: "text-emerald-300" },
  { text: "};", color: "text-purple-300" },
];

const fullCode = codeLines.map((line) => line.text).join("\n");

export default function HeroCodeVisual() {
  const [visibleCharacters, setVisibleCharacters] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? fullCode.length
      : 0,
  );

  const [touchActive, setTouchActive] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (mediaQuery.matches) return;

    let position = 0;

    const timer = window.setInterval(() => {
      position += 1;
      setVisibleCharacters(position);

      if (position >= fullCode.length) {
        window.clearInterval(timer);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, []);

  const complete = visibleCharacters >= fullCode.length;

  return (
    <div className="group relative mx-auto w-full max-w-[560px] [perspective:1200px]">
      <div className="pointer-events-none absolute -inset-5 rounded-[2rem] bg-emerald-400/[0.10] blur-3xl" />

      <div className="relative min-w-0 py-8 sm:py-12">
        {/* Main Code Editor */}
        <div
          className={`relative z-10 origin-center overflow-hidden rounded-2xl border border-white/10 bg-[#0b1019] shadow-2xl shadow-black/40 transition-transform duration-700 ease-out ${
            touchActive ? "rotate-0" : "rotate-[-4deg] group-hover:rotate-0"
          } motion-reduce:transform-none motion-reduce:transition-none`}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex h-12 items-center justify-between border-b border-white/[0.08] bg-white/[0.025] px-4 sm:px-5">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>

            <span className="text-[10px] font-medium tracking-wide text-slate-400 sm:text-xs">
              orvanta / platform.ts
            </span>

            <span className="text-[10px] text-emerald-400">TS</span>
          </div>

          <div className="grid grid-cols-[34px_minmax(0,1fr)] gap-2 px-3 py-5 sm:grid-cols-[42px_minmax(0,1fr)] sm:gap-3 sm:px-5 sm:py-6">
            <div
              aria-hidden="true"
              className="select-none whitespace-pre text-right font-mono text-[10px] leading-[1.9] text-slate-600 sm:text-xs"
            >
              {codeLines.map((_, index) => (
                <div key={index}>{index + 1}</div>
              ))}
            </div>

            <pre
              aria-label="Animated code editor"
              aria-live="off"
              className="min-h-[190px] min-w-0 overflow-hidden whitespace-pre-wrap break-words font-mono text-[10px] leading-[1.9] sm:min-h-[225px] sm:text-xs"
            >
              {codeLines.map((line, index) => {
                const start = codeLines
                  .slice(0, index)
                  .reduce((total, item) => total + item.text.length + 1, 0);

                const length = Math.max(
                  0,
                  Math.min(line.text.length, visibleCharacters - start),
                );

                return (
                  <span key={line.text}>
                    <span className={line.color}>
                      {line.text.slice(0, length)}
                    </span>
                    {"\n".slice(
                      0,
                      visibleCharacters > start + line.text.length ? 1 : 0,
                    )}
                  </span>
                );
              })}

              {!complete && (
                <span className="inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-emerald-400" />
              )}
            </pre>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3 text-[9px] text-slate-500 sm:px-5 sm:text-[10px]">
            <span>UTF-8 · TypeScript</span>

            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {complete ? "Ready" : "Writing code"}
            </span>
          </div>
        </div>

        {/* System Active Card */}
        <div
          className={`absolute -bottom-1 -right-1 z-20 w-[min(76%,270px)] origin-bottom-right rounded-xl border border-emerald-400/20 bg-[#101923] p-3 shadow-xl shadow-black/30 transition-transform duration-700 ease-out sm:-bottom-1 sm:-right-2 sm:p-4 ${
            touchActive ? "rotate-0" : "rotate-[4deg] group-hover:rotate-0"
          } motion-reduce:transform-none motion-reduce:transition-none`}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
                <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">
                  System Active
                </p>

                <p className="mt-1 text-[9px] text-slate-400 sm:text-[10px]">
                  All systems operational
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2 py-1 text-[8px] font-medium text-emerald-300 sm:text-[9px]">
              LIVE
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-3">
            <div>
              <p className="text-[9px] text-slate-500">Environment</p>
              <p className="mt-1 text-[10px] font-medium text-slate-200">
                Production
              </p>
            </div>

            <div>
              <p className="text-[9px] text-slate-500">Deployment</p>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-emerald-300">
                <span aria-hidden="true">✓</span>
                Successful
              </p>
            </div>
          </div>
        </div>

        {/* Touch Interaction Layer */}
        <button
          type="button"
          aria-label="Preview the interactive code cards"
          className="absolute inset-0 z-30 cursor-pointer rounded-2xl bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
          style={{ touchAction: "pan-y" }}
          onPointerDown={() => setTouchActive(true)}
          onPointerUp={() => setTouchActive(false)}
          onPointerLeave={() => setTouchActive(false)}
          onPointerCancel={() => setTouchActive(false)}
          onBlur={() => setTouchActive(false)}
        />
      </div>
    </div>
  );
}
