'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { unitLabels } from '@/lib/unitLabels'
import FloorPlan from '@/app/components/FloorPlanLoader'
import type { FloorItem, FloorWall } from '@/app/components/FloorPlan'
import {
  FLOOR_PLAN_DEFAULT_ITEM_HEIGHT,
  FLOOR_PLAN_DEFAULT_ITEM_WIDTH,
} from '@/lib/floorPlan'

export default function ManageLayout() {
  const { gymId } = useParams<{ gymId: string }>()
  const router = useRouter()
  const [gymName, setGymName] = useState<string | null>(null)
  const [items, setItems] = useState<FloorItem[]>([])
  const [walls, setWalls] = useState<FloorWall[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [draggedItemId, setDraggedItemId] = useState<number | null>(null)
  const [drawingWall, setDrawingWall] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadItems = useCallback(async () => {
    const { data, error } = await supabase
      .from('equipment')
      .select(
        'id, name, status, x_position, y_position, layout_width, layout_height',
      )
      .eq('gym_id', gymId)
      .order('name')
    if (error) return setError(error.message)

    const mapped = (data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      x: r.x_position === null ? null : Number(r.x_position),
      y: r.y_position === null ? null : Number(r.y_position),
      width: Number(r.layout_width) || FLOOR_PLAN_DEFAULT_ITEM_WIDTH,
      height: Number(r.layout_height) || FLOOR_PLAN_DEFAULT_ITEM_HEIGHT,
    }))
    const labels = unitLabels(mapped)
    setItems(
      mapped.map((i) => ({
        ...i,
        displayName: i.name,
        name: labels.get(i.id) ?? i.name,
      })),
    )
  }, [gymId])

  const loadWalls = useCallback(async () => {
    const { data, error } = await supabase
      .from('gym_walls')
      .select('id, x1, y1, x2, y2')
      .eq('gym_id', gymId)
      .order('id')
    if (error) return setError(error.message)

    setWalls(
      (data ?? []).map((wall) => ({
        id: Number(wall.id),
        x1: Number(wall.x1),
        y1: Number(wall.y1),
        x2: Number(wall.x2),
        y2: Number(wall.y2),
      })),
    )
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
      loadItems()
      loadWalls()
    }
    load()
  }, [gymId, router, loadItems, loadWalls])

  async function savePosition(id: number, x: number | null, y: number | null) {
    setError(null)
    setItems((list) => list.map((i) => (i.id === id ? { ...i, x, y } : i)))
    const { error } = await supabase
      .from('equipment')
      .update({ x_position: x, y_position: y })
      .eq('id', id)
    if (error) setError(error.message)
  }

  async function saveSize(
    id: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    setError(null)
    setItems((list) =>
      list.map((item) =>
        item.id === id ? { ...item, x, y, width, height } : item,
      ),
    )
    const { error } = await supabase
      .from('equipment')
      .update({
        x_position: x,
        y_position: y,
        layout_width: width,
        layout_height: height,
      })
      .eq('id', id)
      .eq('gym_id', Number(gymId))
    if (error) setError(error.message)
  }

  async function addWall(
    wall: Omit<FloorWall, 'id'>,
  ): Promise<FloorWall | null> {
    setError(null)
    const { data, error } = await supabase
      .from('gym_walls')
      .insert({ gym_id: Number(gymId), ...wall })
      .select('id, x1, y1, x2, y2')
      .single()
    if (error) {
      setError(error.message)
      return null
    }

    const newWall = {
      id: Number(data.id),
      x1: Number(data.x1),
      y1: Number(data.y1),
      x2: Number(data.x2),
      y2: Number(data.y2),
    }
    setWalls((current) => [...current, newWall])
    return newWall
  }

  async function deleteWall(id: number) {
    setError(null)
    const { error } = await supabase
      .from('gym_walls')
      .delete()
      .eq('id', id)
      .eq('gym_id', Number(gymId))
    if (error) return setError(error.message)
    setWalls((current) => current.filter((wall) => wall.id !== id))
  }

  async function updateWall(wall: FloorWall) {
    setError(null)
    const { data, error } = await supabase
      .from('gym_walls')
      .update({
        x1: wall.x1,
        y1: wall.y1,
        x2: wall.x2,
        y2: wall.y2,
      })
      .eq('id', wall.id)
      .eq('gym_id', Number(gymId))
      .select('id, x1, y1, x2, y2')
      .single()
    if (error) return setError(error.message)

    const updatedWall = {
      id: Number(data.id),
      x1: Number(data.x1),
      y1: Number(data.y1),
      x2: Number(data.x2),
      y2: Number(data.y2),
    }
    setWalls((current) =>
      current.map((currentWall) =>
        currentWall.id === wall.id ? updatedWall : currentWall,
      ),
    )
  }

  function dropEquipment(id: number, x: number, y: number) {
    setSelectedId(id)
    savePosition(id, x, y)
  }

  if (!gymName) return <p className="p-6">Loading...</p>

  return (
    <main className="mx-auto w-full max-w-7xl px-6 pt-6 pb-24">
      <Link href={`/manage/${gymId}`} className="text-sm text-gray-500 underline">
        ← Back to dashboard
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{gymName}: Floor plan</h1>
      <p className="mb-4 mt-1 text-sm text-gray-500">
        Drag equipment from the menu onto the grid. Use the Draw wall button
        above the menu to add one wall at a time. Drag the empty grid to move
        around; walls and equipment snap to the grid. Drag a wall to move it or
        an endpoint to resize it. Select a wall and press Ctrl/Cmd+C then
        Ctrl/Cmd+V to duplicate it. Pinch to zoom on touchscreens. Press
        Backspace or Delete to remove a selected item from the floor plan.
        Select equipment and drag a green side handle to resize in that
        direction.
        Select equipment and drag its lower-right handle to resize it.
      </p>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0">
          <FloorPlan
            items={items}
            walls={walls}
            editable
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={savePosition}
            onResizeItem={saveSize}
            onAddWall={addWall}
            onUpdateWall={updateWall}
            onDeleteWall={deleteWall}
            onDropItem={dropEquipment}
            draggedItemId={draggedItemId}
            drawingWall={drawingWall}
            onDrawWallComplete={() => setDrawingWall(false)}
          />
        </section>

        <div className="lg:mt-11">
          <button
            type="button"
            aria-pressed={drawingWall}
            onClick={() => setDrawingWall((current) => !current)}
            className={`app-button w-full rounded-lg px-4 py-2 font-medium ${
              drawingWall ? 'ring-2 ring-[#35a894]' : ''
            }`}
          >
            {drawingWall ? 'Cancel drawing' : 'Draw wall'}
          </button>
          <aside className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-neutral-900 p-4 text-white shadow-lg shadow-[#35a894]/10">
            <h2 className="text-lg font-semibold">Equipment</h2>
            <div
              aria-hidden="true"
              className="mt-2 h-0.5 w-14 rounded-full bg-gradient-to-r from-[#35a894] to-[#904792]"
            />
            <p className="mt-2 text-xs text-white/60">
              Drag an item onto the grid to place it.
            </p>
            <ul className="mt-3 max-h-[70vh] space-y-2 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.id}
                  draggable={item.x === null}
                  onDragStart={(e) => {
                    if (item.x !== null) return
                    setDraggedItemId(item.id)
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData(
                      'application/x-bufflehead-equipment-id',
                      String(item.id),
                    )
                    const dragImage = document.createElement('canvas')
                    dragImage.width = 1
                    dragImage.height = 1
                    dragImage.style.position = 'fixed'
                    dragImage.style.top = '0'
                    dragImage.style.left = '0'
                    dragImage.style.opacity = '0'
                    document.body.appendChild(dragImage)
                    e.dataTransfer.setDragImage(dragImage, 0, 0)
                    window.setTimeout(() => dragImage.remove(), 0)
                  }}
                  onDragEnd={() => setDraggedItemId(null)}
                  className={`flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-neutral-800/70 p-3 transition-colors hover:border-[#35a894]/40 hover:bg-white/5 ${
                    item.x === null ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-xs text-white/55">
                      {item.x === null
                        ? 'Not on the floor plan'
                        : 'On the floor plan'}
                    </p>
                  </div>
                  {item.x !== null && (
                    <button
                      onClick={() => savePosition(item.id, null, null)}
                      className="app-button shrink-0 rounded-lg px-3 py-1.5 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
              {items.length === 0 && (
                <li className="text-sm text-white/60">
                  No equipment yet. Add some under Manage equipment first.
                </li>
              )}
            </ul>
          </aside>
        </div>
      </div>
    </main>
  )
}