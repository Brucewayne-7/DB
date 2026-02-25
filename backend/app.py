from flask import Flask, request, jsonify
from flask_cors import CORS
import face_recognition
import cv2
import numpy as np
import sqlite3
from datetime import datetime, timedelta
import base64
import io
from PIL import Image
import json
import jwt
import datetime
from flask import Flask, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
from pymongo import MongoClient
from functools import wraps
from pymongo.errors import ConnectionFailure

app = Flask(__name__)
CORS(app)
SECRET_KEY = "your_secret_key_change_this"

try:
    client = MongoClient("mongodb+srv://kirankumarpoola1_db_user:kiran55@cluster0.o5ltzwd.mongodb.net/",
        serverSelectionTimeoutMS=5000
    )

    # Force connection check
    client.admin.command('ping')
    db = client["face_attendance_db"]

    users_collection = db["users"]
    attendance_collection = db["attendance"]

    print("✅ MongoDB Connected Successfully")

except ConnectionFailure:
    print("❌ MongoDB Connection Failed")
DATABASE = 'attendance.db'

def init_db():
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS students
                 (id INTEGER PRIMARY KEY, student_id TEXT UNIQUE, name TEXT, email TEXT, encoding BLOB)''')
    c.execute('''CREATE TABLE IF NOT EXISTS attendance
                 (id INTEGER PRIMARY KEY, student_id TEXT, timestamp TEXT, confidence REAL, status TEXT)''')
                  
    conn.commit()
    
    
    # Seed data if empty
    c.execute("SELECT COUNT(*) FROM attendance")
    if c.fetchone()[0] == 0:
        seed_data(conn)
    
    conn.close()

def seed_data(conn):
    """Generate realistic synthetic attendance data"""
    np.random.seed(42)
    c = conn.cursor()
    
    student_names = ['Aarav Sharma', 'Priya Verma', 'Arjun Singh', 'Divya Patel', 'Nikhil Kumar',
                     'Ananya Gupta', 'Rohan Iyer', 'Aditi Nair', 'Vihaan Rao', 'Ishita Mishra']
    
    # Create dummy student encodings (in reality, these would be actual face encodings)
    for i, name in enumerate(student_names):
        student_id = f"STU{1000+i}"
        email = f"student.{name.lower().replace(' ', '.')}@university.edu"
        
        # Create fake encoding (normally this would be real face data)
        fake_encoding = np.random.randn(128).astype(np.float64)
        encoding_blob = fake_encoding.tobytes()
        
        c.execute('INSERT OR REPLACE INTO students VALUES (NULL, ?, ?, ?, ?)',
                 (student_id, name, email, encoding_blob))
    
    # Generate 100 attendance records
    for i in range(100):
        student_id = f"STU{1000 + np.random.randint(0, len(student_names))}"
        
        # Attendance during working hours (9 AM to 5 PM)
        days_ago = np.random.randint(0, 30)
        hour = np.random.randint(9, 17)
        minute = np.random.randint(0, 60)
        
        timestamp = (datetime.now() - timedelta(days=days_ago)).replace(hour=hour, minute=minute)
        
        # Realistic confidence scores
        if np.random.random() < 0.1:  # 10% low confidence matches
            confidence = np.random.uniform(0.60, 0.75)
            status = 'present'
        else:  # 90% high confidence matches
            confidence = np.random.uniform(0.85, 0.99)
            status = 'present'
        
        c.execute('INSERT INTO attendance VALUES (NULL, ?, ?, ?, ?)',
                 (student_id, timestamp.isoformat(), round(confidence, 4), status))
    
    conn.commit()

init_db()

def get_face_encoding(image_path_or_bytes):
    """Extract face encoding from image"""
    try:
        if isinstance(image_path_or_bytes, bytes):
            image = Image.open(io.BytesIO(image_path_or_bytes))
            image_np = np.array(image)
        else:
            image_np = cv2.imread(image_path_or_bytes)
            image_np = cv2.cvtColor(image_np, cv2.COLOR_BGR2RGB)
        
        face_encodings = face_recognition.face_encodings(image_np)
        return face_encodings[0] if face_encodings else None
    except Exception as e:
        print(f"Error getting face encoding: {e}")
        return None

@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.get_json()   

    print("Received data:", data)  

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"error": "Missing required fields"}), 400

    # Check if user already exists
    existing_user = users_collection.find_one({"email": email})
    if existing_user:
        return jsonify({"error": "User already exists"}), 400

    hashed_password = generate_password_hash(password)

    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password
    })

    return jsonify({"message": "User registered successfully"}), 201



@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    user = users_collection.find_one({"email": email})

    if not user:
        return jsonify({"error": "User not found"}), 404

    if not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid password"}), 401

    token = jwt.encode({
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    }, SECRET_KEY, algorithm="HS256")

    return jsonify({
        "message": "Login successful",
        "token": token
    })

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        token = None

        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1]

        if not token:
            return jsonify({'error': 'Token is missing'}), 401

        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            request.user = data
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except:
            return jsonify({'error': 'Invalid token'}), 401

        return f(*args, **kwargs)

    return decorated


@app.route('/api/profile', methods=['GET'])
@token_required
def profile():
    return jsonify({
        "message": "Protected route accessed",
        "user": request.user
    }), 200

@app.route('/api/register-face', methods=['POST'])
def register_face():
    try:
        student_id = request.form.get('student_id')
        name = request.form.get('name')
        email = request.form.get('email')
        image_file = request.files.get('image')
        
        if not all([student_id, name, email, image_file]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        image_bytes = image_file.read()
        face_encoding = get_face_encoding(image_bytes)
        
        if face_encoding is None:
            return jsonify({'error': 'No face detected in image'}), 400
        
        encoding_blob = face_encoding.tobytes()
        
        conn = sqlite3.connect(DATABASE)
        c = conn.cursor()
        c.execute('INSERT OR REPLACE INTO students VALUES (NULL, ?, ?, ?, ?)',
                 (student_id, name, email, encoding_blob))
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'Face registered successfully',
            'student_id': student_id,
            'name': name,
            'email': email
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/mark-attendance', methods=['POST'])
def mark_attendance():
    try:
        image_file = request.files.get('image')
        if not image_file:
            return jsonify({'error': 'No image provided'}), 400
        
        image_bytes = image_file.read()
        test_encoding = get_face_encoding(image_bytes)
        
        if test_encoding is None:
            return jsonify({'error': 'No face detected'}), 400
        
        conn = sqlite3.connect(DATABASE)
        c = conn.cursor()
        c.execute('SELECT student_id, name, encoding FROM students')
        students = c.fetchall()
        conn.close()
        
        best_match = None
        best_confidence = 0
        
        for student_id, name, encoding_blob in students:
            stored_encoding = np.frombuffer(encoding_blob, dtype=np.float64)
            distance = face_recognition.face_distance([stored_encoding], test_encoding)[0]
            confidence = 1 - distance
            
            if confidence > best_confidence and confidence > 0.6:
                best_confidence = confidence
                best_match = (student_id, name)
        
        if best_match:
            student_id, name = best_match
            status = 'present'
            
            conn = sqlite3.connect(DATABASE)
            c = conn.cursor()
            c.execute('INSERT INTO attendance VALUES (NULL, ?, ?, ?, ?)',
                     (student_id, datetime.now().isoformat(), best_confidence, status))
            conn.commit()
            conn.close()
            
            return jsonify({
                'message': 'Attendance marked',
                'student_id': student_id,
                'name': name,
                'confidence': float(best_confidence),
                'status': status,
                'timestamp': datetime.now().isoformat()
            })
        else:
            return jsonify({'error': 'Face not recognized', 'confidence': float(best_confidence)}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/attendance', methods=['GET'])
def get_attendance():
    try:
        student_id = request.args.get('student_id')
        days = int(request.args.get('days', 30))
        
        conn = sqlite3.connect(DATABASE)
        c = conn.cursor()
        
        if student_id:
            c.execute('''SELECT student_id, timestamp, confidence, status FROM attendance 
                        WHERE student_id = ? AND datetime(timestamp) > datetime('now', '-' || ? || ' days')
                        ORDER BY timestamp DESC''', (student_id, days))
        else:
            c.execute('''SELECT student_id, timestamp, confidence, status FROM attendance 
                        WHERE datetime(timestamp) > datetime('now', '-' || ? || ' days')
                        ORDER BY timestamp DESC''', (days,))
        
        records = c.fetchall()
        conn.close()
        
        return jsonify({
            'total_records': len(records),
            'records': [
                {
                    'student_id': r[0],
                    'timestamp': r[1],
                    'confidence': r[2],
                    'status': r[3]
                } for r in records
            ]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/reports', methods=['GET'])
def get_reports():
    try:
        conn = sqlite3.connect(DATABASE)
        c = conn.cursor()
        
        c.execute('''SELECT student_id, COUNT(*) as present_days, AVG(confidence) as avg_confidence
                    FROM attendance WHERE status = 'present'
                    GROUP BY student_id''')
        attendance_summary = c.fetchall()
        
        c.execute('SELECT COUNT(DISTINCT student_id) FROM students')
        total_students = c.fetchone()[0]
        
        conn.close()
        
        return jsonify({
            'total_students': total_students,
            'attendance_rate': len(attendance_summary) / max(total_students, 1) if total_students > 0 else 0,
            'summary': [
                {
                    'student_id': r[0],
                    'present_days': r[1],
                    'avg_confidence': r[2]
                } for r in attendance_summary
            ]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True, use_reloader=False)
