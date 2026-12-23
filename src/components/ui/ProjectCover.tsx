import { cn } from "@/lib/cn";

type Props = {
  slug: string;
  name: string;
  className?: string;
};

/**
 * Designed, abstract illustration of a project's system — the graceful
 * fallback when no screenshot exists (clearly not a screenshot). Animates only
 * while the parent `.group` is hovered or the card is marked `data-playing`.
 */
export function ProjectCover({ slug, name, className }: Props) {
  return (
    <div
      className={cn("cover relative aspect-[16/10] overflow-hidden bg-bg-elev", className)}
      role="img"
      aria-label={`${name} — illustration`}
    >
      <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {slug === "diu-notes" && <NotesArt />}
        {slug === "folio" && <FolioArt />}
        {slug === "crm-mcp-server" && <ToolsArt />}
        {slug === "mini-shop" && <ServicesArt />}
        {slug === "trend-engine" && <EngineArt />}
        {slug === "proyojon" && <ShopArt />}
        {slug === "distributed-computing" && <DistributedArt />}
      </svg>
    </div>
  );
}

function NotesArt() {
  return (
    <g>
      {/* search bar */}
      <rect x="150" y="48" width="340" height="34" rx="17" className="cv-fill cv-line" />
      <circle cx="172" cy="65" r="6" className="cv-line" strokeWidth="1.5" />
      <rect x="190" y="61" width="120" height="8" rx="4" className="cv-muted" />
      <rect x="150" y="48" width="34" height="34" rx="17" className="cv-scan cv-acc" opacity="0.15" />
      {/* stacked PDF sheets */}
      <g className="cv-sheets">
        <rect
          x="214"
          y="122"
          width="190"
          height="236"
          rx="8"
          className="cv-fill cv-line"
          transform="rotate(-6 309 240)"
        />
        <rect
          x="226"
          y="116"
          width="190"
          height="236"
          rx="8"
          className="cv-fill cv-line"
          transform="rotate(3 321 234)"
        />
        <g className="cv-top-sheet">
          <rect x="236" y="110" width="190" height="236" rx="8" className="cv-fill cv-line" />
          <rect x="258" y="136" width="90" height="10" rx="5" className="cv-text" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x="258"
              y={162 + i * 18}
              width={i % 3 === 2 ? 100 : 146}
              height="6"
              rx="3"
              className="cv-muted"
              opacity="0.6"
            />
          ))}
          {/* watermark / attribution */}
          <g transform="rotate(-24 331 260)" opacity="0.5">
            <rect
              x="270"
              y="252"
              width="122"
              height="18"
              rx="4"
              className="cv-acc-s"
              fill="none"
              strokeDasharray="4 3"
            />
          </g>
          <circle cx="398" cy="318" r="14" className="cv-acc" />
          <path
            d="M392 318l4 4 8-9"
            fill="none"
            stroke="var(--accent-fg)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      {/* course column */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect
            x="66"
            y={124 + i * 44}
            width="110"
            height="30"
            rx="6"
            className={i === 1 ? "cv-acc-soft cv-acc-s" : "cv-fill cv-line"}
          />
          <rect
            x="78"
            y={136 + i * 44}
            width={i === 1 ? 64 : 52}
            height="6"
            rx="3"
            className={i === 1 ? "cv-acc" : "cv-muted"}
          />
        </g>
      ))}
      {/* pagination */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={466 + i * 24}
          y="330"
          width="16"
          height="16"
          rx="4"
          className={i === 1 ? "cv-acc" : "cv-fill cv-line"}
        />
      ))}
    </g>
  );
}

function FolioArt() {
  return (
    <g>
      {[0, 1, 2].map((col) =>
        [0, 1].map((row) => {
          const x = 92 + col * 158;
          const y = 70 + row * 140;
          const hl = col === 1 && row === 0;
          return (
            <g key={`${col}-${row}`} className="cv-rise" style={{ animationDelay: `${(col + row * 3) * 120}ms` }}>
              <rect
                x={x}
                y={y}
                width="140"
                height="122"
                rx="10"
                className={hl ? "cv-fill cv-acc-s" : "cv-fill cv-line"}
              />
              <circle cx={x + 26} cy={y + 28} r="12" className={hl ? "cv-acc" : "cv-muted"} opacity={hl ? 1 : 0.5} />
              <rect x={x + 46} y={y + 20} width="70" height="7" rx="3.5" className="cv-text" />
              <rect x={x + 46} y={y + 32} width="46" height="5" rx="2.5" className="cv-muted" opacity="0.6" />
              <rect x={x + 14} y={y + 56} width="112" height="34" rx="5" className="cv-muted" opacity="0.14" />
              {[0, 1, 2].map((t) => (
                <rect
                  key={t}
                  x={x + 14 + t * 38}
                  y={y + 100}
                  width="32"
                  height="10"
                  rx="5"
                  className={hl && t === 0 ? "cv-acc" : "cv-line cv-fill"}
                />
              ))}
            </g>
          );
        }),
      )}
    </g>
  );
}

function ShopArt() {
  return (
    <g>
      <rect x="80" y="52" width="480" height="296" rx="10" className="cv-fill cv-line" />
      <line x1="80" y1="80" x2="560" y2="80" className="cv-line" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={98 + i * 14} cy="66" r="4" className="cv-muted" opacity="0.5" />
      ))}
      {/* sidebar */}
      <line x1="196" y1="80" x2="196" y2="348" className="cv-line" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x="98"
          y={100 + i * 30}
          width={i === 0 ? 80 : 64}
          height="10"
          rx="5"
          className={i === 0 ? "cv-acc" : "cv-muted"}
          opacity={i === 0 ? 1 : 0.55}
        />
      ))}
      {/* CardLayout panels sliding */}
      <svg x="196" y="80" width="364" height="268" viewBox="0 0 364 268">
        <g className="cv-slide">
          {[0, 1].map((p) => (
            <g key={p} transform={`translate(${p * 364} 0)`}>
              {[0, 1, 2].map((c) =>
                [0, 1].map((r) => (
                  <g key={`${c}${r}`}>
                    <rect
                      x={22 + c * 112}
                      y={22 + r * 116}
                      width="96"
                      height="100"
                      rx="8"
                      className="cv-line"
                      fill="none"
                    />
                    <rect
                      x={34 + c * 112}
                      y={34 + r * 116}
                      width="72"
                      height="44"
                      rx="5"
                      className="cv-muted"
                      opacity="0.15"
                    />
                    <rect x={34 + c * 112} y={88 + r * 116} width="50" height="6" rx="3" className="cv-text" />
                    <rect
                      x={34 + c * 112}
                      y={100 + r * 116}
                      width="30"
                      height="6"
                      rx="3"
                      className={p === 1 && c === 0 && r === 0 ? "cv-acc" : "cv-muted"}
                      opacity="0.7"
                    />
                  </g>
                )),
              )}
            </g>
          ))}
        </g>
      </svg>
      {/* cart badge */}
      <circle cx="536" cy="66" r="9" className="cv-acc" />
    </g>
  );
}

/** An assistant on the left, typed tools on the right, one call in flight. */
function ToolsArt() {
  const tools = ["search_contacts", "create_deal", "move_deal_stage", "add_note", "list_tasks_due"];
  return (
    <g fontFamily="var(--font-mono)" fontSize="12">
      <rect x="70" y="128" width="150" height="144" rx="14" className="cv-fill cv-acc-s" />
      <text x="90" y="158" className="cv-acc">
        assistant
      </text>
      {[104, 84, 96].map((w, i) => (
        <rect key={w} x="90" y={178 + i * 22} width={w} height="8" rx="4" className="cv-muted" opacity="0.5" />
      ))}
      {tools.map((t, i) => {
        const y = 62 + i * 58;
        const on = i === 2;
        return (
          <g key={t}>
            <path
              d={`M220 200 C 300 200 300 ${y + 22} 372 ${y + 22}`}
              fill="none"
              className={on ? "cv-acc-s" : "cv-line"}
              strokeDasharray={on ? undefined : "4 5"}
            />
            <rect
              x="372"
              y={y}
              width="200"
              height="44"
              rx="10"
              className={on ? "cv-fill cv-acc-s" : "cv-fill cv-line"}
            />
            <text x="392" y={y + 27} className={on ? "cv-acc" : "cv-text-fill"}>
              {t}
            </text>
          </g>
        );
      })}
      <circle r="5" cx="190" cy="200" className="cv-acc cv-packet-a" />
    </g>
  );
}

/** Four services around a message broker. */
function ServicesArt() {
  const box = (x: number, y: number, label: string, on = false) => (
    <g key={label}>
      <rect x={x} y={y} width="140" height="64" rx="12" className={on ? "cv-fill cv-acc-s" : "cv-fill cv-line"} />
      <text x={x + 18} y={y + 28} className={on ? "cv-acc" : "cv-text-fill"}>
        {label}
      </text>
      <rect x={x + 18} y={y + 41} width="62" height="6" rx="3" className="cv-muted" opacity="0.5" />
    </g>
  );
  return (
    <g fontFamily="var(--font-mono)" fontSize="13">
      <path d="M210 112 H430 M210 288 H430 M320 112 V288" fill="none" className="cv-line" strokeDasharray="4 5" />
      {box(70, 80, "product")}
      {box(430, 80, "payment")}
      {box(70, 256, "order", true)}
      {box(430, 256, "notify")}
      <rect x="244" y="166" width="152" height="68" rx="34" className="cv-fill cv-acc-s" />
      <text x="320" y="196" textAnchor="middle" className="cv-acc">
        events
      </text>
      <text x="320" y="214" textAnchor="middle" className="cv-muted-fill" fontSize="10">
        order.created
      </text>
      <circle r="5" cx="220" cy="288" className="cv-acc cv-packet-a" />
      <circle r="5" cx="420" cy="112" className="cv-packet-b" fill="none" stroke="var(--accent)" strokeWidth="2" />
    </g>
  );
}

/** Rising trend bars feeding a vertical video with a timeline. */
function EngineArt() {
  const bars = [46, 70, 58, 96, 124, 108, 168];
  return (
    <g fontFamily="var(--font-mono)" fontSize="12">
      <line x1="80" y1="308" x2="350" y2="308" className="cv-line" />
      {bars.map((h, i) => {
        const top = i === bars.length - 1;
        return (
          <rect
            key={i}
            x={88 + i * 37}
            y={308 - h}
            width="24"
            height={h}
            rx="5"
            className={top ? "cv-acc cv-rise" : "cv-muted cv-rise"}
            opacity={top ? 1 : 0.35}
            style={{ animationDelay: `${i * 110}ms` }}
          />
        );
      })}
      <text x="88" y="92" className="cv-muted-fill">
        rising now
      </text>
      <path d="M366 214 H420" className="cv-acc-s" strokeDasharray="4 5" />
      <rect x="430" y="66" width="140" height="248" rx="18" className="cv-fill cv-line" />
      <rect x="442" y="78" width="116" height="180" rx="10" className="cv-acc-soft" />
      <path d="M490 150 l28 18 l-28 18 z" className="cv-acc" />
      <rect x="456" y="222" width="88" height="8" rx="4" className="cv-text" />
      <rect x="466" y="238" width="68" height="8" rx="4" className="cv-muted" />
      <rect x="444" y="284" width="112" height="4" rx="2" className="cv-muted" opacity="0.4" />
      <rect x="444" y="284" width="68" height="4" rx="2" className="cv-acc" />
    </g>
  );
}

function DistributedArt() {
  return (
    <g fontFamily="var(--font-mono)" fontSize="11">
      {/* master */}
      <rect x="70" y="140" width="150" height="120" rx="10" className="cv-fill cv-acc-s" />
      <text x="90" y="168" className="cv-acc">
        master
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="90"
          y={184 + i * 16}
          width={110 - i * 18}
          height="6"
          rx="3"
          className="cv-muted"
          opacity="0.55"
        />
      ))}
      {/* worker */}
      <rect x="420" y="140" width="150" height="120" rx="10" className="cv-fill cv-line" />
      <text x="440" y="168" className="cv-text-fill">
        worker
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="440"
          y={184 + i * 16}
          width={60 + i * 14}
          height="6"
          rx="3"
          className="cv-muted"
          opacity="0.55"
        />
      ))}
      {/* TCP links */}
      <path id="cv-req" d="M220 182 H420" className="cv-line" strokeDasharray="4 5" />
      <path id="cv-res" d="M420 218 H220" className="cv-line" strokeDasharray="4 5" />
      <text x="286" y="172" className="cv-muted-fill">
        tcp · chunk
      </text>
      <text x="280" y="240" className="cv-muted-fill">
        partial result
      </text>
      <circle r="5" className="cv-acc cv-packet-a" cx="220" cy="182" />
      <circle r="5" className="cv-packet-b" cx="420" cy="218" fill="none" stroke="var(--accent)" strokeWidth="2" />
      <text x="70" y="310" className="cv-muted-fill">
        range 1 … 1,000,000,000
      </text>
    </g>
  );
}
