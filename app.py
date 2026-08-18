import os
import sqlite3
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')
DB_FILE = os.path.join(os.path.dirname(__file__), 'events.db')

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('DROP TABLE IF EXISTS events')
    cursor.execute('''
        CREATE TABLE events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            department TEXT NOT NULL,
            date TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            location TEXT NOT NULL,
            organizer TEXT,
            relative_badge TEXT,
            status TEXT DEFAULT 'Scheduled',
            is_attending INTEGER DEFAULT 0,
            is_starred INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    initial_events = [
        (
            "Hands-on Workshop: React 19 & Full-Stack SaaS",
            "Practical coding session building modern SaaS apps with React 19, Server Components, Vite, and Tailwind CSS. Learn deployment best practices.",
            "Workshop",
            "Computer Science",
            "2026-08-18",
            "09:00",
            "12:30",
            "Innovation & Incubation Center",
            "Tech Club",
            "Active Now",
            "Happening Today",
            1,
            1
        ),
        (
            "Inter-Departmental Annual Basketball Championship Finals",
            "Cheer for your department in the grand finals between CS Warriors and Mechanical Titans! Trophy ceremony and awards distribution.",
            "Sports",
            "Sports Dept",
            "2026-08-19",
            "16:00",
            "19:00",
            "University Indoor Sports Arena",
            "Sports Council",
            "Tomorrow",
            "Upcoming",
            1,
            1
        ),
        (
            "Faculty Senate Monthly Policy & Academic Planning Meeting",
            "Monthly assembly for department heads and senior faculty to discuss curriculum updates, research grants, and student affairs.",
            "Meeting",
            "Administration",
            "2026-08-20",
            "11:00",
            "13:00",
            "Administrative Building",
            "Faculty Senate",
            "In 2 Days",
            "Upcoming",
            0,
            0
        ),
        (
            "National Founders Day & Independence Academic Holiday",
            "Official university holiday. All academic classes, laboratories, and administrative offices will remain closed across campus.",
            "Holiday",
            "All Departments",
            "2026-08-22",
            "00:00",
            "23:59",
            "Entire Campus",
            "University Mgmt",
            "In 4 Days",
            "Upcoming",
            0,
            0
        ),
        (
            "Career & Internship Expo 2026: 50+ Top Tech & Fortune Companies",
            "Annual placement drive featuring recruiters from top tech companies, research labs, and finance firms. Resume review sessions included.",
            "Academic",
            "Computer Science",
            "2026-08-24",
            "09:30",
            "17:00",
            "Central Student Center & Career Complex",
            "Placement Cell",
            "In 6 Days",
            "Upcoming",
            1,
            1
        ),
        (
            "Guest Lecture: Sustainable Energy Systems & Smart Power Grids",
            "Expert address on renewable grid integrations, battery energy storage systems, and next-generation power distribution.",
            "Seminar",
            "Electronics",
            "2026-08-26",
            "14:00",
            "16:00",
            "Electrical Sciences Block",
            "EEE Department",
            "In 8 Days",
            "Upcoming",
            0,
            0
        ),
        (
            "24-Hour Campus Hackathon: CodeForGood 2026",
            "Compete in teams of 2-4 to build solutions for social impact, environmental sustainability, and healthcare innovation.",
            "Workshop",
            "Computer Science",
            "2026-08-29",
            "10:00",
            "10:00",
            "Central Library High-Performance Computing Lab",
            "Dev Club",
            "In 11 Days",
            "Upcoming",
            1,
            1
        ),
        (
            "Research Methodology & Grant Writing Workshop",
            "Interactive guidance for postgraduate students and scholars on writing high-impact research papers and grant applications.",
            "Academic",
            "Research Wing",
            "2026-08-14",
            "10:00",
            "13:00",
            "Seminar Hall 2",
            "Research Cell",
            "Past",
            "Completed",
            0,
            0
        ),
        (
            "Annual Inter-College Cultural Auditions",
            "Talent hunt for music, drama, dance, and fine arts entries for the upcoming inter-university festival.",
            "Cultural",
            "Arts & Culture",
            "2026-08-17",
            "10:00",
            "13:00",
            "Cultural Center Auditorium",
            "Arts Society",
            "Past",
            "Completed",
            1,
            1
        ),
        (
            "Mid-Semester Examination: Data Structures",
            "Mandatory written exam for sophomore computer science engineering students.",
            "Exam",
            "Computer Science",
            "2026-08-17",
            "14:00",
            "17:00",
            "Examination Hall 1",
            "Exam Controller",
            "Past",
            "Completed",
            0,
            1
        ),
        (
            "Cultural Club Acoustic Jam Night",
            "Live unplugged acoustic musical performances and open mic session for students.",
            "Cultural",
            "Arts & Culture",
            "2026-08-17",
            "18:00",
            "21:00",
            "Open Air Amphitheatre",
            "Music Club",
            "Past",
            "Completed",
            1,
            1
        ),
        (
            "Annual Drama Club Stage Play: The Horizon",
            "Theatrical production performed by campus drama society members.",
            "Cultural",
            "Arts & Culture",
            "2026-08-31",
            "17:00",
            "20:00",
            "Main Auditorium",
            "Dramatics Club",
            "In 13 Days",
            "Upcoming",
            1,
            1
        )
    ]
    
    cursor.executemany('''
        INSERT INTO events (
            title, description, category, department, date, start_time, end_time,
            location, organizer, relative_badge, status, is_attending, is_starred
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', initial_events)
        
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/stats', methods=['GET'])
def get_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    today_date = "2026-08-18"
    
    cursor.execute('SELECT COUNT(*) FROM events')
    total_events = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM events WHERE date = ?', (today_date,))
    happening_today = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM events WHERE date > ?', (today_date,))
    upcoming = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM events WHERE date < ?', (today_date,))
    completed = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM events WHERE is_starred = 1')
    saved_starred = cursor.fetchone()[0]
    
    conn.close()
    
    return jsonify({
        'total_events': total_events,
        'happening_today': happening_today,
        'upcoming': upcoming,
        'completed': completed,
        'saved_starred': saved_starred
    })

@app.route('/api/highlights', methods=['GET'])
def get_highlights():
    conn = get_db_connection()
    cursor = conn.cursor()
    today_date = "2026-08-18"
    
    cursor.execute('SELECT * FROM events WHERE date > ? ORDER BY date ASC LIMIT 6', (today_date,))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    notifs = [
        {
            "id": "n-1",
            "title": "Hands-on Workshop: React 19",
            "message": "Starts today at 09:00 AM in Innovation & Incubation Center.",
            "timestamp": "10 mins ago",
            "isRead": False
        },
        {
            "id": "n-2",
            "title": "Basketball Championship Finals",
            "message": "Tomorrow at 16:00 PM @ University Indoor Sports Arena.",
            "timestamp": "1 hour ago",
            "isRead": False
        },
        {
            "id": "n-3",
            "title": "Career & Internship Expo 2026",
            "message": "50+ Top Tech Companies participating. Register early!",
            "timestamp": "3 hours ago",
            "isRead": True
        }
    ]
    return jsonify(notifs)

@app.route('/api/events', methods=['GET'])
def get_events():
    category = request.args.get('category')
    search = request.args.get('search')
    department = request.args.get('department')
    view = request.args.get('view')
    
    query = "SELECT * FROM events WHERE 1=1"
    params = []
    today_date = "2026-08-18"
    
    if view == 'today':
        query += " AND date = ?"
        params.append(today_date)
    elif view == 'starred':
        query += " AND is_starred = 1"
    elif view == 'upcoming':
        query += " AND date > ?"
        params.append(today_date)
    elif view == 'completed':
        query += " AND date < ?"
        params.append(today_date)
        
    if category and category != 'All' and category != 'All Categories':
        query += " AND category = ?"
        params.append(category)
        
    if department and department != 'All' and department != 'All Departments':
        query += " AND department = ?"
        params.append(department)
        
    if search:
        query += " AND (title LIKE ? OR description LIKE ? OR location LIKE ?)"
        search_param = f"%{search}%"
        params.extend([search_param, search_param, search_param])
        
    query += " ORDER BY date ASC, start_time ASC"
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    result = []
    for r in rows:
        item = dict(r)
        item['startDate'] = item['date']
        item['startTime'] = item['start_time']
        item['endTime'] = item['end_time']
        item['venue'] = item['location']
        item['isStarred'] = bool(item['is_starred'])
        item['isRSVPed'] = bool(item['is_attending'])
        item['rsvpsCount'] = 45 if item['is_attending'] else 12
        item['capacity'] = 100
        result.append(item)
        
    return jsonify(result)

@app.route('/api/events', methods=['POST'])
def add_event():
    data = request.json
    title = data.get('title')
    description = data.get('description', '')
    category = data.get('category', 'Workshop')
    department = data.get('department', 'General')
    date = data.get('date', data.get('startDate', '2026-08-18'))
    start_time = data.get('start_time', data.get('startTime', '09:00'))
    end_time = data.get('end_time', data.get('endTime', '12:30'))
    location = data.get('location', data.get('venue', 'Campus Hall'))
    organizer = data.get('organizer', 'Student Council')
    
    today_date = "2026-08-18"
    status = 'Happening Today' if date == today_date else ('Upcoming' if date > today_date else 'Completed')
    relative_badge = "Newly Added"
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO events (title, description, category, department, date, start_time, end_time, location, organizer, relative_badge, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (title, description, category, department, date, start_time, end_time, location, organizer, relative_badge, status))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    
    return jsonify({'message': 'Event created successfully', 'id': new_id}), 201

@app.route('/api/events/<int:event_id>/star', methods=['POST', 'PATCH'])
def toggle_star(event_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT is_starred FROM events WHERE id = ?', (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({'error': 'Event not found'}), 404
        
    new_star = 0 if row['is_starred'] else 1
    cursor.execute('UPDATE events SET is_starred = ? WHERE id = ?', (new_star, event_id))
    conn.commit()
    conn.close()
    return jsonify({'id': event_id, 'is_starred': bool(new_star), 'isStarred': bool(new_star)})

@app.route('/api/events/<int:event_id>/rsvp', methods=['POST', 'PATCH'])
def toggle_rsvp(event_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT is_attending FROM events WHERE id = ?', (event_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({'error': 'Event not found'}), 404
        
    new_rsvp = 0 if row['is_attending'] else 1
    cursor.execute('UPDATE events SET is_attending = ? WHERE id = ?', (new_rsvp, event_id))
    conn.commit()
    conn.close()
    return jsonify({'id': event_id, 'is_attending': bool(new_rsvp), 'isRSVPed': bool(new_rsvp)})

@app.route('/api/reset-db', methods=['POST'])
def reset_db_endpoint():
    init_db()
    return jsonify({'message': 'Database reset successfully!'})

@app.route('/api/events/<int:event_id>', methods=['DELETE'])
def delete_event(event_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM events WHERE id = ?', (event_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Event deleted', 'id': event_id})

if __name__ == '__main__':
    init_db()
    print("Campus Event server running on http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
