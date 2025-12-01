import React, { useRef, useEffect, useState } from 'react';

/**
 * Playhead - ползунок на timeline (как в Premiere Pro)
 * Можно перетаскивать для scrubbing
 */
export function Playhead({ 
  timelinePosition, 
  zoom, 
  onSeek,
  containerRef 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, time: 0 });

  // КРИТИЧЕСКИЙ ФИКС: Добавляем offset для track headers (192px = 48px * 4 или w-48)
  const TRACK_HEADER_WIDTH = 192; // w-48 в пикселях
  const leftPx = TRACK_HEADER_WIDTH + (timelinePosition * zoom * 50);

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      time: timelinePosition
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaTime = deltaX / (zoom * 50);
      const newTime = Math.max(0, dragStartRef.current.time + deltaTime);
      
      onSeek(newTime);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, zoom, onSeek]);

  return (
    <>
      {/* Вертикальная линия - начинается после headers */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none z-20"
        style={{ left: `${leftPx}px` }}
      />
      
      {/* Треугольник сверху (handle) */}
      <div
        className={`absolute top-0 w-4 h-4 cursor-ew-resize z-30 ${
          isDragging ? 'scale-125' : ''
        } transition-transform`}
        style={{ 
          left: `${leftPx - 8}px`,
          clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="w-full h-full bg-red-500" />
      </div>

      {/* Timecode popup при драге */}
      {isDragging && (
        <div
          className="absolute top-5 bg-black bg-opacity-90 text-white text-xs px-2 py-1 rounded pointer-events-none z-40 font-mono"
          style={{ left: `${leftPx - 30}px` }}
        >
          {formatTimecode(timelinePosition)}
        </div>
      )}
    </>
  );
}

function formatTimecode(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  return `${mins}:${secs.padStart(5, '0')}`;
}