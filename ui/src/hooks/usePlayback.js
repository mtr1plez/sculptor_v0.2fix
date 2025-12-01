import { useEffect, useRef } from 'react';
import { findClipAtTime } from '../utils/timeUtils';

/**
 * Hook для управления воспроизведением timeline
 * Автоматически переключает клипы и обновляет позицию
 */
export function usePlayback({
  timeline,
  timelinePosition,
  isPlaying,
  videoRef,
  audioRef,
  onTimelinePositionUpdate
}) {
  const animationFrameRef = useRef(null);
  const lastUpdateTimeRef = useRef(Date.now());
  const currentClipRef = useRef(null);

  useEffect(() => {
    if (!timeline || !videoRef.current || !audioRef.current) return;

    const video = videoRef.current;
    const audio = audioRef.current;

    if (isPlaying) {
      // Запускаем playback loop
      const playbackLoop = () => {
        const now = Date.now();
        const deltaTime = (now - lastUpdateTimeRef.current) / 1000;
        lastUpdateTimeRef.current = now;

        // Новая позиция на timeline
        const newPosition = timelinePosition + deltaTime;
        
        // Находим video клип на НОВОЙ позиции
        const currentClip = findClipAtTime(timeline.tracks, newPosition, 'video');
        
        if (currentClip) {
          const offsetInClip = newPosition - currentClip.timeline_start;
          const videoSourceTime = currentClip.source_in + offsetInClip;
          
          // КРИТИЧЕСКИЙ ФИКС: Переключаем клип ИЛИ если видео ушло далеко
          const needsSwitch = 
            currentClipRef.current?.id !== currentClip.id ||
            Math.abs(video.currentTime - videoSourceTime) > 0.3;
          
          if (needsSwitch) {
            video.currentTime = videoSourceTime;
            currentClipRef.current = currentClip;
            console.log(`Switched to clip ${currentClip.id}, source time: ${videoSourceTime.toFixed(2)}s`);
          }

          // Аудио синхронизация
          if (Math.abs(audio.currentTime - newPosition) > 0.1) {
            audio.currentTime = newPosition;
          }

          // Обновляем позицию
          onTimelinePositionUpdate(newPosition);

        } else {
          // Нет клипа - просто обновляем позицию
          onTimelinePositionUpdate(newPosition);
        }

        // Проверка конца timeline
        const totalDuration = Math.max(
          ...timeline.tracks.flatMap(t => 
            t.clips.map(c => c.timeline_start + c.duration)
          )
        );

        if (newPosition < totalDuration) {
          animationFrameRef.current = requestAnimationFrame(playbackLoop);
        } else {
          // Конец - останавливаемся
          onTimelinePositionUpdate(totalDuration);
        }
      };

      // Запускаем media
      video.play().catch(e => console.log('Video play prevented:', e));
      audio.play().catch(e => console.log('Audio play prevented:', e));
      
      lastUpdateTimeRef.current = Date.now();
      animationFrameRef.current = requestAnimationFrame(playbackLoop);

    } else {
      // Пауза
      video.pause();
      audio.pause();
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, timeline, videoRef, audioRef, timelinePosition]);

  return null;
}

export default usePlayback;