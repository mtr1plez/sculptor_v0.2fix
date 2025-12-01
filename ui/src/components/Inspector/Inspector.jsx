import React from 'react';
import { Film, Volume2, Trash2, Replace } from 'lucide-react';

/**
 * Панель инспектора для редактирования выбранного клипа
 */
export function Inspector({ clip, track, onUpdateClip, onDeleteClip }) {
  if (!clip) {
    return (
      <div className="w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto">
        <div className="p-6 text-gray-400 text-center">
          <div className="text-sm">Select a clip to edit</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          {track?.type === 'video' ? (
            <Film size={20} className="text-blue-400" />
          ) : (
            <Volume2 size={20} className="text-green-400" />
          )}
          <h3 className="text-lg font-bold">Inspector</h3>
        </div>
        
        {/* Text Content */}
        <div className="space-y-2">
          <label className="text-sm text-gray-400">Text</label>
          <textarea 
            value={clip.text}
            onChange={(e) => onUpdateClip(clip.id, { text: e.target.value })}
            className="w-full bg-gray-800 text-white p-2 rounded border border-gray-700 focus:border-blue-500 outline-none resize-none"
            rows={3}
          />
        </div>
        
        {/* Timeline Position */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Timeline Start</label>
            <div className="text-white bg-gray-800 p-2 rounded font-mono text-sm">
              {clip.timeline_start.toFixed(2)}s
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Duration</label>
            <div className="text-white bg-gray-800 p-2 rounded font-mono text-sm">
              {clip.duration.toFixed(2)}s
            </div>
          </div>
        </div>
        
        {/* Source Range (только для video clips) */}
        {clip.source_in !== undefined && (
          <>
            <div className="pt-3 border-t border-gray-700">
              <label className="text-sm text-gray-400 block mb-2">Source Range</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-gray-500">In</span>
                  <div className="text-white bg-gray-800 p-2 rounded font-mono text-sm">
                    {clip.source_in.toFixed(2)}s
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Out</span>
                  <div className="text-white bg-gray-800 p-2 rounded font-mono text-sm">
                    {clip.source_out.toFixed(2)}s
                  </div>
                </div>
              </div>
            </div>
            
            {/* Extend Limits */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Extend Limits</label>
              <div className="text-xs text-gray-500 bg-gray-800 p-2 rounded">
                ← {clip.max_extend_left?.toFixed(1)}s | {clip.max_extend_right?.toFixed(1)}s →
              </div>
            </div>
            
            {/* Match Score */}
            {clip.similarity_score !== undefined && (
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Match Score</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-800 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${clip.similarity_score * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 font-mono">
                    {(clip.similarity_score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
            
            {/* Scene ID */}
            {clip.scene_id !== undefined && (
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Scene ID</label>
                <div className="text-xs text-gray-500 bg-gray-800 p-2 rounded font-mono">
                  scene_{clip.scene_id}
                </div>
              </div>
            )}
          </>
        )}
        
        {/* Actions */}
        <div className="pt-4 border-t border-gray-700 space-y-2">
          <button 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition-colors"
            disabled
          >
            <Replace size={16} />
            Replace Clip
          </button>
          <button 
            onClick={() => onDeleteClip && onDeleteClip(clip.id)}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-colors"
          >
            <Trash2 size={16} />
            Delete Clip
          </button>
        </div>
      </div>
    </div>
  );
}