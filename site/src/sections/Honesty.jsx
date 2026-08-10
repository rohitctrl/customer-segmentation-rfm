import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CLAIM_CHECKS, CAVEATS } from '../data.js'

const TONE = {
  ok: { dot: 'bg-accent', text: 'text-accent', border: 'border-accent/40' },
  warn: { dot: 'bg-ink', text: 'text-ink', border: 'border-ink/40' },
  bad: { dot: 'bg-ink/30', text: 'text-ink/45', border: 'border-ink/20' },
}

export default function Honesty() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.utils.toArray('[data-claim]').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 44,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 84%' },
        })
      })
      gsap.from('[data-caveat]', {
        opacity: 0,
        y: 26,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.05,
        scrollTrigger: { trigger: '[data-caveats]', start: 'top 78%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="honesty" ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="mb-16 max-w-[46rem] md:mb-24">
          <h2
            className="font-black leading-[0.98] tracking-tightest text-ink"
            style={{ fontSize: 'clamp(2.1rem, 4.8vw, 4.4rem)' }}
          >
            The project began as three resume claims. One survived intact.
          </h2>
          <p className="mt-7 max-w-[52ch] text-[15px] leading-relaxed text-ink/70 sm:text-[17px]">
            The point of the exercise was to find out whether the bullet points were true, not to
            reproduce them. All three verdicts are published here, including the one that ends with
            advice to delete the claim.
          </p>
        </div>

        <div className="border-t border-ink/20">
          {CLAIM_CHECKS.map((c) => {
            const tone = TONE[c.tone]
            return (
              <article
                key={c.claim}
                data-claim
                className="grid grid-cols-1 gap-8 border-b border-ink/15 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16"
              >
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
                    <span
                      className={`text-[12px] font-bold uppercase tracking-[0.16em] ${tone.text}`}
                    >
                      {c.verdict}
                    </span>
                  </div>
                  <blockquote
                    className={`mt-5 border-l-2 pl-5 text-[15px] font-medium leading-relaxed text-ink/80 sm:text-[16.5px] ${tone.border}`}
                  >
                    &ldquo;{c.claim}&rdquo;
                  </blockquote>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-[68ch] text-[15px] leading-[1.72] text-ink/75">{c.body}</p>
                </div>
              </article>
            )
          })}
        </div>

        {/* Caveats */}
        <div data-caveats className="mt-24 md:mt-36">
          <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <h3
              className="max-w-[20ch] font-black leading-[1] tracking-tightest text-ink"
              style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.9rem)' }}
            >
              What this analysis cannot tell you.
            </h3>
            <p className="max-w-[36ch] text-[14px] leading-relaxed text-ink/60">
              Written before anyone asked, because these are the questions an interviewer would
              open with.
            </p>
          </div>

          {/* 10 cards; index 0 and 8 span two columns, giving 12 units:
              exactly 6 rows at sm and 4 rows at lg, with no empty cells. */}
          <div className="grid grid-flow-dense grid-cols-1 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
            {CAVEATS.map((c, idx) => (
              <div
                key={c.head}
                data-caveat
                className={[
                  'group bg-paper p-7 transition-colors duration-500 hover:bg-plate sm:p-8',
                  idx === 0 || idx === 8 ? 'sm:col-span-2' : '',
                ].join(' ')}
              >
                <h4 className="max-w-[24ch] text-[15.5px] font-bold leading-snug tracking-tight text-ink">
                  {c.head}
                </h4>
                <p
                  className={[
                    'mt-4 text-[13.5px] leading-relaxed text-ink/65',
                    idx === 0 || idx === 8 ? 'max-w-[72ch]' : '',
                  ].join(' ')}
                >
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
