import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/* A fixed, deterministic waveform shape so server and client render the same bars. */
function shape(count: number, seed = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = Math.sin((i + seed) * 0.37) * Math.sin((i + seed) * 0.11 + 1.3);
    const b = 0.6 + 0.4 * Math.sin((i + seed) * 0.05 + 0.7);
    return Math.round((0.16 + 0.84 * Math.abs(a * b)) * 100);
  });
}

export function BrandMark() {
  return (
    <svg className="brand-glyph" viewBox="0 0 32 32" aria-hidden="true">
      <rect className="brand-glyph-bg" width="32" height="32" rx="9" />
      {[7, 12.5, 18, 23.5].map((x, i) => (
        <rect
          key={x}
          className="brand-glyph-bar"
          x={x - 1.6}
          y={16 - [4, 9, 6, 3][i]}
          width="3.2"
          height={[8, 18, 12, 6][i]}
          rx="1.6"
        />
      ))}
    </svg>
  );
}

export function Header({ tone = "light" }: { tone?: "light" | "cobalt" }) {
  return (
    <header className={`site-header tone-${tone}`}>
      <div className="nav-inner">
        <Link className="brand" href="/" aria-label="Practice Studio home">
          <BrandMark />
          <span>practice.studio</span>
        </Link>
        <nav className="nav-actions" aria-label="Main navigation">
          <Link className="nav-link desktop-link" href="/#how-it-works">
            How it works
          </Link>
          <Link className="nav-link" href="/login">
            Sign in
          </Link>
          <Link className="nav-pill" href="/setup">
            Get started <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="page-wrap footer-inner">
        <span>© Practice Studio, an internship project</span>
        <span>Built for practice, not hiring decisions.</span>
      </div>
    </footer>
  );
}

export function Choice({
  label,
  options,
  value,
  onChange,
  suffix = "",
  cols = 2,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  cols?: number;
}) {
  return (
    <fieldset className="choice-set">
      <legend className="form-label">{label}</legend>
      <div
        className={`choices cols-${cols}`}
        role="radiogroup"
        aria-label={label}
      >
        {options.map((o) => (
          <button
            type="button"
            key={o}
            role="radio"
            aria-checked={value === o}
            className={`choice ${value === o ? "on" : ""}`}
            onClick={() => onChange(o)}
          >
            {o}
            {suffix && <span className="sfx">{suffix}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Bars({
  count = 120,
  seed = 0,
}: {
  count?: number;
  seed?: number;
}) {
  return (
    <>
      {shape(count, seed).map((h, i) => (
        <i key={i} style={{ height: `${h}%` }} />
      ))}
    </>
  );
}

/** The signature element: a recorded answer with a playhead moving through it. */
export function Ribbon({ count = 150 }: { count?: number }) {
  return (
    <div className="ribbon" aria-hidden="true">
      <div className="ribbon-track ribbon-base">
        <Bars count={count} />
      </div>
      <div className="ribbon-track ribbon-played">
        <Bars count={count} />
      </div>
      <span className="ribbon-head" />
    </div>
  );
}
