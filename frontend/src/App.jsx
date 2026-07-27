import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  MapPin, 
  Clock, 
  CalendarRange, 
  CheckCircle, 
  AlertTriangle,
  BarChart3,
  Layers,
  X 
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import FacultyTab from './components/FacultyTab';
import SubjectTab from './components/SubjectTab';
import RoomTab from './components/RoomTab';
import TimeSlotTab from './components/TimeSlotTab';
import TimetableGenerator from './components/TimetableGenerator';
import ReportsTab from './components/ReportsTab';
import DepartmentTab from './components/DepartmentTab';

const API_BASE = 'http://localhost:8081/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  
  // Data states
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [entries, setEntries] = useState([]);
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Stats computed from lists
  const [stats, setStats] = useState({
    departments: 0,
    faculty: 0,
    subjects: 0,
    rooms: 0
  });

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Re-fetch all backend entities
  const fetchAllData = async () => {
    try {
      // 1. Departments
      const deptRes = await fetch(`${API_BASE}/departments`);
      let depts = [];
      if (deptRes.ok) {
        depts = await deptRes.json();
        // If empty, auto-create a default department on the fly
        if (depts.length === 0) {
          const createDeptRes = await fetch(`${API_BASE}/departments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Computer Science & Engineering' })
          });
          if (createDeptRes.ok) {
            const newDept = await createDeptRes.json();
            depts = [newDept];
          }
        }
        setDepartments(depts);
      }

      // 2. Faculty
      let facs = [];
      const facRes = await fetch(`${API_BASE}/faculty`);
      if (facRes.ok) {
        facs = await facRes.json();
        setFaculty(facs);
      }

      // 3. Subjects
      let subs = [];
      const subRes = await fetch(`${API_BASE}/subjects`);
      if (subRes.ok) {
        subs = await subRes.json();
        setSubjects(subs);
      }

      // 4. Rooms
      let rms = [];
      const roomRes = await fetch(`${API_BASE}/rooms`);
      if (roomRes.ok) {
        rms = await roomRes.json();
        setRooms(rms);
      }

      // 5. Timeslots
      const tsRes = await fetch(`${API_BASE}/timeslots`);
      if (tsRes.ok) {
        const data = await tsRes.json();
        setTimeSlots(data);
      }

      // 6. Course Assignments
      const assignRes = await fetch(`${API_BASE}/course-assignments`);
      if (assignRes.ok) {
        const data = await assignRes.json();
        setAssignments(data);
      }

      // 7. Generated Timetable Entries
      const entryRes = await fetch(`${API_BASE}/timetable/entries`);
      if (entryRes.ok) {
        const data = await entryRes.json();
        setEntries(data);
      }

      // Update statistics
      setStats({
        departments: depts.length,
        faculty: facs.length,
        subjects: subs.length,
        rooms: rms.length
      });

    } catch (error) {
      console.error("API error details:", error);
      showToast("Backend Server is Offline. Ensure Spring Boot is running on port 8081.", "error");
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update stats whenever lists change
  useEffect(() => {
    setStats({
      departments: departments.length,
      faculty: faculty.length,
      subjects: subjects.length,
      rooms: rooms.length
    });
  }, [departments, faculty, subjects, rooms]);

  // Seed Data handler
  const handleSeedData = async () => {
    try {
      const res = await fetch(`${API_BASE}/timetable/seed`, { method: 'POST' });
      if (res.ok) {
        showToast("Database preconfigured with standard CS department records successfully!");
        await fetchAllData();
      } else {
        showToast("Failed to seed database.", "error");
      }
    } catch (err) {
      showToast("Error connecting to server.", "error");
    }
  };

  // Faculty Actions
  const handleAddFaculty = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/faculty`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Faculty member added successfully!");
        fetchAllData();
      } else {
        showToast("Error adding faculty record.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleUpdateFaculty = async (id, payload) => {
    try {
      const res = await fetch(`${API_BASE}/faculty/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Faculty details updated successfully!");
        fetchAllData();
      } else {
        showToast("Error updating faculty.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleDeleteFaculty = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/faculty/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Faculty member deleted.");
        fetchAllData();
      } else {
        showToast("Could not delete faculty. Check database dependencies.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Subject Actions
  const handleAddSubject = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/subjects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Subject added to catalog.");
        fetchAllData();
      } else {
        showToast("Error creating subject.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleUpdateSubject = async (id, payload) => {
    try {
      const res = await fetch(`${API_BASE}/subjects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Subject details updated.");
        fetchAllData();
      } else {
        showToast("Error updating subject.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleDeleteSubject = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/subjects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Subject deleted.");
        fetchAllData();
      } else {
        showToast("Could not delete subject.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Room Actions
  const handleAddRoom = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Room added successfully.");
        fetchAllData();
      } else {
        showToast(data.message || "Error adding room.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleUpdateRoom = async (id, payload) => {
    try {
      const res = await fetch(`${API_BASE}/rooms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Room settings updated.");
        fetchAllData();
      } else {
        showToast(data.message || "Error updating room.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleDeleteRoom = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/rooms/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Room deleted.");
        fetchAllData();
      } else {
        showToast("Could not delete room.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Department Actions
  const handleAddDepartment = async (deptName, shortName) => {
    try {
      const res = await fetch(`${API_BASE}/departments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: deptName, shortName })
      });
      if (res.ok) {
        showToast("Department added successfully.");
        fetchAllData();
        return true;
      } else {
        showToast("Error adding department.", "error");
        return false;
      }
    } catch (err) {
      showToast("Server connection error.", "error");
      return false;
    }
  };

  const handleUpdateDepartment = async (id, deptName, shortName) => {
    try {
      const res = await fetch(`${API_BASE}/departments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: deptName, shortName })
      });
      if (res.ok) {
        showToast("Department updated successfully.");
        fetchAllData();
        return true;
      } else {
        showToast("Error updating department.", "error");
        return false;
      }
    } catch (err) {
      showToast("Server connection error.", "error");
      return false;
    }
  };

  const handleDeleteDepartment = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/departments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Department deleted.");
        fetchAllData();
      } else {
        showToast("Could not delete department.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Timeslot Actions
  const handleBulkGenerateTimeSlots = async (slotsList) => {
    try {
      const res = await fetch(`${API_BASE}/timeslots/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slotsList)
      });
      if (res.ok) {
        showToast("Timeslots generated successfully for the week!");
        fetchAllData();
      } else {
        showToast("Error generating timeslots.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleClearTimeSlots = async () => {
    try {
      const res = await fetch(`${API_BASE}/timeslots/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([])
      });
      if (res.ok) {
        showToast("All timeslots cleared.");
        fetchAllData();
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Course Assignment Actions
  const handleAddAssignment = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/course-assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Subject mapped to class successfully.");
        fetchAllData();
      } else {
        showToast("Error mapping class course.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/course-assignments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Course assignment mapping removed.");
        fetchAllData();
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  // Timetable Generator Actions
  const handleGenerateTimetable = async (className) => {
    try {
      const res = await fetch(`${API_BASE}/timetable/generate?className=${encodeURIComponent(className)}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        showToast("Timetable generated successfully without conflicts!");
        fetchAllData();
      } else {
        showToast(data.message || "Conflict found: could not find an allocation path.", "error");
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  const handleUpdateEntry = async (id, payload) => {
    try {
      const res = await fetch(`${API_BASE}/timetable/entries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Manual override applied successfully!");
        fetchAllData();
        return true;
      } else {
        showToast(data.message || "Manual edit failed: constraint conflict detected.", "error");
        return false;
      }
    } catch (err) {
      showToast("Server connection error.", "error");
      return false;
    }
  };

  const handleClearTimetable = async (className) => {
    try {
      const res = await fetch(`${API_BASE}/timetable/clear?className=${encodeURIComponent(className)}`, { method: 'DELETE' });
      if (res.ok) {
        showToast("Timetable schedule cleared.");
        fetchAllData();
      }
    } catch (err) {
      showToast("Server connection error.", "error");
    }
  };

  return (
    <div className="app-container">
      <div className="glow-bg"></div>

      {/* Sidebar Navigation */}
      <aside className="sidebar print:hidden">
        <div className="logo-container">
          <div className="logo-icon">
            <CalendarRange size={22} color="white" />
          </div>
          <span className="logo-text">Schedulo AI</span>
        </div>

        <nav className="nav-links">
          <div 
            className={`nav-item ${activeTab === 'DASHBOARD' ? 'active' : ''}`}
            onClick={() => setActiveTab('DASHBOARD')}
          >
            <LayoutDashboard /> Dashboard
          </div>
          <div 
            className={`nav-item ${activeTab === 'DEPARTMENTS' ? 'active' : ''}`}
            onClick={() => setActiveTab('DEPARTMENTS')}
          >
            <Layers /> Departments
          </div>
          <div 
            className={`nav-item ${activeTab === 'FACULTY' ? 'active' : ''}`}
            onClick={() => setActiveTab('FACULTY')}
          >
            <Users /> Faculty Members
          </div>
          <div 
            className={`nav-item ${activeTab === 'SUBJECTS' ? 'active' : ''}`}
            onClick={() => setActiveTab('SUBJECTS')}
          >
            <BookOpen /> Subjects Catalog
          </div>
          <div 
            className={`nav-item ${activeTab === 'ROOMS' ? 'active' : ''}`}
            onClick={() => setActiveTab('ROOMS')}
          >
            <MapPin /> Lecture Halls
          </div>
          <div 
            className={`nav-item ${activeTab === 'TIMINGS' ? 'active' : ''}`}
            onClick={() => setActiveTab('TIMINGS')}
          >
            <Clock /> Period Timings
          </div>
          <div 
            className={`nav-item ${activeTab === 'GENERATOR' ? 'active' : ''}`}
            onClick={() => setActiveTab('GENERATOR')}
          >
            <CalendarRange /> Timetable AI
          </div>
          <div 
            className={`nav-item ${activeTab === 'REPORTS' ? 'active' : ''}`}
            onClick={() => setActiveTab('REPORTS')}
          >
            <BarChart3 /> Analytics Reports
          </div>
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: departments.length > 0 ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }}></span>
            <span>API {departments.length > 0 ? 'Connected' : 'Disconnected'}</span>
          </div>
          <div>v1.0.0 • Spring Boot + React</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'DASHBOARD' && (
          <>
            <div className="header print:hidden">
              <div className="title-area">
                <h1>Overview Dashboard</h1>
                <p>Welcome to Schedulo AI. Monitor academic structures and scheduling actions.</p>
              </div>
            </div>
            <Dashboard stats={stats} onSeedData={handleSeedData} apiBase={API_BASE} />
          </>
        )}

        {activeTab === 'DEPARTMENTS' && (
          <DepartmentTab 
            departments={departments}
            onAdd={handleAddDepartment}
            onUpdate={handleUpdateDepartment}
            onDelete={handleDeleteDepartment}
          />
        )}

        {activeTab === 'FACULTY' && (
          <FacultyTab 
            faculty={faculty} 
            departments={departments}
            timeSlots={timeSlots}
            subjects={subjects}
            onAdd={handleAddFaculty}
            onUpdate={handleUpdateFaculty}
            onDelete={handleDeleteFaculty}
          />
        )}

        {activeTab === 'SUBJECTS' && (
          <SubjectTab 
            subjects={subjects}
            departments={departments}
            onAdd={handleAddSubject}
            onUpdate={handleUpdateSubject}
            onDelete={handleDeleteSubject}
          />
        )}

        {activeTab === 'ROOMS' && (
          <RoomTab 
            rooms={rooms}
            entries={entries}
            onAdd={handleAddRoom}
            onUpdate={handleUpdateRoom}
            onDelete={handleDeleteRoom}
          />
        )}

        {activeTab === 'TIMINGS' && (
          <TimeSlotTab 
            timeSlots={timeSlots}
            onBulkGenerate={handleBulkGenerateTimeSlots}
            onClearAll={handleClearTimeSlots}
          />
        )}

        {activeTab === 'GENERATOR' && (
          <TimetableGenerator 
            entries={entries}
            faculty={faculty}
            rooms={rooms}
            timeSlots={timeSlots}
            departments={departments}
            subjects={subjects}
            onGenerate={handleGenerateTimetable}
            onUpdateEntry={handleUpdateEntry}
            onClear={handleClearTimetable}
            showToast={showToast}
            assignments={assignments}
            onAddAssignment={handleAddAssignment}
            onDeleteAssignment={handleDeleteAssignment}
          />
        )}

        {activeTab === 'REPORTS' && (
          <ReportsTab 
            entries={entries}
            faculty={faculty}
            rooms={rooms}
            timeSlots={timeSlots}
            departments={departments}
            subjects={subjects}
          />
        )}
      </main>

      {/* Toast Alert System Overlay */}
      <div className="toast-container print:hidden">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'success' ? (
              <CheckCircle size={18} color="var(--success)" />
            ) : (
              <AlertTriangle size={18} color={toast.type === 'error' ? 'var(--danger)' : 'var(--warning)'} />
            )}
            <div style={{ fontSize: '0.85rem', fontWeight: '500' }}>{toast.message}</div>
            <button 
              onClick={() => removeToast(toast.id)} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 'auto', display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
