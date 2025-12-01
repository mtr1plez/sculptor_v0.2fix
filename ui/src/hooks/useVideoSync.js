import { useEffect, useRef } from 'react';
import { findClipAtTime } from '../utils/timeUtils';

/**
 * Hook для синхронизации video и audio с timeline position
 */
export function useVideoSync({ 
  timeline, 
  timelinePosition, 
  isPlaying,
  videoRef,
  audioRef,
  onVideoTimeUpdate
}) {
  const lastClipRef = useRef(null);

  // Play/Pause sync
  useEffect(() => {
    if (!videoRef.current || !audioRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play().catch(e => console.log('Video play prevented:', e));
      audioRef.current.play().catch(e => console.log('Audio play prevented:', e));
    } else {
      videoRef.current.pause();
      audioRef.current.pause();
    }
  }, [isPlaying, videoRef, audioRef]);

  // Position sync (seek)
  useEffect(() => {
    if (!videoRef.current || !audioRef.current || !timeline) return;

    // Находим video clip на текущей timeline позиции
    const currentClip = findClipAtTime(timeline.tracks, timelinePosition, 'video');
    
    if (currentClip && currentClip.source_in !== undefined) {
      // Вычисляем offset внутри клипа
      const offsetInClip = timelinePosition - currentClip.timeline_start;
      const videoSourceTime = currentClip.source_in + offsetInClip;
      
      // Обновляем только если клип изменился или значительный скачок
      const needsUpdate = 
        lastClipRef.current?.id !== currentClip.id ||
        Math.abs(videoRef.current.currentTime - videoSourceTime) > 0.1;
      
      if (needsUpdate) {
        videoRef.current.currentTime = videoSourceTime;
        lastClipRef.current = currentClip;
      }
    }
    
    // Audio всегда синхронизируем с timeline
    if (Math.abs(audioRef.current.currentTime - timelinePosition) > 0.1) {
      audioRef.current.currentTime = timelinePosition;
    }
    
  }, [timelinePosition, timeline, videoRef, audioRef]);

  // Video timeupdate callback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (onVideoTimeUpdate) {
        onVideoTimeUpdate(video.currentTime);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [videoRef, onVideoTimeUpdate]);
}

export default useVideoSync;