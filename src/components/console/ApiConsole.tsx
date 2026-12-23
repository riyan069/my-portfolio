"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { apiExamples } from "@/lib/api-examples";
import { siteUrl } from "@/content/site";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { JsonView } from "./JsonView";

type Reply = { path: string; status: number; ms: number; bytes: number; body: unknown };

/** Same-origin API paths only: this is a window onto this site's API, not a proxy. */
function normalize(input: string): string | null {
  const raw = input.trim().replace(/^get\s+/i, "");
  try {
    const url = new URL(raw.startsWith("/") ? raw : `/${raw}`, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    if (!/^\/api\/(v1(\/|$)|status$)/.test(url.pathname)) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

/** Sends real requests to this site's own API and shows the real response. */
export function ApiConsole() {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLPreElement>(null);
  const latest = useRef(0);
  const [path, setPath] = useState(apiExamples[0].path);
  const [reply, setReply] = useState<Reply | null>(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);

  const send = async (input: string) => {
    const target = normalize(input);
    if (!target) {
      setProblem("Paths start with /api/v1 here. Try /api/v1/projects.");
      return;
    }
    const id = ++latest.current;
    setPath(target);
    setProblem("");
    setPending(true);
    const started = performance.now();
    try {
      const res = await fetch(target, { headers: { accept: "application/json" } });
      const text = await res.text();
      const ms = Math.max(1, Math.round(performance.now() - started));
      const body: unknown = JSON.parse(text);
      if (id !== latest.current) return; // a newer request has replaced this one
      setReply({ path: target, status: res.status, ms, bytes: new Blob([text]).size, body });
      bodyRef.current?.scrollTo({ top: 0 });
    } catch {
      if (id === latest.current) setProblem("The request didn't get through. Check your connection and send it again.");
    } finally {
      if (id === latest.current) setPending(false);
    }
  };

  // the first response is loaded when the console comes into view
  const sendRef = useRef(send);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        sendRef.current(apiExamples[0].path);
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    haptic(8);
    send(path);
  };

  const copyCurl = () => {
    const target = normalize(path) ?? path;
    navigator.clipboard?.writeText(`curl "${siteUrl}${target}"`).then(
      () => setCopied(true),
      () => setProblem("Your browser blocked copying."),
    );
  };

  return (
    <div ref={rootRef} className="card-surface overflow-hidden rounded-2xl">
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-b border-line p-2 pl-4 sm:gap-3 sm:pl-5">
        <span className="font-mono text-sm font-semibold text-accent">GET</span>
        <input
          value={path}
          onChange={(e) => setPath(e.target.value)}
          aria-label="API path"
          aria-describedby="console-problem"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          data-cursor="text"
          className="h-12 min-w-0 flex-1 bg-transparent font-mono text-base text-fg focus:outline-none sm:text-[0.95rem]"
        />
        <button
          type="button"
          onClick={copyCurl}
          className="hidden h-11 rounded-full px-4 text-sm text-muted transition-colors hover:text-fg sm:block"
        >
          {copied ? "Copied" : "Copy curl"}
        </button>
        <button
          type="submit"
          className="h-11 rounded-full bg-accent px-5 text-[0.9375rem] font-medium text-accent-fg transition-[filter,transform] hover:brightness-110 active:scale-95"
        >
          Send
        </button>
      </form>
      <div className="relative h-px overflow-hidden" aria-hidden="true">
        {pending && <span className="console-beam absolute inset-y-0 left-0 w-1/3 bg-accent" />}
      </div>
      <p id="console-problem" role="alert" className={cn("px-5 text-sm text-accent", problem && "pt-4")}>
        {problem}
      </p>

      <div className="grid md:grid-cols-[16rem_1fr]">
        <ul
          aria-label="Example requests"
          className="flex gap-1 overflow-x-auto p-2 md:flex-col md:border-r md:border-line md:p-3"
        >
          {apiExamples.map((x) => {
            const on = reply?.path === x.path;
            return (
              <li key={x.path} className="shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    haptic(6);
                    send(x.path);
                  }}
                  aria-current={on}
                  className={cn(
                    "min-h-11 w-full rounded-lg px-3 py-2 text-left text-[0.95rem] whitespace-nowrap transition-colors",
                    on ? "bg-accent-soft text-fg" : "text-muted hover:bg-fg/5 hover:text-fg",
                  )}
                >
                  {x.label}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="min-w-0 border-t border-line bg-bg-elev/60 md:border-t-0">
          <p
            role="status"
            className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-1 px-5 pt-3 font-mono text-xs text-subtle"
          >
            {reply ? (
              <>
                <span className={reply.status < 400 ? "text-ok" : "text-accent"}>{reply.status}</span>
                <span>{reply.ms} ms</span>
                <span>{reply.bytes.toLocaleString("en-US")} bytes</span>
              </>
            ) : (
              <span>{pending ? "Waiting for the response…" : "No response yet"}</span>
            )}
          </p>
          <pre
            ref={bodyRef}
            tabIndex={0}
            aria-label="Response body"
            data-lenis-prevent
            className={cn(
              "h-[24rem] overflow-auto overscroll-contain px-5 pt-2 pb-6 font-mono text-[0.82rem] leading-relaxed whitespace-pre-wrap transition-opacity duration-200",
              pending && "opacity-50",
            )}
          >
            {reply && (
              <span key={`${reply.path}-${reply.ms}`} className="console-body block">
                <JsonView value={reply.body} />
              </span>
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}
