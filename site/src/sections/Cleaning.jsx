import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DROP_LOG } from '../data.js'

export default function Cleaning() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.utils.toArray('[data-row]').forEach((row) => {
        gsap.from(row, {
          opacity: 0,
          y: 26,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: row, start: 'top 88%' },
        })
      })

      gsap.utils.toArray('[data-bar]').forEach((bar) => {
        gsap.from(bar, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: bar, start: 'top 92%' },
        })
      })
    },
    { scope: root },
  )

  // Relative widths for the drop bars, on a log-ish scale so the 6-row step
  // is still visible next to the 235,145-row step.
  const widths = ['46%', '3%', '100%', '14%', '3%']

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
                Every row that did not make it.
              </h2>
              <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-ink/65">
                273,206 raw rows were removed. A cleaning chain is where an analysis quietly
                becomes wrong, so each step prints its own count in and count out, and the log is
                generated from the pipeline rather than written by hand.
              </p>
              <div className="mt-8 flex items-baseline gap-3 border-t border-ink/15 pt-6">
                <span className="num text-[15px] font-semibold">1,067,371</span>
                <span className="h-px flex-1 bg-ink/25" />
                <span className="num text-[15px] font-semibold text-accent">794,165</span>
              </div>
              <p className="mt-2 text-[12.5px] text-ink/50">
                Raw rows in, clean invoice lines out.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ol className="border-t border-ink/15">
              {DROP_LOG.map((step, i) => (
                <li
                  key={step.step}
                  data-row
                  className="group border-b border-ink/15 py-7 sm:py-9"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <p className="font-mono text-[13px] font-medium tracking-tight text-ink/70">
                      {step.step}
                    </p>
                    <p className="num text-[13px] text-ink/45">
                      {step.rowsIn} <span className="px-1 text-ink/30">to</span> {step.rowsOut}
                    </p>
                  </div>

                  <p
                    className="num mt-3 font-black leading-none tracking-tightest text-ink transition-colors duration-500 group-hover:text-accent"
                    style={{ fontSize: 'clamp(1.75rem, 3.4vw, 3.1rem)' }}
                  >
                    {step.dropped}
                    <span className="ml-2 align-baseline text-[0.3em] font-bold tracking-normal text-ink/40">
                      rows dropped
                    </span>
                  </p>

                  <div className="mt-4 h-[3px] w-full overflow-hidden bg-ink/10">
                    <div
                      data-bar
                      className="h-full bg-ink transition-colors duration-500 group-hover:bg-accent"
                      style={{ width: widths[i] }}
                    />
                  </div>

                  <p className="mt-5 max-w-[62ch] text-[14.5px] leading-relaxed text-ink/70">
                    {step.reason}
                  </p>

                  {step.note ? (
                    <p className="mt-4 max-w-[62ch] border-l-2 border-accent/45 pl-4 text-[13.5px] leading-relaxed text-ink/60">
                      {step.note}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>

            <p className="mt-8 max-w-[62ch] text-[13.5px] leading-relaxed text-ink/55">
              Excluded downstream but not counted as a row drop: 23 customers whose only recorded
              activity is a return.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
