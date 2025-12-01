import React from 'react';
import { Play, Pause, ZoomIn, ZoomOut } from 'lucide-react';
import { formatTime, formatTimeShort } from '../../utils/timeUtils';

/**
 * Controls: Play/Pause, Scrubber, Zoom
 */
export function TimelineControls({ 
  isPlaying, 
  timelinePosition, 
  totalDuration,
  zoom,
  onPlayPause,
  onSeek,
  onZoomIn,
  onZoomOut
}) {
  return (
    <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1">
        {/* Play/Pause */}
        <button 
          onClick={onPlayPause}
          className="p-2 hover:bg-gray-800 rounded transition-colors"
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>
        
        {/* Timecode */}
        <div className="text-sm font-mono bg-gray-800 px-3 py-1 rounded">
          {formatTime(timelinePosition)} / {formatTimeShort(totalDuration)}
        </div>
        
        {/* Scrubber */}
        <div className="flex-1 max-w-md">
          <input
            type="range"
            min="0"
            max={totalDuration}
            step="0.01"
            value={timelinePosition}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full"
            style={{ accentColor: '#3b82f6' }}
          />
        </div>
      </div>
      
      {/* Zoom controls */}
      <div className="flex items-center gap-2">
        <button 
          onClick={onZoomOut}
          className="p-2 hover:bg-gray-800 rounded"
        >
          <ZoomOut size={20} />
        </button>
        <span className="text-sm text-gray-400 w-16 text-center">
          {(zoom * 100).toFixed(0)}%
        </span>
        <button 
          onClick={onZoomIn}
          className="p-2 hover:bg-gray-800 rounded"
        >
          <ZoomIn size={20} />
        </button>
      </div>
    </div>
  );
}