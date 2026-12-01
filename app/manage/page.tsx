'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Gym = { id: number; name: string; address: string | null }

export default function ManagerHome() {
  const router = useRouter()
  const [name, setName] = useState<string | null>(null)
  const [gyms, setGyms] = useState<Gym[]>([])

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')

      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, role')
        .eq('id', user.id)
        .single()
      if (profile?.role !== 'manager') return router.replace('/home')

      const { data } = await supabase
        .from('gyms')
        .select('id, name, address')
        .eq('owner_id', user.id)

      setName(profile?.display_name ?? user.email ?? 'there')
      setGyms(data ?? [])
    }
    load()
  }, [router])

  if (!name) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        <div
          aria-busy="true"
          className="rounded-2xl border border-neutral-200 bg-white/80 p-6 text-sm text-neutral-500 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-400"
        >
          Loading your gyms...
        </div>
      </main>
    )
  }

  return (
    <main className="relative isolate mx-auto flex-1 w-full max-w-5xl px-6 py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-10 overflow-hidden bg-gradient-to-b from-[#35a894]/10 via-[#904792]/10 to-transparent"
      >
        <div className="aurora-glow absolute -left-20 -top-24 size-72 rounded-full bg-[#35a894]/20 blur-[100px]" />
        <div className="aurora-glow aurora-purple absolute -right-16 top-8 size-72 rounded-full bg-[#904792]/20 blur-[100px]" />
      </div>

      <header className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] via-[#904792] to-[#35a894]"
        />
        <div className="absolute -right-12 -top-16 size-56 rounded-full bg-[#35a894]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
              <span className="size-2 rounded-full bg-[#35a894]" />
              Manager dashboard
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {name}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-300 sm:text-base">
              Manage gym equipment, floor plans, and member reports.
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white/70 px-5 py-3 dark:border-neutral-700 dark:bg-neutral-800/70">
            <p className="text-2xl font-bold tabular-nums">{gyms.length}</p>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {gyms.length === 1 ? 'managed gym' : 'managed gyms'}
            </p>
          </div>
        </div>
      </header>

      <section className="mt-9">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
            Your spaces
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">Your gyms</h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
            Choose a gym to open its manager tools.
          </p>
        </div>

        {gyms.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-6 py-10 text-center dark:border-neutral-700 dark:bg-neutral-900/50">
            <div
              aria-hidden="true"
              className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#35a894]/15 to-[#904792]/15 text-2xl font-semibold text-[#247f73] dark:text-[#70c9b8]"
            >
              +
            </div>
            <h3 className="mt-4 text-lg font-semibold">
              No gym linked to your account yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              Ask the Bufflehead admin to connect your account to your gym.
            </p>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {gyms.map((gym) => (
              <li key={gym.id}>
                <Link
                  href={`/manage/${gym.id}`}
                  className="group relative block overflow-hidden rounded-2xl border border-neutral-200 bg-white/80 p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#35a894]/50 hover:shadow-lg hover:shadow-[#35a894]/10 dark:border-neutral-700 dark:bg-neutral-900/80"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] to-[#904792]"
                  />
                  <span className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#35a894]/15 to-[#904792]/15 text-lg font-bold text-[#247f73] dark:text-[#70c9b8]"
                    >
                      {gym.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-semibold">
                        {gym.name}
                      </span>
                      <span className="mt-1 block min-h-5 truncate text-sm text-neutral-500 dark:text-neutral-400">
                        {gym.address || 'Gym manager'}
                      </span>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#247f73] dark:text-[#70c9b8]">
                        Manage gym
                        <span
                          aria-hidden="true"
                          className="transition-transform group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}