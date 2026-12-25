import { Github, Star } from 'lucide-react'

const REPO = 'https://github.com/tejas-jadhav-cse/Linkedin-Post-Time-Check'

export function GitHubBox() {
  return (
    <section
      aria-labelledby="github-title"
      className="mx-5 flex flex-col gap-5 rounded-lg border-2 border-ink p-5 sm:mx-8 md:flex-row md:items-center md:justify-between"
    >
      <div className="flex min-w-0 items-start gap-4">
        <Github size={32} className="shrink-0" aria-hidden />
        <div className="min-w-0">
          <h2 id="github-title" className="break-words text-lg font-bold">
            <a href={REPO} className="link">
              <span className="font-medium">tejas-jadhav-cse/</span><wbr />Linkedin-Post-Time-Check
            </a>
          </h2>
          <p className="mt-1 text-muted">If this helped, a star helps others find it.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 md:shrink-0 md:flex-nowrap">
        <a href={REPO} className="btn btn-primary">
          <Star size={18} aria-hidden />
          Star on GitHub
        </a>
        <a href={`${REPO}/issues`} className="btn btn-secondary mb-[5px]">Report a problem</a>
      </div>
    </section>
  )
}
