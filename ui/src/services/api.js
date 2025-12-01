const API_URL = 'http://localhost:8000';

export const api = {
  // Timeline
  async getTimeline() {
    const response = await fetch(`${API_URL}/timeline`);
    if (!response.ok) {
      throw new Error('Timeline not found. Run: python src/timeline_exporter.py');
    }
    return response.json();
  },

  async saveTimeline(timeline) {
    const response = await fetch(`${API_URL}/timeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(timeline)
    });
    if (!response.ok) throw new Error('Failed to save timeline');
    return response.json();
  },

  // Clip updates
  async updateClip(clipId, trackId, updates) {
    const response = await fetch(`${API_URL}/clip/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clip_id: clipId, track_id: trackId, updates })
    });
    if (!response.ok) throw new Error('Failed to update clip');
    return response.json();
  },

  // Render
  async renderFinalVideo(timeline) {
    const response = await fetch(`${API_URL}/render`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timeline })
    });
    if (!response.ok) throw new Error('Render failed');
    return response.json();
  },

  // Video URLs
  getVideoUrl(filename) {
    // Извлекаем только имя файла из полного пути
    const name = filename.split('/').pop().split('\\').pop();
    return `${API_URL}/video/${name}`;
  }
};

export default api;