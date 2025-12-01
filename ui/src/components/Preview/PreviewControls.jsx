import React from 'react';
import { formatTime } from '../../utils/timeUtils';

/**
 * Scrubber и timecode под превью
 */
export function PreviewControls({ 
  timelinePosition, 
  totalDuration,
  onSeek 
}) {
  return (
    <div className="bg-gray-800 px-4 py-3 border-t border-gray-700">
      <div className="flex items-center gap-4">
        {/* Timecode */}
        <div className="text-sm font-mono text-gray-300">
          {formatTime(timelinePosition)} / {formatTime(totalDuration)}
        </div>
        
        {/* Scrubber */}
        <div className="flex-1">
          <input
            type="range"
            min="0"
            max={totalDuration}
            step="0.01"
            value={timelinePosition}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
        
        {/* Progress percentage */}
        <div className="text-xs text-gray-500 font-mono w-12 text-right">
          {totalDuration > 0 ? ((timelinePosition / totalDuration) * 100).toFixed(0) : 0}%
        </div>
      </div>
    </div>
  );
}