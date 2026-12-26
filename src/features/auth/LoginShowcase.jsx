import { useId } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, House, Receipt, ShieldCheck, UsersRound } from 'lucide-react';

const monthlyBars = [
  { month: 'Jul', height: 38 },
  { month: 'Aug', height: 52 },
  { month: 'Sep', height: 46 },
  { month: 'Oct', height: 68 },
  { month: 'Nov', height: 61 },
  { month: 'Dec', height: 84 },
];

export function BrandMark({ size = 38 }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[11px] border border-[#2f4b40] bg-[#131d19] text-[#7ef1c0] shadow-sm"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 28 28" width={Math.round(size * 0.6)} height={Math.round(size * 0.6)} fill="none" aria-hidden="true">
        <path d="M4 13.5 11 7l4.5 4.2L23.5 4v7.3l-8 7.2-4.5-4.3L4 20.7z" fill="currentColor" />
        <path d="m11 18.2 4.5 4.3 8-7.2v4.9l-8 7.1-4.5-4.2L4 29.5v-4.8z" fill="currentColor" opacity=".46" transform="translate(0 -1.5)" />
      </svg>
    </span>
  );
}

export default function LoginShowcase() {
  const chartId = useId();
  const reduced = useReducedMotion();

  const fadeUp = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.45, delay: reduced ? 0 : delay, ease: [0.22, 0.7, 0.2, 1] },
  });

  return (
    <aside
      aria-label="Kharcha Paani overview"
      className="login-showcase relative hidden flex-col justify-between p-10 lg:flex xl:p-14"
    >
      <div className="login-showcase-grid" aria-hidden="true" />
      <div className="login-showcase-orb -top-24 left-[18%]" aria-hidden="true" />
      <div className="login-showcase-orb right-[10%] -bottom-28" style={{ animationDelay: '-5s' }} aria-hidden="true" />

      {/* Top brand lockup */}
      <m.div {...fadeUp(0)} className="relative z-10 flex items-center gap-3">
        <BrandMark size={38} />
        <div>
          <p className="login-heading text-[15px] leading-5 font-semibold text-[#f3faf6]">Kharcha Paani</p>
          <p className="text-xs leading-4 text-[#9cb8ab]">Admin Console</p>
        </div>
      </m.div>

      {/* Center copy + layered decorative fintech illustration */}
      <div className="relative z-10 my-auto py-8">
        <m.div {...fadeUp(0.08)} className="max-w-lg">
          <h2 className="login-heading text-[clamp(2rem,3vw,2.75rem)] leading-[1.08] font-semibold text-[#f4fbf7]">
            Shared expenses.
            <br />
            <span className="text-[#7ef1c0]">Simplified.</span>
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#a8c2b6]">
            Manage users, expenses and settlements from one intelligent workspace.
          </p>
        </m.div>

        {/* Decorative mock financial composition (strictly illustrative figures) */}
        <div
          aria-hidden="true"
          className="relative mt-10 h-[312px] w-full max-w-[500px] select-none"
        >
          {/* Abstract ledger geometry lines */}
          <svg
            className="pointer-events-none absolute -top-6 -right-10 h-[340px] w-[340px] opacity-30"
            viewBox="0 0 320 320"
            fill="none"
          >
            <circle cx="160" cy="160" r="118" stroke="#6ee7b7" strokeOpacity="0.22" strokeDasharray="3 7" />
            <circle cx="160" cy="160" r="78" stroke="#6ee7b7" strokeOpacity="0.18" />
            <path d="M40 160h240M160 40v240" stroke="#6ee7b7" strokeOpacity="0.12" />
          </svg>

          {/* Primary Card: Expense Overview + Animated Chart */}
          <m.div
            {...fadeUp(0.18)}
            className="login-glass-card login-float-slow absolute top-0 left-0 w-[86%] rounded-2xl p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium tracking-[0.08em] text-[#96b5a7] uppercase">Monthly Volume</p>
                <p className="login-mono mt-1.5 text-[28px] leading-none font-semibold tracking-tight text-[#f4fbf7]">
                  ₹2,84,650
                </p>
              </div>
              <span className="inline-flex items-center gap-0.5 rounded-full border border-[#6ee7b7]/25 bg-[#6ee7b7]/12 px-2.5 py-1 text-[11px] font-semibold text-[#8ef0c9]">
                <ArrowUpRight size={12} />
                +18.4%
              </span>
            </div>

            {/* Animated SVG area curve + subtle bars */}
            <div className="mt-5 h-[96px] w-full">
              <svg viewBox="0 0 360 96" className="h-full w-full overflow-visible" fill="none">
                <defs>
                  <linearGradient id={chartId + '-area'} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {/* Horizontal guide lines */}
                <path d="M0 24h360M0 56h360M0 88h360" stroke="#6ee7b7" strokeOpacity="0.09" strokeDasharray="3 5" />

                {/* Subtle background bars */}
                {monthlyBars.map((bar, i) => {
                  const x = 18 + i * 58;
                  const barH = (bar.height / 100) * 78;
                  return (
                    <m.rect
                      key={bar.month}
                      x={x}
                      y={88 - barH}
                      width="18"
                      rx="4"
                      fill="#6ee7b7"
                      fillOpacity={i === monthlyBars.length - 1 ? 0.28 : 0.1}
                      initial={reduced ? false : { height: 0, y: 88 }}
                      animate={{ height: barH, y: 88 - barH }}
                      transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.28 + i * 0.05, ease: [0.22, 0.7, 0.2, 1] }}
                    />
                  );
                })}

                {/* Smooth area path */}
                <m.path
                  d="M0 74 C36 66, 54 52, 86 58 C118 64, 144 38, 178 44 C212 50, 238 28, 272 32 C306 36, 330 16, 360 12 L360 88 L0 88 Z"
                  fill={'url(#' + chartId + '-area)'}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.35 }}
                />

                {/* Animated trend line */}
                <m.path
                  d="M0 74 C36 66, 54 52, 86 58 C118 64, 144 38, 178 44 C212 50, 238 28, 272 32 C306 36, 330 16, 360 12"
                  stroke="#7ef1c0"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={reduced ? false : { pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.95, delay: reduced ? 0 : 0.25, ease: [0.22, 0.7, 0.2, 1] }}
                />

                {/* Active highlight point */}
                <m.g
                  initial={reduced ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : 1.0 }}
                >
                  <circle cx="360" cy="12" r="7" fill="#7ef1c0" fillOpacity="0.22" />
                  <circle cx="360" cy="12" r="3.5" fill="#7ef1c0" />
                </m.g>
              </svg>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-[#9ab5a8]">
              <span className="inline-flex items-center gap-1.5">
                <House size={13} className="text-[#7ef1c0]" />
                142 active households
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UsersRound size={13} className="text-[#7ef1c0]" />
                684 members
              </span>
            </div>
          </m.div>

          {/* Floating Secondary Card: Settlement Status */}
          <m.div
            {...fadeUp(0.3)}
            className="login-glass-card login-float-delayed absolute right-0 bottom-14 w-[238px] rounded-xl p-3.5"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#6ee7b7]/25 bg-[#6ee7b7]/12 text-[#7ef1c0]">
                <CheckCircle2 size={18} strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-[#f3faf6]">Settlement complete</p>
                <p className="truncate text-[11px] text-[#98b4a6]">Flat 4B · Verified</p>
              </div>
              <span className="login-mono text-[12px] font-semibold text-[#8ef0c9]">₹4,200</span>
            </div>
          </m.div>

          {/* Floating Tertiary Card: Recent Split Transaction */}
          <m.div
            {...fadeUp(0.38)}
            className="login-glass-card login-float-gentle absolute bottom-0 left-5 w-[274px] rounded-xl p-3.5"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/6 text-[#cbd8d1]">
                <Receipt size={17} strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-[#f3faf6]">Electricity &amp; Wi-Fi</p>
                <p className="truncate text-[11px] text-[#98b4a6]">4 members · Equal split</p>
              </div>
              <span className="login-mono text-[12px] font-semibold text-[#f3faf6]">₹3,480</span>
            </div>
          </m.div>
        </div>
      </div>

      {/* Subtle footer security line */}
      <m.div {...fadeUp(0.45)} className="relative z-10 flex items-center justify-between text-xs text-[#89a598]">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck size={15} className="text-[#7ef1c0]" aria-hidden="true" />
          Protected admin workspace
        </span>
        <span className="login-mono text-[11px] opacity-80">Illustrative figures</span>
      </m.div>
    </aside>
  );
}
