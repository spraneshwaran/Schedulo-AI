import React, { useState } from 'react';
import { Calendar, Trash2, Plus, Clock, RefreshCw } from 'lucide-react';

export default function TimeSlotTab({ timeSlots, onBulkGenerate, onClearAll }) {
  const [days, setDays] = useState({
    MONDAY: true,
    TUESDAY: true,
    WEDNESDAY: true,
    THURSDAY: true,
    FRIDAY: true,
    SATURDAY: false
  });
  
  const [periodsCount, setPeriodsCount] = useState(6);
  const [durationMinutes, setDurationMinutes] = useState(50);
  const [breakMinutes, setBreakMinutes] = useState(10);
  
  const [startTime, setStartTime] = useState('09:00');

  const handleGenerate = () => {
    // Generate timeslot objects
    const selectedDays = Object.keys(days).filter(d => days[d]);
    const slots = [];
    
    selectedDays.forEach(day => {
      let currentHour = parseInt(startTime.split(':')[0]);
      let currentMin = parseInt(startTime.split(':')[1]);

      for (let p = 1; p <= parseInt(periodsCount); p++) {
        // Calculate end time
        let startHourStr = String(currentHour).padStart(2, '0');
        let startMinStr = String(currentMin).padStart(2, '0');
        
        let totalMinutes = currentMin + parseInt(durationMinutes);
        let endHour = currentHour + Math.floor(totalMinutes / 60);
        let endMin = totalMinutes % 60;
        
        let endHourStr = String(endHour).padStart(2, '0');
        let endMinStr = String(endMin).padStart(2, '0');
        
        slots.push({
          day,
          periodNo: p,
          startTime: `${startHourStr}:${startMinStr}`,
          endTime: `${endHourStr}:${endMinStr}`
        });

        // Add duration + break for next start time
        let nextStartMin = endMin + parseInt(breakMinutes);
        currentHour = endHour + Math.floor(nextStartMin / 60);
        currentMin = nextStartMin % 60;
      }
    });

    onBulkGenerate(slots);
  };

  const toggleDay = (day) => {
    setDays(prev => ({ ...prev, [day]: !prev[day] }));
  };

  return (
    <div>
      <div className="header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Timetable Timings & Periods</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure daily lecture periods, start times, break buffers, and working days.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Bulk Generator Config Card */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} className="text-primary" /> Auto Timing Generator
          </h3>

          <div className="form-group">
            <label className="form-label">Working Days</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {Object.keys(days).map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: days[day] ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                    color: days[day] ? 'white' : 'var(--text-secondary)',
                    border: days[day] ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Day Start Time</label>
              <input 
                type="time" 
                className="form-control" 
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Periods per Day</label>
              <input 
                type="number" 
                className="form-control" 
                min="1" 
                max="10"
                value={periodsCount}
                onChange={(e) => setPeriodsCount(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Period Duration (Mins)</label>
              <input 
                type="number" 
                className="form-control" 
                min="15" 
                max="180"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Break Buffer (Mins)</label>
              <input 
                type="number" 
                className="form-control" 
                min="0" 
                max="60"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={handleGenerate} style={{ flexGrow: 1 }}>
              <RefreshCw size={16} /> Generate Timings
            </button>
            <button className="btn btn-danger" onClick={onClearAll}>
              Clear All
            </button>
          </div>
        </div>

        {/* Current Timings list Card */}
        <div className="card" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={18} className="text-secondary" /> Active Time Slots ({timeSlots.length})
          </h3>

          {timeSlots.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              No time slots active. Use the generator on the left or seed database to initialize daily timings.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {/* Group slots by day */}
              {Object.entries(
                timeSlots.reduce((acc, slot) => {
                  if (!acc[slot.day]) acc[slot.day] = [];
                  acc[slot.day].push(slot);
                  return acc;
                }, {})
              ).map(([day, slots]) => (
                <div key={day} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>{day}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '6px' }}>
                    {slots.sort((a,b) => a.periodNo - b.periodNo).map(slot => (
                      <div 
                        key={slot.id} 
                        style={{
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px'
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>Period {slot.periodNo}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{slot.startTime} - {slot.endTime}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
