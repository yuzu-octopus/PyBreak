import { useCallback, useEffect, useRef, useState } from 'react';

interface UseDragResizeOptions {
  axis: 'horizontal' | 'vertical';
  min: number;
  max: number;
  defaultSize: number;
  storageKey?: string;
  onResize?: (size: number) => void;
}

export function useDragResize({ axis, min, max, defaultSize, storageKey, onResize }: UseDragResizeOptions) {
  const stored = storageKey ? Number(localStorage.getItem(storageKey)) : NaN;
  const [size, setSize] = useState(isFinite(stored) ? Math.min(max, Math.max(min, stored)) : defaultSize);
  const dragging = useRef(false);
  const startPos = useRef(0);
  const startSize = useRef(0);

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
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [axis, min, max]);

  useEffect(() => {
    if (storageKey) localStorage.setItem(storageKey, String(size));
  }, [size, storageKey]);

  useEffect(() => {
    if (onResize) onResize(size);
  }, [size, onResize]);

  return { size, onMouseDown: handleMouseDown };
}
