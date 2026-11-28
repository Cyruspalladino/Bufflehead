'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Exercise = {
  id: number
  name: string
  equipment_name: string | null
  created_by: string | null
  tutorial_video_url: string | null
}
type Item = { id: number; sets: number; reps: number; exercise: Exercise }
type Stat = { total: number; working: number; label: string }

const EXERCISE_COLUMNS =
  'id, name, equipment_name, created_by, tutorial_video_url'

function availability(equipmentName: string | null, stats: Map<string, Stat>) {
  if (!equipmentName)
    return { text: 'no equipment needed', style: 'bg-gray-100 text-gray-800', ok: true }
  const s = stats.get(equipmentName.toLowerCase())
  if (!s)
    return {
      text: 'equipment not at this gym',
      style: 'bg-gray-100 text-gray-800',
      ok: false,
    }
  if (s.working === 0)
    return { text: 'unavailable', style: 'bg-red-100 text-red-800', ok: false }
  if (s.working < s.total)
    return {
      text: `${s.working} of ${s.total} available`,
      style: 'bg-yellow-100 text-yellow-800',
      ok: true,
    }
  return {
    text: s.total > 1 ? `${s.total} available` : 'available',
    style: 'bg-green-100 text-green-800',
    ok: true,
  }
}

export default function RoutineDetail() {
  const { gymId, routineId } = useParams<{ gymId: string; routineId: string }>()
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [routineName, setRoutineName] = useState<string | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [stats, setStats] = useState<Map<string, Stat>>(new Map())
  const [query, setQuery] = useState('')
  const [showCustom, setShowCustom] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customEquipment, setCustomEquipment] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadItems = useCallback(async () => {
    const { data, error } = await supabase
      .from('routine_items')
      .select(`id, sets, reps, position, exercise:exercises(${EXERCISE_COLUMNS})`)
      .eq('routine_id', routineId)
      .order('position')
      .order('id')
    if (error) return setError(error.message)
    setItems((data ?? []) as unknown as Item[])
  }, [routineId])

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')
      setUserId(user.id)

      const { data: routine } = await supabase
        .from('routines')
        .select('name')
        .eq('id', routineId)
        .single()
      if (!routine) return router.replace(`/gyms/${gymId}/routines`)
      setRoutineName(routine.name)

      const [{ data: equip }, { data: ex }] = await Promise.all([
        supabase.from('equipment').select('name, status').eq('gym_id', gymId),
        supabase.from('exercises').select(EXERCISE_COLUMNS).order('name'),
      ])

      // Per equipment name: how many units this gym has, and how many work
      const map = new Map<string, Stat>()
      for (const e of equip ?? []) {
        const key = e.name.toLowerCase()
        const s = map.get(key) ?? { total: 0, working: 0, label: e.name }
        s.total += 1
        if (e.status === 'working') s.working += 1
        map.set(key, s)
      }
      setStats(map)
      setExercises((ex ?? []) as Exercise[])
      loadItems()
    }
    load()
  }, [gymId, routineId, router, loadItems])

  async function addExercise(exerciseId: number) {
    setError(null)
    const { error } = await supabase.from('routine_items').insert({
      routine_id: Number(routineId),
      exercise_id: exerciseId,
      sets: 3,
      reps: 10,
      position: items.length,
    })
    if (error) return setError(error.message)
    setQuery('')
    loadItems()
  }

  async function createCustom(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) return
    setError(null)
    const { data, error } = await supabase
      .from('exercises')
      .insert({
        name: customName.trim(),
        equipment_name: customEquipment || null,
        created_by: userId,
      })
      .select(EXERCISE_COLUMNS)
      .single()
    if (error || !data) return setError(error?.message ?? 'Could not create exercise')

    const created = data as Exercise
    setExercises((list) =>
      [...list, created].sort((a, b) => a.name.localeCompare(b.name))
    )
    setShowCustom(false)
    setCustomName('')
    setCustomEquipment('')
    await addExercise(created.id)
  }

  async function saveField(id: number, field: 'sets' | 'reps', value: number) {
    if (!Number.isFinite(value) || value < 1) return
    setError(null)
    const { error } = await supabase
      .from('routine_items')
      .update({ [field]: value })
      .eq('id', id)
    if (error) return setError(error.message)
    setItems((list) => list.map((i) => (i.id === id ? { ...i, [field]: value } : i)))
  }

  async function removeItem(id: number) {
    const { error } = await supabase.from('routine_items').delete().eq('id', id)
    if (error) return setError(error.message)
    setItems((list) => list.filter((i) => i.id !== id))
  }

  if (!routineName) return <p className="p-6">Loading...</p>

  const unavailable = items.filter(
    (i) => !availability(i.exercise.equipment_name, stats).ok
  )
  const q = query.trim().toLowerCase()
  const matches = q
    ? exercises.filter((x) => x.name.toLowerCase().includes(q)).slice(0, 8)
    : []
  const field = 'rounded-lg border bg-transparent p-2 text-sm [&>option]:text-black'

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link
        href={`/gyms/${gymId}/routines`}
        className="text-sm text-gray-500 underline"
      >
        ← All routines
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{routineName}</h1>

      {unavailable.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-400 p-3 text-sm text-red-500">
          Heads up: {unavailable.length} exercise
          {unavailable.length > 1 ? 's' : ''} in this routine can not be done here
          right now: {unavailable.map((i) => i.exercise.name).join(', ')}.
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 space-y-3">
        {items.map((item) => {
          const ex = item.exercise
          const avail = availability(ex.equipment_name, stats)
          return (
            <li key={item.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{ex.name}</p>
                  <p className="text-xs text-gray-500">
                    {ex.equipment_name ?? 'Bodyweight'}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${avail.style}`}
                    >
                      {avail.text}
                    </span>
                    {ex.tutorial_video_url && (
                      <a
                        href={ex.tutorial_video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-gray-500 underline"
                      >
                        Watch tutorial
                      </a>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-sm text-red-500 underline"
                >
                  Remove
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <input
                  type="number"
                  min={1}
                  defaultValue={item.sets}
                  onBlur={(e) => saveField(item.id, 'sets', Number(e.target.value))}
                  className={`${field} w-16`}
                />
                <span>sets ×</span>
                <input
                  type="number"
                  min={1}
                  defaultValue={item.reps}
                  onBlur={(e) => saveField(item.id, 'reps', Number(e.target.value))}
                  className={`${field} w-16`}
                />
                <span>reps</span>
              </div>
            </li>
          )
        })}
        {items.length === 0 && (
          <p className="text-gray-500">
            Nothing here yet. Search for an exercise below to build your routine.
          </p>
        )}
      </ul>

      <div className="mt-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exercises (squat, curl, row...)"
          className={`${field} w-full`}
        />

        {q && (
          <ul className="mt-2 space-y-2">
            {matches.map((ex) => {
              const avail = availability(ex.equipment_name, stats)
              return (
                <li key={ex.id}>
                  <button
                    onClick={() => addExercise(ex.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left text-sm hover:bg-gray-50 hover:text-black"
                  >
                    <span>
                      {ex.name}
                      {ex.created_by && (
                        <span className="ml-2 text-xs text-gray-500">custom</span>
                      )}
                      <span className="block text-xs text-gray-500">
                        {ex.equipment_name ?? 'Bodyweight'}
                      </span>
                    </span>
                    <span
                      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${avail.style}`}
                    >
                      {avail.text}
                    </span>
                  </button>
                </li>
              )
            })}
            {matches.length === 0 && (
              <p className="text-sm text-gray-500">No exercises match your search.</p>
            )}
          </ul>
        )}

        <button
          onClick={() => {
            setShowCustom(true)
            setCustomName(query)
          }}
          className="mt-3 text-sm text-gray-500 underline"
        >
          + Create custom exercise
        </button>

        {showCustom && (
          <form
            onSubmit={createCustom}
            className="mt-4 space-y-3 rounded-lg border p-4"
          >
            <p className="text-sm font-semibold">New custom exercise</p>
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              required
              placeholder="Exercise name"
              className={`${field} w-full`}
            />
            <select
              value={customEquipment}
              onChange={(e) => setCustomEquipment(e.target.value)}
              className={`${field} w-full`}
            >
              <option value="">No equipment (bodyweight)</option>
              {[...stats.values()]
                .sort((a, b) => a.label.localeCompare(b.label))
                .map((s) => (
                  <option key={s.label} value={s.label}>
                    {s.label}
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black"
              >
                Create and add
              </button>
              <button
                type="button"
                onClick={() => setShowCustom(false)}
                className="text-sm text-gray-500 underline"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}