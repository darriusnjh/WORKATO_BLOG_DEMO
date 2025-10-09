import React, { useState, useEffect } from 'react';
import './Journal.css';

function Journal({ token }) {
  const [journals, setJournals] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [currentEntry, setCurrentEntry] = useState({ id: null, content: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    fetchJournals();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchJournalByDate(selectedDate);
    }
  }, [selectedDate]);

  const fetchJournals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/journals', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setJournals(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching journals:', error);
      setLoading(false);
    }
  };

  const fetchJournalByDate = async (date) => {
    try {
      const response = await fetch(`http://localhost:5000/api/journals/${date}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setCurrentEntry({ id: data.id || null, content: data.content || '' });
      setIsEditing(!data.id); // Auto-edit if new entry
    } catch (error) {
      console.error('Error fetching journal entry:', error);
    }
  };

  const saveJournal = async () => {
    setMessage('');
    
    try {
      if (currentEntry.id) {
        // Update existing entry
        const response = await fetch(`http://localhost:5000/api/journals/${currentEntry.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ content: currentEntry.content }),
        });

        if (response.ok) {
          setMessage('Journal entry updated!');
          setIsEditing(false);
          fetchJournals();
        }
      } else {
        // Create new entry
        const response = await fetch('http://localhost:5000/api/journals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ date: selectedDate, content: currentEntry.content }),
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentEntry({ id: data.id, content: data.content });
          setMessage('Journal entry saved!');
          setIsEditing(false);
          fetchJournals();
        }
      }
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving journal:', error);
      setMessage('Error saving entry');
    }
  };

  const deleteJournal = async () => {
    if (!currentEntry.id) return;
    
    if (!window.confirm('Are you sure you want to delete this journal entry?')) {
      return;
    }

    try {
      await fetch(`http://localhost:5000/api/journals/${currentEntry.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      setCurrentEntry({ id: null, content: '' });
      setIsEditing(true);
      setMessage('Journal entry deleted');
      fetchJournals();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting journal:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return <div className="journal-container"><p>Loading...</p></div>;
  }

  return (
    <div className="journal-container">
      <div className="journal-layout">
        <div className="journal-sidebar">
          <h3>Journal Entries</h3>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="date-picker"
          />
          <div className="journal-list">
            {journals.length === 0 ? (
              <p className="no-entries">No entries yet. Select a date to start!</p>
            ) : (
              journals.map((journal) => (
                <div
                  key={journal.id}
                  className={`journal-list-item ${selectedDate === journal.date ? 'active' : ''}`}
                  onClick={() => setSelectedDate(journal.date)}
                >
                  <div className="journal-date">{formatDate(journal.date)}</div>
                  <div className="journal-preview">
                    {journal.content.substring(0, 50)}
                    {journal.content.length > 50 ? '...' : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="journal-main">
          <div className="journal-header">
            <h2>{formatDate(selectedDate)}</h2>
            <div className="button-group">
              {!isEditing && currentEntry.id && (
                <>
                  <button onClick={() => setIsEditing(true)} className="btn btn-edit">
                    Edit
                  </button>
                  <button onClick={deleteJournal} className="btn btn-delete">
                    Delete
                  </button>
                </>
              )}
              {isEditing && (
                <>
                  <button onClick={saveJournal} className="btn btn-save">
                    Save
                  </button>
                  {currentEntry.id && (
                    <button onClick={() => setIsEditing(false)} className="btn btn-cancel">
                      Cancel
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
              {message}
            </div>
          )}

          <div className="journal-content">
            {isEditing ? (
              <textarea
                value={currentEntry.content}
                onChange={(e) => setCurrentEntry({ ...currentEntry, content: e.target.value })}
                className="journal-textarea"
                placeholder="Write your thoughts for today..."
              />
            ) : (
              <div className="journal-display">
                {currentEntry.content || 'No entry for this date yet. Click Edit to start writing!'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Journal;

