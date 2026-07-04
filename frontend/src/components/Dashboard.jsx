import React, { useState, useEffect } from 'react';
import { Users, BookOpen, MapPin, Layers, Calendar, RefreshCw } from 'lucide-react';

export default function Dashboard({ stats, onSeedData, apiBase }) {
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    await onSeedData();
    setLoading(false);
  };

  return (
    <div className="dashboard-tab">
      <div className="banner">
        <div className="banner-text">
          👋 Welcome to the <strong>AI-Based Smart Timetable Assistant</strong>! Click <strong>Seed Database</strong> below to quickly load demo data and start generating.
        </div>
        <button 
          onClick={handleSeed} 
          disabled={loading}
          className="btn btn-primary"
          style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)', fontSize: '0.85rem', padding: '0.5rem 1rem' }}
        >
          <RefreshCw className={loading ? 'animate-spin' : ''} size={16} />
          {loading ? 'Seeding...' : 'Seed Database'}
        </button>
      </div>

      <div className="grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card stat-card">
          <div className="stat-icon primary">
            <Layers size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.departments}</div>
            <div className="stat-label">Departments</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon secondary">
            <Users size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.faculty}</div>
            <div className="stat-label">Faculty Members</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon success">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.subjects}</div>
            <div className="stat-label">Subjects</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon warning">
            <MapPin size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.rooms}</div>
            <div className="stat-label">Lecture Rooms / Labs</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar className="text-primary" size={20} /> System Steps & Usage
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontWeight: 'bold', justifyContent: 'center' }}>1</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem' }}>Seed Database or Configure Settings</strong>
                Seed with preconfigured CSE and ECE profiles, or add your custom Faculty, Subjects, Rooms, and Timeslots.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(168, 85, 247, 0.1)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontWeight: 'bold', justifyContent: 'center' }}>2</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem' }}>Map Course Assignments</strong>
                Select a class and assign which faculty teaches which subject and in which lecture hall.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontWeight: 'bold', justifyContent: 'center' }}>3</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem' }}>Generate & Export Timetable</strong>
                Go to the generator page to let the backtracking AI optimize the conflict-free grid, resolve constraints, edit slots manually, and export.
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.25rem' }}>Active Constraints Engaged</h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--success)' }}>✓</span> <strong>No Teacher Overlap:</strong> Faculty cannot teach two classes simultaneously.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--success)' }}>✓</span> <strong>No Room Double-Booking:</strong> Lecture halls can host at most one session.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--success)' }}>✓</span> <strong>Faculty Unavailability:</strong> Auto-blocks scheduling during selected personal slots.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--success)' }}>✓</span> <strong>Consecutive Labs:</strong> Laboratory courses are automatically scheduled as multi-period blocks.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--success)' }}>✓</span> <strong>Max Workload Check:</strong> Prevents faculty from exceeding set maximum weekly lecture limit.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
