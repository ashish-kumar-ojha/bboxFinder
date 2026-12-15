import { motion } from 'framer-motion'

type SectionHeadingProps = {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
}

const SectionHeading = ({ eyebrow, title, description, align = 'left' }: SectionHeadingProps) => (
  <motion.div
    className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-64px' }}
    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
  >
    <p className="text-xs font-bold tracking-[0.18em] text-meta uppercase">{eyebrow}</p>
    <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-fg md:text-4xl">{title}</h2>
    {description && <p className="mt-4 text-lg leading-relaxed text-fg-muted">{description}</p>}
  </motion.div>
)

export default SectionHeading
