from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os
import jwt
import datetime
from functools import wraps
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'

TASKS_FILE = 'tasks.json'
USERS_FILE = 'users.json'

def load_tasks():
    """Load tasks from JSON file."""
    if os.path.exists(TASKS_FILE):
        with open(TASKS_FILE, 'r') as f:
            return json.load(f)
    return []

def save_tasks(tasks):
    """Save tasks to JSON file."""
    with open(TASKS_FILE, 'w') as f:
        json.dump(tasks, f, indent=2)

def load_users():
    """Load users from JSON file."""
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    return []

def save_users(users):
    """Save users to JSON file."""
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def token_required(f):
    """Decorator to protect routes with JWT authentication."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        if token.startswith('Bearer '):
            token = token[7:]
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = data['username']
        except:
            return jsonify({'error': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user."""
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '')
    
    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400
    
    users = load_users()
    
    if any(user['username'] == username for user in users):
        return jsonify({'error': 'Username already exists'}), 400
    
    hashed_password = generate_password_hash(password)
    users.append({'username': username, 'password': hashed_password, 'description': ''})
    save_users(users)
    
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    """Login user and return JWT token."""
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '')
    
    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400
    
    users = load_users()
    user = next((u for u in users if u['username'] == username), None)
    
    if not user or not check_password_hash(user['password'], password):
        return jsonify({'error': 'Invalid username or password'}), 401
    
    token = jwt.encode({
        'username': username,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm='HS256')
    
    return jsonify({'token': token, 'username': username})

@app.route('/api/tasks', methods=['GET'])
@token_required
def get_tasks(current_user):
    """Get all tasks for the current user."""
    tasks = load_tasks()
    user_tasks = [task for task in tasks if task.get('user') == current_user]
    return jsonify(user_tasks)

@app.route('/api/tasks', methods=['POST'])
@token_required
def create_task(current_user):
    """Create a new task for the current user."""
    data = request.get_json()
    description = data.get('description', '')
    
    if not description:
        return jsonify({'error': 'Description is required'}), 400
    
    tasks = load_tasks()
    task_id = max([task['id'] for task in tasks], default=0) + 1
    task = {'id': task_id, 'description': description, 'user': current_user}
    tasks.append(task)
    save_tasks(tasks)
    
    return jsonify(task), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
@token_required
def update_task(current_user, task_id):
    """Update a task if it belongs to the current user."""
    data = request.get_json()
    new_description = data.get('description', '')
    
    if not new_description:
        return jsonify({'error': 'Description is required'}), 400
    
    tasks = load_tasks()
    for task in tasks:
        if task['id'] == task_id:
            if task.get('user') != current_user:
                return jsonify({'error': 'Unauthorized'}), 403
            task['description'] = new_description
            save_tasks(tasks)
            return jsonify(task)
    
    return jsonify({'error': 'Task not found'}), 404

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@token_required
def delete_task(current_user, task_id):
    """Delete a task if it belongs to the current user."""
    tasks = load_tasks()
    original_length = len(tasks)
    
    task_to_delete = next((task for task in tasks if task['id'] == task_id), None)
    if task_to_delete and task_to_delete.get('user') != current_user:
        return jsonify({'error': 'Unauthorized'}), 403
    
    tasks = [task for task in tasks if task['id'] != task_id]
    
    if len(tasks) == original_length:
        return jsonify({'error': 'Task not found'}), 404
    
    save_tasks(tasks)
    return '', 204

@app.route('/api/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    """Get profile information for the current user."""
    users = load_users()
    user = next((u for u in users if u['username'] == current_user), None)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    tasks = load_tasks()
    task_count = len([task for task in tasks if task.get('user') == current_user])
    
    return jsonify({
        'username': user['username'],
        'description': user.get('description', ''),
        'task_count': task_count
    })

@app.route('/api/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    """Update profile description for the current user."""
    data = request.get_json()
    new_description = data.get('description', '')
    
    users = load_users()
    for user in users:
        if user['username'] == current_user:
            user['description'] = new_description
            save_users(users)
            return jsonify({'message': 'Profile updated successfully', 'description': new_description})
    
    return jsonify({'error': 'User not found'}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
