import { useRef, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { CHARTS } from '../data.js'

export default function Charts() {
  const root = useRef(null)
  const pinned = useRef(null)
  const column = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      // Pin the section title while the plates travel past it.
      if (window.matchMedia('(min-width: 1024px)').matches) {
        ScrollTrigger.create({
          trigger: pinned.current,
          start: 'top 132px',
          endTrigger: column.current,
          end: 'bottom bottom-=40',
          pin: pinned.current,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        })
      }

      gsap.utils.toArray('[data-plate]').forEach((plate, i) => {
        // Grow into place.
        gsap.fromTo(
          plate,
          { scale: 0.88, opacity: 0, y: 60 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: plate, start: 'top 88%' },
          },
        )

        // Dim and recede on the way out, without leaving dead air.
        gsap.to(plate, {
          opacity: 0.3,
          scale: 0.97,
          ease: 'none',
          scrollTrigger: {
            trigger: plate,
            start: 'bottom 30%',
            end: 'bottom -5%',
            scrub: true,
          },
        })

        // Which plate the reader is on, for the marker in the pinned column.
        ScrollTrigger.create({
          trigger: plate,
          start: 'top 60%',
          end: 'bottom 40%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="charts" ref={root} className="relative w-full py-32 md:py-48">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-4">
            <div ref={pinned}>
              <h2
                className="max-w-[15ch] font-black leading-[0.98] tracking-tightest text-ink"
                style={{ fontSize: 'clamp(2rem, 4.2vw, 3.9rem)' }}
              >
                Four charts, drawn by the pipeline.
              </h2>
              <p className="mt-6 max-w-[40ch] text-[15px] leading-relaxed text-ink/65">
                These are the committed SVGs from the repository, not redrawn for the web. A cold
                re-run regenerates all four byte-identically, which is the only reason to trust
                that the picture and the number agree.
              </p>

              <ol className="mt-10 hidden border-t border-ink/15 lg:block">
                {CHARTS.map((c, i) => (
                  <li
                    key={c.src}
                    className="flex items-center gap-4 border-b border-ink/15 py-3.5"
                  >
                    <span
                      className={[
                        'h-1.5 rounded-full transition-all duration-500',
                        i === active ? 'w-6 bg-accent' : 'w-1.5 bg-ink/25',
                      ].join(' ')}
                    />
                    <span
                      className={[
                        'text-[13px] leading-snug transition-colors duration-500',
                        i === active ? 'font-semibold text-ink' : 'text-ink/45',
                      ].join(' ')}
                    >
                      {c.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div ref={column} className="flex flex-col gap-14 sm:gap-20 lg:col-span-8">
            {CHARTS.map((chart) => (
              <figure key={chart.src} data-plate className="plate rounded-[3px] p-6 sm:p-10">
                <img
                  src={chart.src}
                  alt={chart.alt}
                  className="mx-auto block h-auto w-full max-w-[620px]"
                  loading="lazy"
                />
                <figcaption className="mx-auto mt-8 max-w-[620px] border-t border-ink/15 pt-6">
                  <h3 className="text-[16px] font-bold tracking-tight text-ink sm:text-[18px]">
                    {chart.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ink/70">{chart.body}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
