import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { VERIFICATION } from '../data.js'

export default function Verification() {
  const root = useRef(null)
  const slide = useRef(null)
  const [i, setI] = useState(0)

  const go = (next) => {
    const n = (next + VERIFICATION.length) % VERIFICATION.length
    gsap.to(slide.current, {
      opacity: 0,
      y: -14,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        setI(n)
        gsap.fromTo(
          slide.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        )
      },
    })
  }

  useGSAP(
    () => {
      gsap.from('[data-vfade]', {
        opacity: 0,
        y: 34,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: 'top 74%' },
      })
    },
    { scope: root },
  )

  const item = VERIFICATION[i]

  return (
    <section ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div data-vfade className="lg:col-span-4">
            <h2
              className="max-w-[15ch] font-black leading-[0.98] tracking-tightest text-ink"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.9rem)' }}
            >
              Someone else tried to break it.
            </h2>
            <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-ink/65">
              The analysis was handed to an independent verifier with instructions to falsify it:
              delete the derived artefacts, re-download the source, re-run everything from cold and
              reimplement the cleaning chain from scratch. These are their findings, not a
              testimonial.
            </p>
          </div>

          <div data-vfade className="lg:col-span-8">
            <div className="plate relative rounded-[3px] p-8 sm:p-12">
              <div ref={slide} className="min-h-[220px] sm:min-h-[200px]">
                <p
                  className="max-w-[26ch] font-black leading-[1.04] tracking-tightest text-ink sm:max-w-[30ch]"
                  style={{ fontSize: 'clamp(1.35rem, 2.6vw, 2.3rem)' }}
                >
                  {item.line}
                </p>
                <p className="mt-6 max-w-[62ch] text-[14.5px] leading-relaxed text-ink/65">
                  {item.detail}
                </p>
              </div>

              <div className="mt-10 flex items-center justify-between border-t border-ink/15 pt-6">
                <div className="flex items-center gap-2">
                  {VERIFICATION.map((v, idx) => (
                    <button
                      key={v.line}
                      type="button"
                      aria-label={`Finding ${idx + 1}`}
                      onClick={() => idx !== i && go(idx)}
                      className={[
                        'h-1.5 rounded-full transition-all duration-500',
                        idx === i ? 'w-8 bg-accent' : 'w-1.5 bg-ink/25 hover:bg-ink/50',
                      ].join(' ')}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="num mr-3 text-[12.5px] text-ink/45">
                    {String(i + 1).padStart(2, '0')} / {String(VERIFICATION.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous finding"
                    onClick={() => go(i - 1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <span aria-hidden="true" className="text-[15px] leading-none">
                      &#8592;
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Next finding"
                    onClick={() => go(i + 1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <span aria-hidden="true" className="text-[15px] leading-none">
                      &#8594;
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
