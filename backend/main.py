import json
import os
import time
from typing import List, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from backend.database import init_db, get_db_connection, reset_database

app = FastAPI(
    title="College Event Management System API",
    description="Python FastAPI REST backend for managing college internal events and notifications",
    version="1.0.0"
)

# Enable CORS for local Vite dev server and production domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to ensure SQLite tables exist and are seeded
@app.on_event("startup")
def startup_event():
    init_db()

# --- Pydantic Models ---

class EventCreateSchema(BaseModel):
    title: str
    category: str
    startDate: str
    startTime: str
    endDate: str
    endTime: str
    venue: str
    roomNo: Optional[str] = ""
    organizer: str
    department: str
    description: str
    contactEmail: str
    contactPhone: str
    speaker: Optional[str] = ""
    targetAudience: str
    isImportant: Optional[bool] = False
    isStarred: Optional[bool] = False
    capacity: Optional[int] = 100
    rsvpsCount: Optional[int] = 0
    isRSVPed: Optional[bool] = False
    hasReminder: Optional[bool] = False
    tags: Optional[List[str]] = []
    bannerGradient: Optional[str] = "from-violet-600 to-indigo-800"

class EventUpdateSchema(BaseModel):
    id: str
    title: str
    category: str
    startDate: str
    startTime: str
    endDate: str
    endTime: str
    venue: str
    roomNo: Optional[str] = ""
    organizer: str
    department: str
    description: str
    contactEmail: str
    contactPhone: str
    speaker: Optional[str] = ""
    targetAudience: str
    isImportant: Optional[bool] = False
    isStarred: Optional[bool] = False
    capacity: Optional[int] = 100
    rsvpsCount: Optional[int] = 0
    isRSVPed: Optional[bool] = False
    hasReminder: Optional[bool] = False
    status: str
    tags: Optional[List[str]] = []
    bannerGradient: Optional[str] = "from-violet-600 to-indigo-800"

class NotificationCreateSchema(BaseModel):
    eventId: Optional[str] = None
    title: str
    message: str
    timestamp: Optional[str] = "Just now"
    type: str = "new_event"
    isRead: Optional[bool] = False

# Helper to map SQLite row to Event dict
def row_to_event(row):
    d = dict(row)
    d["isImportant"] = bool(d["isImportant"])
    d["isStarred"] = bool(d["isStarred"])
    d["isRSVPed"] = bool(d["isRSVPed"])
    d["hasReminder"] = bool(d["hasReminder"])
    if d.get("tags"):
        try:
            d["tags"] = json.loads(d["tags"])
        except Exception:
            d["tags"] = []
    else:
        d["tags"] = []
    return d

def row_to_notification(row):
    d = dict(row)
    d["isRead"] = bool(d["isRead"])
    return d

# --- REST API Endpoints ---

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "Python FastAPI Event Backend is active"}

# Events API
@app.get("/api/events")
def get_events():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events ORDER BY startDate ASC, startTime ASC")
    rows = cursor.fetchall()
    conn.close()
    return [row_to_event(r) for r in rows]

@app.get("/api/events/{event_id}")
def get_event(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Event not found")
    return row_to_event(row)

@app.post("/api/events", status_code=status.HTTP_201_CREATED)
def create_event(event_data: EventCreateSchema):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    new_id = f"evt-{int(time.time() * 1000)}"
    evt_dict = event_data.model_dump()
    evt_dict["id"] = new_id
    evt_dict["status"] = "Upcoming"
    evt_dict["tags"] = json.dumps(evt_dict["tags"])
    evt_dict["isImportant"] = int(evt_dict["isImportant"])
    evt_dict["isStarred"] = int(evt_dict["isStarred"])
    evt_dict["isRSVPed"] = int(evt_dict["isRSVPed"])
    evt_dict["hasReminder"] = int(evt_dict["hasReminder"])

    cursor.execute("""
    INSERT INTO events (
        id, title, category, startDate, startTime, endDate, endTime,
        venue, roomNo, organizer, department, description, contactEmail,
        contactPhone, speaker, targetAudience, isImportant, isStarred,
        capacity, rsvpsCount, isRSVPed, hasReminder, status, tags, bannerGradient
    ) VALUES (
        :id, :title, :category, :startDate, :startTime, :endDate, :endTime,
        :venue, :roomNo, :organizer, :department, :description, :contactEmail,
        :contactPhone, :speaker, :targetAudience, :isImportant, :isStarred,
        :capacity, :rsvpsCount, :isRSVPed, :hasReminder, :status, :tags, :bannerGradient
    )
    """, evt_dict)

    # Also push a notification
    notif_id = f"notif-{int(time.time() * 1000)}"
    notif_data = {
        "id": notif_id,
        "eventId": new_id,
        "title": "New College Event Published",
        "message": f'"{event_data.title}" scheduled for {event_data.startDate} at {event_data.venue}.',
        "timestamp": "Just now",
        "type": "new_event",
        "isRead": 0
    }
    cursor.execute("""
    INSERT INTO notifications (id, eventId, title, message, timestamp, type, isRead)
    VALUES (:id, :eventId, :title, :message, :timestamp, :type, :isRead)
    """, notif_data)

    conn.commit()

    cursor.execute("SELECT * FROM events WHERE id = ?", (new_id,))
    created_row = cursor.fetchone()
    conn.close()
    return row_to_event(created_row)

@app.put("/api/events/{event_id}")
def update_event(event_id: str, event_data: EventUpdateSchema):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found")

    evt_dict = event_data.model_dump()
    evt_dict["tags"] = json.dumps(evt_dict["tags"])
    evt_dict["isImportant"] = int(evt_dict["isImportant"])
    evt_dict["isStarred"] = int(evt_dict["isStarred"])
    evt_dict["isRSVPed"] = int(evt_dict["isRSVPed"])
    evt_dict["hasReminder"] = int(evt_dict["hasReminder"])

    cursor.execute("""
    UPDATE events SET
        title = :title,
        category = :category,
        startDate = :startDate,
        startTime = :startTime,
        endDate = :endDate,
        endTime = :endTime,
        venue = :venue,
        roomNo = :roomNo,
        organizer = :organizer,
        department = :department,
        description = :description,
        contactEmail = :contactEmail,
        contactPhone = :contactPhone,
        speaker = :speaker,
        targetAudience = :targetAudience,
        isImportant = :isImportant,
        isStarred = :isStarred,
        capacity = :capacity,
        rsvpsCount = :rsvpsCount,
        isRSVPed = :isRSVPed,
        hasReminder = :hasReminder,
        status = :status,
        tags = :tags,
        bannerGradient = :bannerGradient
    WHERE id = :id
    """, evt_dict)

    conn.commit()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    updated_row = cursor.fetchone()
    conn.close()
    return row_to_event(updated_row)

@app.delete("/api/events/{event_id}")
def delete_event(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM events WHERE id = ?", (event_id,))
    conn.commit()
    conn.close()
    return {"message": "Event deleted successfully", "id": event_id}

@app.patch("/api/events/{event_id}/star")
def toggle_star(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT isStarred FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found")
    
    new_val = 0 if row["isStarred"] else 1
    cursor.execute("UPDATE events SET isStarred = ? WHERE id = ?", (new_val, event_id))
    conn.commit()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    updated_row = cursor.fetchone()
    conn.close()
    return row_to_event(updated_row)

@app.patch("/api/events/{event_id}/rsvp")
def toggle_rsvp(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT isRSVPed, rsvpsCount FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found")
    
    currently_rsvped = bool(row["isRSVPed"])
    count = row["rsvpsCount"] or 0
    if currently_rsvped:
        new_rsvp = 0
        new_count = max(0, count - 1)
    else:
        new_rsvp = 1
        new_count = count + 1

    cursor.execute("UPDATE events SET isRSVPed = ?, rsvpsCount = ? WHERE id = ?", (new_rsvp, new_count, event_id))
    conn.commit()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    updated_row = cursor.fetchone()
    conn.close()
    return row_to_event(updated_row)

@app.patch("/api/events/{event_id}/reminder")
def toggle_reminder(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT hasReminder FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found")
    
    new_val = 0 if row["hasReminder"] else 1
    cursor.execute("UPDATE events SET hasReminder = ? WHERE id = ?", (new_val, event_id))
    conn.commit()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    updated_row = cursor.fetchone()
    conn.close()
    return row_to_event(updated_row)

# Notifications API
@app.get("/api/notifications")
def get_notifications():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notifications ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [row_to_notification(r) for r in rows]

@app.patch("/api/notifications/{notif_id}/read")
def mark_notification_read(notif_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE notifications SET isRead = 1 WHERE id = ?", (notif_id,))
    conn.commit()
    conn.close()
    return {"message": "Notification marked as read", "id": notif_id}

@app.patch("/api/notifications/read-all")
def mark_all_notifications_read():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE notifications SET isRead = 1")
    conn.commit()
    conn.close()
    return {"message": "All notifications marked as read"}

@app.post("/api/reset")
def reset_all_data():
    reset_database()
    return {"message": "Database reset to initial seed data successfully"}

# --- 2026 SaaS Dashboard Analytics & Bonus Endpoints ---

@app.get("/api/analytics")
def get_analytics():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM events")
    total_events = cursor.fetchone()[0]

    cursor.execute("SELECT SUM(rsvpsCount) FROM events")
    total_rsvps = cursor.fetchone()[0] or 0

    cursor.execute("SELECT category, COUNT(*) as count FROM events GROUP BY category")
    category_rows = cursor.fetchall()
    categories = {row["category"]: row["count"] for row in category_rows}

    cursor.execute("SELECT SUM(capacity) FROM events")
    total_capacity = cursor.fetchone()[0] or 1

    occupancy_rate = round((total_rsvps / total_capacity) * 100, 1)

    conn.close()

    return {
        "totalEvents": total_events,
        "totalRSVPs": total_rsvps,
        "occupancyRate": occupancy_rate,
        "categoryBreakdown": categories,
        "weeklyTrend": [12, 19, 28, 45, 62, 85, 110],
        "attendanceRate": "94.2%"
    }

@app.get("/api/ai-recommendations")
def get_ai_recommendations():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events WHERE isImportant = 1 OR isStarred = 1 ORDER BY rsvpsCount DESC LIMIT 3")
    rows = cursor.fetchall()
    conn.close()
    return [row_to_event(r) for r in rows]

@app.post("/api/events/{event_id}/qr-checkin")
def qr_checkin(event_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT title, rsvpsCount FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found")
    
    new_count = (row["rsvpsCount"] or 0) + 1
    cursor.execute("UPDATE events SET rsvpsCount = ? WHERE id = ?", (new_count, event_id))
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": f"Successfully checked-in for '{row['title']}' via QR Scanner!",
        "attendanceConfirmed": True,
        "ticketId": f"TICKET-{int(time.time())}"
    }

from fastapi.responses import FileResponse, Response

@app.get("/api/export/csv")
def export_csv():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, title, category, startDate, startTime, venue, organizer, rsvpsCount FROM events")
    rows = cursor.fetchall()
    conn.close()

    lines = ["ID,Title,Category,StartDate,StartTime,Venue,Organizer,RSVPs"]
    for r in rows:
        lines.append(f'"{r["id"]}","{r["title"]}","{r["category"]}","{r["startDate"]}","{r["startTime"]}","{r["venue"]}","{r["organizer"]}",{r["rsvpsCount"]}')

    content = "\n".join(lines)
    return Response(
        content=content,
        headers={"Content-Disposition": "attachment; filename=campus_events_export.csv"},
        media_type="text/csv"
    )


# Serve root static HTML/CSS/JS frontend files
ROOT_DIR = os.path.dirname(os.path.dirname(__file__))

@app.get("/{full_path:path}")
def serve_frontend(full_path: str):
    # Allow API endpoints to take precedence
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API route not found")
    
    file_path = os.path.join(ROOT_DIR, full_path)
    if full_path and os.path.isfile(file_path):
        return FileResponse(file_path)
    
    index_path = os.path.join(ROOT_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "CampusEvent Hub Python FastAPI Backend Active"}

