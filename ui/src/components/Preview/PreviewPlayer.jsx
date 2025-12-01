import React, { useRef, useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import api from '../../services/api';
import { findClipAtTime, formatTime } from '../../utils/timeUtils';

/**
 * Видео плеер с синхронизацией video (из movie.mp4) и audio (из voice.mp3)
 * - video показывает нужный фрагмент на основе timelinePosition
 * - audio играет синхронно с timeline
 */
export function PreviewPlayer({ 
  timeline, 
  timelinePosition, 
  isPlaying,
  onTimeUpdate 
}) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const [videoTime, setVideoTime] = useState(0);

  // Play/Pause синхронизация
  useEffect(() => {
    if (!videoRef.current || !audioRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play().catch(e => console.log('Play prevented:', e));
      audioRef.current.play().catch(e => console.log('Audio play prevented:', e));
    } else {
      videoRef.current.pause();
      audioRef.current.pause();
    }
  }, [isPlaying]);

  // Синхронизация с timeline position
  useEffect(() => {
    if (!videoRef.current || !audioRef.current || !timeline) return;

    // Находим текущий video клип
    const currentClip = findClipAtTime(timeline.tracks, timelinePosition, 'video');
    
    if (currentClip && currentClip.source_in !== undefined) {
      // Вычисляем offset внутри клипа
      const offsetInClip = timelinePosition - currentClip.timeline_start;
      const videoSourceTime = currentClip.source_in + offsetInClip;
      
      videoRef.current.currentTime = videoSourceTime;
      setVideoTime(videoSourceTime);
    }
    
    // Аудио всегда синхронно с timeline
    audioRef.current.currentTime = timelinePosition;
    
  }, [timelinePosition, timeline]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setVideoTime(time);
      if (onTimeUpdate) onTimeUpdate(time);
    }
  };

  if (!timeline) return null;

  return (
    <div className="bg-gray-900 border-b border-gray-800 flex flex-col" style={{ height: '350px' }}>
      <div className="flex items-center justify-center bg-black" style={{ height: '280px' }}>
        {timeline.source_video ? (
          <div className="relative" style={{ maxHeight: '280px', maxWidth: '100%' }}>
            {/* Видео из movie.mp4 (без звука) */}
            <video
              ref={videoRef}
              className="h-full w-auto max-h-[280px]"
              style={{ objectFit: 'contain' }}
              src={api.getVideoUrl(timeline.source_video)}
              onTimeUpdate={handleTimeUpdate}
              controls={false}
              muted={true}
            />
            
            {/* Аудио из voice.mp3 (скрыто) */}
            <audio
              ref={audioRef}
              src={api.getVideoUrl(timeline.source_audio)}
              style={{ display: 'none' }}
            />
            
            {/* Timecode overlay */}
            <div className="absolute top-2 right-2 bg-black bg-opacity-75 px-2 py-1 rounded text-xs font-mono">
              {formatTime(videoTime)}
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-center">
            <Film size={48} className="mx-auto mb-2 opacity-50" />
            <p>No video loaded</p>
          </div>
        )}
      </div>

      {/* Info bar */}
      <div className="bg-gray-800 px-4 py-3 border-t border-gray-700 text-sm text-gray-300">
        <div className="flex justify-between">
          <span>Timeline: {formatTime(timelinePosition)}</span>
          <span>Source: {formatTime(videoTime)}</span>
        </div>
      </div>
    </div>
  );
}