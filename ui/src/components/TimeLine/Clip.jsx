import React, { useState, useEffect } from 'react';

/**
 * Один клип на timeline
 * - Draggable (перемещение по timeline)
 * - Resizable (левый/правый край для source extend)
 */
export function Clip({ 
  clip, 
  zoom, 
  isSelected, 
  onSelect, 
  onUpdate 
}) {
  const [dragMode, setDragMode] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, clip: null });
  
  const widthPx = Math.max(20, clip.duration * zoom * 50); // Минимум 20px
  const leftPx = clip.timeline_start * zoom * 50;
  
  const handleEdgeDrag = (e, edge) => {
    e.stopPropagation();
    setDragMode(edge);
    setDragStart({ x: e.clientX, clip: { ...clip } });
  };
  
  const handleClipDrag = (e) => {
    e.stopPropagation();
    setDragMode('move');
    setDragStart({ x: e.clientX, clip: { ...clip } });
  };
  
  useEffect(() => {
    if (!dragMode) return;
    
    const handleMouseMove = (e) => {
      try {
        const deltaX = e.clientX - dragStart.x;
        const deltaTime = deltaX / (zoom * 50);
        
        if (dragMode === 'left' && clip.source_in !== undefined) {
          // Extend left (меняет source_in и timeline_start)
          const maxExtendLeft = dragStart.clip.max_extend_left || 10;
          const maxExtendRight = dragStart.clip.max_extend_right || 10;
          
          // Новый source_in с ограничениями
          let newSourceIn = dragStart.clip.source_in - deltaTime;
          
          // Ограничения
          const minSourceIn = Math.max(0, dragStart.clip.source_in - maxExtendLeft);
          const maxSourceIn = dragStart.clip.source_out - 0.1; // Минимум 0.1s duration
          
          newSourceIn = Math.max(minSourceIn, Math.min(maxSourceIn, newSourceIn));
          
          const change = dragStart.clip.source_in - newSourceIn;
          const newTimelineStart = Math.max(0, dragStart.clip.timeline_start - change);
          const newDuration = dragStart.clip.duration + change;
          
          if (newDuration > 0.1) { // Минимальная длительность
            onUpdate(clip.id, {
              source_in: newSourceIn,
              timeline_start: newTimelineStart,
              duration: newDuration
            });
          }
          
        } else if (dragMode === 'right' && clip.source_out !== undefined) {
          // Extend right (меняет source_out и duration)
          const maxExtendRight = dragStart.clip.max_extend_right || 10;
          
          let newSourceOut = dragStart.clip.source_out + deltaTime;
          
          // Ограничения
          const minSourceOut = dragStart.clip.source_in + 0.1; // Минимум 0.1s
          const maxSourceOut = dragStart.clip.source_out + maxExtendRight;
          
          newSourceOut = Math.max(minSourceOut, Math.min(maxSourceOut, newSourceOut));
          
          const newDuration = newSourceOut - clip.source_in;
          
          if (newDuration > 0.1) {
            onUpdate(clip.id, {
              source_out: newSourceOut,
              duration: newDuration
            });
          }
          
        } else if (dragMode === 'move') {
          // Move clip (меняет только timeline_start)
          const newStart = Math.max(0, dragStart.clip.timeline_start + deltaTime);
          onUpdate(clip.id, { timeline_start: newStart });
        }
      } catch (error) {
        console.error('Clip drag error:', error);
        setDragMode(null);
      }
    };
    
    const handleMouseUp = () => setDragMode(null);
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragMode, dragStart, zoom, clip.id, clip.source_in, onUpdate]);
  
  return (
    <div
      className={`absolute h-14 rounded cursor-move transition-shadow ${
        isSelected ? 'ring-2 ring-white shadow-lg' : 'shadow'
      } ${dragMode ? 'opacity-75' : ''}`}
      style={{
        left: `${leftPx}px`,
        width: `${widthPx}px`,
        backgroundColor: clip.color || '#3b82f6',
        top: '8px'
      }}
      onMouseDown={handleClipDrag}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(clip);
      }}
    >
      {/* Clip info */}
      <div className="h-full flex flex-col justify-between p-2 text-white text-xs overflow-hidden pointer-events-none">
        <div className="font-semibold truncate">{clip.text || 'Clip'}</div>
        <div className="text-[10px] opacity-75 flex justify-between">
          <span>{clip.duration?.toFixed(2) || '0.00'}s</span>
          {clip.source_in !== undefined && (
            <span className="font-mono text-[9px]">
              {clip.source_in.toFixed(1)}-{clip.source_out?.toFixed(1)}
            </span>
          )}
        </div>
      </div>
      
      {/* Waveform for audio clips */}
      {clip.waveform && (
        <div className="absolute inset-0 flex items-center px-2 pointer-events-none opacity-30">
          {[...Array(20)].map((_, i) => (
            <div 
              key={i} 
              className="flex-1 bg-white mx-[1px]" 
              style={{ height: `${20 + Math.random() * 60}%` }}
            />
          ))}
        </div>
      )}
      
      {/* Left resize handle */}
      <div
        className="absolute left-0 top-0 h-full w-2 cursor-ew-resize bg-white bg-opacity-0 hover:bg-opacity-40 transition-colors"
        onMouseDown={(e) => handleEdgeDrag(e, 'left')}
        style={{ zIndex: 10 }}
      />
      
      {/* Right resize handle */}
      <div
        className="absolute right-0 top-0 h-full w-2 cursor-ew-resize bg-white bg-opacity-0 hover:bg-opacity-40 transition-colors"
        onMouseDown={(e) => handleEdgeDrag(e, 'right')}
        style={{ zIndex: 10 }}
      />
    </div>
  );
}