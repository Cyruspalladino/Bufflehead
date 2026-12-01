import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About | Bufflehead',
  description: 'Learn more about Bufflehead.',
}

export default function AboutPage() {
  return (
    <main className="relative isolate mx-auto flex-1 w-full max-w-5xl px-6 py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-10 overflow-hidden bg-gradient-to-b from-[#35a894]/10 via-[#904792]/10 to-transparent"
      >
        <div className="aurora-glow absolute -left-20 -top-20 size-72 rounded-full bg-[#35a894]/20 blur-[100px]" />
        <div className="aurora-glow aurora-purple absolute -right-20 top-24 size-72 rounded-full bg-[#904792]/20 blur-[100px]" />
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] via-[#904792] to-[#35a894]"
        />
        <div className="absolute -right-16 -top-20 size-64 rounded-full bg-[#904792]/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
            <span className="size-2 rounded-full bg-[#35a894]" />
            About Bufflehead
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            A clearer view of your gym.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">
            Bufflehead helps gym members and managers keep equipment
            information, floor plans, and workout routines in one place.
          </p>
          <Link
            href="/"
            className="app-button mt-7 inline-flex rounded-xl px-5 py-3 text-sm font-medium"
          >
            Back to home
          </Link>
        </div>
      </section>

      <section className="mt-10 sm:mt-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
            One place for your gym
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Useful for everyone who trains and manages.
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <article className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white/85 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#35a894]/50 hover:shadow-lg hover:shadow-[#35a894]/10 dark:border-neutral-700 dark:bg-neutral-900/85">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] to-[#904792]"
            />
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#35a894]/10 text-sm font-bold text-[#247f73] dark:text-[#70c9b8]">
                01
              </span>
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#35a894] transition group-hover:scale-125"
              />
            </div>
            <h3 className="mt-6 text-lg font-semibold">For gym members</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              Save gyms, check available equipment, and plan routines before
              your next workout.
            </p>
          </article>
          <article className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white/85 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#904792]/50 hover:shadow-lg hover:shadow-[#904792]/10 dark:border-neutral-700 dark:bg-neutral-900/85">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#904792] to-[#35a894]"
            />
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#904792]/10 text-sm font-bold text-[#904792] dark:text-[#c68bc7]">
                02
              </span>
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#904792] transition group-hover:scale-125"
              />
            </div>
            <h3 className="mt-6 text-lg font-semibold">For gym managers</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              Maintain equipment details, update floor plans, and respond to
              reported issues.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}
