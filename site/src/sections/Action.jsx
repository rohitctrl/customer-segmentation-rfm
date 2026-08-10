import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { LINKS } from '../data.js'

export default function Action() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-act]', {
        opacity: 0,
        y: 46,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: root.current, start: 'top 72%' },
      })

      gsap.to('[data-act-bg]', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative w-full overflow-hidden bg-deep text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          data-act-bg
          src="https://picsum.photos/seed/ledger-paper-archive/1920/1200"
          alt=""
          className="h-[120%] w-full object-cover opacity-20 contrast-125 grayscale"
          style={{ mixBlendMode: 'luminosity' }}
          loading="lazy"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(80% 60% at 20% 0%, rgba(31,44,209,0.28) 0%, rgba(18,17,15,0.92) 58%), linear-gradient(180deg, rgba(18,17,15,0.72) 0%, rgba(18,17,15,0.98) 82%)',
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1600px] px-5 py-32 sm:px-8 md:py-48 lg:px-14">
        <h2
          data-act
          className="max-w-[18ch] font-black leading-[0.94] tracking-tightest"
          style={{ fontSize: 'clamp(2.4rem, 6.4vw, 6rem)' }}
        >
          The SQL is public. So is everything it got wrong.
        </h2>

        <p data-act className="mt-8 max-w-[52ch] text-[15px] leading-relaxed text-paper/70 sm:text-[17px]">
          Seven numbered DuckDB scripts do the analysis; Python only runs them and draws the
          charts. A cold run rebuilds every figure and every chart on this page from the original
          workbook.
        </p>

        <div data-act className="mt-12 flex flex-wrap items-center gap-3">
          <a
            href={LINKS.repo}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-paper px-7 py-4 text-[14.5px] font-semibold text-ink transition-colors duration-300 hover:bg-accent hover:text-paper"
          >
            Read the repository
          </a>
          <a
            href={`mailto:${LINKS.email}`}
            className="rounded-full border border-paper/30 px-7 py-4 text-[14.5px] font-semibold text-paper transition-colors duration-300 hover:border-paper hover:bg-paper hover:text-ink"
          >
            {LINKS.email}
          </a>
        </div>

        <div
          data-act
          className="mt-24 grid grid-cols-1 gap-10 border-t border-paper/20 pt-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-paper/45">
              Built by
            </p>
            <p className="mt-3 text-[17px] font-bold tracking-tight">Rohit</p>
            <p className="mt-1.5 max-w-[28ch] text-[13px] leading-relaxed text-paper/55">
              Electrical engineer and QA analyst, moving into data.
            </p>
          </div>

          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-paper/45">
              Elsewhere
            </p>
            <ul className="mt-3 space-y-2 text-[14px]">
              <li>
                <a
                  href={LINKS.github}
                  target="_blank"
                  rel="noreferrer"
                  className="border-b border-paper/25 pb-0.5 text-paper/85 transition-colors duration-300 hover:border-accent hover:text-accent"
                >
                  github.com/rohitctrl
                </a>
              </li>
              <li>
                <a
                  href={LINKS.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="border-b border-paper/25 pb-0.5 text-paper/85 transition-colors duration-300 hover:border-accent hover:text-accent"
                >
                  linkedin.com/in/rohiiit
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${LINKS.email}`}
                  className="border-b border-paper/25 pb-0.5 text-paper/85 transition-colors duration-300 hover:border-accent hover:text-accent"
                >
                  {LINKS.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-paper/45">
              Made with
            </p>
            <ul className="mt-3 space-y-2 text-[14px] text-paper/70">
              <li>DuckDB and SQL</li>
              <li>Python, for orchestration and charts</li>
              <li>UCI Online Retail II</li>
            </ul>
          </div>

          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-paper/45">
              Reproducing it
            </p>
            <p className="mt-3 max-w-[30ch] text-[13px] leading-relaxed text-paper/55">
              About 46 MB of network on a cold run. Raw data is gitignored and never committed.
              Every figure on this page has a key in results/findings.json.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-paper/15 pt-8 text-[12.5px] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Customer Segmentation and Retention Analysis. Rohit, 2026.</p>
          <p className="num">
            Snapshot 2011-12-10, derived from the data rather than the wall clock.
          </p>
        </div>
      </div>
    </footer>
  )
}
