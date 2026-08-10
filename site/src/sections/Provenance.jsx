import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DATASET } from '../data.js'

function Cell({ className = '', children }) {
  return (
    <div
      data-cell
      className={`group relative border-b border-r border-ink/15 p-6 sm:p-8 ${className}`}
    >
      {children}
    </div>
  )
}

function Figure({ value, unit, label }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <p
        className="num font-black leading-[0.9] tracking-tightest text-ink"
        style={{ fontSize: 'clamp(1.9rem, 3vw, 3rem)' }}
      >
        {value}
        {unit ? (
          <span className="ml-1.5 align-baseline text-[0.42em] font-bold tracking-normal text-ink/45">
            {unit}
          </span>
        ) : null}
      </p>
      <p className="max-w-[26ch] text-[13.5px] leading-snug text-ink/60">{label}</p>
    </div>
  )
}

export default function Provenance() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-cell]', {
        opacity: 0,
        y: 34,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.07,
        scrollTrigger: { trigger: root.current, start: 'top 72%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="data" ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <h2
            className="max-w-[24ch] font-black leading-[0.98] tracking-tightest text-ink"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.9rem)' }}
          >
            One workbook, opened in public.
          </h2>
          <p className="max-w-[36ch] text-[15px] leading-relaxed text-ink/65">
            The file is downloadable by anyone, the hash is published, and the count at every
            stage of the cleaning chain is printed rather than described.
          </p>
        </div>

        <div className="grid grid-flow-dense grid-cols-2 border-l border-t border-ink/15 md:grid-cols-4">
          {/* A: 2x2 */}
          <Cell className="col-span-2 row-span-2 bg-plate">
            <div className="flex h-full flex-col justify-between gap-10">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                  Source
                </p>
                <p
                  className="mt-4 font-black leading-[1.02] tracking-tightest"
                  style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.6rem)' }}
                >
                  {DATASET.name}
                </p>
                <a
                  href={DATASET.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block max-w-full break-all border-b border-accent/40 pb-0.5 text-[13px] font-medium text-accent transition-colors duration-300 hover:border-accent"
                >
                  {DATASET.url}
                </a>
              </div>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 text-[13px] sm:grid-cols-2">
                <div>
                  <dt className="text-ink/45">Coverage</dt>
                  <dd className="num mt-1 font-semibold">
                    {DATASET.firstDate} to {DATASET.lastDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink/45">Snapshot date</dt>
                  <dd className="num mt-1 font-semibold">{DATASET.snapshot}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-ink/45">sha256</dt>
                  <dd className="num mt-1 break-all font-mono text-[11.5px] leading-relaxed text-ink/70">
                    {DATASET.sha256}
                  </dd>
                </div>
              </dl>
            </div>
          </Cell>

          {/* B: 2x1 */}
          <Cell className="col-span-2">
            <Figure
              value={DATASET.analysed}
              unit="lines"
              label="Clean invoice lines retained for analysis, at line grain. This is the table every finding is computed against."
            />
          </Cell>

          {/* C: 1x1 */}
          <Cell>
            <Figure
              value="43,876"
              label="Distinct invoices retained, purchases and returns."
            />
          </Cell>

          {/* D: 1x1 */}
          <Cell>
            <Figure
              value="36,594"
              label="Distinct purchase invoices, excluding cancellations."
            />
          </Cell>

          {/* E: 2x1 */}
          <Cell className="col-span-2 bg-ink text-paper">
            <div className="flex h-full flex-col justify-between gap-6">
              <p
                className="num font-black leading-[0.9] tracking-tightest"
                style={{ fontSize: 'clamp(1.9rem, 3vw, 3rem)' }}
              >
                5,852
                <span className="ml-1.5 align-baseline text-[0.42em] font-bold tracking-normal text-paper/50">
                  customers
                </span>
              </p>
              <p className="max-w-[40ch] text-[13.5px] leading-snug text-paper/70">
                Scored on RFM, each with at least one purchase. A further 23 customers whose only
                recorded activity is a return are excluded: with no purchase they have no recency,
                no frequency and no cohort, so they cannot be scored.
              </p>
            </div>
          </Cell>

          {/* F: 1x1 */}
          <Cell>
            <Figure value={DATASET.rawRows} label="Rows in the raw workbook, both sheets." />
          </Cell>

          {/* G: 1x1 */}
          <Cell>
            <Figure
              value={DATASET.dropped}
              label="Rows removed by the cleaning chain, itemised below."
            />
          </Cell>
        </div>
      </div>
    </section>
  )
}
