import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';

interface SwipeButtonProps {
  onConfirm: () => void;
  label?: string;
}

const SwipeButton: React.FC<SwipeButtonProps> = ({ onConfirm, label = 'Deslizar para confirmar' }) => {
  const [dragWidth, setDragWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);

  const handleStart = (clientX: number) => {
    isDragging.current = true;
    startX.current = clientX;
  };

  const handleMove = (clientX: number) => {
    if (!isDragging.current || !containerRef.current) return;
    const containerWidth = containerRef.current.offsetWidth;
    const maxDrag = containerWidth - 56; // button width
    const diff = clientX - startX.current;
    
    const newWidth = Math.min(Math.max(0, diff), maxDrag);
    setDragWidth(newWidth);

    if (newWidth >= maxDrag) {
      isDragging.current = false;
      onConfirm();
    }
  };

  const handleEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    setDragWidth(0);
  };

  // Mouse Events
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX);
  const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
  const onMouseUp = () => handleEnd();

  // Touch Events
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX);
  const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX);
  const onTouchEnd = () => handleEnd();

  useEffect(() => {
    if (isDragging.current) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging.current]); // Re-bind if drag state changes (though ref handles it)

  return (
    <div 
      ref={containerRef}
      className="relative h-14 bg-slate-900 rounded-full overflow-hidden select-none cursor-pointer shadow-lg"
    >
      <div className="absolute inset-0 flex items-center justify-center text-white font-medium text-sm z-0 pointer-events-none">
        <span className="opacity-50 animate-pulse">{label}</span>
      </div>
      
      <div 
        className="absolute top-1 bottom-1 left-1 w-12 bg-[#4c8479] rounded-full flex items-center justify-center z-10 cursor-grab active:cursor-grabbing shadow-md transition-transform duration-75"
        style={{ transform: `translateX(${dragWidth}px)` }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
        <ChevronRight className="text-white" />
      </div>
    </div>
  );
};

export default SwipeButton;
