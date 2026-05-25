import { useCallback, useEffect, useRef, useState } from 'react';

interface UseDragResizeOptions {
  axis: 'horizontal' | 'vertical';
  min: number;
  max: number;
  defaultSize: number;
  storageKey?: string;
  onResize?: (size: number) => void;
}

function safeGetItem(key: string): number | null {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? Number(v) : null;
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable or quota exceeded
  }
}

export function useDragResize({ axis, min, max, defaultSize, storageKey, onResize }: UseDragResizeOptions) {
  const stored = storageKey ? safeGetItem(storageKey) : null;
  const [size, setSize] = useState(
    stored !== null && isFinite(stored) ? Math.min(max, Math.max(min, stored)) : defaultSize,
  );
  const dragging = useRef(false);
  const startPos = useRef(0);
  const startSize = useRef(0);
  const sizeRef = useRef(size);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragging.current = true;
    startPos.current = axis === 'horizontal' ? e.clientX : e.clientY;
    startSize.current = size;
    document.body.style.cursor = axis === 'horizontal' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
  }, [axis, size]);

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!dragging.current) return;
      const delta = (axis === 'horizontal' ? e.clientX : e.clientY) - startPos.current;
      const newSize = Math.min(max, Math.max(min, startSize.current + delta));
      setSize(newSize);
    }

    function handleMouseUp() {
      if (!dragging.current) return;
      dragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      // Persist final size on drag end (not every frame)
      if (storageKey) {
        safeSetItem(storageKey, String(sizeRef.current));
      }
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [axis, min, max, storageKey]);

  // Keep sizeRef in sync with current size
  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  // Only write to localStorage when size changes NOT during dragging
  // (drag-end persistence happens in handleMouseUp)
  useEffect(() => {
    if (storageKey && !dragging.current) {
      safeSetItem(storageKey, String(size));
    }
  }, [size, storageKey]);

  useEffect(() => {
    if (onResize) onResize(size);
  }, [size, onResize]);

  return { size, onMouseDown: handleMouseDown };
}
