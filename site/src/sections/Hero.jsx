import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HEADLINE_SENTENCE, DATASET, LINKS } from '../data.js'

export default function Hero() {
  const root = useRef(null)

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('[data-hero-line]', {
        yPercent: 118,
        duration: 1.15,
        stagger: 0.09,
      })
        .from(
          '[data-hero-deck]',
          { y: 26, opacity: 0, duration: 0.9 },
          '-=0.62',
        )
        .from(
          '[data-hero-cta] > *',
          { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 },
          '-=0.6',
        )
        .from(
          '[data-hero-plate]',
          { yPercent: 8, opacity: 0, scale: 0.94, duration: 1.3 },
          '-=1.05',
        )
        .from(
          '[data-hero-rule]',
          { scaleX: 0, transformOrigin: 'left center', duration: 1.1 },
          '-=0.9',
        )

      // Slow parallax drift on the floating plate as the hero leaves.
      gsap.to('[data-hero-plate]', {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      })
    },
    { scope: root },
  )

  return (
    <section
      id="top"
      ref={root}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-36"
    >
      {/* ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(120% 88% at 12% 8%, rgba(31,44,209,0.10) 0%, rgba(31,44,209,0) 58%), radial-gradient(100% 70% at 92% 96%, rgba(26,26,26,0.14) 0%, rgba(26,26,26,0) 62%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="relative">
          {/* Floating plate, overlapping the composition from the bottom right. */}
          <div
            data-hero-plate
            className="pointer-events-none absolute -right-6 bottom-[-6rem] z-0 hidden w-[40vw] max-w-[560px] lg:block"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src="https://picsum.photos/seed/paper-archive-grain-77/1200/1500"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover opacity-20 contrast-[1.7] grayscale blur-[2px]"
                style={{
                  mixBlendMode: 'multiply',
                  maskImage:
                    'radial-gradient(78% 66% at 60% 52%, #000 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 84%)',
                  WebkitMaskImage:
                    'radial-gradient(78% 66% at 60% 52%, #000 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 84%)',
                }}
                loading="eager"
              />
            </div>
          </div>

          <p className="relative z-10 mb-8 max-w-md text-[13px] leading-relaxed text-ink/60 sm:mb-10">
            A UK gift wholesaler, {DATASET.firstDate} to {DATASET.lastDate}.
            <br className="hidden sm:block" /> Rebuilt in SQL from the raw workbook and
            reproducible from a cold start.
          </p>

          {/* Three hand-set lines. Each clip wrapper carries padding equal to the
              overshoot of a 0.92 line-height so the glyphs are never sheared. */}
          <h1
            className="display relative z-10 max-w-[68rem] text-ink"
            style={{ fontSize: 'clamp(2.3rem, 6vw, 6.2rem)' }}
          >
            {[
              <>
                <span className="num text-accent">76.77%</span> of net revenue
              </>,
              <>comes from one</>,
              <>customer in five.</>,
            ].map((line, i) => (
              <span
                key={i}
                className="block overflow-hidden py-[0.25em] [margin-bottom:-0.25em] [margin-top:-0.25em]"
              >
                <span data-hero-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <div
            data-hero-rule
            className="relative z-10 mt-10 h-px w-full max-w-[68rem] bg-ink/20 sm:mt-12"
          />

          <div className="relative z-10 mt-8 flex flex-col gap-10 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <p
              data-hero-deck
              className="max-w-[38rem] text-[15px] leading-[1.62] text-ink/75 sm:text-[17px] sm:leading-[1.6]"
            >
              {HEADLINE_SENTENCE}
            </p>

            <div
              data-hero-cta
              className="flex shrink-0 flex-wrap items-center gap-3 lg:pb-1"
            >
              <a
                href="#finding"
                className="rounded-full bg-ink px-6 py-3.5 text-[14px] font-semibold text-paper transition-colors duration-300 hover:bg-accent"
              >
                Read the analysis
              </a>
              <a
                href={LINKS.repo}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-ink/25 bg-transparent px-6 py-3.5 text-[14px] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper"
              >
                SQL and data
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
