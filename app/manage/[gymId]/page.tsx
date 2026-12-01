'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Issue = {
  id: number
  description: string
  status: 'open' | 'in_progress' | 'resolved'
  created_at: string
  equipment: { id: number; name: string; status: string }
}

const issueStatusClasses: Record<Issue['status'], string> = {
  open: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
  in_progress:
    'border-[#35a894]/30 bg-[#35a894]/10 text-[#247f73] dark:text-[#70c9b8]',
  resolved:
    'border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
}

export default function ManageGym() {
  const { gymId } = useParams<{ gymId: string }>()
  const router = useRouter()
  const [gymName, setGymName] = useState<string | null>(null)
  const [issues, setIssues] = useState<Issue[]>([])
  const [showResolved, setShowResolved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadIssues = useCallback(async () => {
    const { data, error } = await supabase
      .from('issues')
      .select(
        'id, description, status, created_at, equipment!inner(id, name, status, gym_id)'
      )
      .eq('equipment.gym_id', gymId)
      .order('created_at', { ascending: false })
    if (error) return setError(error.message)
    setIssues((data ?? []) as unknown as Issue[])
  }, [gymId])

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')

      const { data: gym } = await supabase
        .from('gyms')
        .select('name, owner_id')
        .eq('id', gymId)
        .single()
      if (!gym || gym.owner_id !== user.id) return router.replace('/manage')

      setGymName(gym.name)
      loadIssues()
    }
    load()
  }, [gymId, router, loadIssues])

  async function setIssueStatus(id: number, status: Issue['status']) {
    setError(null)
    const { error } = await supabase
      .from('issues')
      .update({
        status,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null,
      })
      .eq('id', id)
    if (error) return setError(error.message)
    loadIssues()
  }

  async function setEquipmentStatus(equipmentId: number, status: string) {
    setError(null)
    const { error } = await supabase
      .from('equipment')
      .update({ status })
      .eq('id', equipmentId)
    if (error) return setError(error.message)
    loadIssues()
  }

  if (!gymName) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        <div
          aria-busy="true"
          className="rounded-2xl border border-neutral-200 bg-white/80 p-6 text-sm text-neutral-500 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-400"
        >
          Loading gym dashboard...
        </div>
      </main>
    )
  }

  const visible = issues.filter((i) => showResolved || i.status !== 'resolved')

  return (
    <main className="relative isolate mx-auto flex-1 w-full max-w-5xl px-6 py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-10 overflow-hidden bg-gradient-to-b from-[#35a894]/10 via-[#904792]/10 to-transparent"
      >
        <div className="aurora-glow absolute -left-20 -top-24 size-72 rounded-full bg-[#35a894]/20 blur-[100px]" />
        <div className="aurora-glow aurora-purple absolute -right-16 top-8 size-72 rounded-full bg-[#904792]/20 blur-[100px]" />
      </div>

      <Link
        href="/manage"
        className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 transition hover:text-[#247f73] dark:text-neutral-400 dark:hover:text-[#70c9b8]"
      >
        <span aria-hidden="true">←</span>
        Your gyms
      </Link>

      <header className="relative mt-4 overflow-hidden rounded-3xl border border-neutral-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#35a894] via-[#904792] to-[#35a894]"
        />
        <div className="absolute -right-12 -top-16 size-56 rounded-full bg-[#35a894]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
              <span className="size-2 rounded-full bg-[#35a894]" />
              Manager workspace
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {gymName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-300 sm:text-base">
              Keep your equipment, floor plan, and member reports up to date.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/manage/${gymId}/equipment`}
              className="app-button inline-flex rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              Manage equipment
            </Link>
            <Link
              href={`/manage/${gymId}/layout`}
              className="app-button inline-flex rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              Edit floor plan
            </Link>
          </div>
        </div>
      </header>

      <section className="mt-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
              Member activity
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Reports</h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              Review and resolve equipment issues reported by members.
            </p>
          </div>
          <label
            htmlFor="show-resolved"
            className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white/70 px-4 py-2.5 text-sm text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-300"
          >
            <input
              id="show-resolved"
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
              className="accent-[#35a894]"
            />
            Show resolved
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {visible.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-6 py-10 text-center dark:border-neutral-700 dark:bg-neutral-900/50">
            <div
              aria-hidden="true"
              className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#35a894]/15 to-[#904792]/15 text-lg font-bold text-[#247f73] dark:text-[#70c9b8]"
            >
              ✓
            </div>
            <h3 className="mt-4 font-semibold">No reports to show</h3>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              {showResolved
                ? 'There are no reports for this gym yet.'
                : 'No open reports. Nice.'}
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {visible.map((issue) => (
              <li
                key={issue.id}
                className="rounded-2xl border border-neutral-200 bg-white/85 p-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/85 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                      Equipment report
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">
                      {issue.equipment.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                      {issue.description}
                    </p>
                    <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                      {new Date(issue.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold capitalize ${issueStatusClasses[issue.status]}`}
                  >
                    {issue.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
                  {issue.status !== 'in_progress' &&
                    issue.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => setIssueStatus(issue.id, 'in_progress')}
                        className="app-button rounded-lg px-3 py-1.5 text-sm"
                      >
                        Mark in progress
                      </button>
                    )}
                  {issue.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => setIssueStatus(issue.id, 'resolved')}
                      className="app-button rounded-lg px-3 py-1.5 text-sm"
                    >
                      Mark resolved
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIssueStatus(issue.id, 'open')}
                      className="app-button rounded-lg px-3 py-1.5 text-sm"
                    >
                      Reopen
                    </button>
                  )}
                  {issue.equipment.status !== 'broken' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setEquipmentStatus(issue.equipment.id, 'broken')
                      }
                      className="app-button rounded-lg px-3 py-1.5 text-sm"
                    >
                      Mark equipment broken
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setEquipmentStatus(issue.equipment.id, 'working')
                      }
                      className="app-button rounded-lg px-3 py-1.5 text-sm"
                    >
                      Mark equipment working
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}