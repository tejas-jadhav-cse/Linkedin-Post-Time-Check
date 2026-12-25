import type { ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { GitHubBox } from './GitHubBox'

const NAV = [
  { to: '/', label: 'Checker' },
  { to: '/formatter', label: 'Formatter' },
]

export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme()

  return (
    <div className="min-h-dvh p-2 sm:p-6 lg:py-10">
      <div className="mx-auto flex max-w-[60rem] flex-col overflow-hidden rounded-lg border-4 border-edge bg-sheet">
        <a
          href="#content"
          className="btn btn-primary absolute left-4 top-4 z-10 -translate-y-24 focus:translate-y-0"
        >
          Skip to content
        </a>

        <header className="flex items-center justify-between gap-2 py-2 pl-4 pr-2 sm:pl-8 sm:pr-5">
          <Link to="/" className="rounded text-lg font-extrabold leading-none tracking-tight sm:text-xl">
            post time<span className="max-[400px]:sr-only"> checker</span>
          </Link>
          <div className="flex items-center">
            <nav aria-label="Main" className="flex">
              {NAV.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-full px-3 font-medium underline-offset-8 transition sm:px-4 ${
                      isActive
                        ? 'text-ink underline decoration-tomato decoration-[3px]'
                        : 'text-muted hover:text-ink'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              className="btn-icon"
              onClick={toggle}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
            </button>
          </div>
        </header>

        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>

        <GitHubBox />

        <footer className="mt-10 px-5 pb-6 sm:px-8 sm:pb-8">
          <p className="ml-auto max-w-sm text-sm text-muted sm:text-right">
            Links are read in your browser and never sent anywhere. Not affiliated with LinkedIn.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p aria-hidden className="text-3xl font-extrabold leading-none tracking-tighter sm:text-4xl">
              post time checker
            </p>
            <p className="text-sm text-muted">
              By{' '}
              <a className="link" href="https://github.com/tejas-jadhav-cse">Tejas Jadhav</a>
              {' · '}
              <a className="link" href="https://orcid.org/0009-0007-3938-2009">ORCID</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
