import { useEffect, useState } from 'react'
import { LINKS } from '../data.js'

const ITEMS = [
  { href: '#finding', label: 'Finding' },
  { href: '#data', label: 'Data' },
  { href: '#charts', label: 'Charts' },
  { href: '#segments', label: 'Segments' },
  { href: '#honesty', label: 'Honesty' },
]

export default function Nav() {
  const [lifted, setLifted] = useState(false)

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-6">
      <nav
        className={[
          'pointer-events-auto flex w-full max-w-[1180px] items-center gap-3 rounded-full border px-3 py-2 backdrop-blur-xl transition-all duration-500 sm:px-4',
          lifted
            ? 'border-ink/10 bg-plate/80 shadow-[0_18px_50px_-30px_rgba(26,26,26,0.65)]'
            : 'border-transparent bg-plate/30',
        ].join(' ')}
      >
        <a
          href="#top"
          className="group flex items-center gap-2.5 rounded-full pl-1 pr-2 sm:pr-3"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[10px] font-black leading-none text-paper transition-transform duration-500 group-hover:scale-110">
            R
          </span>
          <span className="hidden text-[13px] font-medium tracking-tight sm:block">
            Retention concentration
          </span>
        </a>

        <div className="ml-auto hidden items-center gap-1 md:flex">
          {ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative rounded-full px-3 py-1.5 text-[13px] font-medium text-ink/60 transition-colors duration-300 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </div>

        <a
          href={LINKS.repo}
          target="_blank"
          rel="noreferrer"
          className="ml-auto rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-paper transition-colors duration-300 hover:bg-accent md:ml-2"
        >
          Repository
        </a>
      </nav>
    </header>
  )
}
