import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { SEGMENTS } from '../data.js'

export default function Segments() {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      gsap.from('[data-slice]', {
        opacity: 0,
        y: 40,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.06,
        scrollTrigger: { trigger: '[data-accordion]', start: 'top 82%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="segments" ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <h2
            className="max-w-[20ch] font-black leading-[0.98] tracking-tightest text-ink"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.9rem)' }}
          >
            Seven segments, two of them the same size.
          </h2>
          <p className="max-w-[38ch] text-[15px] leading-relaxed text-ink/65">
            Champions and Hibernating are 25.00% and 25.82% of the customer base. They carry
            70.12% and 3.70% of the revenue. Counting people and counting money are different
            jobs.
          </p>
        </div>

        <div
          data-accordion
          className="flex h-auto w-full flex-col overflow-hidden border border-ink/15 md:h-[520px] md:flex-row"
        >
          {SEGMENTS.map((seg, i) => {
            const isActive = i === active
            return (
              <button
                key={seg.name}
                data-slice
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-expanded={isActive}
                style={{ '--g': isActive ? 5.2 : 1 }}
                className={[
                  'group relative min-w-0 overflow-hidden border-ink/15 text-left',
                  'border-b last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0',
                  'md:h-full md:basis-0 md:[flex-grow:var(--g)]',
                  'transition-[flex-grow,background-color,color] duration-700 ease-out',
                  isActive ? 'bg-ink text-paper' : 'bg-plate text-ink hover:bg-paper',
                ].join(' ')}
              >
                {/* Collapsed spine, md and up only */}
                <span
                  className={[
                    'absolute inset-0 hidden flex-col items-center justify-between px-4 py-7 transition-opacity duration-500 md:flex',
                    isActive ? 'pointer-events-none opacity-0' : 'opacity-100',
                  ].join(' ')}
                >
                  <span className="num text-[11px] font-bold text-ink/35">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="whitespace-nowrap text-[15px] font-bold tracking-tight"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    {seg.name}
                  </span>
                  <span className="num text-[11px] font-bold text-ink/35">{seg.pctRevenue}%</span>
                </span>

                {/* Panel */}
                <span
                  className={[
                    'flex min-w-0 flex-col justify-between gap-5 p-5 sm:gap-6 sm:p-7',
                    'md:absolute md:inset-0 md:p-8',
                    'transition-opacity duration-500',
                    isActive ? 'md:opacity-100 md:delay-150' : 'md:pointer-events-none md:opacity-0',
                  ].join(' ')}
                >
                  <span className="flex items-baseline justify-between gap-4">
                    <span
                      className="block font-black leading-[0.95] tracking-tightest"
                      style={{ fontSize: 'clamp(1.4rem, 3vw, 2.8rem)' }}
                    >
                      {seg.name}
                    </span>
                    <span
                      className={[
                        'num shrink-0 text-[12px] font-bold',
                        isActive ? 'text-paper/50' : 'text-ink/40',
                      ].join(' ')}
                    >
                      {seg.pctRevenue}% of revenue
                    </span>
                  </span>

                  <span
                    className={[
                      isActive ? 'block' : 'hidden',
                      'md:block max-w-[46ch] text-[14px] leading-relaxed md:text-[15px]',
                      isActive ? 'text-paper/70' : 'text-ink/65',
                    ].join(' ')}
                  >
                    {seg.gloss}
                  </span>

                  <span
                    className={[
                      isActive ? 'grid' : 'hidden',
                      'md:grid grid-cols-2 gap-x-8 gap-y-6',
                    ].join(' ')}
                  >
                    {[
                      { k: 'Customers', v: seg.customers, s: `${seg.pctCustomers}% of base` },
                      {
                        k: 'Net revenue, GBP',
                        v: seg.revenue,
                        s: `${seg.pctRevenue}% of total`,
                      },
                      { k: 'Avg recency', v: `${seg.recency} days`, s: 'since last order' },
                      { k: 'Avg orders', v: seg.frequency, s: `GBP ${seg.avgRevenue} each` },
                    ].map((m) => (
                      <span key={m.k} className="block min-w-0">
                        <span
                          className={[
                            'block text-[10.5px] font-semibold uppercase tracking-[0.12em]',
                            isActive ? 'text-paper/45' : 'text-ink/40',
                          ].join(' ')}
                        >
                          {m.k}
                        </span>
                        <span className="num mt-1.5 block text-[15px] font-bold tracking-tight sm:text-[18px]">
                          {m.v}
                        </span>
                        <span
                          className={[
                            'mt-1 block text-[11.5px]',
                            isActive ? 'text-paper/45' : 'text-ink/45',
                          ].join(' ')}
                        >
                          {m.s}
                        </span>
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-6 max-w-[70ch] text-[13px] leading-relaxed text-ink/50">
          The seven-row segment table is reproduced verbatim from results/findings.json. Frequency
          ties at the segment boundary are broken by customer_id, which moves the Champions counts
          slightly; that is spelled out in the caveats below.
        </p>
      </div>
    </section>
  )
}
