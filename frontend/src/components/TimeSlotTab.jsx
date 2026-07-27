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
  const [breakInterval, setBreakInterval] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('16:30');
  
  const [lunchEnabled, setLunchEnabled] = useState(true);
  const [lunchStartTime, setLunchStartTime] = useState('12:45');
  const [lunchDuration, setLunchDuration] = useState(45);

  const handleGenerate = () => {
    const selectedDays = Object.keys(days).filter(d => days[d]);
    const slots = [];
    
    const startHour = parseInt(startTime.split(':')[0]) || 9;
    const startMin = parseInt(startTime.split(':')[1]) || 0;
    const startTimeMins = startHour * 60 + startMin;

    const endHour = parseInt(endTime.split(':')[0]) || 17;
    const endMin = parseInt(endTime.split(':')[1]) || 0;
    const endTimeMins = endHour * 60 + endMin;

    const lunchHour = parseInt(lunchStartTime.split(':')[0]) || 12;
    const lunchMin = parseInt(lunchStartTime.split(':')[1]) || 45;
    const lunchStartMins = lunchHour * 60 + lunchMin;
    const lunchEndMins = lunchStartMins + (parseInt(lunchDuration) || 45);

    const durationVal = Math.max(15, parseInt(durationMinutes) || 45);
    const breakVal = Math.max(0, parseInt(breakMinutes) || 0);
    const maxPeriods = parseInt(periodsCount) || 8;
    const interval = parseInt(breakInterval) || 1;

    selectedDays.forEach(day => {
      let currentTimeMins = startTimeMins;
      let p = 1;
      let lunchTaken = false;

      while (p <= maxPeriods && currentTimeMins < endTimeMins) {
        // Check if we are currently at or past lunch start time
        if (lunchEnabled && !lunchTaken && currentTimeMins >= lunchStartMins) {
          currentTimeMins = Math.max(currentTimeMins, lunchEndMins);
          lunchTaken = true;
          continue;
        }

        let periodEndMins = currentTimeMins + durationVal;

        // Check if next period would overlap with lunch start time
        if (lunchEnabled && !lunchTaken && periodEndMins > lunchStartMins) {
          currentTimeMins = lunchEndMins;
          lunchTaken = true;
          continue;
        }

        // Check if period exceeds day end time
        if (periodEndMins > endTimeMins) {
          break;
        }

        let startHStr = String(Math.floor(currentTimeMins / 60)).padStart(2, '0');
        let startMStr = String(currentTimeMins % 60).padStart(2, '0');
        let endHStr = String(Math.floor(periodEndMins / 60)).padStart(2, '0');
        let endMStr = String(periodEndMins % 60).padStart(2, '0');

        slots.push({
          day,
          periodNo: p,
          startTime: `${startHStr}:${startMStr}`,
          endTime: `${endHStr}:${endMStr}`
        });

        // Determine if we apply break after this period
        const applyBreak = (p % interval === 0);
        
        // If the next period fits without a break, but would overlap with lunch if we add a break, omit the break!
        let skipBreakForLunch = false;
        if (lunchEnabled && !lunchTaken && applyBreak) {
          let nextPeriodEndWithoutBreak = periodEndMins + durationVal;
          let nextPeriodEndWithBreak = periodEndMins + breakVal + durationVal;
          if (nextPeriodEndWithoutBreak <= lunchStartMins && nextPeriodEndWithBreak > lunchStartMins) {
            skipBreakForLunch = true;
          }
        }

        const finalBreakVal = (applyBreak && !skipBreakForLunch) ? breakVal : 0;
        currentTimeMins = periodEndMins + finalBreakVal;
        
        p++;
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
              <label className="form-label">Day End Time</label>
              <input 
                type="time" 
                className="form-control" 
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Periods per Day</label>
              <input 
                type="number" 
                className="form-control" 
                min="1" 
                max="12"
                value={periodsCount}
                onChange={(e) => setPeriodsCount(e.target.value)}
              />
            </div>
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
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
            <div className="form-group">
              <label className="form-label">Break Interval (Periods)</label>
              <select 
                className="form-control"
                value={breakInterval}
                onChange={(e) => setBreakInterval(parseInt(e.target.value) || 1)}
                style={{ background: 'rgba(15, 23, 42, 0.6)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
              >
                <option value="1" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>After every 1 period</option>
                <option value="2" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>After every 2 periods</option>
                <option value="3" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>After every 3 periods</option>
                <option value="4" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>After every 4 periods</option>
              </select>
            </div>
          </div>

          {/* Lunch Break Configuration */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.25rem' }}>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: lunchEnabled ? '0.75rem' : '0' }}>
              <input 
                type="checkbox" 
                id="lunchEnabled"
                checked={lunchEnabled}
                onChange={(e) => setLunchEnabled(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--primary)' }}
              />
              <label htmlFor="lunchEnabled" className="form-label" style={{ marginBottom: 0, cursor: 'pointer', userSelect: 'none' }}>
                Enable Lunch Break
              </label>
            </div>

            {lunchEnabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', animation: 'fadeIn 0.2s ease' }}>
                <div className="form-group">
                  <label className="form-label">Lunch Start Time</label>
                  <input 
                    type="time" 
                    className="form-control" 
                    value={lunchStartTime}
                    onChange={(e) => setLunchStartTime(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Lunch Duration (Mins)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    min="15" 
                    max="120"
                    value={lunchDuration}
                    onChange={(e) => setLunchDuration(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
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
