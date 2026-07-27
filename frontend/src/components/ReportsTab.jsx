import React from 'react';
import { BarChart3, Printer, FileSpreadsheet, Layers, UserCheck, ShieldAlert } from 'lucide-react';

export default function ReportsTab({ entries = [], faculty = [], rooms = [], timeSlots = [], departments = [], subjects = [] }) {
  // Compute analytics
  const totalSlotsScheduled = entries.length;
  
  // Calculate average faculty workload
  const getFacultyScheduledPeriodsCount = (facId) => {
    return entries.filter(e => e.faculty?.id === facId).length;
  };
  
  const avgFacultyLoad = faculty.length > 0
    ? (entries.length / faculty.length).toFixed(1)
    : 0;

  // Calculate room occupancy
  const totalPossibleRoomSlots = timeSlots.length; // periods per week
  const getRoomOccupancyPercent = (roomId) => {
    if (totalPossibleRoomSlots === 0) return 0;
    const occupiedCount = entries.filter(e => e.room?.id === roomId).length;
    return Math.round((occupiedCount / totalPossibleRoomSlots) * 100);
  };

  const avgRoomUtilization = rooms.length > 0
    ? Math.round(rooms.reduce((acc, curr) => acc + getRoomOccupancyPercent(curr.id), 0) / rooms.length)
    : 0;

  // Handle Export CSV
  const handleExportCSV = () => {
    if (entries.length === 0) {
      alert("No schedule entries available to export.");
      return;
    }
    const headers = ["Day", "Period", "Time Slot", "Class Section", "Subject", "Instructor", "Room Allotted"];
    const rows = entries.map(e => [
      e.timeSlot?.day || "",
      e.timeSlot?.periodNo || "",
      `${e.timeSlot?.startTime || ""} - ${e.timeSlot?.endTime || ""}`,
      e.className || "",
      e.subject?.name || "",
      e.faculty?.name || "",
      e.room?.name || ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "schedulo_academic_timetable_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="reports-tab-container">
      <div className="header print:hidden" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>Analytics & Reports</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Review academic scheduling metrics, instructor utilization indexes, and spatial occupancies.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Timetable
          </button>
          <button className="btn btn-primary" onClick={handleExportCSV}>
            <FileSpreadsheet size={16} /> Export CSV Report
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(37, 99, 235, 0.08)', color: 'var(--primary)', width: '54px', height: '54px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1' }}>{totalSlotsScheduled}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', marginTop: '4px' }}>Total Active Periods</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(79, 70, 229, 0.08)', color: 'var(--secondary)', width: '54px', height: '54px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UserCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1' }}>{avgFacultyLoad}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', marginTop: '4px' }}>Avg Instructor Load / Wk</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.08)', color: 'var(--success)', width: '54px', height: '54px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BarChart3 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1' }}>{avgRoomUtilization}%</div>
            <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', marginTop: '4px' }}>Avg Room Occupancy</div>
          </div>
        </div>
      </div>

      {/* Analytical Visuals Grid */}
      <div className="grid-2">
        {/* Left Card: Faculty workload load indicators */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Faculty Workload Metrics</h3>
          {faculty.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No instructor records available to visualize.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {faculty.map(f => {
                const load = getFacultyScheduledPeriodsCount(f.id);
                const max = f.maxWorkload || 18;
                const ratio = Math.round((load / max) * 100);
                
                // Color codes
                let barColor = 'var(--primary)';
                if (ratio > 90) barColor = 'var(--danger)';
                else if (ratio > 70) barColor = 'var(--warning)';
                else if (ratio > 40) barColor = 'var(--success)';

                return (
                  <div key={f.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-primary)' }}>{f.name}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{load} / {max} Periods ({ratio}%)</span>
                    </div>
                    <div style={{ height: '6px', width: '100%', background: 'rgba(0,0,0,0.04)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(ratio, 100)}%`, background: barColor, borderRadius: '999px' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Card: Room occupancy utilization details */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Lecture Hall & Lab Utilization</h3>
          {rooms.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No rooms configured to analyze utilization.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {rooms.map(r => {
                const ratio = getRoomOccupancyPercent(r.id);
                
                // Colors based on occupancy
                let barColor = 'var(--primary)';
                if (ratio > 80) barColor = 'var(--success)';
                else if (ratio > 50) barColor = 'var(--accent)';
                else if (ratio > 0) barColor = 'var(--secondary)';
                else barColor = 'var(--text-muted)';

                return (
                  <div key={r.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-primary)' }}>{r.name} ({r.type})</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{ratio}% utilization</span>
                    </div>
                    <div style={{ height: '6px', width: '100%', background: 'rgba(0,0,0,0.04)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(ratio, 100)}%`, background: barColor, borderRadius: '999px' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
