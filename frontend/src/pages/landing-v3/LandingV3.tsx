import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { LightMode, Menu, MenuButton, MenuItem, MenuList, VisuallyHidden } from '@chakra-ui/react'
import { animate } from 'framer-motion'
import {
  ArrowDown, ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesCombined,
  Eye, EyeOff, House, Menu as MenuIcon, TrendingUp, Wallet, Zap,
} from 'lucide-react'
import BrandMark from '../../components/brand/BrandMark'
import LanguageToggle from '../../components/layout/header/LanguageToggle'
import { EditorialProvider } from '../../editorial'
import { useI18n } from '../../i18n'
import { LIGHT_PALETTE, paletteCssVariables } from '../../palette'
import { DEMO_MONTHS } from './landingV3.config'
import HeroScene from './HeroScene'
import './LandingV3.css'

interface LandingV3Props {
  onRequestAccess: () => void
  onSignIn: () => void
}

const landingStyle = { ...paletteCssVariables(LIGHT_PALETTE), colorScheme: 'light' } as CSSProperties
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

/*
 * Money-flow (Sankey) geometry for the monthly overview, in viewBox units.
 * The SVG stretches horizontally (preserveAspectRatio="none") but keeps its
 * height, so vertical units are CSS px and the HTML labels can line up by %.
 */
const SANKEY = { w: 560, h: 250, top: 6, flow: 196, gap: 9, nodeW: 8, nodeX: 326, labelGap: 30 }
const FLOW_COLORS: Record<string, string> = {
  leftOver: '#7fd3a0', Rent: '#c99cf5', Groceries: '#f2b48a', Utilities: '#8fb8f0', Transport: '#f0d68a', Other: '#b8aec4',
}

function moneyFlow(month: (typeof DEMO_MONTHS)[number]) {
  const spent = Object.entries(month.spending) as [string, number][]
  const other = month.expenses - spent.reduce((sum, [, amount]) => sum + amount, 0)
  const items = [['leftOver', month.income - month.expenses] as [string, number], ...spent, ['Other', other] as [string, number]]
  const { top, flow, gap, nodeW, nodeX, h, labelGap } = SANKEY
  const scale = flow / month.income
  const span = flow + gap * (items.length - 1)
  const sourceTop = top + (span - flow) / 2
  const mid = (nodeW + nodeX) / 2
  let left = sourceTop
  let right = top
  const result = items.map(([key, amount]) => {
    const size = amount * scale
    const [l0, r0] = [left, right]
    left += size
    right += size + gap
    return {
      key, amount, color: FLOW_COLORS[key] ?? FLOW_COLORS.Other, labelY: r0 + size / 2,
      band: `M${nodeW},${l0} C${mid},${l0} ${mid},${r0} ${nodeX},${r0} L${nodeX},${r0 + size} C${mid},${r0 + size} ${mid},${l0 + size} ${nodeW},${l0 + size} Z`,
      node: `M${nodeX},${r0} h${nodeW} v${size} h${-nodeW} Z`,
    }
  })
  // Keep labels at least labelGap apart, then pull the column back inside the plot.
  result.forEach((item, i) => { if (i) item.labelY = Math.max(item.labelY, result[i - 1].labelY + labelGap) })
  const overflow = result[result.length - 1].labelY - (h - 12)
  if (overflow > 0) result.forEach(item => { item.labelY -= overflow })
  return Object.assign(result, { source: `M0,${sourceTop} h${nodeW} v${flow} h${-nodeW} Z` })
}
const sections = [
  { id: 'overview', labelKey: 'landing.nav.overview' },
  { id: 'planning', labelKey: 'landing.product.planning' },
  { id: 'household', labelKey: 'landing.nav.household' },
] as const

function Navigation({ onRequestAccess, onSignIn }: LandingV3Props) {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <nav className={scrolled ? 'lp-nav is-scrolled' : 'lp-nav'} aria-label={t('landing.a11y.mainNavigation')}>
      <div className="lp-shell lp-nav-inner">
        <a className="lp-brand" href="#top" aria-label={t('landing.a11y.home')}>
          <BrandMark variant="title" colorMode="light" size="100%" />
        </a>
        <div className="lp-nav-links">
          {sections.map(({ id, labelKey }) => <a key={id} href={`#${id}`}>{t(labelKey)}</a>)}
        </div>
        <div className="lp-nav-actions">
          <LanguageToggle />
          <button className="lp-signin" type="button" onClick={onSignIn}>{t('landing.hero.signInCta')}</button>
          <button className="lp-button lp-nav-cta" type="button" onClick={onRequestAccess}>
            {t('landing.nav.requestAccess')} <ArrowUpRight size={15} aria-hidden />
          </button>
          <div className="lp-nav-menu">
            <Menu placement="bottom-end">
              <MenuButton className="lp-menu-button" aria-label={t('landing.a11y.openNavigation')}>
                <MenuIcon size={21} aria-hidden />
              </MenuButton>
              <MenuList color="var(--lp-ink)" bg="white" shadow="lg" borderRadius="14px">
                {sections.map(({ id, labelKey }) => <MenuItem as="a" href={`#${id}`} key={id}>{t(labelKey)}</MenuItem>)}
                <MenuItem onClick={onRequestAccess}>{t('landing.nav.requestAccess')}</MenuItem>
              </MenuList>
            </Menu>
          </div>
        </div>
      </div>
    </nav>
  )
}

function HeroBalance({ balance }: { balance: number }) {
  const { t, formatCurrency } = useI18n()
  const [hidden, setHidden] = useState(false)
  const [amount, setAmount] = useState(() => window.matchMedia(reducedMotionQuery).matches ? balance : 0)

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery)
    if (preference.matches) {
      setAmount(balance)
      return
    }

    const count = animate(0, balance, {
      delay: .33,
      duration: 1.18,
      ease: [.16, 1, .3, 1],
      onUpdate: setAmount,
    })
    const finish = () => {
      count.stop()
      setAmount(balance)
    }
    preference.addEventListener('change', finish)
    return () => {
      preference.removeEventListener('change', finish)
      count.stop()
    }
  }, [balance])

  return (
    <div className="lp-balance-card">
      <div className="lp-balance-head">
        <Wallet size={15} aria-hidden /><span>{t('landing.snapshot.availableLabel')}</span>
        <button type="button" aria-label={t(hidden ? 'landing.mobile.showBalance' : 'landing.mobile.hideBalance')}
          aria-pressed={hidden} onClick={() => setHidden(!hidden)}>
          {hidden ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
        </button>
      </div>
      <strong aria-hidden="true">{hidden ? '••••••' : formatCurrency(amount)}</strong>
      {!hidden && <VisuallyHidden>{formatCurrency(balance)}</VisuallyHidden>}
      <small><i aria-hidden />{t('landing.snapshot.illustrativeDemo')}</small>
    </div>
  )
}

/** Mouse-only 3D tilt for a card: the card leans towards the pointer. */
const tiltHandlers = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia(reducedMotionQuery).matches) return
    const card = event.currentTarget
    const bounds = card.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    card.classList.add('is-tilting')
    card.style.setProperty('--tx', `${(x * 7).toFixed(2)}deg`)
    card.style.setProperty('--ty', `${(-y * 6).toFixed(2)}deg`)
  },
  onPointerLeave(event: PointerEvent<HTMLElement>) {
    const card = event.currentTarget
    card.classList.remove('is-tilting')
    card.style.setProperty('--tx', '0deg')
    card.style.setProperty('--ty', '0deg')
  },
}

/** Splits a headline into words so each one can flip up in 3D. */
function Words({ text, offset = 0 }: { text: string, offset?: number }) {
  return text.split(' ').map((word, i, words) => (
    <span key={i}>
      <span className="lp-word" style={{ '--w': offset + i } as CSSProperties}>{word}</span>
      {i < words.length - 1 ? ' ' : null}
    </span>
  ))
}

function Hero({ onRequestAccess }: Pick<LandingV3Props, 'onRequestAccess'>) {
  const { t } = useI18n()
  const latest = DEMO_MONTHS[DEMO_MONTHS.length - 1]
  const lead = t('landing.manifesto.lead')
  return (
    <header className="lp-hero">
      <div className="lp-shell lp-hero-inner">
        <div className="lp-hero-copy">
          <h1 lang="en"><strong>
            <span><Words text={lead} /></span>{' '}
            <em><Words text={t('landing.manifesto.emphasis')} offset={lead.split(' ').length} /></em>
          </strong></h1>
          <p className="lp-intro">{t('landing.hero.subtitle')}</p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-button" onClick={onRequestAccess}>
              {t('landing.hero.primaryCta')} <ArrowRight size={17} aria-hidden />
            </button>
            <a className="lp-text-link" href="#overview">{t('landing.hero.secondaryCta')} <ArrowDown size={15} aria-hidden /></a>
          </div>
        </div>
        <HeroScene>
          <HeroBalance balance={latest.income - latest.expenses} />
        </HeroScene>
      </div>
    </header>
  )
}

function MonthlyOverview() {
  const { t, formatCurrency, formatDate, categoryLabel } = useI18n()
  const [index, setIndex] = useState(DEMO_MONTHS.length - 1)
  const month = DEMO_MONTHS[index]
  const balance = month.income - month.expenses
  const period = formatDate(month.start, { month: 'long', year: 'numeric' })
  const flow = moneyFlow(month)
  // Highlighted band while the pointer is over it or its label.
  const [hot, setHot] = useState<number | null>(null)
  const tone = (i: number) => hot === null ? '' : hot === i ? ' is-hot' : ' is-dim'

  return (
    <section className="lp-overview" id="overview" aria-labelledby="lp-overview-title">
      <div className="lp-shell lp-overview-layout">
        <div className="lp-section-copy" data-reveal>
          <p className="lp-kicker"><ChartNoAxesCombined size={17} aria-hidden />{t('landing.snapshot.cashFlow')}</p>
          <h2 id="lp-overview-title">{t('landing.overview.titleLead')} <em>{t('landing.overview.titleEmphasis')}</em></h2>
          <p>{t('landing.overview.copy')}</p>
          <div className="lp-months" role="group" aria-label={t('landing.overview.selectMonth')}>
            {DEMO_MONTHS.map((item, i) => (
              <button type="button" aria-pressed={i === index} aria-controls="lp-month-preview"
                key={item.start} onClick={() => setIndex(i)}>
                {formatDate(item.start, { month: 'short' })}
              </button>
            ))}
          </div>
        </div>
        <div className="lp-chart-card lp-tilt" id="lp-month-preview" data-reveal
          style={{ '--reveal-i': 1 } as CSSProperties} {...tiltHandlers}>
          <div className="lp-chart-heading">
            <p><span className="lp-demo-dot" />{t('landing.snapshot.illustrativeDemo')}</p>
            <span>{period}</span>
          </div>
          <div className="lp-chart-balance" aria-live="polite" aria-atomic="true">
            <span>{t('landing.snapshot.monthBalance')}</span>
            <strong>{formatCurrency(balance)}</strong>
          </div>

          {/* Where the month's income went: one band per category, plus what was left over. */}
          <div className="lp-sankey" onPointerLeave={() => setHot(null)}>
            <span className="lp-sankey-source" aria-hidden="true">{t('landing.snapshot.income')}</span>
            <svg viewBox={`0 0 ${SANKEY.w} ${SANKEY.h}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                {flow.map(item => (
                  <linearGradient key={item.key} id={`lp-band-${item.key}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#e9d5ff" stopOpacity=".2" />
                    <stop offset="100%" stopColor={item.color} stopOpacity=".7" />
                  </linearGradient>
                ))}
              </defs>
              <path className="lp-sankey-income" d={flow.source} />
              {flow.map((item, i) => (
                <path key={item.key} className={`lp-sankey-band${tone(i)}`} d={item.band}
                  fill={`url(#lp-band-${item.key})`} onPointerEnter={() => setHot(i)} />
              ))}
              {flow.map((item, i) => (
                <path key={item.key} className={`lp-sankey-node${tone(i)}`} d={item.node} fill={item.color} />
              ))}
            </svg>
            <ul className="lp-sankey-labels">
              {flow.map((item, i) => (
                <li key={item.key} className={tone(i).trim()} onPointerEnter={() => setHot(i)}
                  style={{ '--y': `${(item.labelY / SANKEY.h) * 100}%`, '--tone': item.color, '--i': i } as CSSProperties}>
                  <span>{item.key === 'leftOver' ? t('landing.overview.leftOver') : categoryLabel(item.key)}</span>
                  <strong>{formatCurrency(item.amount, { maximumFractionDigits: 0 })}</strong>
                </li>
              ))}
            </ul>
          </div>

          <dl className="lp-totals">
            <div><dt><ArrowDownLeft size={15} aria-hidden />{t('landing.snapshot.income')}</dt><dd>{formatCurrency(month.income)}</dd></div>
            <div><dt><ArrowUpRight size={15} aria-hidden />{t('landing.snapshot.expenses')}</dt><dd>{formatCurrency(month.expenses)}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

function EverydayFeatures() {
  const { t, formatCurrency, formatDate } = useI18n()
  const members = ['L', 'A', 'T', 'S', 'M']
  const bill = 100
  const shortMonth = formatDate('2026-09-01', { month: 'short' })
  return (
    <section className="lp-shell lp-features" id="features" aria-label={t('landing.nav.features')}>
      <article className="lp-feature lp-plan lp-tilt" id="planning" data-reveal {...tiltHandlers}>
        <p className="lp-kicker"><CalendarDays size={17} aria-hidden />{t('landing.product.planning')}</p>
        <h2>{t('landing.planning.title')}</h2>
        <p>{t('landing.planning.copy')}</p>
        <div className="lp-agenda">
          {[{ day: '01', label: t('landing.planning.rent'), amount: 900 }, { day: '04', label: t('landing.planning.internet'), amount: 35 }].map(item => (
            <div className="lp-payment" key={item.day}>
              <span className="lp-date"><b>{item.day}</b><small>{shortMonth}</small></span>
              <span>{item.label}</span><strong>{formatCurrency(item.amount)}</strong>
            </div>
          ))}
        </div>
      </article>
      <article className="lp-feature lp-house lp-tilt" id="household" data-reveal
        style={{ '--reveal-i': 1 } as CSSProperties} {...tiltHandlers}>
        <p className="lp-kicker"><House size={17} aria-hidden />{t('landing.nav.household')}</p>
        <h2>{t('landing.household.title')}</h2>
        <p>{t('landing.household.copy')}</p>
        <div className="lp-receipt">
          <div className="lp-bill">
            <span className="lp-bill-icon"><Zap size={20} aria-hidden /></span>
            <span>{t('landing.household.preview.electricity')}</span><strong>{formatCurrency(bill)}</strong>
          </div>
          <div className="lp-split">
            <div className="lp-avatars" role="img" aria-label={t('landing.a11y.householdMembers', { count: members.length })}>
              {members.map(member => <i key={member}>{member}</i>)}
            </div>
            <b>{t('landing.household.preview.each', { amount: formatCurrency(bill / members.length) })}</b>
          </div>
        </div>
      </article>
    </section>
  )
}

/** Reveals [data-reveal] blocks as they scroll into view. Content stays visible
 * without JS: the hidden state only applies once data-reveal-ready is set. */
function useScrollReveal() {
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-in')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: .12 })
    root.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
    root.setAttribute('data-reveal-ready', '')
    return () => observer.disconnect()
  }, [])
  return rootRef
}

export default function LandingV3({ onRequestAccess, onSignIn }: LandingV3Props) {
  const { t } = useI18n()
  const rootRef = useScrollReveal()
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <LightMode>
      <EditorialProvider active>
        <div className="lp" id="top" style={landingStyle} ref={rootRef}>
          <a className="lp-skip" href="#main-content">{t('landing.a11y.skipContent')}</a>
          <Navigation onRequestAccess={onRequestAccess} onSignIn={onSignIn} />
          <main id="main-content">
            <Hero onRequestAccess={onRequestAccess} />
            <MonthlyOverview />
            <EverydayFeatures />
            <section className="lp-shell lp-invite" aria-labelledby="lp-invite-title" data-reveal>
              <span className="lp-invite-icon"><TrendingUp size={27} aria-hidden /></span>
              <div><h2 id="lp-invite-title">{t('landing.finalCta.title')}</h2><p>{t('landing.finalCta.note')}</p></div>
              <button className="lp-button" type="button" onClick={onRequestAccess}>{t('landing.hero.primaryCta')} <ArrowRight size={16} aria-hidden /></button>
            </section>
          </main>
          <footer className="lp-shell lp-footer">
            <a href="#top" className="lp-brand" aria-label={t('landing.a11y.home')}><BrandMark variant="title" colorMode="light" size="100%" /></a>
            <small>{t('landing.footer.copyright', { year: new Date().getFullYear() })}</small>
          </footer>
        </div>
      </EditorialProvider>
    </LightMode>
  )
}
