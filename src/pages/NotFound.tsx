import { Link } from 'react-router-dom'
import { Band } from '../components/Band'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFound() {
  usePageTitle('Page not found')
  return (
    <Band title="This page doesn’t exist" intro="The address may be mistyped, or the page has moved.">
      <Link to="/" className="btn btn-primary mt-8">Check a post time</Link>
    </Band>
  )
}
