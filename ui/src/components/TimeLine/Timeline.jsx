import React, { useRef } from 'react';
import { Track } from './Track';
import { Playhead } from './Playhead';

/**
 * Основной компонент Timeline с треками и клипами
 */
export function Timeline({ 
  timeline, 
  zoom,
  timelinePosition,
  selectedClip,
  onSelectClip,
  onUpdateClip,
  onSeek
}) {
  const containerRef = useRef(null);

  if (!timeline) return null;

  return (
    <div className="flex-1 flex overflow-hidden">
      <div ref={containerRef} className="flex-1 overflow-auto relative">
        {/* Playhead - поверх всех треков */}
        <Playhead 
          timelinePosition={timelinePosition}
          zoom={zoom}
          onSeek={onSeek}
          containerRef={containerRef}
        />

        {/* Треки */}
        {timeline.tracks.map(track => (
          <Track
            key={track.id}
            track={track}
            zoom={zoom}
            selectedClip={selectedClip}
            onSelectClip={onSelectClip}
            onUpdateClip={onUpdateClip}
          />
        ))}
      </div>
    </div>
  );
}