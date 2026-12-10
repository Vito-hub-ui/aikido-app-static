import { Suspense, useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BookMarked,
  CircleUser,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Languages,
  ScrollText,
} from 'lucide-react'
import { useProfile } from '../../state/ProfileContext'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '../../store/keys'
import * as repo from '../../store/repository'
import { beltByLevel } from '../../lib/belts'
import { BrandLockup } from '../ui/Brand'
import { Loader } from '../ui/StateBlocks'

const NAV_ITEMS = [
  { to: '/app', label: 'Bacheca', short: 'Bacheca', icon: LayoutDashboard, end: true },
  { to: '/app/tecniche', label: 'Tecniche', short: 'Tecniche', icon: BookMarked, end: false },
  { to: '/app/glossario', label: 'Glossario', short: 'Glossario', icon: Languages, end: false },
  { to: '/app/diario', label: 'Diario', short: 'Diario', icon: NotebookPen, end: false },
  { to: '/app/quiz', label: 'Quiz', short: 'Quiz', icon: GraduationCap, end: false },
  { to: '/app/programma', label: 'Programma', short: 'Programma', icon: ScrollText, end: false },
  { to: '/app/profilo', label: 'Profilo', short: 'Profilo', icon: CircleUser, end: false },
]

export function AppShell() {
  const { profile } = useProfile()
  const location = useLocation()
  const bottomNavRef = useRef<HTMLElement | null>(null)

  // Bottom nav scrollabile: marca se lo scroll orizzontale serve (affordance
  // mask in CSS) e porta la voce attiva in vista.
  // scrollTo({ left }) sull'elemento-nav scorre SOLO la barra: non può muovere
  // lo scroll verticale del documento né spostare il focus. Prima render
  // (deep link): posizionamento istantaneo; cambi di rotta: animazione,
  // disattivata da prefers-reduced-motion.
  const firstFitRef = useRef(true)
  useEffect(() => {
    const nav = bottomNavRef.current
    if (!nav) return undefined

    const syncScrollable = () => {
      if (nav.scrollWidth > nav.clientWidth + 1) nav.setAttribute('data-scrollable', 'true')
      else nav.removeAttribute('data-scrollable')
    }
    syncScrollable()

    const active = nav.querySelector<HTMLElement>('.bottomnav-link-active')
    if (active) {
      const max = nav.scrollWidth - nav.clientWidth
      const centered = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2
      const left = Math.max(0, Math.min(centered, max))
      if (typeof nav.scrollTo === 'function' && left !== nav.scrollLeft) {
        const reduce =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const behavior = firstFitRef.current || reduce ? 'auto' : 'smooth'
        nav.scrollTo({ left, behavior })
      }
    }
    firstFitRef.current = false

    window.addEventListener('resize', syncScrollable)
    return () => window.removeEventListener('resize', syncScrollable)
  }, [location.pathname])

  const beltsQuery = useQuery({
    queryKey: queryKeys.belts,
    queryFn: () => repo.getBelts(),
    staleTime: Infinity,
  })
  const belts = Array.isArray(beltsQuery.data) ? beltsQuery.data : []
  const belt = beltByLevel(profile?.belt_level, belts)

  const firstName = profile?.name?.split(' ')[0] ?? ''

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenuto">
        Salta al contenuto principale
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/app" className="brand" aria-label="Aikidō no Michi, vai alla bacheca">
            <BrandLockup markSize={30} />
          </NavLink>

          <nav className="topnav" aria-label="Navigazione principale">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    <item.icon size={17} aria-hidden="true" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="topbar-user">
            <Link
              to="/app/profilo"
              className="user-chip user-chip-link"
              aria-label={`Vai al profilo: ${firstName}${belt?.name ? `, ${belt.name}` : ''}`}
            >
              <span
                className="belt-dot"
                style={{ backgroundColor: belt?.hex ?? '#8A8577' }}
                aria-hidden="true"
              />
              <span className="user-chip-name">{firstName}</span>
              <span className="user-chip-belt">{belt?.name ?? ''}</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="contenuto" className="app-main" tabIndex={-1}>
        <div className="page-container">
          {/* Suspense locale: mentre una pagina dell'area /app è in caricamento
              la shell (header, nav, bottom nav) resta montata e visibile. */}
          <Suspense fallback={<Loader label="Caricamento della pagina…" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <nav ref={bottomNavRef} className="bottomnav" aria-label="Navigazione principale (mobile)">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => `bottomnav-link ${isActive ? 'bottomnav-link-active' : ''}`}
              >
                <item.icon size={20} aria-hidden="true" />
                <span>{item.short}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
