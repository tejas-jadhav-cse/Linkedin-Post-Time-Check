import type { Relative } from '../lib/time'

const POINTS = 18
const STAR = Array.from({ length: POINTS * 2 }, (_, i) => {
  const angle = (Math.PI * i) / POINTS
  const radius = i % 2 ? 43 : 50
  return `${(50 + radius * Math.sin(angle)).toFixed(1)},${(50 - radius * Math.cos(angle)).toFixed(1)}`
}).join(' ')

/** How long ago something was published, as the reference's starburst sticker. */
export function AgeSeal({ relative }: { relative: Relative }) {
  return (
    <p className="relative grid size-28 shrink-0 -rotate-6 place-content-center text-center text-cream sm:size-36">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 fill-cobalt">
        <polygon points={STAR} />
      </svg>
      <span className="relative">
        {relative.amount === null ? (
          <span className="block text-lg font-bold">Just now</span>
        ) : (
          <>
            <span className="block text-2xl font-extrabold leading-none sm:text-3xl">{relative.amount}</span>{' '}
            <span className="block text-sm font-semibold sm:text-base">{relative.unit} ago</span>
          </>
        )}
      </span>
    </p>
  )
}
