import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, AlertCircle, Undo, Redo } from 'lucide-react';

// Components
import { TopBar } from './components/Layout/TopBar';
import { PreviewPlayer } from './components/Preview/PreviewPlayer';
import { PreviewControls } from './components/Preview/PreviewControls';
import { TimelineControls } from './components/TimeLine/TimelineControls';
import { Timeline } from './components/TimeLine/Timeline';
import { Inspector } from './components/Inspector/Inspector';

// Hooks
import { useTimeline } from './hooks/useTimeline';
import { useVideoSync } from './hooks/useVideoSync';
import { usePlayback } from './hooks/usePlayback';
import { useUndoRedo } from './hooks/useUndoRedo';
import { useKeyboard } from './hooks/useKeyboard';

// Utils
import { getTotalDuration } from './utils/timeUtils';
import api from './services/api';

export default function App() {
  console.log('🚀 App render started');
  
  // Timeline state (из hook)
  const {
    timeline: timelineData,
    loading,
    error,
    saving,
    loadTimeline,
    saveTimeline,
  } = useTimeline();

  console.log('Timeline data loaded:', timelineData);

  // Undo/Redo для timeline
  const {
    state: timeline,
    pushState: pushTimelineState,
    undo,
    redo,
    canUndo,
    canRedo
  } = useUndoRedo(timelineData || null);

  console.log('Timeline state after undo/redo:', timeline);

  // Синхронизируем timeline с загруженными данными
  useEffect(() => {
    if (timelineData && (!timeline || timeline !== timelineData)) {
      console.log('Syncing timeline data to state');
      pushTimelineState(timelineData);
    }
  }, [timelineData]);

  // UI State
  const [selectedClip, setSelectedClip] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timelinePosition, setTimelinePosition] = useState(0);
  const [videoTime, setVideoTime] = useState(0);
  const [zoom, setZoom] = useState(1);

  // Video refs
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  // Playback management (только если timeline готов)
  usePlayback({
    timeline,
    timelinePosition,
    isPlaying,
    videoRef,
    audioRef,
    onTimelinePositionUpdate: setTimelinePosition
  });

  // Video/Audio sync (для seek операций)
  useVideoSync({
    timeline,
    timelinePosition,
    isPlaying,
    videoRef,
    audioRef,
    onVideoTimeUpdate: setVideoTime
  });

  // Keyboard shortcuts
  useKeyboard({
    onSpaceBar: () => setIsPlaying(prev => !prev),
    onArrowLeft: () => setTimelinePosition(prev => Math.max(0, prev - 1)),
    onArrowRight: () => {
      if (timeline?.tracks) {
        const totalDuration = getTotalDuration(timeline.tracks);
        setTimelinePosition(prev => Math.min(totalDuration, prev + 1));
      }
    }
  });

  // Handlers
  const handleSelectClip = (clip, track) => {
    setSelectedClip(clip);
    setSelectedTrack(track);
  };

  const handleUpdateClip = (clipId, updates) => {
    if (!timeline) return;
    
    const newTimeline = {
      ...timeline,
      tracks: timeline.tracks.map(track => ({
        ...track,
        clips: track.clips.map(clip => 
          clip.id === clipId ? { ...clip, ...updates } : clip
        )
      }))
    };
    
    pushTimelineState(newTimeline);
    
    // Update selected clip if it's the one being edited
    if (selectedClip?.id === clipId) {
      setSelectedClip(prev => ({ ...prev, ...updates }));
    }
  };

  const handleDeleteClip = (clipId) => {
    console.log('Delete clip:', clipId);
    // TODO: Implement clip deletion
  };

  const handleExport = async () => {
    if (!timeline) return;
    
    try {
      await api.saveTimeline(timeline);
      const result = await api.renderFinalVideo(timeline);
      alert('Export started! Check console for progress.');
      console.log('Export result:', result);
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };

  const handleSave = async () => {
    if (!timeline) return;
    try {
      await api.saveTimeline(timeline);
      console.log('Timeline saved!');
    } catch (err) {
      alert('Save failed: ' + err.message);
    }
  };

  const handleZoomIn = () => setZoom(prev => Math.min(3, prev + 0.25));
  const handleZoomOut = () => setZoom(prev => Math.max(0.5, prev - 0.25));

  console.log('Loading:', loading, 'Error:', error);

  // Loading state
  if (loading) {
    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center">
          <RefreshCw size={48} className="animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-lg">Loading timeline...</p>
          <p className="text-sm text-gray-400 mt-2">Reading from API</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center max-w-md">
          <AlertCircle size={48} className="mx-auto mb-4 text-red-500" />
          <p className="text-lg mb-2">Failed to load timeline</p>
          <p className="text-sm text-gray-400 mb-4">{error}</p>
          <button 
            onClick={loadTimeline}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded transition-colors"
          >
            Retry
          </button>
          <p className="text-xs text-gray-500 mt-4">
            Make sure API is running: <code>python api/server.py</code>
          </p>
        </div>
      </div>
    );
  }

  if (!timeline) {
    console.warn('Timeline is null after loading');
    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-yellow-500" />
          <p className="text-lg">Timeline is empty</p>
          <p className="text-sm text-gray-400 mt-2">Run: python src/timeline_exporter.py</p>
        </div>
      </div>
    );
  }

  console.log('✅ Rendering main UI');

  const totalDuration = getTotalDuration(timeline.tracks || []);

  return (
    <div className="h-screen bg-gray-950 flex flex-col text-white overflow-hidden">
      {/* Top Bar */}
      <TopBar 
        timeline={timeline}
        saving={saving}
        onSave={handleSave}
        onExport={handleExport}
        onReload={loadTimeline}
      />

      {/* Undo/Redo Indicator */}
      <div className="absolute top-16 right-6 flex gap-2 z-50">
        <button
          onClick={undo}
          disabled={!canUndo}
          className={`p-2 rounded transition-colors ${
            canUndo 
              ? 'bg-gray-700 hover:bg-gray-600' 
              : 'bg-gray-800 opacity-50 cursor-not-allowed'
          }`}
          title="Undo (Ctrl+Z)"
        >
          <Undo size={16} />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className={`p-2 rounded transition-colors ${
            canRedo 
              ? 'bg-gray-700 hover:bg-gray-600' 
              : 'bg-gray-800 opacity-50 cursor-not-allowed'
          }`}
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo size={16} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Preview + Timeline */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Video Preview */}
          <PreviewPlayer 
            timeline={timeline}
            timelinePosition={timelinePosition}
            isPlaying={isPlaying}
            videoRef={videoRef}
            audioRef={audioRef}
            selectedClip={selectedClip}
          />

          {/* Preview Scrubber */}
          <PreviewControls
            timelinePosition={timelinePosition}
            totalDuration={totalDuration}
            onSeek={setTimelinePosition}
          />

          {/* Timeline Controls */}
          <TimelineControls
            isPlaying={isPlaying}
            timelinePosition={timelinePosition}
            totalDuration={totalDuration}
            zoom={zoom}
            onPlayPause={() => setIsPlaying(prev => !prev)}
            onSeek={setTimelinePosition}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
          />

          {/* Timeline Tracks */}
          <Timeline
            timeline={timeline}
            zoom={zoom}
            timelinePosition={timelinePosition}
            selectedClip={selectedClip}
            onSelectClip={(clip) => {
              const track = timeline.tracks.find(t => 
                t.clips.some(c => c.id === clip.id)
              );
              handleSelectClip(clip, track);
            }}
            onUpdateClip={handleUpdateClip}
            onSeek={setTimelinePosition}
          />
        </div>

        {/* Right: Inspector */}
        <Inspector
          clip={selectedClip}
          track={selectedTrack}
          onUpdateClip={handleUpdateClip}
          onDeleteClip={handleDeleteClip}
        />
      </div>
    </div>
  );
}