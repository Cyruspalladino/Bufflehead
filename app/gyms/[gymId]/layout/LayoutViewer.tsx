'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import FloorPlan from '@/app/components/FloorPlanLoader'
import type { FloorItem, FloorWall } from '@/app/components/FloorPlan'

const statusStyles: Record<string, string> = {
  working: 'bg-green-100 text-green-800',
  broken: 'bg-red-100 text-red-800',
  maintenance: 'bg-yellow-100 text-yellow-800',
}

export default function LayoutViewer({
  gymId,
  items,
}: {
  gymId: string
  items: FloorItem[]
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [wallLoad, setWallLoad] = useState<{
    gymId: string
    walls: FloorWall[]
    error: string | null
  } | null>(null)

  useEffect(() => {
    let active = true

    async function loadWalls() {
      const { data, error } = await supabase
        .from('gym_walls')
        .select('id, x1, y1, x2, y2')
        .eq('gym_id', gymId)
        .order('id')
      if (!active) return

      if (error) {
        setWallLoad({ gymId, walls: [], error: error.message })
        return
      }

      setWallLoad({
        gymId,
        walls: (data ?? []).map((wall) => ({
          id: Number(wall.id),
          x1: Number(wall.x1),
          y1: Number(wall.y1),
          x2: Number(wall.x2),
          y2: Number(wall.y2),
        })),
        error: null,
      })
    }

    loadWalls()
    return () => {
      active = false
    }
  }, [gymId])

  const currentWallLoad = wallLoad?.gymId === gymId ? wallLoad : null
  const walls = currentWallLoad?.walls ?? []
  const wallError = currentWallLoad?.error ?? null
  const wallsLoaded = currentWallLoad !== null
  const selected = items.find((i) => i.id === selectedId)
  const placed = items.filter((i) => i.x !== null)
  const unplaced = items.filter((i) => i.x === null)

  if (placed.length === 0 && walls.length === 0 && !wallsLoaded) {
    return <p className="text-gray-500">Loading floor plan...</p>
  }

  if (placed.length === 0 && walls.length === 0 && !wallError) {
    return (
      <p className="text-gray-500">
        This gym's floor plan hasn't been set up yet.
      </p>
    )
  }

  return (
    <>
      {wallError && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          Wall details could not be loaded: {wallError}
        </p>
      )}
      {placed.length > 0 || walls.length > 0 ? (
        <FloorPlan
          items={items}
          walls={walls}
          selectedId={selectedId}
          onSelect={setSelectedId}
          initialFitReady={wallsLoaded}
        />
      ) : (
        <p className="text-gray-500">
          This gym&apos;s floor plan hasn&apos;t been set up yet.
        </p>
      )}

      <div className="mt-4 rounded-lg border p-4">
        {selected ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{selected.name}</p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  statusStyles[selected.status] ?? 'bg-gray-100 text-gray-800'
                }`}
              >
                {selected.status}
              </span>
            </div>
            <Link
              href={`/gyms/${gymId}/report?equipment=${selected.id}`}
              className="text-sm text-gray-500 underline"
            >
              Report an issue
            </Link>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Tap a piece of equipment on the map to see its details.
          </p>
        )}
      </div>

      {unplaced.length > 0 && (
        <p className="mt-4 text-sm text-gray-500">
          Not on the map yet: {unplaced.map((i) => i.name).join(', ')}
        </p>
      )}
    </>
  )
}