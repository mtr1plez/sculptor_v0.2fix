import { useState, useEffect } from 'react';
import api from '../services/api';

export function useTimeline() {
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Загрузка timeline
  useEffect(() => {
    loadTimeline();
  }, []);

  const loadTimeline = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTimeline();
      setTimeline(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Сохранение timeline
  const saveTimeline = async () => {
    if (!timeline) return;
    
    try {
      setSaving(true);
      await api.saveTimeline(timeline);
      console.log('Timeline saved successfully');
    } catch (err) {
      console.error('Save error:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Обновление клипа
  const updateClip = (clipId, updates) => {
    setTimeline(prev => ({
      ...prev,
      tracks: prev.tracks.map(track => ({
        ...track,
        clips: track.clips.map(clip => 
          clip.id === clipId ? { ...clip, ...updates } : clip
        )
      }))
    }));
  };

  return {
    timeline,
    loading,
    error,
    saving,
    loadTimeline,
    saveTimeline,
    updateClip,
    setTimeline
  };
}