import React, { useState, useEffect } from 'react';
import './Profile.css';

function Profile({ token }) {
  const [profile, setProfile] = useState({
    username: '',
    description: '',
    task_count: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editDescription, setEditDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setProfile(data);
      setEditDescription(data.description);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ description: editDescription }),
      });

      const data = await response.json();

      if (response.ok) {
        setProfile({ ...profile, description: editDescription });
        setIsEditing(false);
        setMessage('Profile updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Update failed');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Connection error. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditDescription(profile.description);
    setIsEditing(false);
    setMessage('');
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-card">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>My Profile</h2>
        
        <div className="profile-section">
          <label className="profile-label">Username</label>
          <p className="profile-value">{profile.username}</p>
        </div>

        <div className="profile-section">
          <label className="profile-label">Total Tasks</label>
          <p className="profile-value task-count">{profile.task_count}</p>
        </div>

        <div className="profile-section">
          <label className="profile-label">About Me</label>
          {isEditing ? (
            <form onSubmit={handleUpdate}>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="profile-textarea"
                placeholder="Tell us about yourself..."
                rows="5"
              />
              <div className="button-group">
                <button type="submit" className="btn btn-save">Save</button>
                <button type="button" onClick={handleCancel} className="btn btn-cancel">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="profile-description">
                {profile.description || 'No description yet. Click edit to add one!'}
              </p>
              <button onClick={() => setIsEditing(true)} className="btn btn-edit">
                Edit Description
              </button>
            </>
          )}
        </div>

        {message && (
          <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;

