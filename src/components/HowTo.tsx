const STEPS = [
  ['Open the ••• menu', 'It’s at the top right of any post or comment on LinkedIn.'],
  ['Copy the link', 'Choose “Copy link to post”, or “Copy link to comment”.'],
  ['Paste it above', 'You’ll see the time straight away. No sign-in needed.'],
]

export function HowTo() {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className="text-xl font-bold tracking-tight">Where to find the link</h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-8">
        {STEPS.map(([title, text], index) => (
          <li key={title} className="border-t-2 border-ink pt-3">
            <h3 className="font-semibold">{index + 1}. {title}</h3>
            <p className="mt-1 text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
