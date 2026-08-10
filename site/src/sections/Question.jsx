import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const COPY =
  'Retention advice usually arrives as a slogan. Keep your customers. The question underneath it is arithmetic: which customers, worth how much, and how would you know one had left? So the file was rebuilt from the raw workbook, every dropped row was accounted for, and the churn rule was written down in a form you can argue with before any number was allowed out.'

export default function Question() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.to('[data-word]', {
        opacity: 1,
        ease: 'none',
        stagger: 0.5,
        // Ends while the section top is still below the fold, so an anchor
        // jump straight to #finding lands on fully revealed text rather than
        // on a half-scrubbed paragraph.
        scrollTrigger: {
          trigger: root.current,
          start: 'top 82%',
          end: 'top 22%',
          scrub: 0.6,
        },
      })
    },
    { scope: root },
  )

  const words = COPY.split(' ')

  return (
    <section
      id="finding"
      ref={root}
      className="relative w-full py-32 md:py-48"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.18em] text-ink/50">
              What was actually asked
            </h2>
          </div>
          <div className="lg:col-span-9">
            <p
              className="max-w-[52rem] font-medium tracking-tight text-ink"
              style={{ fontSize: 'clamp(1.35rem, 2.5vw, 2.35rem)', lineHeight: 1.32 }}
            >
              {words.map((w, i) => (
                <span key={`${w}-${i}`} data-word className="opacity-10">
                  {w}{' '}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
