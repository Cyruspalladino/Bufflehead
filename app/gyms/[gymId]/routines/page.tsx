'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Routine = { id: number; name: string }

export default function RoutinesPage() {
  const { gymId } = useParams<{ gymId: string }>()
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [routines, setRoutines] = useState<Routine[]>([])
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadRoutines = useCallback(
    async (uid: string) => {
      const { data, error } = await supabase
        .from('routines')
        .select('id, name')
        .eq('gym_id', gymId)
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
      if (error) setError(error.message)
      setRoutines(data ?? [])
      setLoaded(true)
    },
    [gymId]
  )

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')
      setUserId(user.id)
      loadRoutines(user.id)
    }
    load()
  }, [router, loadRoutines])

  async function createRoutine(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) return
    setCreating(true)
    setError(null)
    const { data, error } = await supabase
      .from('routines')
      .insert({ user_id: userId, gym_id: Number(gymId), name: name.trim() })
      .select('id')
      .single()
    setCreating(false)
    if (error || !data) return setError(error?.message ?? 'Could not create routine')
    router.push(`/gyms/${gymId}/routines/${data.id}`)
  }

  async function deleteRoutine(routine: Routine) {
    if (!window.confirm(`Delete "${routine.name}"?`)) return
    const { error } = await supabase.from('routines').delete().eq('id', routine.id)
    if (error) return setError(error.message)
    setRoutines((list) => list.filter((r) => r.id !== routine.id))
  }

  if (!loaded) return <p className="p-6">Loading...</p>

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link href={`/gyms/${gymId}`} className="text-sm text-gray-500 underline">
        ← Back to gym
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Routines</h1>

      <form onSubmit={createRoutine} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="New routine name (e.g. Push day)"
          className="min-w-0 flex-1 rounded-lg border bg-transparent p-2 text-sm"
        />
        <button
          type="submit"
          disabled={creating}
          className="app-button rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {creating ? 'Creating...' : 'Create'}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 space-y-3">
        {routines.map((r) => (
          <li
            key={r.id}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <Link href={`/gyms/${gymId}/routines/${r.id}`} className="flex-1 font-semibold">
              {r.name}
            </Link>
            <button
              onClick={() => deleteRoutine(r)}
              className="app-button rounded-lg px-3 py-1.5 text-sm"
            >
              Delete
            </button>
          </li>
        ))}
        {routines.length === 0 && (
          <p className="text-gray-500">
            No routines yet. Create one above to start planning.
          </p>
        )}
      </ul>
    </main>
  )
}