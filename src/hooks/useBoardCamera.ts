import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BOARD_TILES } from '@shared/boardData';

export interface CameraState {
  panX: number;
  panY: number;
  zoom: number;
  tilt: number;
  yaw: number;
}

const BOARD_PIXEL_SIZE = 912; // 96 + 9*80 + 96
export const PERSPECTIVE = 4500;
const MIN_ZOOM = 0.12;
const MAX_ZOOM = 1.85;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getTileLocalCenter(tileIndex: number): { x: number; y: number } {
  const tile = BOARD_TILES[tileIndex];
  if (!tile) return { x: 0, y: 0 };
  const cellCenter = (idx: number) => {
    if (idx === 0) return 48;
    if (idx === 10) return 96 + 9 * 80 + 48;
    return 96 + (idx - 1) * 80 + 40;
  };
  const cx = cellCenter(tile.grid.col) - BOARD_PIXEL_SIZE / 2;
  const cy = cellCenter(tile.grid.row) - BOARD_PIXEL_SIZE / 2;
  return { x: cx, y: cy };
}

function paintCamera(el: HTMLElement | null, camera: CameraState) {
  const style = el?.style;
  style?.setProperty('--cam-x', camera.panX + 'px');
  style?.setProperty('--cam-y', camera.panY + 'px');
  style?.setProperty('--cam-zoom', String(camera.zoom));
}

interface Point { x: number; y: number }
interface Gesture extends Point {
  distance: number;
  camera: CameraState;
}

// Short and narrow viewports need a separate, scrollable route.
function hasRoomForLabels(viewport: HTMLElement | null) {
  const area = viewport?.parentElement;
  return !!area && area.clientWidth >= 760 && area.clientHeight >= 460 &&
    area.clientWidth > area.clientHeight * .96;
}

export function useBoardCamera(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [camera, setCamera] = useState<CameraState>({
    panX: 0, panY: 0, zoom: 0.65, tilt: 50, yaw: 45,
  });
  const [size, setSize] = useState({ width: 0, height: 0, full: false });
  const [isDragging, setIsDragging] = useState(false);
  const [autoFollow, setAutoFollow] = useState(false);
  const wasDragRef = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const origin = useRef({ x: 0, y: 0 });
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef(0);
  const latest = useRef(camera);
  const manual = useRef(false);
  const minZoom = useRef(MIN_ZOOM);

  const baseYaw = useCallback(() => {
    const el = containerRef.current;
    const area = el?.parentElement;
    return area && !hasRoomForLabels(el) && area.clientHeight >= area.clientWidth * .83 ? 0 : 45;
  }, [containerRef]);

  // The square orientation gives each portrait tile 41% more width.
  // Reserve space above the far edge for a standing character at the top of a hop.
  const overview = useCallback((yaw: number, flat = false): CameraState => {
    const el = containerRef.current;
    const width = el?.clientWidth ?? 0;
    const height = el?.clientHeight ?? 0;
    const full = hasRoomForLabels(el);
    const square = yaw % 90 === 0;
    const margin = full ? clamp(width * .16, 130, 175) : 6;
    const available = Math.max(1, width - margin * 2);
    const span = BOARD_PIXEL_SIZE * (square ? 1 : Math.SQRT2);
    const tilt = flat ? 0 : square ? 23 * Math.PI / 180
      : full ? Math.acos(clamp((height - 32) / available, .52, .73))
      : 55 * Math.PI / 180;
    const headroom = square ? 120 : 98;
    const zoom = clamp(Math.min(available / (span + (square ? 24 : 0)),
      (height - 8) / (span * Math.cos(tilt) + headroom),
      square ? (height - 75) / (span * Math.cos(tilt)) : Infinity), MIN_ZOOM, 1.25);
    const half = zoom * span / 2;
    const clearance = square ? Math.max(zoom * 45, 63 - height / 2 + half * Math.cos(tilt)) : zoom * 28;
    const panY = square ? clearance
      : clearance - half * Math.cos(tilt) * half * Math.sin(tilt) / PERSPECTIVE;
    return { panX: 0, panY, zoom, yaw, tilt: tilt * 180 / Math.PI };
  }, [containerRef]);

  const commit = useCallback((next: CameraState) => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    latest.current = next;
    // A pinch can end at the original zoom. Restore imperatively changed CSS
    // even if React sees no change from the previous committed values.
    paintCamera(containerRef.current, next);
    setCamera(next);
  }, [containerRef]);

  const resetView = useCallback((yaw = baseYaw()) => {
    manual.current = false;
    setAutoFollow(false);
    const home = overview(yaw);
    minZoom.current = home.zoom;
    commit(home);
  }, [baseYaw, overview, commit]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const fit = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (!width || !height) return;
      setSize({ width, height, full: hasRoomForLabels(el) });
      pointers.current.clear();
      gesture.current = null;
      setIsDragging(false);
      manual.current = false;
      setAutoFollow(false);
      const turns = Math.floor(latest.current.yaw / 90);
      const home = overview(baseYaw() + turns * 90, latest.current.tilt === 0);
      minZoom.current = home.zoom;
      commit(home);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    if (el.parentElement) observer.observe(el.parentElement);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [baseYaw, commit, containerRef, overview]);

  const rotateBy = (delta: 90 | -90) => {
    setAutoFollow(false);
    manual.current = false;
    commit(overview(latest.current.yaw + delta, latest.current.tilt === 0));
  };
  const toggle2D3D = useCallback(() => {
    const prev = latest.current;
    const next = overview(prev.yaw, prev.tilt !== 0);
    minZoom.current = next.zoom;
    setAutoFollow(false);
    manual.current = false;
    commit(next);
  }, [commit, overview]);
  const zoomBy = useCallback((factor: number) => {
    setAutoFollow(false);
    const prev = latest.current;
    const home = overview(prev.yaw, prev.tilt === 0);
    const zoom = Math.min(MAX_ZOOM, prev.zoom * factor);
    manual.current = zoom > home.zoom;
    commit(manual.current ? { ...prev, zoom, panX: prev.panX * zoom / prev.zoom, panY: prev.panY * zoom / prev.zoom } : home);
  }, [commit, overview]);

  const focusTile = useCallback((index: number) => {
    if (pointers.current.size) return;
    const local = getTileLocalCenter(index);
    const prev = latest.current;
    const yaw = prev.yaw * Math.PI / 180;
    const x = local.x * Math.cos(yaw) - local.y * Math.sin(yaw);
    const y = local.x * Math.sin(yaw) + local.y * Math.cos(yaw);
    const zoom = Math.max(prev.zoom, minZoom.current * 1.4, 0.8);
    manual.current = true;
    commit({ ...prev, zoom, panX: -x * zoom, panY: -y * zoom * Math.cos(prev.tilt * Math.PI / 180) });
  }, [commit]);

  const readGesture = (): Gesture => {
    const [a, b = a] = pointers.current.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
      distance: Math.hypot(a.x - b.x, a.y - b.y), camera: latest.current };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || pointers.current.size >= 2) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    origin.current = center;
    pointers.current.set(e.pointerId, { x: e.clientX - center.x, y: e.clientY - center.y });
    gesture.current = readGesture();
    wasDragRef.current = pointers.current.size === 2;
    if (wasDragRef.current) {
      setAutoFollow(false);
      setIsDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = gesture.current;
    if (!start || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX - origin.current.x, y: e.clientY - origin.current.y });
    const point = readGesture();
    if (!wasDragRef.current && Math.hypot(point.x - start.x, point.y - start.y) < 8) return;
    // A single swipe cannot move the whole board while it already fits.
    if (!manual.current && !start.distance) {
      wasDragRef.current = true;
      return;
    }
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    if (!wasDragRef.current) {
      wasDragRef.current = true;
      setIsDragging(true);
      setAutoFollow(false);
    }
    manual.current = true;
    const prev = start.camera;
    const zoom = start.distance ? clamp(prev.zoom * point.distance / start.distance, minZoom.current, MAX_ZOOM) : prev.zoom;
    const limit = BOARD_PIXEL_SIZE * zoom * 0.64;
    const vertical = limit * Math.cos(prev.tilt * Math.PI / 180);
    latest.current = {
      ...prev, zoom,
      panX: clamp(point.x - (start.x - prev.panX) * zoom / prev.zoom, -limit, limit),
      panY: clamp(point.y - (start.y - prev.panY) * zoom / prev.zoom, -vertical, vertical),
    };
    // Only update the transform during a drag, keeping the 40 tile trees intact.
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      paintCamera(containerRef.current, latest.current);
    });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    gesture.current = pointers.current.size ? readGesture() : null;
    if (!gesture.current && wasDragRef.current) {
      const home = overview(latest.current.yaw, latest.current.tilt === 0);
      manual.current = latest.current.zoom > home.zoom;
      commit(manual.current ? latest.current : home);
      setIsDragging(false);
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.1 : 1 / 1.1);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [containerRef, zoomBy]);

  return {
    camera, size, isDragging, autoFollow, setAutoFollow, wasDragRef,
    resetView, toggle2D3D, rotateBy, zoomBy, focusTile,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp,
      onPointerLeave: onPointerUp },
  };
}
