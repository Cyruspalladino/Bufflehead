import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About | Bufflehead',
  description: 'Learn more about Bufflehead.',
}

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">About Bufflehead</h1>
      <p className="mt-4 text-lg text-gray-600">
        Bufflehead helps gym members and managers keep equipment information,
        floor plans, and workout routines in one place.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border p-5">
          <h2 className="font-semibold">For gym members</h2>
          <p className="mt-2 text-sm text-gray-600">
            Save gyms, check available equipment, and plan routines before your next workout.
          </p>
        </section>
        <section className="rounded-lg border p-5">
          <h2 className="font-semibold">For gym managers</h2>
          <p className="mt-2 text-sm text-gray-600">
            Maintain equipment details, update floor plans, and respond to reported issues.
          </p>
        </section>
      </div>

      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
      >
        Back to home
      </Link>
    </main>
  )
}
