import sqlite3
import json
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "events.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def get_offset_date_str(offset_days: int) -> str:
    date = datetime.now() + timedelta(days=offset_days)
    return date.strftime("%Y-%m-%d")

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        startDate TEXT NOT NULL,
        startTime TEXT NOT NULL,
        endDate TEXT NOT NULL,
        endTime TEXT NOT NULL,
        venue TEXT NOT NULL,
        roomNo TEXT,
        organizer TEXT NOT NULL,
        department TEXT NOT NULL,
        description TEXT NOT NULL,
        contactEmail TEXT NOT NULL,
        contactPhone TEXT NOT NULL,
        speaker TEXT,
        targetAudience TEXT NOT NULL,
        isImportant INTEGER DEFAULT 0,
        isStarred INTEGER DEFAULT 0,
        capacity INTEGER DEFAULT 100,
        rsvpsCount INTEGER DEFAULT 0,
        isRSVPed INTEGER DEFAULT 0,
        hasReminder INTEGER DEFAULT 0,
        status TEXT NOT NULL,
        tags TEXT,
        bannerGradient TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        eventId TEXT,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        type TEXT NOT NULL,
        isRead INTEGER DEFAULT 0
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student'
    )
    """)

    conn.commit()

    # Seed data if empty
    cursor.execute("SELECT COUNT(*) FROM events")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_data(conn)

    conn.close()

def seed_data(conn):
    cursor = conn.cursor()
    
    mock_events = [
        {
            "id": "evt-1",
            "title": "Annual Inter-College AI & Robotics Summit 2026",
            "category": "Seminar",
            "startDate": get_offset_date_str(0),
            "startTime": "10:00",
            "endDate": get_offset_date_str(0),
            "endTime": "13:00",
            "venue": "Main University Auditorium",
            "roomNo": "Hall A1",
            "organizer": "Dept. of Computer Science & Engineering",
            "department": "Computer Science",
            "description": "Join industry visionaries, AI researchers, and student innovators for keynote talks, live demos of autonomous robotics projects, and panel discussions on Next-Gen Generative Models.",
            "contactEmail": "cs.events@university.edu",
            "contactPhone": "+1 (555) 234-5678",
            "speaker": "Dr. Aris Thorne (Google DeepMind AI Lead)",
            "targetAudience": "All",
            "isImportant": 1,
            "isStarred": 1,
            "capacity": 450,
            "rsvpsCount": 382,
            "isRSVPed": 1,
            "hasReminder": 1,
            "status": "Happening Now",
            "tags": json.dumps(["Artificial Intelligence", "Robotics", "Keynote", "Innovation"]),
            "bannerGradient": "from-violet-600 to-indigo-800"
        },
        {
            "id": "evt-2",
            "title": "Mid-Semester Examination: Data Structures & Algorithms",
            "category": "Exam",
            "startDate": get_offset_date_str(0),
            "startTime": "14:30",
            "endDate": get_offset_date_str(0),
            "endTime": "17:00",
            "venue": "Science Block II",
            "roomNo": "Exam Center 302",
            "organizer": "Office of Academic Controller",
            "department": "Academics",
            "description": "Mandatory proctored mid-semester written examination for all 2nd-year B.Tech students. Bring hall tickets and university ID cards.",
            "contactEmail": "exams@university.edu",
            "contactPhone": "+1 (555) 987-6543",
            "speaker": "Prof. Marcus Vance (Chief Examiner)",
            "targetAudience": "Students",
            "isImportant": 1,
            "isStarred": 1,
            "capacity": 200,
            "rsvpsCount": 195,
            "isRSVPed": 0,
            "hasReminder": 1,
            "status": "Happening Now",
            "tags": json.dumps(["Exam", "DSA", "Academics", "Mandatory"]),
            "bannerGradient": "from-rose-600 to-amber-600"
        },
        {
            "id": "evt-3",
            "title": "National Level Web3 & Hackathon BootCamp",
            "category": "Workshop",
            "startDate": get_offset_date_str(1),
            "startTime": "09:00",
            "endDate": get_offset_date_str(2),
            "endTime": "18:00",
            "venue": "Innovation Hub & Incubation Lab",
            "roomNo": "Lab 4B",
            "organizer": "Developer Student Club & IEEE Student Branch",
            "department": "Computer Science",
            "description": "A 36-hour intense hackathon focused on Decentralized Apps, Smart Contracts, and Zero-Knowledge Proofs. Over $10,000 in bounties to be won!",
            "contactEmail": "hackathon@university.edu",
            "contactPhone": "+1 (555) 345-6789",
            "speaker": "Elena Rostova (Ethereum Core Contributor)",
            "targetAudience": "Students",
            "isImportant": 1,
            "isStarred": 0,
            "capacity": 150,
            "rsvpsCount": 142,
            "isRSVPed": 0,
            "hasReminder": 0,
            "status": "Upcoming",
            "tags": json.dumps(["Hackathon", "Web3", "Coding", "Bounties"]),
            "bannerGradient": "from-cyan-600 to-blue-700"
        },
        {
            "id": "evt-4",
            "title": "Spring Inter-Departmental Sports Meet 2026",
            "category": "Sports",
            "startDate": get_offset_date_str(3),
            "startTime": "08:00",
            "endDate": get_offset_date_str(5),
            "endTime": "18:00",
            "venue": "University Sports Complex",
            "roomNo": "Outdoor Arena & Courts",
            "organizer": "Department of Physical Education",
            "department": "Sports",
            "description": "Annual athletics meet featuring Football, Basketball, Track & Field, Badminton, and Table Tennis competitions across departments.",
            "contactEmail": "sports@university.edu",
            "contactPhone": "+1 (555) 456-7890",
            "speaker": "Coach David Miller",
            "targetAudience": "All",
            "isImportant": 0,
            "isStarred": 1,
            "capacity": 600,
            "rsvpsCount": 420,
            "isRSVPed": 1,
            "hasReminder": 1,
            "status": "Upcoming",
            "tags": json.dumps(["Sports", "Athletics", "Football", "Fitness"]),
            "bannerGradient": "from-emerald-600 to-teal-700"
        },
        {
            "id": "evt-5",
            "title": "Cultural Fest 2026: Harmony & Rhythms",
            "category": "Cultural",
            "startDate": get_offset_date_str(7),
            "startTime": "17:00",
            "endDate": get_offset_date_str(8),
            "endTime": "22:00",
            "venue": "Open Air Amphitheatre",
            "roomNo": "Main Stage",
            "organizer": "Student Cultural Committee",
            "department": "Cultural Arts",
            "description": "The biggest campus fest of the year! Live musical performances, choreography battles, fashion show, drama skits, and celebrity guest DJ.",
            "contactEmail": "culturalfest@university.edu",
            "contactPhone": "+1 (555) 567-8901",
            "speaker": "Special Guest Band: The Echoes",
            "targetAudience": "All",
            "isImportant": 1,
            "isStarred": 0,
            "capacity": 1200,
            "rsvpsCount": 980,
            "isRSVPed": 0,
            "hasReminder": 0,
            "status": "Upcoming",
            "tags": json.dumps(["Cultural", "Music", "Dance", "Celebration"]),
            "bannerGradient": "from-fuchsia-600 to-pink-600"
        }
    ]

    for evt in mock_events:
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
        """, evt)

    mock_notifs = [
        {
            "id": "notif-1",
            "eventId": "evt-1",
            "title": "Event Starting Soon!",
            "message": "Annual Inter-College AI Summit 2026 is starting at 10:00 AM in the Auditorium.",
            "timestamp": "10 mins ago",
            "type": "reminder",
            "isRead": 0
        },
        {
            "id": "notif-2",
            "eventId": "evt-3",
            "title": "Hackathon Registration Open",
            "message": "Seats are filling fast for Web3 & Hackathon BootCamp. RSVP now to reserve your spot.",
            "timestamp": "2 hours ago",
            "type": "new_event",
            "isRead": 0
        },
        {
            "id": "notif-3",
            "eventId": "evt-2",
            "title": "Exam Schedule Updated",
            "message": "DSA Mid-Semester exam room confirmed: Science Block II - Room 302.",
            "timestamp": "1 day ago",
            "type": "update",
            "isRead": 1
        }
    ]

    for n in mock_notifs:
        cursor.execute("""
        INSERT INTO notifications (id, eventId, title, message, timestamp, type, isRead)
        VALUES (:id, :eventId, :title, :message, :timestamp, :type, :isRead)
        """, n)

    conn.commit()

def reset_database():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DROP TABLE IF EXISTS events")
    cursor.execute("DROP TABLE IF EXISTS notifications")
    conn.commit()
    conn.close()
    init_db()
