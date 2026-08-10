import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { QUINTILES } from '../data.js'

export default function Ledger() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-trow]', {
        opacity: 0,
        y: 22,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-table]', start: 'top 80%' },
      })
      gsap.from('[data-share-bar]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.2,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-table]', start: 'top 80%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2
                className="max-w-[16ch] font-black leading-[0.98] tracking-tightest text-ink"
                style={{ fontSize: 'clamp(2rem, 4.2vw, 3.9rem)' }}
              >
                The concentration, row by row.
              </h2>
              <p className="mt-6 max-w-[40ch] text-[15px] leading-relaxed text-ink/65">
                Five equal groups of customers, ranked on net spend after returns. GBP
                16,360,035.42 of net revenue across all 5,852 scored customers, split as follows.
              </p>
              <div className="mt-8 border-t border-ink/15 pt-6">
                <p className="text-[12.5px] leading-relaxed text-ink/55">
                  Recomputed without the deduplication step, the headline reads 76.89% instead of
                  76.77%. The cleaning decision costs 0.12 percentage points, and that number is
                  published rather than left for someone else to find.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div data-table className="w-full overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-ink/25">
                    <th className="py-4 pr-4 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-ink/50">
                      Monetary quintile
                    </th>
                    <th className="py-4 px-4 text-right text-[11.5px] font-semibold uppercase tracking-[0.14em] text-ink/50">
                      Customers
                    </th>
                    <th className="py-4 px-4 text-right text-[11.5px] font-semibold uppercase tracking-[0.14em] text-ink/50">
                      Net revenue, GBP
                    </th>
                    <th className="py-4 pl-4 text-right text-[11.5px] font-semibold uppercase tracking-[0.14em] text-ink/50">
                      Share
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {QUINTILES.map((row) => (
                    <tr
                      key={row.q}
                      data-trow
                      className="group border-b border-ink/15 align-middle transition-colors duration-500 hover:bg-plate"
                    >
                      <td className="py-6 pr-4">
                        <div className="flex items-baseline gap-3">
                          <span className="num text-[13px] font-bold text-ink/35">Q{row.q}</span>
                          <span className="text-[15px] font-semibold tracking-tight sm:text-[17px]">
                            {row.label}
                          </span>
                        </div>
                        <div className="mt-3 h-[3px] w-full max-w-[220px] overflow-hidden bg-ink/10">
                          <div
                            data-share-bar
                            className={`h-full ${row.q === 5 ? 'bg-accent' : 'bg-ink/70'}`}
                            style={{ width: `${row.share}%` }}
                          />
                        </div>
                      </td>
                      <td className="num px-4 py-6 text-right text-[15px] tabular-nums">
                        {row.customers}
                      </td>
                      <td className="num px-4 py-6 text-right text-[15px] tabular-nums text-ink/75">
                        {row.revenue}
                      </td>
                      <td className="num py-6 pl-4 text-right">
                        <span
                          className={[
                            'font-black tracking-tightest',
                            row.q === 5 ? 'text-accent' : 'text-ink',
                          ].join(' ')}
                          style={{
                            fontSize: row.q === 5 ? 'clamp(1.6rem, 3vw, 2.6rem)' : '1.05rem',
                          }}
                        >
                          {row.share}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-6 max-w-[70ch] text-[13px] leading-relaxed text-ink/50">
              Shares are each rounded once, at the end, from unrounded revenue. The bottom three
              rows read 1.10 + 2.93 + 6.11 individually but 10.15 when the bottom 60% is computed
              as a single ratio. That mismatch was a real defect found during verification and
              fixed; rounding now happens exactly once.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
