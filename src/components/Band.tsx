import type { ReactNode } from 'react'

/** The tomato grid panel that opens every page, with its scalloped lower edge. */
export function Band({ title, intro, children }: { title: string; intro: string; children?: ReactNode }) {
  return (
    <section className="band text-coal">
      <div className="mx-auto max-w-[44rem] px-4 pb-10 pt-12 text-center sm:px-8 sm:pb-14 sm:pt-16">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-lg font-medium"><span className="band-text">{intro}</span></p>
        {children}
      </div>
      <svg aria-hidden className="-mb-px block h-4 w-full text-sheet">
        <defs>
          <pattern id="scallop" width="48" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 8Q12-6 24 8T48 8V16H0Z" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="16" fill="url(#scallop)" />
      </svg>
    </section>
  )
}
