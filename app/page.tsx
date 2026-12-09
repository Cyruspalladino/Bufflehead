import Image from 'next/image'
import Link from 'next/link'

const features = [
  {
    number: '01',
    title: 'Know the equipment',
    description:
      'Check what a gym has and see what is working before you plan your session.',
  },
  {
    number: '02',
    title: 'Find your way around',
    description:
      'Explore the floor plan to get familiar with where equipment is located.',
  },
  {
    number: '03',
    title: 'Plan your workout',
    description:
      'Build routines around the equipment available at your gym.',
  },
]

export default function Home() {
  return (
    <main className="relative isolate -mt-20 w-full flex-1 bg-gradient-to-br from-[#d8f3ed] via-[#ededed] to-[#ead9ee] pt-20 dark:from-[#173b35] dark:via-[#111111] dark:to-[#351d38] sm:-mt-24 sm:pt-24">
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 md:grid-cols-2 md:gap-16 md:py-24">
        <div className="relative">
          <h1 className="mt-6 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Know your gym before you go.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-neutral-600 dark:text-neutral-300">
            Find equipment, explore the layout, and plan your routine for any gym you visit.
          </p>
          <svg
            aria-hidden="true"
            viewBox="0 0 42 48"
            className="pointer-events-none absolute left-10 top-full size-12 text-neutral-500 dark:text-neutral-300 md:left-50 md:top-[calc(90%)] md:size-48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 5 C10 22 24 26 36 40" />
            <path d="M24 37 L36 40 L36 28" strokeLinejoin="miter" />
          </svg>
          <Image
            src="/logo.png"
            alt=""
            width={96}
            height={96}
            className="pointer-events-none absolute left-[4.5rem] -top-6 size-20 object-contain md:left-[25rem] md:top-[calc(100%-18rem)] md:size-40"
          />
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/90 p-5 shadow-xl shadow-neutral-900/5 dark:border-neutral-700 dark:bg-neutral-900/90 sm:p-7">
          <div
            aria-hidden="true"
            className="absolute -right-14 -top-16 size-48 rounded-full bg-[#35a894]/10 blur-3xl"
          />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
              What you can do
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Make your next gym visit easier.
            </h2>
            <ul className="mt-5 space-y-3">
              {features.map((feature) => (
                <li
                  key={feature.number}
                  className="flex gap-3 rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 dark:border-neutral-700 dark:bg-neutral-800/70"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#35a894]/15 to-[#904792]/15 text-xs font-bold text-[#247f73] dark:text-[#70c9b8]">
                    {feature.number}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{feature.title}</p>
                    <p className="mt-1 text-xs leading-5 text-neutral-600 dark:text-neutral-300">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-700">
            <Link
              href="/login"
              className="app-button rounded-lg px-4 py-2 text-sm font-medium"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="app-button rounded-lg px-4 py-2 text-sm font-medium"
            >
              Sign up
            </Link>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="relative z-10"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Make your workout easier to plan
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Your gym essentials, in one place.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900"
              >
                <p className="text-sm font-semibold text-neutral-500">
                  {feature.number}
                </p>
                <h3 className="mt-6 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-700 dark:bg-neutral-900 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="text-lg font-semibold">Manage a gym?</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                Keep equipment details, floor plans, and member reports up to
                date.
              </p>
            </div>
            <Link
              href="/signup"
              className="app-button inline-flex shrink-0 justify-center rounded-lg px-5 py-3 font-medium"
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="aurora-glow pointer-events-none absolute -left-[12%] -top-[18%] h-[65vh] w-[65vw] rounded-full bg-[#35a894]/30 blur-[120px]" />
        <div className="aurora-glow aurora-purple pointer-events-none absolute -right-[12%] top-[12%] h-[65vh] w-[65vw] rounded-full bg-[#904792]/30 blur-[120px]" />
        <div className="aurora-glow aurora-purple pointer-events-none absolute -bottom-[28%] left-[10%] h-[60vh] w-[60vw] rounded-full bg-[#904792]/20 blur-[120px]" />
        <div className="aurora-glow pointer-events-none absolute -bottom-[30%] right-[5%] h-[60vh] w-[60vw] rounded-full bg-[#35a894]/20 blur-[120px]" />
      </div>
    </main>
  );
}