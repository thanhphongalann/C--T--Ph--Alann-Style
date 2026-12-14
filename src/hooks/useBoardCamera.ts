import { useCallback, useEffect, useRef, useState } from 'react';
import { BOARD_TILES } from '@shared/boardData';

export interface CameraState {
  panX: number;
  panY: number;
  zoom: number;
  tilt: number; // rotateX degrees (0 = top-down 2D, 50 = isometric 3D)
  yaw: number; // rotateZ degrees (38 = diamond isometric facing STT #1)
}

export interface UseBoardCameraOptions {
  virtualLandscape?: boolean;
}

const BOARD_PIXEL_SIZE = 912; // 96 + 9*80 + 96
const MIN_ZOOM = 0.34;
const MAX_ZOOM = 1.85;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getTileLocalCenter(tileIndex: number): { x: number; y: number } {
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

export function useBoardCamera(
  containerRef: React.RefObject<HTMLDivElement | null>,
  options?: UseBoardCameraOptions,
) {
  const virtualLandscape = Boolean(options?.virtualLandscape);
  const virtualLandscapeRef = useRef(virtualLandscape);
  virtualLandscapeRef.current = virtualLandscape;

  const [camera, setCamera] = useState<CameraState>({
    panX: 0,
    panY: 0,
    zoom: 0.65,
    tilt: 50,
    yaw: 38,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    startPanX: number;
    startPanY: number;
    startZoom: number;
    startX: number;
    startY: number;
    startDist: number;
    moved: boolean;
  } | null>(null);
  const wasDragRef = useRef(false);

  const computeFitZoom = useCallback(
    (tiltDeg: number, yawDeg: number) => {
      const el = containerRef.current;
      if (!el) return 0.62;
      // clientWidth/clientHeight remain accurate even inside a 90deg CSS-rotated virtual landscape container!
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      const isMobileLandscape = w > h && h <= 540;
      const isPortraitPhone = w < 768 && h >= w;

      const radYaw = (yawDeg * Math.PI) / 180;
      const radTilt = (tiltDeg * Math.PI) / 180;
      const projectedW =
        BOARD_PIXEL_SIZE * (Math.abs(Math.cos(radYaw)) + Math.abs(Math.sin(radYaw)));
      const projectedH =
        BOARD_PIXEL_SIZE *
        (Math.abs(Math.sin(radYaw)) + Math.abs(Math.cos(radYaw))) *
        Math.max(0.45, Math.cos(radTilt));

      const padX = isMobileLandscape ? 22 : isPortraitPhone ? 12 : 56;
      const padY = isMobileLandscape ? 14 : isPortraitPhone ? 24 : 64;
      const scaleX = Math.max(0.2, (w - padX) / projectedW);
      const scaleY = Math.max(0.2, (h - padY) / projectedH);
      const base = Math.min(scaleX, scaleY);

      if (isMobileLandscape) {
        // Fill widescreen mobile cleanly so every province name & price is large & readable!
        return clamp(base * 1.18, 0.48, 1.25);
      }
      if (isPortraitPhone) {
        // Never shrink tiles into unreadable dust on portrait phones — allow crisp zoomed framing + 1-finger pan
        return clamp(Math.max(base * 1.24, 0.45), 0.44, 1.2);
      }
      return clamp(base * 0.96, MIN_ZOOM, 1.2);
    },
    [containerRef],
  );

  // Fit board automatically on mount, resize, orientation change, or virtual-landscape toggle
  useEffect(() => {
    const el = containerRef.current;
    const fit = () => {
      setCamera((prev) => ({
        ...prev,
        panX: 0,
        panY: 0,
        zoom: computeFitZoom(prev.tilt, prev.yaw),
      }));
    };
    const raf = requestAnimationFrame(fit);
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);

    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(fit);
      ro.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
      ro?.disconnect();
    };
  }, [computeFitZoom, containerRef, virtualLandscape]);

  const resetView = useCallback(
    (preset: 'iso' | 'top' = 'iso') => {
      const tilt = preset === 'iso' ? 50 : 0;
      const yaw = preset === 'iso' ? 38 : 0;
      setCamera({
        panX: 0,
        panY: 0,
        zoom: computeFitZoom(tilt, yaw),
        tilt,
        yaw,
      });
    },
    [computeFitZoom],
  );

  const toggle2D3D = useCallback(() => {
    setCamera((prev) => {
      const toTop = prev.tilt > 15;
      const tilt = toTop ? 0 : 50;
      const yaw = toTop ? 0 : 38;
      return {
        ...prev,
        panX: 0,
        panY: 0,
        tilt,
        yaw,
        zoom: computeFitZoom(tilt, yaw),
      };
    });
  }, [computeFitZoom]);

  const rotateBy = useCallback((deltaDeg: number) => {
    setCamera((prev) => ({
      ...prev,
      yaw: prev.yaw + deltaDeg,
    }));
  }, []);

  const zoomBy = useCallback((factor: number) => {
    setCamera((prev) => ({
      ...prev,
      zoom: clamp(prev.zoom * factor, MIN_ZOOM, MAX_ZOOM),
    }));
  }, []);

  const focusTile = useCallback(
    (tileIndex: number) => {
      const local = getTileLocalCenter(tileIndex);
      const el = containerRef.current;
      const w = el?.clientWidth ?? window.innerWidth;
      const h = el?.clientHeight ?? window.innerHeight;
      const isCompact = h <= 540 || w < 768;

      setCamera((prev) => {
        const radYaw = (prev.yaw * Math.PI) / 180;
        const radTilt = (prev.tilt * Math.PI) / 180;
        const rx = local.x * Math.cos(radYaw) - local.y * Math.sin(radYaw);
        const ry =
          (local.x * Math.sin(radYaw) + local.y * Math.cos(radYaw)) *
          Math.cos(radTilt);
        const targetZoom = Math.max(prev.zoom, isCompact ? 0.76 : 0.74);
        const maxPan = 440 * targetZoom;
        return {
          ...prev,
          zoom: clamp(targetZoom, MIN_ZOOM, MAX_ZOOM),
          panX: clamp(-rx * targetZoom * 0.65, -maxPan, maxPan),
          panY: clamp(-ry * targetZoom * 0.65, -maxPan, maxPan),
        };
      });
    },
    [containerRef],
  );

  const mapDelta = (screenDx: number, screenDy: number) => {
    // When container is CSS-rotated +90deg clockwise (virtual landscape), map screen drag axes -> local axes
    if (virtualLandscapeRef.current) {
      return { dx: screenDy, dy: -screenDx };
    }
    return { dx: screenDx, dy: screenDy };
  };

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button === 2) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      wasDragRef.current = false;

      const pts = Array.from(pointersRef.current.values());
      if (pts.length === 1) {
        gestureRef.current = {
          startPanX: camera.panX,
          startPanY: camera.panY,
          startZoom: camera.zoom,
          startX: pts[0].x,
          startY: pts[0].y,
          startDist: 0,
          moved: false,
        };
      } else if (pts.length === 2) {
        try {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore if pointer already ended
        }
        const dx = pts[0].x - pts[1].x;
        const dy = pts[0].y - pts[1].y;
        gestureRef.current = {
          startPanX: camera.panX,
          startPanY: camera.panY,
          startZoom: camera.zoom,
          startX: (pts[0].x + pts[1].x) / 2,
          startY: (pts[0].y + pts[1].y) / 2,
          startDist: Math.hypot(dx, dy) || 1,
          moved: true,
        };
        setIsDragging(true);
      }
    },
    [camera.panX, camera.panY, camera.zoom],
  );

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gestureRef.current;
    if (!g) return;

    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 1) {
      const rawDx = pts[0].x - g.startX;
      const rawDy = pts[0].y - g.startY;
      if (!g.moved && Math.hypot(rawDx, rawDy) > 8) {
        g.moved = true;
        wasDragRef.current = true;
        setIsDragging(true);
        try {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (g.moved) {
        const { dx, dy } = mapDelta(rawDx, rawDy);
        const maxPan = 560 * g.startZoom + 140;
        setCamera((prev) => ({
          ...prev,
          panX: clamp(g.startPanX + dx, -maxPan, maxPan),
          panY: clamp(g.startPanY + dy, -maxPan, maxPan),
        }));
      }
    } else if (pts.length >= 2) {
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const nextZoom = clamp(
        g.startZoom * (dist / (g.startDist || 1)),
        MIN_ZOOM,
        MAX_ZOOM,
      );
      const { dx, dy } = mapDelta(cx - g.startX, cy - g.startY);
      const maxPan = 560 * nextZoom + 140;
      wasDragRef.current = true;
      setCamera((prev) => ({
        ...prev,
        zoom: nextZoom,
        panX: clamp(g.startPanX + dx, -maxPan, maxPan),
        panY: clamp(g.startPanY + dy, -maxPan, maxPan),
      }));
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      setIsDragging(false);
    } else if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      setCamera((prev) => {
        gestureRef.current = {
          startPanX: prev.panX,
          startPanY: prev.panY,
          startZoom: prev.zoom,
          startX: remaining.x,
          startY: remaining.y,
          startDist: 0,
          moved: true,
        };
        return prev;
      });
    }
  }, []);

  // Attach non-passive wheel listener for smooth desktop zoom without page scroll warnings
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      setCamera((prev) => ({
        ...prev,
        zoom: clamp(prev.zoom * factor, MIN_ZOOM, MAX_ZOOM),
      }));
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [containerRef]);

  return {
    camera,
    isDragging,
    autoFollow,
    setAutoFollow,
    wasDragRef,
    resetView,
    toggle2D3D,
    rotateBy,
    zoomBy,
    focusTile,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
