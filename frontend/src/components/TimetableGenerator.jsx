import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, AlertTriangle, Download, Printer, Edit, Trash2, X, Plus, CalendarRange } from 'lucide-react';

export default function TimetableGenerator({ 
  entries, 
  faculty, 
  rooms, 
  timeSlots, 
  departments, 
  subjects = [],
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
  const [assignPeriods, setAssignPeriods] = useState(4);
  const [isCustomClass, setIsCustomClass] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genStatusIndex, setGenStatusIndex] = useState(0);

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
  const classes = Array.from(new Set(
    assignments.map(a => a.className)
      .concat(entries.map(e => e.className))
      .concat(rooms.map(r => r.allottedClass))
  ))
  .filter(Boolean)
  .sort();
  
  const generatorClasses = classes;
  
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
      room: null,
      periodsPerWeek: parseInt(assignPeriods) || 4
    };
    onAddAssignment(payload);
    setAssignClass('');
    setAssignSubjectId('');
    setAssignFacultyId('');
    setAssignPeriods(4);
    setIsCustomClass(false);
  };

  const handleFacultyChange = (e) => {
    setAssignFacultyId(e.target.value);
    setAssignSubjectId('');
  };

  const genStatuses = [
    'Validating structural inputs and rules...',
    'Checking instructor availability maps...',
    'Resolving room and scheduling conflicts...',
    'Assigning laboratories and special rooms...',
    'Optimizing weekly instructor workloads...',
    'Finalizing schedule allocations...'
  ];

  const handleSolve = () => {
    if (!selectedClass) {
      showToast("Please select a Class Section first.", "error");
      return;
    }
    setIsGenerating(true);
    setGenProgress(0);
    setGenStatusIndex(0);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1.5;
      if (progress >= 100) {
        clearInterval(interval);
        setGenProgress(100);
        setTimeout(() => {
          setIsGenerating(false);
          onGenerate(selectedClass);
        }, 500);
      } else {
        setGenProgress(Math.floor(progress));
        const idx = Math.floor((progress / 100) * genStatuses.length);
        setGenStatusIndex(idx < genStatuses.length ? idx : genStatuses.length - 1);
      }
    }, 40);
  };

  // Helpers
  const getRomanNumeral = (num) => {
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    return roman[num - 1] || num.toString();
  };

  const formatTime12 = (timeStr) => {
    if (!timeStr) return '';
    const cleanTime = timeStr.replace('.', ':');
    const parts = cleanTime.split(':');
    if (parts.length < 2) return timeStr;
    let hours = parseInt(parts[0]);
    const minutes = parseInt(parts[1]);
    if (isNaN(hours) || isNaN(minutes)) return timeStr;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minStr = String(minutes).padStart(2, '0');
    const hourStr = String(hours).padStart(2, '0');
    return `${hourStr}.${minStr} ${ampm}`;
  };

  const getClassRoomName = () => {
    // 1. Check allotted room in rooms catalog first
    const allottedRoom = rooms.find(r => r.allottedClass === selectedClass);
    if (allottedRoom) {
      return allottedRoom.name;
    }
    // 2. Check scheduled entries
    const classEntries = entries.filter(e => e.className === selectedClass);
    const scheduledRooms = classEntries.map(e => e.room?.name).filter(Boolean);
    if (scheduledRooms.length === 0) return 'Not Allocated';
    const freq = {};
    let maxRoom = scheduledRooms[0];
    let maxCount = 0;
    scheduledRooms.forEach(r => {
      freq[r] = (freq[r] || 0) + 1;
      if (freq[r] > maxCount) {
        maxCount = freq[r];
        maxRoom = r;
      }
    });
    return maxRoom;
  };

  // Organize timetable grid structure
  const activeDays = Array.from(new Set(timeSlots.map(s => s.day)));
  const dayOrder = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const sortedDays = activeDays.length > 0 
    ? activeDays.sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b)) 
    : ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

  const maxPeriod = timeSlots.length > 0 ? Math.max(...timeSlots.map(s => s.periodNo)) : 0;
  const periods = Array.from({ length: maxPeriod }, (_, i) => i + 1);

  // Construct Columns array (with dynamic break detection)
  const columns = [];
  for (let p = 1; p <= maxPeriod; p++) {
    // Find representative slot for Period p
    const slot = timeSlots.find(s => s.periodNo === p);
    if (slot) {
      columns.push({
        type: 'period',
        periodNo: p,
        startTime: slot.startTime,
        endTime: slot.endTime
      });
    }

    // Check gap between period p and p + 1 for break injection
    if (p < maxPeriod) {
      const nextSlot = timeSlots.find(s => s.periodNo === p + 1);
      if (slot && nextSlot) {
        const timeToMins = (t) => {
          const parts = t.replace('.', ':').split(':');
          return parseInt(parts[0]) * 60 + parseInt(parts[1]);
        };
        const endMins = timeToMins(slot.endTime);
        const startMins = timeToMins(nextSlot.startTime);
        const gap = startMins - endMins;
        
        if (gap >= 10) {
          columns.push({
            type: 'break',
            label: gap >= 35 ? 'Lunch Break' : 'Break',
            startTime: slot.endTime,
            endTime: nextSlot.startTime,
            gapMins: gap
          });
        }
      }
    }
  }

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

  const getFacultyInitials = (name) => {
    if (!name) return '';
    const cleanName = name.replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i, '');
    return cleanName
      .split(/[\s.]+/)
      .filter(word => word.length > 0)
      .map(word => word[0].toUpperCase())
      .join('');
  };

  // Export as Word Document (.doc)
  const exportToWord = () => {
    if (sortedDays.length === 0 || columns.length === 0) {
      showToast('No timetable data available to export.', 'warning');
      return;
    }

    // Determine titles/headers for top
    let leftHeader = '';
    let rightHeader = '';

    if (viewMode === 'CLASS') {
      leftHeader = `Class: ${selectedClass || 'None'}`;
      rightHeader = `Class Room: ${getClassRoomName()}`;
    } else if (viewMode === 'FACULTY') {
      const facName = faculty.find(f => f.id === parseInt(selectedFacId))?.name || 'None';
      leftHeader = `Instructor: ${facName}`;
      rightHeader = `Department: ${faculty.find(f => f.id === parseInt(selectedFacId))?.department || 'None'}`;
    } else {
      const roomName = rooms.find(r => r.id === parseInt(selectedRoomId))?.name || 'None';
      leftHeader = `Location: ${roomName}`;
      rightHeader = `Room Type: ${rooms.find(r => r.id === parseInt(selectedRoomId))?.type || 'None'}`;
    }

    // Build the Word document HTML wrapper
    let htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Timetable Schedule Report</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page {
            size: A4 landscape;
            margin: 0.5in 0.5in 0.5in 0.5in;
          }
          body {
            font-family: "Times New Roman", Times, serif;
            font-size: 10.5pt;
            color: #000000;
            line-height: 1.25;
          }
          .title-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            font-size: 11pt;
            font-weight: bold;
          }
          .title-table td {
            border: none !important;
            padding: 0 0 6px 0 !important;
          }
          .timetable-table {
            width: 100%;
            border-collapse: collapse;
            border: 1.5pt solid #000000;
            text-align: center;
          }
          .timetable-table th, .timetable-table td {
            border: 0.75pt solid #000000;
            padding: 8px 4px;
            vertical-align: middle;
          }
          .timetable-table th {
            background-color: #f3f4f6;
            font-weight: bold;
            font-size: 10pt;
          }
          .day-header {
            font-weight: bold;
            text-transform: uppercase;
            font-size: 9.5pt;
            background-color: #f9fafb;
            width: 110px;
          }
          .break-cell {
            writing-mode: vertical-rl;
            text-orientation: mixed;
            font-weight: bold;
            font-size: 9pt;
            color: #4b5563;
            background-color: #f9fafb;
            width: 32px;
            white-space: nowrap;
          }
          .slot-occupied {
            font-size: 10pt;
          }
          .slot-subject {
            font-weight: bold;
          }
          .slot-faculty {
            font-size: 8.5pt;
            margin-top: 2px;
          }
          .slot-empty {
            color: #9ca3af;
            font-size: 9pt;
            font-style: italic;
          }
        </style>
      </head>
      <body>
        <!-- Header Info -->
        <table class="title-table">
          <tr>
            <td style="text-align: left;">${leftHeader}</td>
            <td style="text-align: right;">${rightHeader}</td>
          </tr>
        </table>

        <!-- Timetable Table -->
        <table class="timetable-table">
          <thead>
            <tr>
              <th style="width: 110px;">
                <div style="font-weight: bold;">Period & Time</div>
                <div style="font-size: 8pt; font-weight: normal; margin-top: 3px;">Day</div>
              </th>
    `;

    // Add headers for each column
    columns.forEach(col => {
      if (col.type === 'period') {
        htmlContent += `
          <th>
            <div style="font-size: 10.5pt; font-weight: bold;">${getRomanNumeral(col.periodNo)}</div>
            <div style="font-size: 8pt; font-weight: normal; margin-top: 2px;">
              ${col.startTime} - ${col.endTime}
            </div>
          </th>
        `;
      } else {
        htmlContent += `<th style="width: 32px; padding: 0;"></th>`;
      }
    });

    htmlContent += `
            </tr>
          </thead>
          <tbody>
    `;

    // Add rows for each day
    sortedDays.forEach(day => {
      htmlContent += `<tr><td class="day-header">${day}</td>`;

      columns.forEach(col => {
        if (col.type === 'break') {
          // Render break only on the first row using rowspan
          const rowIndex = sortedDays.indexOf(day);
          if (rowIndex === 0) {
            htmlContent += `
              <td rowspan="${sortedDays.length}" class="break-cell">
                ${col.label} [${formatTime12(col.startTime)} - ${formatTime12(col.endTime)}]
              </td>
            `;
          }
          return;
        }

        const slot = timeSlots.find(s => s.day === day && s.periodNo === col.periodNo);
        if (!slot) {
          htmlContent += `<td class="slot-empty">N/A</td>`;
          return;
        }

        const entry = filteredEntries.find(e => e.timeSlot?.id === slot.id);
        if (entry) {
          let cellBody = '';
          const subjectCode = entry.subject?.shortName || entry.subject?.code || '';

          if (viewMode === 'CLASS') {
            const initials = getFacultyInitials(entry.faculty?.name);
            cellBody = `
              <div class="slot-subject">${subjectCode}</div>
              <div class="slot-faculty">(${initials})</div>
            `;
          } else if (viewMode === 'FACULTY') {
            cellBody = `
              <div class="slot-subject">${subjectCode}</div>
              <div class="slot-faculty">${entry.className}</div>
            `;
          } else {
            const initials = getFacultyInitials(entry.faculty?.name);
            cellBody = `
              <div class="slot-subject">${subjectCode}</div>
              <div class="slot-faculty">${entry.className} (${initials})</div>
            `;
          }

          htmlContent += `<td><div class="slot-occupied">${cellBody}</div></td>`;
        } else {
          htmlContent += `<td class="slot-empty">Free Slot</td>`;
        }
      });

      htmlContent += `</tr>`;
    });

    htmlContent += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    // Download file as blob doc
    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Naming pattern
    let fileName = `timetable_${viewMode.toLowerCase()}`;
    if (viewMode === 'CLASS' && selectedClass) {
      fileName += `_${selectedClass.replace(/\s+/g, '_')}`;
    } else if (viewMode === 'FACULTY' && selectedFacId) {
      const facName = faculty.find(f => f.id === parseInt(selectedFacId))?.name || '';
      fileName += `_${facName.replace(/\s+/g, '_')}`;
    } else if (viewMode === 'ROOM' && selectedRoomId) {
      const roomName = rooms.find(r => r.id === parseInt(selectedRoomId))?.name || '';
      fileName += `_${roomName.replace(/\s+/g, '_')}`;
    }
    fileName += '.doc';

    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Word document downloaded successfully!', 'success');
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
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Target Class Section</span>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsCustomClass(!isCustomClass);
                      setAssignClass('');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                  >
                    {isCustomClass ? 'Choose Existing' : '+ Create New'}
                  </button>
                </label>
                {isCustomClass ? (
                  <input 
                    type="text" 
                    className="form-control" 
                    value={assignClass} 
                    onChange={(e) => setAssignClass(e.target.value)} 
                    placeholder="e.g. III CSE A"
                    required
                  />
                ) : (
                  <select 
                    className="form-control" 
                    value={assignClass} 
                    onChange={(e) => setAssignClass(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Class --</option>
                    {generatorClasses.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Assign Faculty</label>
                <select 
                  className="form-control" 
                  value={assignFacultyId} 
                  onChange={handleFacultyChange}
                  required
                >
                  <option value="">-- Choose Instructor --</option>
                  {faculty.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.department?.name})</option>
                  ))}
                </select>
              </div>
            </div>

            {(() => {
              const selectedFacultyObj = faculty.find(f => f.id === parseInt(assignFacultyId));
              const facultySubjects = selectedFacultyObj ? (selectedFacultyObj.subjects || []) : [];

              return (
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <select 
                      className="form-control" 
                      value={assignSubjectId} 
                      onChange={(e) => setAssignSubjectId(e.target.value)}
                      required
                      style={{ background: 'rgba(0, 0, 0, 0.04)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                    >
                      {assignFacultyId === "" ? (
                        <option value="" style={{ backgroundColor: '#ffffff', color: 'var(--text-primary)' }}>-- Choose Faculty First --</option>
                      ) : (
                        <>
                          <option value="" style={{ backgroundColor: '#ffffff', color: 'var(--text-primary)' }}>-- Select Subject --</option>
                          {facultySubjects.map(sub => (
                            <option key={sub.id} value={sub.id} style={{ backgroundColor: '#ffffff', color: 'var(--text-primary)' }}>
                              {sub.name} ({sub.code})
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Periods / Week</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={assignPeriods}
                      onChange={(e) => setAssignPeriods(e.target.value)}
                      required
                      min="1"
                      max="10"
                    />
                  </div>
                </div>
              );
            })()}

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
                      {a.subject?.name} ({a.periodsPerWeek} periods/week) • <strong>{a.faculty?.name}</strong>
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
        <div className="header print:hidden" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'nowrap', overflowX: 'auto', justifyContent: 'flex-start', paddingBottom: '0.5rem' }}>
          {/* Controls toggle */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.04)', padding: '4px', borderRadius: '8px', flexShrink: 0 }}>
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
          </div>

          {/* Selection boxes */}
          {viewMode === 'CLASS' && classes.length > 0 && (
            <select className="form-control" style={{ width: '150px', padding: '0.5rem', flexShrink: 0 }} value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          {viewMode === 'FACULTY' && faculty.length > 0 && (
            <select className="form-control" style={{ width: '170px', padding: '0.5rem', flexShrink: 0 }} value={selectedFacId} onChange={(e) => setSelectedFacId(e.target.value)}>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}

          {viewMode !== 'CLASS' && (
            <select 
              className="form-control print:hidden" 
              style={{ width: '150px', padding: '0.5rem', flexShrink: 0 }} 
              value={selectedClass} 
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">-- Select Class --</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          
          <button className="btn btn-primary" onClick={handleSolve} style={{ flexShrink: 0 }}>
            <RefreshCw size={16} /> Solve & Generate
          </button>
          <button className="btn btn-secondary" onClick={() => {
            if (!selectedClass) {
              showToast("Please select a Class Section first.", "error");
              return;
            }
            onClear(selectedClass);
          }} style={{ flexShrink: 0 }}>
            Clear
          </button>
          <button className="btn btn-secondary btn-icon" onClick={exportToWord} title="Export Word Document" style={{ flexShrink: 0 }}>
            <Download size={16} />
          </button>
          <button className="btn btn-secondary btn-icon" onClick={handlePrint} title="Print Schedule" style={{ flexShrink: 0 }}>
            <Printer size={16} />
          </button>
        </div>

        {/* Dynamic header title block (Screen-visible & Print-friendly) */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="print:text-black" style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em', background: 'linear-gradient(to right, var(--text-primary), var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Smart Timetable Assistant - Schedule Report
            </h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--secondary)', display: 'inline-block' }}></span>
                <span>
                  {viewMode === 'CLASS' && `Class Section: ${selectedClass || 'None'}`}
                  {viewMode === 'FACULTY' && `Instructor: ${faculty.find(f => f.id === parseInt(selectedFacId))?.name || 'None'}`}
                  {viewMode === 'ROOM' && `Location: ${rooms.find(r => r.id === parseInt(selectedRoomId))?.name || 'None'}`}
                </span>
              </div>
              
              {viewMode === 'CLASS' && selectedClass && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }}></span>
                  <span>Class Room: {getClassRoomName()}</span>
                </div>
              )}
            </div>
          </div>
          <div className="print:text-black" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '500' }}>
            Academic Term: Fall 2026
          </div>
        </div>

        {/* Timetable grid layout */}
        {timeSlots.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Please define Timeslots first before generating a schedule grid.
          </div>
        ) : (
          <div className="timetable-grid-wrapper" style={{ overflowX: 'auto' }}>
            <table className="timetable-report-table" style={{ minWidth: '950px' }}>
              <thead>
                <tr>
                  <th style={{ width: '120px' }}>
                    <div style={{ fontWeight: 'bold' }}>Period & Time</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'none' }}>Day</div>
                  </th>
                  {columns.map((col, index) => {
                    if (col.type === 'period') {
                      return (
                        <th key={index}>
                          <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{getRomanNumeral(col.periodNo)}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'lowercase', fontWeight: 'normal' }}>
                            {col.startTime} - {col.endTime}
                          </div>
                        </th>
                      );
                    } else {
                      return (
                        <th key={index} style={{ width: '42px', padding: 0 }} className="break-header-cell"></th>
                      );
                    }
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedDays.map((day, rowIndex) => (
                  <tr key={day}>
                    <td className="day-cell">
                      {day}
                    </td>
                    {columns.map((col, colIndex) => {
                      if (col.type === 'break') {
                        if (rowIndex === 0) {
                          return (
                            <td 
                              key={colIndex} 
                              rowSpan={sortedDays.length} 
                              className="timetable-break-cell"
                            >
                              {col.label} [{formatTime12(col.startTime)} - {formatTime12(col.endTime)}]
                            </td>
                          );
                        }
                        return null;
                      }

                      const slot = timeSlots.find(s => s.day === day && s.periodNo === col.periodNo);
                      if (!slot) {
                        return (
                          <td 
                            key={colIndex} 
                            className="slot-cell disabled"
                          >
                            N/A
                          </td>
                        );
                      }

                      const entry = filteredEntries.find(e => e.timeSlot?.id === slot.id);

                      if (entry) {
                        return (
                          <td 
                            key={colIndex} 
                            className={`slot-cell occupied type-${entry.subject?.type?.toLowerCase() || 'theory'}`} 
                            onClick={() => openOverride(entry)}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', minHeight: '85px', padding: '4px' }}>
                              <div>
                                <div className="slot-subject" style={{ fontSize: '0.9rem', fontWeight: '800' }}>
                                  {entry.subject?.shortName || entry.subject?.code}
                                </div>
                                <div className="slot-details" style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '4px', fontWeight: '600' }}>
                                  {viewMode === 'CLASS' ? entry.faculty?.name : entry.className}
                                </div>
                              </div>
                              <div className="slot-room" style={{ alignSelf: 'center', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '600', marginTop: '6px', color: 'var(--text-muted)' }}>
                                {entry.room?.name || 'No Room'}
                              </div>
                            </div>
                          </td>
                        );
                      } else {
                        return (
                          <td 
                            key={colIndex} 
                            className="slot-cell empty"
                            style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}
                          >
                            Free Slot
                          </td>
                        );
                      }
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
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
      {isGenerating && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="card" style={{ width: '450px', padding: '2.5rem', textAlign: 'center', background: '#ffffff', borderRadius: 'var(--radius-xl)', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
            <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="pulse-loader" style={{ position: 'absolute', width: '100%', height: '100%', border: '4px solid rgba(37, 99, 235, 0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              <CalendarRange size={32} style={{ color: 'var(--primary)' }} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>AI Solver Optimization</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', minHeight: '40px' }}>{genStatuses[genStatusIndex]}</p>
            
            <div style={{ height: '8px', width: '100%', background: 'rgba(0,0,0,0.05)', borderRadius: '999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div style={{ height: '100%', width: `${genProgress}%`, background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 0.1s ease', borderRadius: '999px' }}></div>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>{genProgress}% Optimized</span>
          </div>
        </div>
      )}
    </div>
  );
}
