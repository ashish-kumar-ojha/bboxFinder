import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import SectionHeading from './SectionHeading'

export const faqItems = [
  {
    question: 'What is GeoDock?',
    answer:
      'GeoDock is a browser-based map tool for drawing rectangles and polygons and exporting bounding box coordinates. It is built for developers, analysts, and anyone who needs precise geographic extents without desktop GIS overhead.',
  },
  {
    question: 'Do I need an account or API key?',
    answer:
      'The core drawing and copy workflow runs in your browser without signing up. Geocoding may rely on public endpoints depending on your deployment; check your instance configuration for rate limits.',
  },
  {
    question: 'Which coordinate format do you export?',
    answer:
      'GeoDock focuses on min/max longitude and latitude arrays—the bread and butter for web maps, bounding box queries, and many spatial databases. Choose Envelope for bounds or Original for polygon geometry and vertices. Split shapes at the date line.',
  },
  {
    question: 'Can I self-host GeoDock?',
    answer:
      'Yes. The app ships as a standard Vite/React project with Docker support in the main repository, so you can deploy behind your firewall or customize basemaps and geocoding.',
  },
  {
    question: 'Is GeoDock free?',
    answer:
      'GeoDock is free to use. There is no subscription wall for drawing, searching, and copying coordinates in the open web version.',
  },
] as const

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="border-t border-line py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <SectionHeading eyebrow="Before you draw" title="Questions, answered." align="center" />

        <ul className="mt-12 space-y-3">
          {faqItems.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <li key={item.question}>
                <button
                  type="button"
                  className="card flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:border-line-strong"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  <span className="font-medium text-fg">{item.question}</span>
                  <span className="icon-tile !size-9 shrink-0 rounded-lg">
                    <ChevronDown
                      size={18}
                      strokeWidth={2}
                      className={`transition ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pt-3 pb-4 text-sm leading-relaxed text-fg-muted">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default FAQ
