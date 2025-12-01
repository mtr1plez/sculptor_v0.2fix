/**
 * Форматирование времени в MM:SS.MS
 */
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  return `${mins}:${secs.padStart(5, '0')}`;
}

/**
 * Форматирование времени в MM:SS
 */
export function formatTimeShort(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Найти клип на timeline по временной позиции
 */
export function findClipAtTime(tracks, timelinePosition, trackType = 'video') {
  for (const track of tracks) {
    if (track.type === trackType) {
      for (const clip of track.clips) {
        if (timelinePosition >= clip.timeline_start && 
            timelinePosition < clip.timeline_start + clip.duration) {
          return clip;
        }
      }
    }
  }
  return null;
}

/**
 * Вычислить общую длительность timeline
 */
export function getTotalDuration(tracks) {
  let maxEnd = 0;
  tracks.forEach(track => {
    track.clips.forEach(clip => {
      const end = clip.timeline_start + clip.duration;
      if (end > maxEnd) maxEnd = end;
    });
  });
  return maxEnd;
}

/**
 * Генерация цвета для клипа
 */
export function getClipColor(index) {
  const colors = [
    "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", 
    "#10b981", "#ef4444", "#06b6d4", "#14b8a6"
  ];
  return colors[index % colors.length];
}