import React, { useState } from 'react';
import { Users, BookOpen, MapPin, Layers, Calendar, RefreshCw, CheckCircle, TrendingUp, Cpu, Award } from 'lucide-react';

export default function Dashboard({ stats, onSeedData, apiBase }) {
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    await onSeedData();
    setLoading(false);
  };

  return (
    <div className="dashboard-tab">

      {/* KPI Cards Grid */}
      <div className="grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="stat-icon primary">
            <Layers size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.departments}</div>
            <div className="stat-label">Departments</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
              <TrendingUp size={12} /> Active & Configured
            </div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon secondary">
            <Users size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.faculty}</div>
            <div className="stat-label">Faculty Members</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
              <CheckCircle size={12} /> Workloads Monitored
            </div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon success">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.subjects}</div>
            <div className="stat-label">Subjects</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
              Theory & Lab Cores
            </div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon warning">
            <MapPin size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.rooms}</div>
            <div className="stat-label">Lecture Halls & Labs</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
              Classroom allocations
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Steps & Active constraints */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
            <Calendar className="text-primary" size={20} /> System Steps & Usage
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(37, 99, 235, 0.08)', color: 'var(--primary)', display: 'flex', alignItems: 'center', fontWeight: '800', justifyContent: 'center' }}>1</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem', fontSize: '0.95rem' }}>Seed Database or Configure Settings</strong>
                Seed with preconfigured CSE and ECE profiles, or add custom Faculty, Subjects, Rooms, and Timeslots.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(79, 70, 229, 0.08)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', fontWeight: '800', justifyContent: 'center' }}>2</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem', fontSize: '0.95rem' }}>Map Course Assignments</strong>
                Select a class and assign which faculty teaches which subject and in which lecture hall.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--success)', display: 'flex', alignItems: 'center', fontWeight: '800', justifyContent: 'center' }}>3</div>
              <div>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.15rem', fontSize: '0.95rem' }}>Generate & Export Timetable</strong>
                Go to the generator page to let the backtracking AI optimize the conflict-free grid, resolve constraints, edit slots manually, and export.
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
            <Award className="text-secondary" size={20} /> Active Constraints Engaged
          </h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span> 
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>No Teacher Overlap:</strong> Faculty cannot teach two classes simultaneously.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>No Room Double-Booking:</strong> Lecture halls can host at most one session.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Faculty Unavailability:</strong> Auto-blocks scheduling during selected personal slots.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Consecutive Labs:</strong> Laboratory courses are automatically scheduled as multi-period blocks.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Max Workload Check:</strong> Prevents faculty from exceeding set maximum weekly lecture limit.
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Row 3: Timetable solver AI Statistics info */}
      <div className="card" style={{ padding: '2rem 2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cpu className="text-accent" size={20} /> Evolutionary Solver Analytics
        </h3>
        <div className="grid-cols-4" style={{ gap: '2rem' }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>0 ms</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Average constraint resolution speed</p>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--secondary)' }}>100%</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Allotted class uniqueness rate</p>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--success)' }}>Active</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Shuffling algorithm status</p>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent)' }}>Continuous</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Placement blocks optimization</p>
          </div>
        </div>
      </div>
    </div>
  );
}
