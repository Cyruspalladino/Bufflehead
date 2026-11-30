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
    <main className="relative isolate w-full flex-1">
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 md:grid-cols-2 md:gap-16 md:py-24">
        <div>
          <h1 className="mt-6 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Know your gym before you go.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-neutral-600 dark:text-neutral-300">
            Find equipment, explore the layout, and plan your routine for any gym you visit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="app-button rounded-lg px-6 py-3 font-medium"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="app-button rounded-lg px-6 py-3 font-medium"
            >
              Log in
            </Link>
          </div>
          <p className="mt-4 text-sm text-neutral-500">
            For gym members and managers.
          </p>
        </div>

        <div
          role="img"
          aria-label="Illustrative gym overview showing equipment zones and a floor plan"
          className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-700 dark:bg-neutral-900 sm:p-7"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Gym overview</p>
              <p className="mt-1 text-xs text-neutral-500">
                A clearer view of your space
              </p>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              Preview
            </span>
          </div>

          <div className="mt-5 grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-3 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 dark:border-neutral-600 dark:bg-neutral-800 sm:p-5">
            <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
              <span className="size-2 rounded-full bg-[#35a894]" />
              <span className="text-xs font-medium">Strength</span>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
              <span className="size-2 rounded-full bg-[#904792]" />
              <span className="text-xs font-medium">Free weights</span>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
              <span className="size-2 rounded-full bg-neutral-400" />
              <span className="text-xs font-medium">Cardio</span>
            </div>
            <div className="col-span-2 flex items-center justify-center rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
              <span className="text-xs font-medium text-neutral-500">
                Open training area
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
              <span className="size-2 rounded-full bg-[#35a894]" />
              <span className="text-xs font-medium">Machines</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-neutral-500">
            <span className="rounded-lg bg-neutral-100 px-2 py-2 dark:bg-neutral-800">
              Equipment
            </span>
            <span className="rounded-lg bg-neutral-100 px-2 py-2 dark:bg-neutral-800">
              Floor plan
            </span>
            <span className="rounded-lg bg-neutral-100 px-2 py-2 dark:bg-neutral-800">
              Routines
            </span>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="relative z-10 border-y border-neutral-200 bg-white/70 dark:border-neutral-800 dark:bg-neutral-900/50"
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

          <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl bg-neutral-100 p-6 dark:bg-neutral-800 sm:flex-row sm:items-center sm:p-8">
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
        className="pointer-events-none fixed inset-x-0 bottom-0 top-24 z-0 overflow-hidden"
      >
        <div className="aurora-glow aurora-green pointer-events-none absolute -left-[12%] -top-[18%] h-[65vh] w-[65vw] rounded-full bg-[#35a894]/30 blur-[120px]" />
        <div className="aurora-glow aurora-purple pointer-events-none absolute -right-[12%] top-[12%] h-[65vh] w-[65vw] rounded-full bg-[#904792]/30 blur-[120px]" />
        <div className="aurora-glow aurora-purple pointer-events-none absolute -bottom-[28%] left-[10%] h-[60vh] w-[60vw] rounded-full bg-[#904792]/20 blur-[120px]" />
        <div className="aurora-glow aurora-green pointer-events-none absolute -bottom-[30%] right-[5%] h-[60vh] w-[60vw] rounded-full bg-[#35a894]/20 blur-[120px]" />
      </div>
    </main>
  );
}