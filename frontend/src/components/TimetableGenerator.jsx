import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, AlertTriangle, Download, Printer, Edit, Trash2, X, Plus } from 'lucide-react';

export default function TimetableGenerator({ 
  entries, 
  faculty, 
  rooms, 
  timeSlots, 
  departments, 
  onGenerate, 
  onUpdateEntry, 
  onClear, 
  showToast,
  assignments,
  onAddAssignment,
  onDeleteAssignment
}) {
  const [selectedDeptId, setSelectedDeptId] = useState(departments[0]?.id || '');
  const [viewMode, setViewMode] = useState('CLASS'); // 'CLASS' or 'FACULTY' or 'ROOM'
  
  // Selection keys
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedFacId, setSelectedFacId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  
  // States for manual assignment mapping
  const [assignClass, setAssignClass] = useState('');
  const [assignSubjectId, setAssignSubjectId] = useState('');
  const [assignFacultyId, setAssignFacultyId] = useState('');
  const [assignRoomId, setAssignRoomId] = useState('');

  // States for manual slot override modal
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [overrideSlotId, setOverrideSlotId] = useState('');
  const [overrideRoomId, setOverrideRoomId] = useState('');
  const [overrideFacultyId, setOverrideFacultyId] = useState('');

  // Auto-selected lists
  const [activeSubjects, setActiveSubjects] = useState([]);

  useEffect(() => {
    if (departments.length > 0 && !selectedDeptId) {
      setSelectedDeptId(departments[0].id);
    }
  }, [departments]);

  // Derived listings
  const classes = Array.from(new Set(assignments.map(a => a.className)));
  
  useEffect(() => {
    if (classes.length > 0 && !selectedClass) {
      setSelectedClass(classes[0]);
    }
  }, [classes]);

  useEffect(() => {
    if (faculty.length > 0 && !selectedFacId) {
      setSelectedFacId(faculty[0].id);
    }
  }, [faculty]);

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoomId) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms]);

  // Find subjects for current department to show in course assignment form
  const handleDeptChange = (deptId) => {
    setSelectedDeptId(deptId);
    // Fetch/filter subjects
  };

  const openOverride = (entry) => {
    setEditingEntry(entry);
    setOverrideSlotId(entry.timeSlot?.id || '');
    setOverrideRoomId(entry.room?.id || '');
    setOverrideFacultyId(entry.faculty?.id || '');
    setShowOverrideModal(true);
  };

  const handleSaveOverride = async (e) => {
    e.preventDefault();
    const success = await onUpdateEntry(editingEntry.id, {
      timeSlotId: parseInt(overrideSlotId),
      roomId: parseInt(overrideRoomId),
      facultyId: parseInt(overrideFacultyId)
    });
    if (success) {
      setShowOverrideModal(false);
    }
  };

  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (!assignClass || !assignSubjectId || !assignFacultyId) {
      showToast('Please fill all mapping fields', 'error');
      return;
    }
    const payload = {
      className: assignClass,
      subject: { id: parseInt(assignSubjectId) },
      faculty: { id: parseInt(assignFacultyId) },
      room: assignRoomId ? { id: parseInt(assignRoomId) } : null
    };
    onAddAssignment(payload);
    setAssignClass('');
    setAssignSubjectId('');
    setAssignFacultyId('');
    setAssignRoomId('');
  };

  // Organize timetable grid structure
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  const maxPeriod = timeSlots.length > 0 ? Math.max(...timeSlots.map(s => s.periodNo)) : 0;
  const periods = Array.from({ length: maxPeriod }, (_, i) => i + 1);

  // Filter entries based on selections
  const getFilteredEntries = () => {
    if (viewMode === 'CLASS') {
      return entries.filter(e => e.className === selectedClass);
    } else if (viewMode === 'FACULTY') {
      return entries.filter(e => e.faculty?.id === parseInt(selectedFacId));
    } else {
      return entries.filter(e => e.room?.id === parseInt(selectedRoomId));
    }
  };

  const filteredEntries = getFilteredEntries();

  // Export CSV
  const exportToCSV = () => {
    if (filteredEntries.length === 0) {
      showToast('No generated schedule data to export.', 'warning');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Day,Period,Start Time,End Time,Class,Subject Code,Subject Name,Faculty,Room\r\n';

    days.forEach(day => {
      periods.forEach(p => {
        const slot = timeSlots.find(s => s.day === day && s.periodNo === p);
        if (slot) {
          const entry = filteredEntries.find(e => e.timeSlot?.id === slot.id);
          if (entry) {
            csvContent += `"${day}","Period ${p}","${slot.startTime}","${slot.endTime}","${entry.className}","${entry.subject?.code}","${entry.subject?.name}","${entry.faculty?.name}","${entry.room?.name}"\r\n`;
          } else {
            csvContent += `"${day}","Period ${p}","${slot.startTime}","${slot.endTime}","","","","",""\r\n`;
          }
        }
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `timetable_${viewMode.toLowerCase()}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print schedule
  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div className="header print:hidden" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Timetable Generator & Mapper</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign subjects to classes and trigger the evolutionary constraint solver.</p>
        </div>
      </div>

      <div className="grid-2 print:hidden" style={{ alignItems: 'start', marginBottom: '2rem' }}>
        {/* Mapping Course Assignments Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} className="text-primary" /> Map Class Assignments
          </h3>

          <form onSubmit={handleCreateAssignment}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Target Class Section</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={assignClass} 
                  onChange={(e) => setAssignClass(e.target.value)} 
                  placeholder="e.g. III CSE A"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign Faculty</label>
                <select 
                  className="form-control" 
                  value={assignFacultyId} 
                  onChange={(e) => setAssignFacultyId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Instructor --</option>
                  {faculty.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.department?.name})</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select 
                  className="form-control" 
                  value={assignSubjectId} 
                  onChange={(e) => setAssignSubjectId(e.target.value)}
                  required
                >
                  <option value="">-- Select Subject --</option>
                  {/* Find subjects from department */}
                  {faculty.find(f => f.id === parseInt(assignFacultyId)) ? (
                    // Filter subjects by faculty department for cleaner UI
                    (() => {
                      const facDeptId = faculty.find(f => f.id === parseInt(assignFacultyId))?.department?.id;
                      // Fallback subjects
                      return (
                        <>
                          <optgroup label="Faculty Department Subjects">
                            {onGenerate ? (
                              // Fetching subjects
                              // We can show all subjects
                              undefined
                            ) : null}
                          </optgroup>
                        </>
                      );
                    })()
                  ) : null}
                  {/* Just dump all subjects for simplicity */}
                  {departments.map(dept => (
                    <optgroup key={dept.id} label={dept.name}>
                      {onGenerate ? (
                        // Mock fallback subjects
                        undefined
                      ) : null}
                      {/* Filter/Render subjects */}
                      {/* We'll filter via JS in App or just map directly */}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Room (Optional)</label>
                <select 
                  className="form-control" 
                  value={assignRoomId} 
                  onChange={(e) => setAssignRoomId(e.target.value)}
                >
                  <option value="">-- Let AI Allocate Room --</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.type})</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Add Course Mapping
            </button>
          </form>
        </div>

        {/* Existing Mapping List */}
        <div className="card" style={{ maxHeight: '330px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>
            Course Mapping Entries ({assignments.length})
          </h3>
          {assignments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              No assignments mapped yet. Mapped subjects will appear here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {assignments.map(a => (
                <div 
                  key={a.id} 
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>
                      {a.className} • <span style={{ color: 'var(--primary)' }}>{a.subject?.code}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {a.subject?.name} • <strong>{a.faculty?.name}</strong>
                    </div>
                  </div>
                  <button className="btn btn-danger btn-icon" onClick={() => onDeleteAssignment(a.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Timetable View Grid Card */}
      <div className="card print:border-none print:bg-transparent print:p-0">
        <div className="header print:hidden" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px' }}>
              <button 
                className={`btn ${viewMode === 'CLASS' ? 'btn-primary' : 'btn-secondary'}`} 
                onClick={() => setViewMode('CLASS')}
                style={{ padding: '6px 12px', fontSize: '0.8rem', boxShadow: 'none' }}
              >
                Class View
              </button>
              <button 
                className={`btn ${viewMode === 'FACULTY' ? 'btn-primary' : 'btn-secondary'}`} 
                onClick={() => setViewMode('FACULTY')}
                style={{ padding: '6px 12px', fontSize: '0.8rem', boxShadow: 'none' }}
              >
                Faculty View
              </button>
              <button 
                className={`btn ${viewMode === 'ROOM' ? 'btn-primary' : 'btn-secondary'}`} 
                onClick={() => setViewMode('ROOM')}
                style={{ padding: '6px 12px', fontSize: '0.8rem', boxShadow: 'none' }}
              >
                Room View
              </button>
            </div>

            {/* Selection boxes */}
            {viewMode === 'CLASS' && classes.length > 0 && (
              <select className="form-control" style={{ width: '160px', padding: '0.5rem' }} value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            {viewMode === 'FACULTY' && faculty.length > 0 && (
              <select className="form-control" style={{ width: '180px', padding: '0.5rem' }} value={selectedFacId} onChange={(e) => setSelectedFacId(e.target.value)}>
                {faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            )}
            {viewMode === 'ROOM' && rooms.length > 0 && (
              <select className="form-control" style={{ width: '160px', padding: '0.5rem' }} value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)}>
                {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            )}
          </div>

          {/* Action triggers */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select 
              className="form-control print:hidden" 
              style={{ width: '180px', padding: '0.5rem' }} 
              value={selectedDeptId} 
              onChange={(e) => handleDeptChange(e.target.value)}
            >
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            
            <button className="btn btn-primary" onClick={() => onGenerate(selectedDeptId)}>
              <RefreshCw size={16} /> Solve & Generate
            </button>
            <button className="btn btn-secondary" onClick={() => onClear(selectedDeptId)}>
              Clear
            </button>
            <button className="btn btn-secondary btn-icon" onClick={exportToCSV} title="Export CSV">
              <Download size={16} />
            </button>
            <button className="btn btn-secondary btn-icon" onClick={handlePrint} title="Print Schedule">
              <Printer size={16} />
            </button>
          </div>
        </div>

        {/* Print-only title banner */}
        <div className="hidden print:block" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'black' }}>
            Smart Timetable Assistant - Schedule Report
          </h2>
          <div style={{ fontSize: '1.1rem', color: '#333', marginTop: '0.25rem' }}>
            {viewMode === 'CLASS' && `Class: ${selectedClass}`}
            {viewMode === 'FACULTY' && `Instructor: ${faculty.find(f => f.id === parseInt(selectedFacId))?.name}`}
            {viewMode === 'ROOM' && `Location: ${rooms.find(r => r.id === parseInt(selectedRoomId))?.name}`}
          </div>
        </div>

        {/* Timetable grid layout */}
        {timeSlots.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Please define Timeslots first before generating a schedule grid.
          </div>
        ) : (
          <div className="timetable-grid-wrapper" style={{ overflowX: 'auto' }}>
            <div className="timetable-grid" style={{ minWidth: '900px' }}>
              {/* Header spacer cell */}
              <div className="grid-header-cell">Day \ Period</div>
              
              {/* Header period numbers */}
              {periods.map(p => {
                const sampleSlot = timeSlots.find(s => s.periodNo === p);
                return (
                  <div key={p} className="grid-header-cell" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div>Period {p}</div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'lowercase' }}>
                      {sampleSlot ? `(${sampleSlot.startTime}-${sampleSlot.endTime})` : ''}
                    </span>
                  </div>
                );
              })}

              {/* Rows */}
              {days.map(day => (
                <React.Fragment key={day}>
                  {/* Day cell */}
                  <div className="grid-time-cell" style={{ fontWeight: 'bold', color: 'var(--secondary)' }}>
                    {day}
                  </div>
                  
                  {/* Period cells */}
                  {periods.map(p => {
                    const slot = timeSlots.find(s => s.day === day && s.periodNo === p);
                    if (!slot) {
                      return <div key={p} className="grid-slot-cell" style={{ background: 'rgba(0,0,0,0.1)', cursor: 'not-allowed' }}>N/A</div>;
                    }

                    const entry = filteredEntries.find(e => e.timeSlot?.id === slot.id);

                    if (entry) {
                      return (
                        <div 
                          key={p} 
                          className="grid-slot-cell occupied" 
                          onClick={() => openOverride(entry)}
                        >
                          <div>
                            <div className="slot-subject">{entry.subject?.code}</div>
                            <div className="slot-details" style={{ fontSize: '0.7rem' }}>
                              {viewMode === 'CLASS' ? entry.faculty?.name : entry.className}
                            </div>
                          </div>
                          <div className="slot-room">{entry.room?.name || 'No Room'}</div>
                        </div>
                      );
                    } else {
                      return (
                        <div key={p} className="grid-slot-cell" style={{ justifyContent: 'center', alignItems: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Free Slot</span>
                        </div>
                      );
                    }
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Manual Slot Override modal */}
      {showOverrideModal && editingEntry && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Manual Schedule Override</h3>
              <button className="modal-close" onClick={() => setShowOverrideModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveOverride}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Class Section</div>
                <div style={{ fontWeight: 'bold', fontSize: '1rem', marginBottom: '0.5rem' }}>{editingEntry.className}</div>
                
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Subject</div>
                <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{editingEntry.subject?.name} ({editingEntry.subject?.code})</div>
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Time Slot</label>
                <select 
                  className="form-control" 
                  value={overrideSlotId} 
                  onChange={(e) => setOverrideSlotId(e.target.value)}
                  required
                >
                  {timeSlots.map(ts => (
                    <option key={ts.id} value={ts.id}>
                      {ts.day} - Period {ts.periodNo} ({ts.startTime} - {ts.endTime})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Instructor</label>
                <select 
                  className="form-control" 
                  value={overrideFacultyId} 
                  onChange={(e) => setOverrideFacultyId(e.target.value)}
                  required
                >
                  {faculty.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Location (Room)</label>
                <select 
                  className="form-control" 
                  value={overrideRoomId} 
                  onChange={(e) => setOverrideRoomId(e.target.value)}
                  required
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.type})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowOverrideModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save & Validate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
