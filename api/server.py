from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Dict, Optional
import json
import os
from pathlib import Path
import subprocess

# Import from existing modules
import sys
sys.path.append(str(Path(__file__).parent.parent / "src"))
from src.utils import load_config

app = FastAPI(title="SculptorPro API")

# CORS для доступа из UI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class ClipUpdate(BaseModel):
    clip_id: str
    track_id: str
    updates: Dict

class RenderRequest(BaseModel):
    timeline: Dict

# Global config
cfg = None

def get_config():
    global cfg
    if cfg is None:
        cfg = load_config()
    return cfg

@app.get("/")
def root():
    return {"status": "SculptorPro API running", "version": "1.0.0"}

@app.get("/projects")
def list_projects():
    """Список доступных проектов"""
    projects_root = Path("data/projects")
    
    if not projects_root.exists():
        return {"projects": []}
    
    projects = []
    for proj_dir in projects_root.iterdir():
        if proj_dir.is_dir():
            projects.append({
                "name": proj_dir.name,
                "path": str(proj_dir)
            })
    
    return {"projects": projects}

@app.get("/timeline")
def get_timeline():
    """Получение timeline.json текущего проекта"""
    try:
        config = get_config()
        timeline_path = Path(config["paths"]["cache_dir"]) / "timeline.json"
        
        if not timeline_path.exists():
            raise HTTPException(
                status_code=404, 
                detail="timeline.json не найден. Запустите renderer с --export-timeline"
            )
        
        with open(timeline_path, 'r', encoding='utf-8') as f:
            timeline = json.load(f)
        
        return timeline
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/timeline")
def update_timeline(timeline: Dict):
    """Сохранение обновленного timeline"""
    try:
        config = get_config()
        timeline_path = Path(config["paths"]["cache_dir"]) / "timeline.json"
        
        # Backup старой версии
        if timeline_path.exists():
            backup_path = timeline_path.parent / "timeline_backup.json"
            with open(timeline_path, 'r', encoding='utf-8') as f:
                backup_data = f.read()
            with open(backup_path, 'w', encoding='utf-8') as f:
                f.write(backup_data)
        
        # Сохраняем новую версию
        with open(timeline_path, 'w', encoding='utf-8') as f:
            json.dump(timeline, f, indent=2, ensure_ascii=False)
        
        return {"status": "success", "message": "Timeline updated"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/clip/update")
def update_clip(data: ClipUpdate):
    """Обновление одного клипа"""
    try:
        config = get_config()
        timeline_path = Path(config["paths"]["cache_dir"]) / "timeline.json"
        
        with open(timeline_path, 'r', encoding='utf-8') as f:
            timeline = json.load(f)
        
        # Находим и обновляем клип
        for track in timeline.get("tracks", []):
            if track["id"] == data.track_id:
                for clip in track["clips"]:
                    if clip["id"] == data.clip_id:
                        clip.update(data.updates)
                        break
        
        # Сохраняем
        with open(timeline_path, 'w', encoding='utf-8') as f:
            json.dump(timeline, f, indent=2, ensure_ascii=False)
        
        return {"status": "success"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/render")
def render_final_video(request: RenderRequest):
    """Рендер финального видео из timeline"""
    try:
        config = get_config()
        
        # Сохраняем timeline
        timeline_path = Path(config["paths"]["cache_dir"]) / "timeline.json"
        with open(timeline_path, 'w', encoding='utf-8') as f:
            json.dump(request.timeline, f, indent=2, ensure_ascii=False)
        
        # Запускаем renderer
        result = subprocess.run(
            ["python", "src/renderer.py", "--from-timeline"],
            capture_output=True,
            text=True,
            cwd=Path(__file__).parent.parent
        )
        
        if result.returncode != 0:
            raise HTTPException(
                status_code=500, 
                detail=f"Render failed: {result.stderr}"
            )
        
        return {
            "status": "success",
            "message": "Video rendered successfully",
            "output": result.stdout
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/video/{filename}")
def get_video(filename: str):
    """Получение видео/аудио для preview"""
    try:
        config = get_config()
        
        # Проверяем source video
        source_video_path = Path(config["paths"]["input_video"])
        if source_video_path.name == filename and source_video_path.exists():
            return FileResponse(source_video_path)
        
        # Проверяем source audio (voice.mp3)
        source_audio_path = Path(config["paths"]["input_audio"])
        if source_audio_path.name == filename and source_audio_path.exists():
            return FileResponse(source_audio_path)
        
        # Проверяем output video
        output_path = Path(config["paths"]["project_root"]) / "output" / filename
        if output_path.exists():
            return FileResponse(output_path)
        
        raise HTTPException(status_code=404, detail=f"File not found: {filename}")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    """Проверка здоровья API"""
    try:
        config = get_config()
        project_root = Path(config["paths"]["project_root"])
        
        return {
            "status": "healthy",
            "project": config.get("current_project", "unknown"),
            "project_exists": project_root.exists()
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    
    print("🚀 Starting SculptorPro API Server...")
    print("📍 http://localhost:8000")
    print("📖 Docs: http://localhost:8000/docs")
    
    uvicorn.run(
        app, 
        host="0.0.0.0", 
        port=8000,
        log_level="info"
    )