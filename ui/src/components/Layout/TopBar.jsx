import React from 'react';
import { Save, Download, RefreshCw } from 'lucide-react';

/**
 * Верхняя панель с названием проекта и кнопками действий
 */
export function TopBar({ 
  timeline, 
  saving, 
  onSave, 
  onExport,
  onReload 
}) {
  if (!timeline) return null;

  const totalClips = timeline.tracks.reduce((sum, t) => sum + t.clips.length, 0);
  
  return (
    <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 flex-shrink-0">
      {/* Project Info */}
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold">SculptorPro NLE</h1>
        <span className="text-sm text-gray-400">
          {timeline.project} • {totalClips} clips • {timeline.total_duration?.toFixed(1)}s
        </span>
      </div>
      
      {/* Actions */}
      <div className="flex gap-2">
        <button 
          onClick={onReload}
          className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition-colors"
          title="Reload timeline"
        >
          <RefreshCw size={18} />
        </button>
        
        <button 
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2 rounded transition-colors"
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save'}
        </button>
        
        <button 
          onClick={onExport}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition-colors"
        >
          <Download size={18} />
          Export Video
        </button>
      </div>
    </div>
  );
}