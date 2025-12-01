import React from 'react';
import { Film, Volume2 } from 'lucide-react';
import { Clip } from './Clip';

/**
 * Один трек (video или audio) с клипами
 */
export function Track({ 
  track, 
  zoom, 
  selectedClip, 
  onSelectClip, 
  onUpdateClip 
}) {
  const totalWidth = 5000; // px для прокрутки

  return (
    <div className="border-b border-gray-800">
      <div className="flex">
        {/* Track Header */}
        <div className="w-48 bg-gray-800 border-r border-gray-700 p-3 flex items-center gap-2 flex-shrink-0">
          {track.type === 'video' ? (
            <Film size={16} className="text-blue-400" />
          ) : (
            <Volume2 size={16} className="text-green-400" />
          )}
          <span className="text-sm font-medium">{track.name}</span>
        </div>
        
        {/* Track Content */}
        <div className="flex-1 relative bg-gray-900" style={{ height: '70px' }}>
          <div className="absolute inset-0" style={{ width: `${totalWidth}px` }}>
            {track.clips.map(clip => (
              <Clip
                key={clip.id}
                clip={clip}
                track={track}
                zoom={zoom}
                isSelected={selectedClip?.id === clip.id}
                onSelect={onSelectClip}
                onUpdate={onUpdateClip}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}