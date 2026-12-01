'use client'

import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Text, Group, Line, Circle } from 'react-konva'
import {
  FLOOR_PLAN_FEET_PER_GRID,
  FLOOR_PLAN_GRID,
  FLOOR_PLAN_DEFAULT_ITEM_HEIGHT,
  FLOOR_PLAN_DEFAULT_ITEM_WIDTH,
  FLOOR_PLAN_HEIGHT,
  FLOOR_PLAN_WIDTH,
} from '@/lib/floorPlan'

const GRID = FLOOR_PLAN_GRID
const VIEW_W = 800
const VIEW_H = 500
const ITEM_W = FLOOR_PLAN_DEFAULT_ITEM_WIDTH
const ITEM_H = FLOOR_PLAN_DEFAULT_ITEM_HEIGHT
const ITEM_MIN_SIZE = FLOOR_PLAN_GRID * 2
const ITEM_RESIZE_HANDLE_LENGTH = 18
const ITEM_RESIZE_HANDLE_THICKNESS = 6
const ITEM_RESIZE_CORNER_SIZE = 12
const FEET_PER_GRID = FLOOR_PLAN_FEET_PER_GRID
const SCALE_BAR_FEET = 10
const SCALE_BAR_UNITS = (SCALE_BAR_FEET / FEET_PER_GRID) * GRID
const MIN_ZOOM = 0.3
const MAX_ZOOM = 2.5

export type FloorItem = {
  id: number
  name: string
  displayName?: string
  status: string
  x: number | null
  y: number | null
  width: number
  height: number
}

export type FloorWall = {
  id: number
  x1: number
  y1: number
  x2: number
  y2: number
}

type WallCoordinates = Omit<FloorWall, 'id'>
type ItemResizeEdge = 'top' | 'right' | 'bottom' | 'left' | 'corner'
type ItemResizeGeometry = {
  id: number
  x: number
  y: number
  width: number
  height: number
}

const COLORS: Record<string, { fill: string; stroke: string }> = {
  working: { fill: '#bbf7d0', stroke: '#16a34a' },
  broken: { fill: '#fecaca', stroke: '#dc2626' },
  maintenance: { fill: '#fef08a', stroke: '#ca8a04' },
}

const snap = (v: number, max: number) =>
  Math.min(Math.max(Math.round(v / GRID) * GRID, 0), max)

const snapOffset = (value: number, min: number, max: number) =>
  Math.min(Math.max(Math.round(value / GRID) * GRID, min), max)

function resizeItemFromHandle(
  item: FloorItem,
  edge: ItemResizeEdge,
  handleX: number,
  handleY: number,
): ItemResizeGeometry {
  const originX = item.x ?? 0
  const originY = item.y ?? 0
  const originalWidth = item.width || ITEM_W
  const originalHeight = item.height || ITEM_H
  const handleHalf =
    edge === 'corner'
      ? ITEM_RESIZE_CORNER_SIZE / 2
      : ITEM_RESIZE_HANDLE_THICKNESS / 2
  const right = originX + originalWidth
  const bottom = originY + originalHeight
  let x = originX
  let y = originY
  let width = originalWidth
  let height = originalHeight

  if (edge === 'left') {
    x = Math.min(
      right - ITEM_MIN_SIZE,
      Math.max(0, snap(originX + handleX + handleHalf, FLOOR_PLAN_WIDTH)),
    )
    width = right - x
  } else if (edge === 'right') {
    const newRight = Math.min(
      FLOOR_PLAN_WIDTH,
      Math.max(
        originX + ITEM_MIN_SIZE,
        snap(originX + handleX + handleHalf, FLOOR_PLAN_WIDTH),
      ),
    )
    width = newRight - originX
  } else if (edge === 'top') {
    y = Math.min(
      bottom - ITEM_MIN_SIZE,
      Math.max(0, snap(originY + handleY + handleHalf, FLOOR_PLAN_HEIGHT)),
    )
    height = bottom - y
  } else if (edge === 'bottom') {
    const newBottom = Math.min(
      FLOOR_PLAN_HEIGHT,
      Math.max(
        originY + ITEM_MIN_SIZE,
        snap(originY + handleY + handleHalf, FLOOR_PLAN_HEIGHT),
      ),
    )
    height = newBottom - originY
  } else {
    const newRight = Math.min(
      FLOOR_PLAN_WIDTH,
      Math.max(
        originX + ITEM_MIN_SIZE,
        snap(originX + handleX + handleHalf, FLOOR_PLAN_WIDTH),
      ),
    )
    const newBottom = Math.min(
      FLOOR_PLAN_HEIGHT,
      Math.max(
        originY + ITEM_MIN_SIZE,
        snap(originY + handleY + handleHalf, FLOOR_PLAN_HEIGHT),
      ),
    )
    width = newRight - originX
    height = newBottom - originY
  }

  return { id: item.id, x, y, width, height }
}

function resizeHandlePosition(
  edge: ItemResizeEdge,
  geometry: ItemResizeGeometry,
  item: FloorItem,
) {
  const offsetX = geometry.x - (item.x ?? 0)
  const offsetY = geometry.y - (item.y ?? 0)
  const half = ITEM_RESIZE_HANDLE_THICKNESS / 2

  if (edge === 'corner') {
    const cornerHalf = ITEM_RESIZE_CORNER_SIZE / 2
    return {
      x: offsetX + geometry.width - cornerHalf,
      y: offsetY + geometry.height - cornerHalf,
    }
  }
  if (edge === 'left') {
    return {
      x: offsetX - half,
      y: offsetY + geometry.height / 2 - ITEM_RESIZE_HANDLE_LENGTH / 2,
    }
  }
  if (edge === 'right') {
    return {
      x: offsetX + geometry.width - half,
      y: offsetY + geometry.height / 2 - ITEM_RESIZE_HANDLE_LENGTH / 2,
    }
  }
  if (edge === 'top') {
    return {
      x: offsetX + geometry.width / 2 - ITEM_RESIZE_HANDLE_LENGTH / 2,
      y: offsetY - half,
    }
  }
  return {
    x: offsetX + geometry.width / 2 - ITEM_RESIZE_HANDLE_LENGTH / 2,
    y: offsetY + geometry.height - half,
  }
}

const constrainPan = (
  position: number,
  viewportSize: number,
  worldSize: number,
  zoom: number,
) => {
  const scaledWorldSize = worldSize * zoom
  if (scaledWorldSize <= viewportSize) {
    return (viewportSize - scaledWorldSize) / 2
  }
  return Math.min(0, Math.max(viewportSize - scaledWorldSize, position))
}

const centeredPan = (zoom: number) => ({
  x: constrainPan(
    (VIEW_W - FLOOR_PLAN_WIDTH * zoom) / 2,
    VIEW_W,
    FLOOR_PLAN_WIDTH,
    zoom,
  ),
  y: constrainPan(
    (VIEW_H - FLOOR_PLAN_HEIGHT * zoom) / 2,
    VIEW_H,
    FLOOR_PLAN_HEIGHT,
    zoom,
  ),
})

export default function FloorPlan({
  items,
  editable = false,
  selectedId,
  onSelect,
  onMove,
  onResizeItem,
  walls = [],
  onAddWall,
  onUpdateWall,
  onDeleteWall,
  onDropItem,
  draggedItemId = null,
  drawingWall = false,
  onDrawWallComplete,
  initialFitReady = true,
}: {
  items: FloorItem[]
  editable?: boolean
  selectedId?: number | null
  onSelect?: (id: number | null) => void
  onMove?: (id: number, x: number | null, y: number | null) => void
  onResizeItem?: (
    id: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void
  walls?: FloorWall[]
  onAddWall?: (wall: WallCoordinates) => Promise<FloorWall | null>
  onUpdateWall?: (wall: FloorWall) => void
  onDeleteWall?: (id: number) => void
  onDropItem?: (id: number, x: number, y: number) => void
  draggedItemId?: number | null
  drawingWall?: boolean
  onDrawWallComplete?: () => void
  initialFitReady?: boolean
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const panStartRef = useRef<{
    pointerX: number
    pointerY: number
    x: number
    y: number
  } | null>(null)
  const wallStartRef = useRef<{ x: number; y: number } | null>(null)
  const pinchStartRef = useRef<{
    distance: number
    zoom: number
    worldX: number
    worldY: number
  } | null>(null)
  const hasInitialFit = useRef(false)
  const initialView = useRef({ zoom: 1, pan: centeredPan(1) })
  const [width, setWidth] = useState(VIEW_W)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState(() => centeredPan(1))
  const [wallPreview, setWallPreview] = useState<WallCoordinates | null>(null)
  const [wallResizePreview, setWallResizePreview] =
    useState<FloorWall | null>(null)
  const [itemResizePreview, setItemResizePreview] =
    useState<ItemResizeGeometry | null>(null)
  const [dropPreview, setDropPreview] = useState<{
    id: number
    x: number
    y: number
  } | null>(null)
  const [selectedWallId, setSelectedWallId] = useState<number | null>(null)
  const [copiedWall, setCopiedWall] = useState<WallCoordinates | null>(null)

  useEffect(() => {
    setDropPreview((current) =>
      draggedItemId !== null && current?.id === draggedItemId
        ? current
        : null,
    )
  }, [draggedItemId])

  useEffect(() => {
    if (drawingWall) {
      setSelectedWallId(null)
      onSelect?.(null)
      return
    }

    wallStartRef.current = null
    setWallPreview(null)
  }, [drawingWall, onSelect])

  useEffect(() => {
    if (!itemResizePreview) return

    const item = items.find((current) => current.id === itemResizePreview.id)
    if (
      item &&
      item.x === itemResizePreview.x &&
      item.y === itemResizePreview.y &&
      item.width === itemResizePreview.width &&
      item.height === itemResizePreview.height
    ) {
      setItemResizePreview(null)
    }
  }, [items, itemResizePreview])

  function offsetWall(wall: WallCoordinates): WallCoordinates {
    const minX = Math.min(wall.x1, wall.x2)
    const maxX = Math.max(wall.x1, wall.x2)
    const minY = Math.min(wall.y1, wall.y2)
    const maxY = Math.max(wall.y1, wall.y2)
    const offsetX =
      maxX + GRID <= FLOOR_PLAN_WIDTH
        ? GRID
        : minX - GRID >= 0
          ? -GRID
          : 0
    const offsetY =
      maxY + GRID <= FLOOR_PLAN_HEIGHT
        ? GRID
        : minY - GRID >= 0
          ? -GRID
          : 0

    return {
      x1: wall.x1 + offsetX,
      y1: wall.y1 + offsetY,
      x2: wall.x2 + offsetX,
      y2: wall.y2 + offsetY,
    }
  }

  async function pasteCopiedWall() {
    if (!copiedWall || !onAddWall) return
    const pastedWall = offsetWall(copiedWall)
    const newWall = await onAddWall(pastedWall)
    if (!newWall) return
    setCopiedWall(pastedWall)
    setSelectedWallId(newWall.id)
    onSelect?.(null)
  }

  useEffect(() => {
    if (!editable) return

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target
      if (target instanceof HTMLElement) {
        const isTextEntry =
          target.isContentEditable ||
          target.closest('input, textarea, select, [contenteditable="true"]')
        const isOutsideFloorPlan =
          target !== document.body && !wrapRef.current?.contains(target)
        if (isTextEntry || isOutsideFloorPlan) return
      }

      const key = event.key.toLowerCase()
      const isShortcut = event.ctrlKey || event.metaKey

      if (isShortcut && key === 'c' && selectedWallId !== null) {
        const selectedWall = walls.find(
          (wall) => wall.id === selectedWallId,
        )
        if (selectedWall) {
          event.preventDefault()
          setCopiedWall({
            x1: selectedWall.x1,
            y1: selectedWall.y1,
            x2: selectedWall.x2,
            y2: selectedWall.y2,
          })
        }
        return
      }

      if (isShortcut && key === 'v' && copiedWall && onAddWall) {
        event.preventDefault()
        void pasteCopiedWall()
        return
      }

      if (key !== 'backspace' && key !== 'delete') return

      if (selectedWallId !== null && onDeleteWall) {
        event.preventDefault()
        onDeleteWall(selectedWallId)
        setSelectedWallId(null)
        return
      }

      const selectedItem = items.find(
        (item) =>
          item.id === selectedId && item.x !== null && item.y !== null,
      )
      if (selectedItem && onMove) {
        event.preventDefault()
        onMove(selectedItem.id, null, null)
        onSelect?.(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    editable,
    items,
    onDeleteWall,
    onAddWall,
    onMove,
    onSelect,
    selectedId,
    selectedWallId,
    walls,
    copiedWall,
  ])

  // Keep the viewport fixed while the larger coordinate space moves behind it.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    setWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!initialFitReady || hasInitialFit.current) return

    const bounds: { left: number; top: number; right: number; bottom: number }[] =
      []
    for (const item of items) {
      if (item.x === null || item.y === null) continue
      bounds.push({
        left: item.x,
        top: item.y,
        right: item.x + (item.width || ITEM_W),
        bottom: item.y + (item.height || ITEM_H),
      })
    }
    for (const wall of walls) {
      bounds.push({
        left: Math.min(wall.x1, wall.x2),
        top: Math.min(wall.y1, wall.y2),
        right: Math.max(wall.x1, wall.x2),
        bottom: Math.max(wall.y1, wall.y2),
      })
    }
    if (bounds.length === 0) return

    const left = Math.min(...bounds.map((bound) => bound.left))
    const top = Math.min(...bounds.map((bound) => bound.top))
    const right = Math.max(...bounds.map((bound) => bound.right))
    const bottom = Math.max(...bounds.map((bound) => bound.bottom))
    const padding = 40
    const fitZoom = Math.min(
      MAX_ZOOM,
      Math.max(
        MIN_ZOOM,
        Math.min(
          (VIEW_W - padding * 2) / Math.max(right - left, GRID),
          (VIEW_H - padding * 2) / Math.max(bottom - top, GRID),
        ),
      ),
    )
    const centerX = (left + right) / 2
    const centerY = (top + bottom) / 2
    const fitPan = {
      x: constrainPan(
        VIEW_W / 2 - centerX * fitZoom,
        VIEW_W,
        FLOOR_PLAN_WIDTH,
        fitZoom,
      ),
      y: constrainPan(
        VIEW_H / 2 - centerY * fitZoom,
        VIEW_H,
        FLOOR_PLAN_HEIGHT,
        fitZoom,
      ),
    }

    initialView.current = { zoom: fitZoom, pan: fitPan }
    setZoom(fitZoom)
    setPan(fitPan)
    hasInitialFit.current = true
  }, [initialFitReady, items, walls])

  const scale = width / VIEW_W
  const placed = items.filter((i) => i.x !== null && i.y !== null)
  const dropPreviewItem = items.find((item) => item.id === dropPreview?.id)
  const draggedItem = items.find((item) => item.id === draggedItemId)

  function getViewportPoint(clientX: number, clientY: number) {
    const element = wrapRef.current
    if (!element) return null

    const bounds = element.getBoundingClientRect()
    return {
      x: (clientX - bounds.left - element.clientLeft) / scale,
      y: (clientY - bounds.top - element.clientTop) / scale,
    }
  }

  function getWorldPoint(clientX: number, clientY: number) {
    const viewport = getViewportPoint(clientX, clientY)
    if (!viewport) return null

    return {
      x: Math.min(
        FLOOR_PLAN_WIDTH,
        Math.max(0, (viewport.x - pan.x) / zoom),
      ),
      y: Math.min(
        FLOOR_PLAN_HEIGHT,
        Math.max(0, (viewport.y - pan.y) / zoom),
      ),
    }
  }

  function getTouchCenter(touches: TouchList) {
    if (touches.length < 2) return null
    const first = touches[0]
    const second = touches[1]
    return {
      x: (first.clientX + second.clientX) / 2,
      y: (first.clientY + second.clientY) / 2,
      distance: Math.hypot(
        second.clientX - first.clientX,
        second.clientY - first.clientY,
      ),
    }
  }

  function startPinchZoom(touches: TouchList) {
    const center = getTouchCenter(touches)
    const viewport = center && getViewportPoint(center.x, center.y)
    if (!center || !viewport) return

    pinchStartRef.current = {
      distance: Math.max(center.distance, 1),
      zoom,
      worldX: (viewport.x - pan.x) / zoom,
      worldY: (viewport.y - pan.y) / zoom,
    }
    panStartRef.current = null
    const wasDrawingWall = wallStartRef.current !== null
    wallStartRef.current = null
    setWallPreview(null)
    if (wasDrawingWall) onDrawWallComplete?.()
  }

  function movePinchZoom(touches: TouchList) {
    const center = getTouchCenter(touches)
    if (!center) return
    if (!pinchStartRef.current) {
      startPinchZoom(touches)
      return
    }

    const viewport = getViewportPoint(center.x, center.y)
    if (!viewport) return

    const pinch = pinchStartRef.current
    const nextZoom = Math.min(
      MAX_ZOOM,
      Math.max(MIN_ZOOM, pinch.zoom * (center.distance / pinch.distance)),
    )
    setZoom(nextZoom)
    setPan({
      x: constrainPan(
        viewport.x - pinch.worldX * nextZoom,
        VIEW_W,
        FLOOR_PLAN_WIDTH,
        nextZoom,
      ),
      y: constrainPan(
        viewport.y - pinch.worldY * nextZoom,
        VIEW_H,
        FLOOR_PLAN_HEIGHT,
        nextZoom,
      ),
    })
  }

  function wallMoveBounds(wall: FloorWall) {
    return {
      minX: Math.max(-wall.x1, -wall.x2),
      maxX: Math.min(
        FLOOR_PLAN_WIDTH - wall.x1,
        FLOOR_PLAN_WIDTH - wall.x2,
      ),
      minY: Math.max(-wall.y1, -wall.y2),
      maxY: Math.min(
        FLOOR_PLAN_HEIGHT - wall.y1,
        FLOOR_PLAN_HEIGHT - wall.y2,
      ),
    }
  }

  function snapWallOffset(wall: FloorWall, x: number, y: number) {
    const bounds = wallMoveBounds(wall)
    return {
      x: snapOffset(x, bounds.minX, bounds.maxX),
      y: snapOffset(y, bounds.minY, bounds.maxY),
    }
  }

  function startPan(pointerX: number, pointerY: number) {
    panStartRef.current = { pointerX, pointerY, ...pan }
    setSelectedWallId(null)
    onSelect?.(null)
  }

  function startWall(clientX: number, clientY: number) {
    const point = getWorldPoint(clientX, clientY)
    if (!point) return

    const start = {
      x: snap(point.x, FLOOR_PLAN_WIDTH),
      y: snap(point.y, FLOOR_PLAN_HEIGHT),
    }
    wallStartRef.current = start
    setWallPreview({ x1: start.x, y1: start.y, x2: start.x, y2: start.y })
    setSelectedWallId(null)
    onSelect?.(null)
  }

  function moveWall(clientX: number, clientY: number) {
    const start = wallStartRef.current
    const point = getWorldPoint(clientX, clientY)
    if (!start || !point) return

    setWallPreview({
      x1: start.x,
      y1: start.y,
      x2: snap(point.x, FLOOR_PLAN_WIDTH),
      y2: snap(point.y, FLOOR_PLAN_HEIGHT),
    })
  }

  function finishWall(clientX: number, clientY: number) {
    const start = wallStartRef.current
    const point = getWorldPoint(clientX, clientY)
    if (start && point) {
      const end = {
        x: snap(point.x, FLOOR_PLAN_WIDTH),
        y: snap(point.y, FLOOR_PLAN_HEIGHT),
      }
      if (Math.hypot(end.x - start.x, end.y - start.y) >= GRID) {
        void onAddWall?.({
          x1: start.x,
          y1: start.y,
          x2: end.x,
          y2: end.y,
        })
      }
    }
    wallStartRef.current = null
    setWallPreview(null)
    if (start) onDrawWallComplete?.()
  }

  function movePan(pointerX: number, pointerY: number) {
    const start = panStartRef.current
    if (!start) return

    setPan({
      x: constrainPan(
        start.x + (pointerX - start.pointerX) / (scale * zoom),
        VIEW_W,
        FLOOR_PLAN_WIDTH,
        zoom,
      ),
      y: constrainPan(
        start.y + (pointerY - start.pointerY) / (scale * zoom),
        VIEW_H,
        FLOOR_PLAN_HEIGHT,
        zoom,
      ),
    })
  }

  function zoomAt(nextZoom: number, focusX: number, focusY: number) {
    const boundedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom))
    const worldX = (focusX - pan.x) / zoom
    const worldY = (focusY - pan.y) / zoom

    setZoom(boundedZoom)
    setPan({
      x: constrainPan(
        focusX - worldX * boundedZoom,
        VIEW_W,
        FLOOR_PLAN_WIDTH,
        boundedZoom,
      ),
      y: constrainPan(
        focusY - worldY * boundedZoom,
        VIEW_H,
        FLOOR_PLAN_HEIGHT,
        boundedZoom,
      ),
    })
  }

  function changeZoom(nextZoom: number) {
    zoomAt(nextZoom, VIEW_W / 2, VIEW_H / 2)
  }

  const gridLines = []
  for (let x = 0; x <= FLOOR_PLAN_WIDTH; x += GRID) {
    gridLines.push(
      <Line
        key={`v${x}`}
        points={[x, 0, x, FLOOR_PLAN_HEIGHT]}
        stroke="#e5e7eb"
        strokeWidth={1}
        listening={false}
      />
    )
  }
  for (let y = 0; y <= FLOOR_PLAN_HEIGHT; y += GRID) {
    gridLines.push(
      <Line
        key={`h${y}`}
        points={[0, y, FLOOR_PLAN_WIDTH, y]}
        stroke="#e5e7eb"
        strokeWidth={1}
        listening={false}
      />
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {editable && selectedWallId !== null && (
            <button
              type="button"
              onClick={() => {
                onDeleteWall?.(selectedWallId)
                setSelectedWallId(null)
              }}
              className="app-button rounded-lg px-3 py-2 text-sm"
            >
              Delete wall
            </button>
          )}
          <span className="text-xs text-gray-500">
            {FEET_PER_GRID} ft per grid square
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => changeZoom(zoom - 0.2)}
            className="app-button size-9 rounded-lg text-lg disabled:opacity-40"
          >
            −
          </button>
          <span className="min-w-12 text-center text-sm tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => changeZoom(zoom + 0.2)}
            className="app-button size-9 rounded-lg text-lg disabled:opacity-40"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(initialView.current.zoom)
              setPan(initialView.current.pan)
            }}
            className="app-button rounded-lg px-3 py-2 text-sm"
          >
            Reset
          </button>
        </div>
      </div>

      <div
        ref={wrapRef}
        role="group"
        aria-label="Floor plan grid"
        tabIndex={0}
        className="relative w-full touch-none cursor-grab overflow-hidden rounded-lg border active:cursor-grabbing"
        onMouseDown={(e) => e.currentTarget.focus()}
        onTouchStart={(e) => e.currentTarget.focus()}
        onDragOver={(e) => {
          if (
            !editable ||
            !onDropItem ||
            draggedItemId === null ||
            !draggedItem
          ) {
            return
          }
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'

          const point = getWorldPoint(e.clientX, e.clientY)
          if (!point) return
          const nextPreview = {
            id: draggedItemId,
            x: snap(
              point.x - draggedItem.width / 2,
              FLOOR_PLAN_WIDTH - draggedItem.width,
            ),
            y: snap(
              point.y - draggedItem.height / 2,
              FLOOR_PLAN_HEIGHT - draggedItem.height,
            ),
          }
          setDropPreview((current) =>
            current?.id === nextPreview.id &&
            current.x === nextPreview.x &&
            current.y === nextPreview.y
              ? current
              : nextPreview,
          )
        }}
        onDragLeave={(e) => {
          if (
            e.relatedTarget instanceof Node &&
            e.currentTarget.contains(e.relatedTarget)
          ) {
            return
          }
          setDropPreview(null)
        }}
        onDrop={(e) => {
          if (
            !editable ||
            !onDropItem ||
            draggedItemId === null ||
            !draggedItem
          ) {
            return
          }

          e.preventDefault()
          const point = getWorldPoint(e.clientX, e.clientY)
          if (!point) return

          onDropItem(
            draggedItemId,
            snap(
              point.x - draggedItem.width / 2,
              FLOOR_PLAN_WIDTH - draggedItem.width,
            ),
            snap(
              point.y - draggedItem.height / 2,
              FLOOR_PLAN_HEIGHT - draggedItem.height,
            ),
          )
          setDropPreview(null)
        }}
      >
        <Stage
          width={width}
          height={VIEW_H * scale}
          scaleX={scale}
          scaleY={scale}
          onWheel={(e) => {
            if (!e.evt.ctrlKey) return
            const point = getViewportPoint(e.evt.clientX, e.evt.clientY)
            if (!point) return

            e.evt.preventDefault()
            zoomAt(zoom * Math.exp(-e.evt.deltaY * 0.002), point.x, point.y)
          }}
          onMouseMove={(e) => {
            if (wallStartRef.current) {
              moveWall(e.evt.clientX, e.evt.clientY)
            } else {
              movePan(e.evt.clientX, e.evt.clientY)
            }
          }}
          onMouseUp={(e) => {
            if (wallStartRef.current) {
              finishWall(e.evt.clientX, e.evt.clientY)
            }
            panStartRef.current = null
          }}
          onMouseLeave={() => {
            panStartRef.current = null
            const wasDrawingWall = wallStartRef.current !== null
            wallStartRef.current = null
            setWallPreview(null)
            if (wasDrawingWall) onDrawWallComplete?.()
          }}
          onTouchMove={(e) => {
            const touches = e.evt.touches
            if (touches.length >= 2) {
              movePinchZoom(touches)
              return
            }
            const touch = touches[0]
            if (!touch) return
            if (wallStartRef.current) {
              moveWall(touch.clientX, touch.clientY)
            } else {
              movePan(touch.clientX, touch.clientY)
            }
          }}
          onTouchEnd={(e) => {
            if (pinchStartRef.current) {
              pinchStartRef.current = null
              wallStartRef.current = null
              setWallPreview(null)
              const remainingTouch = e.evt.touches[0]
              panStartRef.current = remainingTouch
                ? {
                    pointerX: remainingTouch.clientX,
                    pointerY: remainingTouch.clientY,
                    ...pan,
                  }
                : null
              return
            }
            const touch = e.evt.changedTouches[0]
            if (wallStartRef.current && touch) {
              finishWall(touch.clientX, touch.clientY)
            }
            const remainingTouch = e.evt.touches[0]
            panStartRef.current = remainingTouch
              ? {
                  pointerX: remainingTouch.clientX,
                  pointerY: remainingTouch.clientY,
                  ...pan,
                }
              : null
          }}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage()) onSelect?.(null)
          }}
          onTouchStart={(e) => {
            if (e.evt.touches.length >= 2) {
              e.target.getStage()?.stopDrag()
              if (!pinchStartRef.current) startPinchZoom(e.evt.touches)
              return
            }
            if (e.target === e.target.getStage()) onSelect?.(null)
          }}
        >
          <Layer>
            <Group x={pan.x} y={pan.y} scaleX={zoom} scaleY={zoom}>
              <Rect
                name="canvas-background"
                width={FLOOR_PLAN_WIDTH}
                height={FLOOR_PLAN_HEIGHT}
                fill="#ffffff"
                onMouseDown={(e) => {
                  if (editable && drawingWall) {
                    startWall(e.evt.clientX, e.evt.clientY)
                  } else {
                    startPan(e.evt.clientX, e.evt.clientY)
                  }
                }}
                onTouchStart={(e) => {
                  if (e.evt.touches.length !== 1) return
                  const touch = e.evt.touches[0]
                  if (!touch) return
                  if (editable && drawingWall) {
                    startWall(touch.clientX, touch.clientY)
                  } else {
                    startPan(touch.clientX, touch.clientY)
                  }
                }}
              />
              {gridLines}
              {placed.map((item) => {
                const c = COLORS[item.status] ?? { fill: '#e5e7eb', stroke: '#6b7280' }
                const selected = item.id === selectedId
                const originalWidth = item.width || ITEM_W
                const originalHeight = item.height || ITEM_H
                const itemWidth =
                  itemResizePreview?.id === item.id
                    ? itemResizePreview.width
                    : originalWidth
                const itemHeight =
                  itemResizePreview?.id === item.id
                    ? itemResizePreview.height
                    : originalHeight
                const itemX =
                  itemResizePreview?.id === item.id
                    ? itemResizePreview.x
                    : item.x!
                const itemY =
                  itemResizePreview?.id === item.id
                    ? itemResizePreview.y
                    : item.y!
                const itemOffsetX = itemX - item.x!
                const itemOffsetY = itemY - item.y!
                return (
                  <Group
                    key={item.id}
                    x={item.x!}
                    y={item.y!}
                    draggable={editable && !drawingWall}
                    listening={!drawingWall}
                    onClick={() => {
                      setSelectedWallId(null)
                      onSelect?.(item.id)
                    }}
                    onTap={() => {
                      setSelectedWallId(null)
                      onSelect?.(item.id)
                    }}
                    onDragMove={(e) => {
                      e.target.position({
                        x: snap(e.target.x(), FLOOR_PLAN_WIDTH - originalWidth),
                        y: snap(e.target.y(), FLOOR_PLAN_HEIGHT - originalHeight),
                      })
                    }}
                    onDragEnd={(e) => onMove?.(item.id, e.target.x(), e.target.y())}
                  >
                    <Rect
                      x={itemOffsetX}
                      y={itemOffsetY}
                      width={itemWidth}
                      height={itemHeight}
                      fill={c.fill}
                      stroke={selected ? '#2563eb' : c.stroke}
                      strokeWidth={selected ? 3 : 1.5}
                      cornerRadius={6}
                    />
                    <Text
                      x={itemOffsetX}
                      y={itemOffsetY}
                      text={item.displayName ?? item.name}
                      width={itemWidth}
                      height={itemHeight}
                      align="center"
                      verticalAlign="middle"
                      fontSize={12}
                      fill="#111827"
                      padding={4}
                    />
                    {editable &&
                      !drawingWall &&
                      selected &&
                      onResizeItem && (
                        (['top', 'right', 'bottom', 'left', 'corner'] as const).map(
                          (edge) => {
                            const vertical = edge === 'left' || edge === 'right'
                            const corner = edge === 'corner'
                            const handlePosition = resizeHandlePosition(
                              edge,
                              {
                                id: item.id,
                                x: itemX,
                                y: itemY,
                                width: itemWidth,
                                height: itemHeight,
                              },
                              item,
                            )
                            const cursor = corner
                              ? 'nwse-resize'
                              : vertical
                                ? 'ew-resize'
                                : 'ns-resize'

                            return (
                              <Rect
                                key={`${edge}-${item.x}-${item.y}-${item.width}-${item.height}`}
                                {...handlePosition}
                                width={
                                  corner
                                    ? ITEM_RESIZE_CORNER_SIZE
                                    : vertical
                                      ? ITEM_RESIZE_HANDLE_THICKNESS
                                      : ITEM_RESIZE_HANDLE_LENGTH
                                }
                                height={
                                  corner
                                    ? ITEM_RESIZE_CORNER_SIZE
                                    : vertical
                                      ? ITEM_RESIZE_HANDLE_LENGTH
                                      : ITEM_RESIZE_HANDLE_THICKNESS
                                }
                                fill="#35a894"
                                stroke="white"
                                strokeWidth={1.5}
                                cornerRadius={3}
                                hitStrokeWidth={8}
                                draggable
                                onMouseEnter={() =>
                                  wrapRef.current?.style.setProperty(
                                    'cursor',
                                    cursor,
                                  )
                                }
                                onMouseLeave={() =>
                                  wrapRef.current?.style.removeProperty(
                                    'cursor',
                                  )
                                }
                                onDragStart={(e) => {
                                  e.cancelBubble = true
                                  wrapRef.current?.style.setProperty(
                                    'cursor',
                                    cursor,
                                  )
                                }}
                                onDragMove={(e) => {
                                  e.cancelBubble = true
                                  const nextGeometry = resizeItemFromHandle(
                                    item,
                                    edge,
                                    e.target.x(),
                                    e.target.y(),
                                  )
                                  e.target.position(
                                    resizeHandlePosition(
                                      edge,
                                      nextGeometry,
                                      item,
                                    ),
                                  )
                                  setItemResizePreview(nextGeometry)
                                }}
                                onDragEnd={(e) => {
                                  e.cancelBubble = true
                                  const nextGeometry = resizeItemFromHandle(
                                    item,
                                    edge,
                                    e.target.x(),
                                    e.target.y(),
                                  )
                                  setItemResizePreview(nextGeometry)
                                  e.target.position(
                                    resizeHandlePosition(
                                      edge,
                                      nextGeometry,
                                      item,
                                    ),
                                  )
                                  wrapRef.current?.style.setProperty(
                                    'cursor',
                                    cursor,
                                  )
                                  if (
                                    nextGeometry.x !== item.x ||
                                    nextGeometry.y !== item.y ||
                                    nextGeometry.width !== originalWidth ||
                                    nextGeometry.height !== originalHeight
                                  ) {
                                    onResizeItem(
                                      item.id,
                                      nextGeometry.x,
                                      nextGeometry.y,
                                      nextGeometry.width,
                                      nextGeometry.height,
                                    )
                                  }
                                }}
                              />
                            )
                          },
                        )
                      )}
                  </Group>
                )
              })}
              {walls.map((wall) => (
                <Group
                  key={wall.id}
                  draggable={editable && !drawingWall}
                  onDragStart={() => {
                    setSelectedWallId(wall.id)
                    onSelect?.(null)
                  }}
                  onDragMove={(e) => {
                    e.target.position(
                      snapWallOffset(wall, e.target.x(), e.target.y()),
                    )
                  }}
                  onDragEnd={(e) => {
                    const offset = snapWallOffset(
                      wall,
                      e.target.x(),
                      e.target.y(),
                    )
                    e.target.position({ x: 0, y: 0 })
                    onUpdateWall?.({
                      ...wall,
                      x1: wall.x1 + offset.x,
                      y1: wall.y1 + offset.y,
                      x2: wall.x2 + offset.x,
                      y2: wall.y2 + offset.y,
                    })
                  }}
                >
                  <Line
                    points={[wall.x1, wall.y1, wall.x2, wall.y2]}
                    stroke={wall.id === selectedWallId ? '#904792' : '#1f2937'}
                    strokeWidth={wall.id === selectedWallId ? 4 : 2.5}
                    lineCap="round"
                    hitStrokeWidth={20}
                    listening={editable && !drawingWall}
                    onClick={() => {
                      if (editable && !drawingWall) {
                        setSelectedWallId(wall.id)
                        onSelect?.(null)
                      }
                    }}
                    onTap={() => {
                      if (editable && !drawingWall) {
                        setSelectedWallId(wall.id)
                        onSelect?.(null)
                      }
                    }}
                  />
                  {wallResizePreview?.id === wall.id && (
                    <Line
                      points={[
                        wallResizePreview.x1,
                        wallResizePreview.y1,
                        wallResizePreview.x2,
                        wallResizePreview.y2,
                      ]}
                      stroke="#35a894"
                      strokeWidth={4}
                      listening={false}
                    />
                  )}
                  {editable &&
                    !drawingWall &&
                    selectedWallId === wall.id &&
                    ([['x1', 'y1'], ['x2', 'y2']] as const).map(
                      ([xKey, yKey]) => (
                        <Circle
                          key={xKey}
                          x={wall[xKey]}
                          y={wall[yKey]}
                          radius={5}
                          fill="white"
                          stroke="#904792"
                          strokeWidth={2}
                          hitStrokeWidth={8}
                          draggable
                          onDragStart={(e) => {
                            e.cancelBubble = true
                          }}
                          onDragMove={(e) => {
                            e.cancelBubble = true
                            const x = snap(e.target.x(), FLOOR_PLAN_WIDTH)
                            const y = snap(e.target.y(), FLOOR_PLAN_HEIGHT)
                            e.target.position({ x, y })
                            const nextWall = {
                              ...wall,
                              [xKey]: x,
                              [yKey]: y,
                            }
                            setWallResizePreview(
                              Math.hypot(
                                nextWall.x2 - nextWall.x1,
                                nextWall.y2 - nextWall.y1,
                              ) >= GRID
                                ? nextWall
                                : null,
                            )
                          }}
                          onDragEnd={(e) => {
                            e.cancelBubble = true
                            const x = snap(e.target.x(), FLOOR_PLAN_WIDTH)
                            const y = snap(e.target.y(), FLOOR_PLAN_HEIGHT)
                            setWallResizePreview(null)
                            e.target.position({
                              x: wall[xKey],
                              y: wall[yKey],
                            })
                            const nextWall = {
                              ...wall,
                              [xKey]: x,
                              [yKey]: y,
                            }
                            if (
                              Math.hypot(
                                nextWall.x2 - nextWall.x1,
                                nextWall.y2 - nextWall.y1,
                              ) >= GRID
                            ) {
                              onUpdateWall?.(nextWall)
                            }
                          }}
                        />
                      ),
                    )}
                </Group>
              ))}
              {wallPreview && (
                <Line
                  points={[
                    wallPreview.x1,
                    wallPreview.y1,
                    wallPreview.x2,
                    wallPreview.y2,
                  ]}
                  stroke="#904792"
                  strokeWidth={2.5}
                  dash={[12, 8]}
                  listening={false}
                />
              )}
              {dropPreview && dropPreviewItem && (
                <Group
                  x={dropPreview.x}
                  y={dropPreview.y}
                  opacity={0.65}
                  listening={false}
                >
                  <Rect
                    width={dropPreviewItem.width || ITEM_W}
                    height={dropPreviewItem.height || ITEM_H}
                    fill={
                      COLORS[dropPreviewItem.status]?.fill ?? '#e5e7eb'
                    }
                    stroke="#35a894"
                    strokeWidth={2}
                    dash={[8, 6]}
                    cornerRadius={6}
                  />
                  <Text
                    text={dropPreviewItem.displayName ?? dropPreviewItem.name}
                    width={dropPreviewItem.width || ITEM_W}
                    height={dropPreviewItem.height || ITEM_H}
                    align="center"
                    verticalAlign="middle"
                    fontSize={12}
                    fill="#111827"
                    padding={4}
                  />
                </Group>
              )}
            </Group>
          </Layer>
        </Stage>
        <div
          role="img"
          aria-label={`${SCALE_BAR_FEET} foot scale bar; each grid square represents ${FEET_PER_GRID} feet`}
          className="pointer-events-none absolute bottom-3 left-3 rounded-lg border bg-white/90 px-3 py-2 text-xs text-gray-900 shadow"
        >
          <div className="flex items-center gap-2">
            <span
              className="block h-0.5 bg-gray-900"
              style={{ width: SCALE_BAR_UNITS * scale * zoom }}
            />
            <span className="font-medium">{SCALE_BAR_FEET} ft</span>
          </div>
        </div>
      </div>
    </div>
  )
}