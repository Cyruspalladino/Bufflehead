'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Gym = { id: number; name: string; address: string | null }

export default function MemberHome() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [name, setName] = useState<string | null>(null)
  const [allGyms, setAllGyms] = useState<Gym[]>([])
  const [savedIds, setSavedIds] = useState<number[]>([])
  const [adding, setAdding] = useState(false)
  const [gymSearch, setGymSearch] = useState('')
  const [selectedGymId, setSelectedGymId] = useState<number | null>(null)
  const [gymSearchFocused, setGymSearchFocused] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [gymToRemove, setGymToRemove] = useState<Gym | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [removingGym, setRemovingGym] = useState(false)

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
      if (profile?.role === 'manager') return router.replace('/manage')

      const [{ data: gyms }, { data: saved }] = await Promise.all([
        supabase.from('gyms').select('id, name, address').order('name'),
        supabase.from('member_gyms').select('gym_id').eq('user_id', user.id),
      ])

      setUserId(user.id)
      setName(profile?.display_name ?? user.email ?? 'there')
      setAllGyms(gyms ?? [])
      setSavedIds((saved ?? []).map((r) => r.gym_id))
    }
    load()
  }, [router])

  const myGyms = allGyms.filter((g) => savedIds.includes(g.id))
  const available = allGyms.filter((g) => !savedIds.includes(g.id))
  const searchResults = gymSearch.trim()
    ? available.filter((gym) =>
        gym.name.toLowerCase().includes(gymSearch.trim().toLowerCase()),
      )
    : available
  const selectedGym = available.find((gym) => gym.id === selectedGymId)

  function openGymSearch() {
    setGymSearch('')
    setSelectedGymId(null)
    setGymSearchFocused(false)
    setAdding(true)
  }

  function closeGymSearch() {
    setGymSearch('')
    setSelectedGymId(null)
    setGymSearchFocused(false)
    setAdding(false)
  }

  function selectGym(gym: Gym) {
    setGymSearch(gym.name)
    setSelectedGymId(gym.id)
  }

  async function addGym(gymId: number) {
    if (!userId) return
    setError(null)
    const { error } = await supabase
      .from('member_gyms')
      .insert({ user_id: userId, gym_id: gymId })
    if (error) return setError(error.message)
    setSavedIds((ids) => [...ids, gymId])
    closeGymSearch()
  }

  async function confirmRemoveGym() {
    if (!userId || !gymToRemove || removingGym) return

    setRemovingGym(true)
    setRemoveError(null)
    try {
      const { error } = await supabase
        .from('member_gyms')
        .delete()
        .eq('user_id', userId)
        .eq('gym_id', gymToRemove.id)
      if (error) {
        setRemoveError(error.message)
        return
      }

      setSavedIds((ids) => ids.filter((id) => id !== gymToRemove.id))
      setGymToRemove(null)
    } catch (removeError) {
      setRemoveError(
        removeError instanceof Error
          ? removeError.message
          : 'Could not remove this gym.',
      )
    } finally {
      setRemovingGym(false)
    }
  }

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
        className="pointer-events-none absolute left-1/2 top-0 bottom-0 -z-10 w-[calc(100%_+_50rem)] max-w-[100vw] -translate-x-1/2 overflow-hidden bg-gradient-to-b from-[#35a894]/20 via-[#904792]/20 to-[#904792]/15"
        style={{
          maskImage:
            'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
        }}
      >
        <div className="aurora-glow absolute -left-20 -top-24 size-72 rounded-full bg-[#35a894]/20 blur-[100px]" />
        <div className="aurora-glow aurora-purple absolute -right-16 top-8 size-72 rounded-full bg-[#904792]/20 blur-[100px]" />
      </div>

      <header className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] via-[#904792] to-[#904792] to-transparent"
        />
        <div className="absolute -right-12 -top-16 size-56 rounded-full bg-[#35a894]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {name}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-300 sm:text-base">
              Your gyms, equipment, and workout plans—all in one place.
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white/70 px-5 py-3 dark:border-neutral-700 dark:bg-neutral-800/70">
            <p className="text-2xl font-bold tabular-nums">{myGyms.length}</p>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {myGyms.length === 1 ? 'saved gym' : 'saved gyms'}
            </p>
          </div>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <section className="mt-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Your gyms</h2>
          </div>
          {(myGyms.length > 0 || adding) && (
            <button
              type="button"
              aria-expanded={adding}
              aria-controls={adding ? 'add-gym-panel' : undefined}
              onClick={() => (adding ? closeGymSearch() : openGymSearch())}
              className="app-button rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              {adding ? 'Cancel' : '+ Add a gym'}
            </button>
          )}
        </div>

        {myGyms.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-6 py-10 text-center dark:border-neutral-700 dark:bg-neutral-900/50">
            <div
              aria-hidden="true"
              className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#35a894]/15 to-[#904792]/15 text-2xl font-semibold text-[#247f73]"
            >
              +
            </div>
            <h3 className="mt-4 text-lg font-semibold">Start with your gym</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              Add a gym to explore its equipment, floor plan, and member
              routines.
            </p>
            {!adding && (
              <button
                type="button"
                onClick={openGymSearch}
                className="app-button mt-5 rounded-xl px-5 py-2.5 text-sm font-medium"
              >
                Find a gym
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {myGyms.map((gym) => (
              <li
                key={gym.id}
                className="group rounded-2xl border border-neutral-200 bg-white/80 p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#35a894]/50 hover:shadow-lg hover:shadow-[#35a894]/10 dark:border-neutral-700 dark:bg-neutral-900/80"
              >
                <Link href={`/gyms/${gym.id}`} className="flex items-start gap-4">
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
                      {gym.address || 'Gym member'}
                    </span>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#247f73] dark:text-[#70c9b8]">
                      Open gym
                      <span
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </span>
                </Link>
                <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 dark:border-neutral-800">
                  <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    Member gym
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${gym.name} from my gyms`}
                    onClick={() => {
                      setRemoveError(null)
                      setGymToRemove(gym)
                    }}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-500 transition hover:bg-red-50 hover:text-red-700 dark:text-neutral-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {adding && (
        <section
          id="add-gym-panel"
          className="mt-8 rounded-2xl border border-neutral-200 bg-white/80 p-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-6"
        >
          <div className="mb-5">
            <h2 className="mt-1 text-xl font-bold">Find a gym</h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              Search for a gym that uses Bufflehead.
            </p>
          </div>
          {available.length === 0 ? (
            <p className="rounded-xl bg-neutral-100 px-4 py-3 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              No gyms found.
            </p>
          ) : (
            <div>
              <label
                htmlFor="gym-search"
                className="mb-2 block text-sm font-medium"
              >
                Search by gym name
              </label>
              <input
                id="gym-search"
                type="search"
                value={gymSearch}
                onChange={(event) => {
                  setGymSearch(event.target.value)
                  setSelectedGymId(null)
                }}
                onFocus={() => setGymSearchFocused(true)}
                onBlur={() => setGymSearchFocused(false)}
                placeholder="Start typing a gym name..."
                autoComplete="off"
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#35a894] focus:ring-2 focus:ring-[#35a894]/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
              />

              {(gymSearchFocused || gymSearch.trim()) &&
                selectedGymId === null && (
                <ul className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-950">
                  {searchResults.map((gym) => (
                    <li key={gym.id}>
                      <button
                        type="button"
                        onClick={() => selectGym(gym)}
                        onMouseDown={(event) => event.preventDefault()}
                        className="w-full rounded-lg px-3 py-3 text-left transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-[#35a894] dark:hover:bg-neutral-800"
                      >
                        <span className="block font-semibold">{gym.name}</span>
                        {gym.address && (
                          <span className="mt-1 block text-sm text-neutral-500 dark:text-neutral-400">
                            {gym.address}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                  {searchResults.length === 0 && (
                    <li className="px-3 py-4 text-sm text-neutral-500 dark:text-neutral-400">
                      No gyms found. Try another name.
                    </li>
                  )}
                </ul>
              )}

              {selectedGymId !== null && selectedGym && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#35a894]/30 bg-[#35a894]/5 p-4">
                  <div>
                    <p className="font-semibold">{selectedGym.name}</p>
                    {selectedGym.address && (
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {selectedGym.address}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => addGym(selectedGym.id)}
                    className="app-button rounded-xl px-5 py-2.5 text-sm font-medium"
                  >
                    Add gym
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {gymToRemove && (
        <div
          className="confirmation-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 backdrop-blur-sm"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !removingGym) {
              setGymToRemove(null)
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="remove-gym-title"
            aria-describedby="remove-gym-description"
            className="confirmation-panel-enter w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
          >
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300"
              >
                !
              </span>
              <div>
                <h2 id="remove-gym-title" className="text-lg font-semibold">
                  Remove {gymToRemove.name}?
                </h2>
                <p
                  id="remove-gym-description"
                  className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300"
                >
                  This will remove the gym from your list. You can always add it back later.
                </p>
              </div>
            </div>
            {removeError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
              >
                {removeError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                disabled={removingGym}
                onClick={() => setGymToRemove(null)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removingGym}
                onClick={confirmRemoveGym}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50 dark:bg-red-600 dark:hover:bg-red-500"
              >
                {removingGym ? 'Removing...' : 'Remove gym'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}