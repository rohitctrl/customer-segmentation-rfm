import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import Nav from './components/Nav.jsx'
import Hero from './sections/Hero.jsx'
import Question from './sections/Question.jsx'
import Provenance from './sections/Provenance.jsx'
import Cleaning from './sections/Cleaning.jsx'
import Charts from './sections/Charts.jsx'
import Ledger from './sections/Ledger.jsx'
import Segments from './sections/Segments.jsx'
import Churn from './sections/Churn.jsx'
import Verification from './sections/Verification.jsx'
import Honesty from './sections/Honesty.jsx'
import Action from './sections/Action.jsx'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export default function App() {
  return (
    <main className="grain relative w-full max-w-full overflow-x-clip">
      <Nav />
      <Hero />
      <Question />
      <Provenance />
      <Cleaning />
      <Charts />
      <Ledger />
      <Segments />
      <Churn />
      <Verification />
      <Honesty />
      <Action />
    </main>
  )
}
