import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight, Check, ChevronDown, Copy, Download,
  Globe2, Mail, MapPin, Moon, Sun,
} from 'lucide-react'
import { SiGithub, SiLeetcode } from 'react-icons/si'
import { FaLinkedinIn } from 'react-icons/fa'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import { profile } from '@/data/profile'

type Theme = 'light' | 'dark'
const currentYear = new Date().getFullYear()

function initialTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function escapeVCard(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function downloadContact() {
  const names = profile.name.trim().split(/\s+/)
  const family = names.pop() ?? ''
  const given = names.join(' ')
  const [city = '', country = ''] = profile.location.split(',').map((part) => part.trim())
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${escapeVCard(family)};${escapeVCard(given)};;;`,
    `FN:${escapeVCard(profile.name)}`,
    `TITLE:${escapeVCard(profile.role)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(profile.email)}`,
    `URL:${profile.github}`,
    `ADR;TYPE=WORK:;;;${escapeVCard(city)};;;${escapeVCard(country)}`,
    'END:VCARD',
  ]
  const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'utkarsh-awasthi.vcf'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast.success('Contact file downloaded')
}

async function copyEmail(): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(profile.email)
    } else {
      const input = document.createElement('textarea')
      input.value = profile.email
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.append(input)
      input.select()
      const copied = document.execCommand('copy')
      input.remove()
      if (!copied) throw new Error('Copy command failed')
    }
    toast.success('Email copied to clipboard')
    return true
  } catch {
    toast.error('Could not copy email. Please use the email link instead.')
    return false
  }
}

function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [activeSkill, setActiveSkill] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reduceMotion = useReducedMotion() ?? false
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, { stiffness: 200, damping: 22 })
  const springY = useSpring(pointerY, { stiffness: 200, damping: 22 })
  const rotateX = useTransform(springY, [-1, 1], [5, -5])
  const rotateY = useTransform(springX, [-1, 1], [-5, 5])
  const spotX = useMotionValue(-300)
  const spotY = useMotionValue(-300)
  const spotOpacity = useSpring(0, { stiffness: 200, damping: 28 })
  const trailX = useSpring(0, { stiffness: 320, damping: 30 })
  const trailY = useSpring(0, { stiffness: 320, damping: 30 })
  const trailOpacity = useSpring(0, { stiffness: 260, damping: 30 })

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      trailX.set(event.clientX)
      trailY.set(event.clientY)
      trailOpacity.set(1)
    }
    const onOut = (event: globalThis.MouseEvent) => { if (!event.relatedTarget) trailOpacity.set(0) }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseout', onOut)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseout', onOut)
    }
  }, [reduceMotion, trailX, trailY, trailOpacity])

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current) }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#090914' : '#f7f8fc')
  }, [theme])

  useEffect(() => {
    if (!activeSkill) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      const activeButton = document.getElementById(`skill-${activeSkill}`)
      setActiveSkill(null)
      if (document.activeElement?.closest('#project-preview')) activeButton?.focus()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [activeSkill])

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const applyTheme = () => {
      document.documentElement.classList.toggle('dark', nextTheme === 'dark')
      flushSync(() => setTheme(nextTheme))
      try { localStorage.setItem('profile-theme', nextTheme) } catch { /* Storage may be unavailable. */ }
    }
    if (reduceMotion || !document.startViewTransition) { applyTheme(); return }
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.documentElement.classList.add('theme-reveal')
    const transition = document.startViewTransition(applyTheme)
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 450, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => { /* The browser may skip a transition during navigation. */ })
    transition.finished.finally(() => document.documentElement.classList.remove('theme-reveal'))
  }

  function moveSpotlight(event: MouseEvent<HTMLElement>) {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    pointerX.set((x / bounds.width - .5) * 2)
    pointerY.set((y / bounds.height - .5) * 2)
    spotX.set(x)
    spotY.set(y)
    spotOpacity.set(1)
  }

  function leaveSpotlight() { pointerX.set(0); pointerY.set(0); spotOpacity.set(0) }

  async function handleCopy() {
    if (!await copyEmail()) return
    setCopied(true)
    if (copyTimer.current) clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 2000)
  }

  const entrance = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: reduceMotion ? { duration: 0 } : { duration: 0.55, delay, ease: 'easeOut' as const },
  })

  const selectedSkill = profile.skills.find((skill) => skill.id === activeSkill)
  const itemVariants = { hidden: { opacity: 0, y: reduceMotion ? 0 : 10 }, show: { opacity: 1, y: 0 } }

  return (
    <main className="page-shell">
      <div className="page-orb page-orb-one" aria-hidden="true" />
      <div className="page-orb page-orb-two" aria-hidden="true" />
      {!reduceMotion && <motion.div className="cursor-trail" aria-hidden="true" style={{ x: trailX, y: trailY, opacity: trailOpacity }}><span /></motion.div>}

      <motion.div className="profile-frame" {...entrance(0)}>
        <motion.div className="profile-tilt" style={{ rotateX: reduceMotion ? 0 : rotateX, rotateY: reduceMotion ? 0 : rotateY }}>
        <Card className="profile-card" onMouseMove={moveSpotlight} onMouseLeave={leaveSpotlight}>
          {!reduceMotion && <motion.div className="card-spotlight" aria-hidden="true" style={{ x: spotX, y: spotY, opacity: spotOpacity }} />}
          <CardHeader className="card-topline">
            <div className="eyebrow"><span className="eyebrow-mark" /> PERSONAL PROFILE <span className="eyebrow-number">/ 001</span></div>
            <Button variant="outline" size="icon-lg" className="theme-toggle" onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'}>
              <motion.span key={theme} initial={reduceMotion ? false : { rotate: -45, opacity: 0, scale: 0.65 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 22 }}>
                {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
              </motion.span>
            </Button>
          </CardHeader>

          <CardContent className="card-body">
            <motion.div className="intro-sequence" initial={reduceMotion ? false : 'hidden'} animate="show" variants={{ show: { transition: { staggerChildren: .06 } } }}>
            <motion.div className="identity-block" variants={{ show: { transition: { staggerChildren: .06 } } }}>
              <motion.div variants={itemVariants}>
              <Avatar className="profile-avatar">
                <AvatarFallback className="avatar-fallback">{profile.initials}</AvatarFallback>
              </Avatar>
              </motion.div>
              <motion.div className="identity-copy" variants={itemVariants}>
                <span className="section-kicker">HELLO, I'M</span>
                <h1>{profile.name}</h1>
                <p className="role">{profile.role}</p>
              </motion.div>
            </motion.div>

            <motion.div className="details-block" variants={itemVariants}>
              <div className="location"><MapPin size={16} strokeWidth={1.8} aria-hidden="true" />{profile.location}</div>
              <div className="availability"><span className="availability-dot" aria-hidden="true" />{profile.status}</div>
            </motion.div>

            <motion.p className="bio" variants={itemVariants}>{profile.bio}</motion.p>
            </motion.div>

            <Separator className="section-rule" />

            <motion.section className="experience-section" aria-labelledby="experience-title" {...entrance(0.27)}>
              <div className="section-heading">
                <div><span className="section-kicker">RECENT EXPERIENCE</span><h2 id="experience-title">Where I've built</h2></div>
                <span className="experience-period">{profile.experience.period}</span>
              </div>
              <div className="experience-card">
                <span className="experience-mark" aria-hidden="true">B</span>
                <div>
                  <h3>{profile.experience.company}</h3>
                  <p className="experience-role">{profile.experience.role}</p>
                  <p className="experience-summary">{profile.experience.summary}</p>
                  <a className="text-link" href={profile.experience.liveUrl} target="_blank" rel="noopener noreferrer">
                    Visit RebbenClipp <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.section>

            <Separator className="section-rule" />

            <motion.section className="skills-section" aria-labelledby="skills-title" {...entrance(0.3)}>
              <div className="section-heading">
                <div><span className="section-kicker">WHAT I WORK WITH</span><h2 id="skills-title">Technical skills</h2></div>
                <span className="section-count">01 — 03</span>
              </div>
              <p className="skills-hint">Select a skill to see a related project.</p>
              <LayoutGroup id="skill-selector"><motion.div className="skills-list" initial={reduceMotion ? false : 'hidden'} animate="show" variants={{ show: { transition: { staggerChildren: .06 } } }}>
                {profile.skills.map((skill, index) => {
                  const expanded = activeSkill === skill.id
                  return (
                    <motion.button key={skill.id} id={`skill-${skill.id}`} type="button" className={`skill-button${expanded ? ' active' : ''}`}
                      variants={itemVariants}
                      aria-expanded={expanded} aria-controls="project-preview"
                      onClick={() => setActiveSkill(expanded ? null : skill.id)}
                      whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                      {expanded && <motion.span className="skill-active-pill" layoutId={reduceMotion ? undefined : 'active-skill-pill'} transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }} aria-hidden="true" />}
                      <span className="skill-index">0{index + 1}</span>
                      <Badge variant="outline" className="skill-badge">{skill.name}</Badge>
                      <ChevronDown className="skill-chevron" size={16} aria-hidden="true" />
                    </motion.button>
                  )
                })}
              </motion.div></LayoutGroup>
              <AnimatePresence mode="wait" initial={false}>
                {selectedSkill && (
                  <motion.div key={selectedSkill.id} id="project-preview" className="project-preview"
                    initial={reduceMotion ? false : { opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0, y: -8 }}
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 32 }}>
                    <div className="project-inner">
                      <span className="project-label">FEATURED PROJECT <span>↗</span></span>
                      <h3>{selectedSkill.project}</h3>
                      <p className="project-stack">{selectedSkill.stack}</p>
                      <p className="project-impact">{selectedSkill.impact}</p>
                      <div className="project-links">
                        <a className="repo-link" href={selectedSkill.repoUrl} target="_blank" rel="noopener noreferrer">
                          View repository <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                        {selectedSkill.liveUrl && <a className="repo-link" href={selectedSkill.liveUrl} target="_blank" rel="noopener noreferrer">
                          Live demo <ArrowUpRight size={15} aria-hidden="true" />
                        </a>}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>

            <Separator className="section-rule" />

            <motion.section className="more-section" aria-labelledby="more-title" {...entrance(0.36)}>
              <div className="section-heading">
                <div><span className="section-kicker">FROM THE RESUME</span><h2 id="more-title">More work</h2></div>
              </div>
              <div className="more-list">
                {profile.moreProjects.map((project) => <div className="more-item" key={project.name}>
                  <div><h3>{project.name}</h3><p>{project.description}</p></div>
                  <div className="more-links">
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} on GitHub`} title={`${project.name} on GitHub`}><SiGithub size={17} aria-hidden="true" /></a>
                    {'liveUrl' in project && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live demo`} title={`${project.name} live demo`}><ArrowUpRight size={18} aria-hidden="true" /></a>}
                  </div>
                </div>)}
              </div>
            </motion.section>

            <Separator className="section-rule" />

            <motion.section className="contact-section" aria-labelledby="contact-title" {...entrance(0.4)}>
              <div className="section-heading contact-heading">
                <div><span className="section-kicker">LET'S CONNECT</span><h2 id="contact-title">Have something in mind?</h2></div>
              </div>
              <p className="contact-copy">Always open to interesting projects and good conversations.</p>
              <motion.div className="action-row" initial={reduceMotion ? false : 'hidden'} animate="show" variants={{ show: { transition: { staggerChildren: .06 } } }}>
                <motion.div tabIndex={-1} variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}>
                  <Button className="action-primary" size="lg" onClick={handleCopy}>
                    <span className="copy-icon" aria-hidden="true"><AnimatePresence mode="wait" initial={false}>{copied ? <motion.svg key="check" width="18" height="18" viewBox="0 0 20 20" fill="none"><motion.path d="M3.5 10.5 8 15l8.5-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduceMotion ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduceMotion ? 0 : .25 }} /></motion.svg> : <motion.span key="copy"><Copy size={17} /></motion.span>}</AnimatePresence></span>
                    {copied ? 'Copied!' : 'Copy Email'}
                  </Button>
                </motion.div>
                <motion.div tabIndex={-1} variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}>
                  <Button className="action-secondary" variant="outline" size="lg" onClick={downloadContact}><Download size={17} aria-hidden="true" />Save Contact (.vcf)</Button>
                </motion.div>
              </motion.div>
              <a className="email-link" href={`mailto:${profile.email}`}><Mail size={15} aria-hidden="true" />{profile.email}</a>
            </motion.section>
          </CardContent>

          <CardFooter className="card-footer">
            <span>MADE WITH INTENTION <Check size={13} aria-hidden="true" /></span>
            <motion.div className="social-links" initial={reduceMotion ? false : 'hidden'} animate="show" variants={{ show: { transition: { staggerChildren: .06 } } }}>
              <motion.a variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" title="GitHub"><SiGithub size={18} aria-hidden="true" /></motion.a>
              <motion.a variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" title="LinkedIn"><FaLinkedinIn size={18} aria-hidden="true" /></motion.a>
              <motion.a variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} href={profile.leetcode} target="_blank" rel="noopener noreferrer" aria-label="LeetCode profile" title="LeetCode"><SiLeetcode size={18} aria-hidden="true" /></motion.a>
              <motion.a variants={itemVariants} whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: .97 }} href={profile.portfolio} target="_blank" rel="noopener noreferrer" aria-label="Portfolio site" title="Portfolio"><Globe2 size={18} aria-hidden="true" /></motion.a>
            </motion.div>
          </CardFooter>
        </Card>
        </motion.div>
        <p className="page-footnote">DESIGNED & BUILT BY UTKARSH AWASTHI <span>© {currentYear}</span></p>
      </motion.div>
      <Toaster theme={theme} position="bottom-center" richColors />
    </main>
  )
}

export default App
