import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

const Formatter = lazy(() => import('./pages/Formatter'))

/** Addresses of earlier "coming soon" pages, whose jobs the checker now does itself. */
const RETIRED_PATHS = ['/tools', '/batch', '/validator', '/timezone', '/api']

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<p className="px-5 py-16 text-center text-muted" role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/formatter" element={<Formatter />} />
          {RETIRED_PATHS.map((path) => (
            <Route key={path} path={path} element={<Navigate to="/" replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}
