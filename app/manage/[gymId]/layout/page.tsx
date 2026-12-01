'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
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

function sameItemLayout(left: FloorItem, right: FloorItem) {
  return (
    left.x === right.x &&
    left.y === right.y &&
    left.width === right.width &&
    left.height === right.height
  )
}

function sameWallLayout(left: FloorWall, right: FloorWall) {
  return (
    left.x1 === right.x1 &&
    left.y1 === right.y1 &&
    left.x2 === right.x2 &&
    left.y2 === right.y2
  )
}

export default function ManageLayout() {
  const { gymId } = useParams<{ gymId: string }>()
  const router = useRouter()
  const [gymName, setGymName] = useState<string | null>(null)
  const [items, setItems] = useState<FloorItem[]>([])
  const [savedItems, setSavedItems] = useState<FloorItem[]>([])
  const [walls, setWalls] = useState<FloorWall[]>([])
  const [savedWalls, setSavedWalls] = useState<FloorWall[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [draggedItemId, setDraggedItemId] = useState<number | null>(null)
  const [drawingWall, setDrawingWall] = useState(false)
  const [layoutLoaded, setLayoutLoaded] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nextTemporaryWallId = useRef(-1)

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
    const nextItems = mapped.map((i) => ({
        ...i,
        displayName: i.name,
        name: labels.get(i.id) ?? i.name,
    }))
    setItems(nextItems)
    setSavedItems(nextItems)
  }, [gymId])

  const loadWalls = useCallback(async () => {
    const { data, error } = await supabase
      .from('gym_walls')
      .select('id, x1, y1, x2, y2')
      .eq('gym_id', gymId)
      .order('id')
    if (error) return setError(error.message)

    const nextWalls = (data ?? []).map((wall) => ({
        id: Number(wall.id),
        x1: Number(wall.x1),
        y1: Number(wall.y1),
        x2: Number(wall.x2),
        y2: Number(wall.y2),
    }))
    setWalls(nextWalls)
    setSavedWalls(nextWalls)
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
      await Promise.all([loadItems(), loadWalls()])
      setLayoutLoaded(true)
    }
    load()
  }, [gymId, router, loadItems, loadWalls])

  function savePosition(id: number, x: number | null, y: number | null) {
    setError(null)
    setItems((list) => list.map((i) => (i.id === id ? { ...i, x, y } : i)))
  }

  function saveSize(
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
  }

  async function addWall(
    wall: Omit<FloorWall, 'id'>,
  ): Promise<FloorWall | null> {
    setError(null)
    const newWall = {
      id: nextTemporaryWallId.current--,
      ...wall,
    }
    setWalls((current) => [...current, newWall])
    return newWall
  }

  function deleteWall(id: number) {
    setError(null)
    setWalls((current) => current.filter((wall) => wall.id !== id))
  }

  function updateWall(wall: FloorWall) {
    setError(null)
    setWalls((current) =>
      current.map((currentWall) =>
        currentWall.id === wall.id ? wall : currentWall,
      ),
    )
  }

  function dropEquipment(id: number, x: number, y: number) {
    setSelectedId(id)
    savePosition(id, x, y)
  }

  const hasUnsavedChanges =
    items.some((item) => {
      const savedItem = savedItems.find((saved) => saved.id === item.id)
      return !savedItem || !sameItemLayout(item, savedItem)
    }) ||
    savedItems.some(
      (savedItem) => !items.some((item) => item.id === savedItem.id),
    ) ||
    walls.some((wall) => {
      const savedWall = savedWalls.find((saved) => saved.id === wall.id)
      return !savedWall || !sameWallLayout(wall, savedWall)
    }) ||
    savedWalls.some(
      (savedWall) => !walls.some((wall) => wall.id === savedWall.id),
    )

  function discardChanges() {
    setDrawingWall(false)
    setItems(savedItems)
    setWalls(savedWalls)
    setSelectedId(null)
    setError(null)
  }

  async function saveChanges() {
    if (isSaving || !hasUnsavedChanges) return

    setDrawingWall(false)
    setIsSaving(true)
    setError(null)
    let nextSavedItems = [...savedItems]
    let nextSavedWalls = [...savedWalls]
    let nextWalls = [...walls]
    const preserveProgress = () => {
      setSavedItems(nextSavedItems)
      setSavedWalls(nextSavedWalls)
      setWalls(nextWalls)
    }

    try {
      for (const item of items) {
        const savedItem = nextSavedItems.find(
          (saved) => saved.id === item.id,
        )
        if (!savedItem || sameItemLayout(item, savedItem)) continue

        const { error } = await supabase
          .from('equipment')
          .update({
            x_position: item.x,
            y_position: item.y,
            layout_width: item.width,
            layout_height: item.height,
          })
          .eq('id', item.id)
          .eq('gym_id', Number(gymId))
          .select('id')
          .single()
        if (error) {
          preserveProgress()
          setError(`Could not save ${item.name}: ${error.message}`)
          return
        }

        nextSavedItems = nextSavedItems.map((saved) =>
          saved.id === item.id ? { ...saved, ...item } : saved,
        )
      }

      for (const savedWall of [...nextSavedWalls]) {
        const wall = nextWalls.find((current) => current.id === savedWall.id)
        if (!wall) {
          const { error } = await supabase
            .from('gym_walls')
            .delete()
            .eq('id', savedWall.id)
            .eq('gym_id', Number(gymId))
            .select('id')
            .single()
          if (error) {
            preserveProgress()
            setError(`Could not delete wall: ${error.message}`)
            return
          }
          nextSavedWalls = nextSavedWalls.filter(
            (current) => current.id !== savedWall.id,
          )
          continue
        }

        if (sameWallLayout(wall, savedWall)) continue
        const { error } = await supabase
          .from('gym_walls')
          .update({
            x1: wall.x1,
            y1: wall.y1,
            x2: wall.x2,
            y2: wall.y2,
          })
          .eq('id', wall.id)
          .eq('gym_id', Number(gymId))
          .select('id')
          .single()
        if (error) {
          preserveProgress()
          setError(`Could not update wall: ${error.message}`)
          return
        }
        nextSavedWalls = nextSavedWalls.map((saved) =>
          saved.id === wall.id ? wall : saved,
        )
      }

      for (const wall of [...nextWalls]) {
        if (nextSavedWalls.some((saved) => saved.id === wall.id)) continue
        const { data, error } = await supabase
          .from('gym_walls')
          .insert({
            gym_id: Number(gymId),
            x1: wall.x1,
            y1: wall.y1,
            x2: wall.x2,
            y2: wall.y2,
          })
          .select('id, x1, y1, x2, y2')
          .single()
        if (error) {
          preserveProgress()
          setError(`Could not add wall: ${error.message}`)
          return
        }

        const savedWall = {
          id: Number(data.id),
          x1: Number(data.x1),
          y1: Number(data.y1),
          x2: Number(data.x2),
          y2: Number(data.y2),
        }
        nextWalls = nextWalls.map((current) =>
          current.id === wall.id ? savedWall : current,
        )
        nextSavedWalls = [...nextSavedWalls, savedWall]
      }

      preserveProgress()
    } catch (saveError) {
      preserveProgress()
      setError(
        saveError instanceof Error
          ? `Could not save layout: ${saveError.message}`
          : 'Could not save layout because of an unexpected error.',
      )
    } finally {
      setIsSaving(false)
    }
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
        Drag a green side handle to resize one direction, or the corner handle
        to resize both dimensions. Save or discard your layout changes when
        you are done.
      </p>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500" aria-live="polite">
          {!layoutLoaded
            ? 'Loading layout...'
            : hasUnsavedChanges
              ? 'You have unsaved changes.'
              : 'All changes saved.'}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={discardChanges}
            disabled={!hasUnsavedChanges || isSaving || !layoutLoaded}
            className="app-button rounded-lg px-4 py-2 text-sm disabled:opacity-50"
          >
            Discard changes
          </button>
          <button
            type="button"
            onClick={saveChanges}
            disabled={!hasUnsavedChanges || isSaving || !layoutLoaded}
            className="app-button rounded-lg px-4 py-2 text-sm disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0">
          <FloorPlan
            items={items}
            walls={walls}
            editable={layoutLoaded && !isSaving}
            initialFitReady={layoutLoaded}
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
            disabled={!layoutLoaded || isSaving}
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
                  draggable={layoutLoaded && !isSaving && item.x === null}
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
                      disabled={isSaving}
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