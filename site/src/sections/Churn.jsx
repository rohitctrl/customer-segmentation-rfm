import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CHURN_BY_RULE, LINKS } from '../data.js'

export default function Churn() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 40,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: 'top 68%' },
      })

      gsap.from('[data-priority]', {
        opacity: 0,
        y: 60,
        scale: 0.97,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-priority]', start: 'top 85%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative w-full overflow-hidden bg-deep py-32 text-paper md:py-48">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 60% at 78% 6%, rgba(31,44,209,0.34) 0%, rgba(31,44,209,0) 62%), radial-gradient(70% 50% at 4% 96%, rgba(185,182,172,0.14) 0%, rgba(185,182,172,0) 60%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <h2
          data-reveal
          className="max-w-[22ch] font-black leading-[0.96] tracking-tightest"
          style={{ fontSize: 'clamp(2rem, 4.6vw, 4.4rem)' }}
        >
          A customer has not churned. They have gone quiet for longer than they usually do.
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div data-reveal className="lg:col-span-5">
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-paper/70 sm:text-[16px]">
              One global recency cutoff cannot separate a wholesale buyer who reorders every three
              weeks from a gift buyer who orders once a year. Both have been silent 90 days; only
              one of them is a problem. So the threshold is per customer, and it is written down in
              a form you can disagree with.
            </p>

            <div className="mt-8 border-l-2 border-accent bg-paper/5 p-5 sm:p-6">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-paper/45">
                The rule
              </p>
              <p className="mt-3 font-mono text-[13px] leading-relaxed text-paper/85">
                recency_days &gt; p80 of the customer&apos;s own inter-purchase gaps
              </p>
              <p className="mt-3 font-mono text-[13px] leading-relaxed text-paper/60">
                single-purchase customers are compared against the median first-repeat gap of 57.0
                days
              </p>
            </div>

            <p className="mt-8 max-w-[46ch] text-[14px] leading-relaxed text-paper/55">
              Under that rule 50.44% of customers are at risk, 2,952 of 5,852. Rank customers and
              take the worst recency quintile instead and you get 20.01%, which is true by
              construction and carries no information at all. The pipeline computes both so the
              difference is visible.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-px bg-paper/15 sm:grid-cols-2">
              {CHURN_BY_RULE.map((r) => (
                <div key={r.rule} data-reveal className="bg-deep p-7 sm:p-8">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-paper/45">
                    {r.rule}
                  </p>
                  <p
                    className="num mt-5 font-black leading-none tracking-tightest"
                    style={{ fontSize: 'clamp(2.4rem, 4.4vw, 3.6rem)' }}
                  >
                    {r.pct}%
                  </p>
                  <p className="num mt-3 text-[13px] text-paper/55">
                    {r.atRisk} at risk of {r.customers}
                  </p>
                  <p className="mt-5 text-[13.5px] leading-relaxed text-paper/65">{r.gloss}</p>
                </div>
              ))}
            </div>

            <div data-reveal className="mt-px grid grid-cols-1 gap-px bg-paper/15 sm:grid-cols-3">
              {[
                {
                  v: '23.10%',
                  l: 'of customers observed at least 180 days never placed a second order, 1,145 of 4,957.',
                },
                {
                  v: '27.65%',
                  l: 'is the same measure without the 180-day floor, biased upward by right-censoring.',
                },
                {
                  v: '23.34%',
                  l: 'of a cohort purchases again in the month after acquisition. Month 6 is 22.17%, month 12 is 22.74%.',
                },
              ].map((s) => (
                <div key={s.v} className="bg-deep p-7 sm:p-8">
                  <p className="num font-black leading-none tracking-tightest text-accent" style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2rem)' }}>
                    {s.v}
                  </p>
                  <p className="mt-4 text-[13px] leading-relaxed text-paper/60">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* The payoff */}
        <div
          data-priority
          className="mt-16 grid grid-cols-1 overflow-hidden border border-paper/20 md:mt-24 lg:grid-cols-12"
        >
          <div className="border-b border-paper/20 bg-accent p-8 sm:p-12 lg:col-span-5 lg:border-b-0 lg:border-r">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-paper/70">
              The priority retention list
            </p>
            <p
              className="num mt-6 font-black leading-[0.86] tracking-tightest text-paper"
              style={{ fontSize: 'clamp(4rem, 10vw, 8.5rem)' }}
            >
              245
            </p>
            <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-paper/85">
              top-quintile customers who have already gone silent longer than expected. That is
              20.94% of the top quintile, the lowest risk rate of any spend group, which is exactly
              what makes each one worth chasing.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-10 p-8 sm:p-12 lg:col-span-7">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-paper/45">
                Lifetime net revenue attached to those accounts
              </p>
              <p
                className="num mt-5 font-black leading-none tracking-tightest"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}
              >
                GBP 2,313,336.60
              </p>
              <p className="mt-5 max-w-[52ch] text-[14px] leading-relaxed text-paper/60">
                Banked historical revenue, not a forecast of revenue at risk. Nothing here shows
                that an email would win any of it back; the analysis produces the list and the
                stake, and the campaign that would test it does not exist in this data.
              </p>
            </div>

            <a
              href={`${LINKS.repo}/blob/main/results/priority_retention_list.csv`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-paper px-6 py-3.5 text-[14px] font-semibold text-ink transition-colors duration-300 hover:bg-accent hover:text-paper"
            >
              The list, as a CSV
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
