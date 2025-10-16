import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './Login';
import Register from './Register';
import Profile from './Profile';
import Journal from './Journal';
import Clock from './Clock';

const API_URL = 'http://localhost:5000/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [showLogin, setShowLogin] = useState(true);
  const [currentView, setCurrentView] = useState('tasks');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUsername = localStorage.getItem('username');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    if (savedToken && savedUsername) {
      setToken(savedToken);
      setUsername(savedUsername);
      setIsAuthenticated(true);
    }
    
    setTheme(savedTheme);
    document.body.setAttribute('data-theme', savedTheme);
  }, []);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchTasks();
    }
  }, [isAuthenticated, token]);

  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleLogin = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
    setIsAuthenticated(true);
    localStorage.setItem('token', newToken);
    localStorage.setItem('username', newUsername);
  };

  const handleLogout = () => {
    setToken('');
    setUsername('');
    setIsAuthenticated(false);
    setTasks([]);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ description: newTask }),
      });
      const data = await response.json();
      setTasks([...tasks, data]);
      setNewTask('');
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      setTasks(tasks.filter((task) => task.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditingText(task.description);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEdit = async (id) => {
    if (!editingText.trim()) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ description: editingText }),
      });
      const data = await response.json();
      setTasks(tasks.map((task) => (task.id === id ? data : task)));
      setEditingId(null);
      setEditingText('');
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  if (!isAuthenticated) {
    return showLogin ? (
      <Login onLogin={handleLogin} onSwitchToRegister={() => setShowLogin(false)} />
    ) : (
      <Register onRegister={() => {}} onSwitchToLogin={() => setShowLogin(true)} />
    );
  }

  return (
    <div className="App">
      <div className="container">
        <div className="header">
          <h1>To-Do List App</h1>
          <Clock />
          <div className="user-info">
            <button onClick={toggleTheme} className="btn btn-theme" title="Toggle theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <span className="username">Welcome, {username}!</span>
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </div>
        </div>

        <div className="nav-tabs">
          <button 
            className={`nav-tab ${currentView === 'tasks' ? 'active' : ''}`}
            onClick={() => setCurrentView('tasks')}
          >
            My Tasks
          </button>
          <button 
            className={`nav-tab ${currentView === 'journal' ? 'active' : ''}`}
            onClick={() => setCurrentView('journal')}
          >
            Journal
          </button>
          <button 
            className={`nav-tab ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('profile')}
          >
            Profile
          </button>
        </div>

        {currentView === 'tasks' ? (
          <>
            <form onSubmit={createTask} className="add-task-form">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a new task..."
                className="task-input"
              />
              <button type="submit" className="btn btn-add">Add</button>
            </form>

            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task.id} className="task-item">
                  {editingId === task.id ? (
                    <div className="edit-mode">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="task-input"
                      />
                      <div className="button-group">
                        <button onClick={() => saveEdit(task.id)} className="btn btn-save">
                          Save
                        </button>
                        <button onClick={cancelEdit} className="btn btn-cancel">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="view-mode">
                      <span className="task-text">{task.description}</span>
                      <div className="button-group">
                        <button onClick={() => startEdit(task)} className="btn btn-edit">
                          Edit
                        </button>
                        <button onClick={() => deleteTask(task.id)} className="btn btn-delete">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {tasks.length === 0 && (
              <p className="empty-message">No tasks yet. Add one to get started!</p>
            )}
          </>
        ) : currentView === 'journal' ? (
          <Journal token={token} />
        ) : (
          <Profile token={token} />
        )}
      </div>
    </div>
  );
}

export default App;
