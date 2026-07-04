package com.smart.timetable.controller;

import com.smart.timetable.model.*;
import com.smart.timetable.repository.*;
import com.smart.timetable.scheduler.SchedulerEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "*")
public class TimetableController {

    @Autowired
    private TimetableEntryRepository timetableRepository;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private CourseAssignmentRepository courseAssignmentRepository;

    @Autowired
    private SchedulerEngine schedulerEngine;

    @GetMapping("/entries")
    public List<TimetableEntry> getAll() {
        return timetableRepository.findAll();
    }

    @GetMapping("/entries/class/{className}")
    public List<TimetableEntry> getByClass(@PathVariable String className) {
        return timetableRepository.findByClassName(className);
    }

    @GetMapping("/entries/faculty/{facultyId}")
    public List<TimetableEntry> getByFaculty(@PathVariable Long facultyId) {
        return timetableRepository.findByFacultyId(facultyId);
    }

    @GetMapping("/entries/room/{roomId}")
    public List<TimetableEntry> getByRoom(@PathVariable Long roomId) {
        return timetableRepository.findByRoomId(roomId);
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generate(@RequestParam Long departmentId) {
        try {
            boolean success = schedulerEngine.generate(departmentId);
            if (success) {
                return ResponseEntity.ok(Map.of("message", "Timetable generated successfully without conflicts."));
            } else {
                return ResponseEntity.status(409).body(Map.of("message", "Could not generate a conflict-free timetable. Try adjusting faculty availability or workloads."));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/entries/{id}")
    public ResponseEntity<?> updateEntry(@PathVariable Long id, @RequestBody Map<String, Long> payload) {
        Optional<TimetableEntry> entryOpt = timetableRepository.findById(id);
        if (entryOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        TimetableEntry entry = entryOpt.get();
        Long timeSlotId = payload.get("timeSlotId");
        Long roomId = payload.get("roomId");
        Long facultyId = payload.get("facultyId");

        if (timeSlotId == null || roomId == null || facultyId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Missing required fields: timeSlotId, roomId, facultyId"));
        }

        TimeSlot slot = timeSlotRepository.findById(timeSlotId).orElse(null);
        Room room = roomRepository.findById(roomId).orElse(null);
        Faculty faculty = facultyRepository.findById(facultyId).orElse(null);

        if (slot == null || room == null || faculty == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid timeSlot, room, or faculty ID provided."));
        }

        // Conflict check
        List<TimetableEntry> allEntries = timetableRepository.findAll();
        for (TimetableEntry e : allEntries) {
            if (e.getId().equals(id)) continue;
            
            if (e.getTimeSlot().getId().equals(slot.getId())) {
                // 1. Class conflict
                if (e.getClassName().equalsIgnoreCase(entry.getClassName())) {
                    return ResponseEntity.status(409).body(Map.of("message", 
                        "Conflict: Class " + entry.getClassName() + " is already scheduled for " + e.getSubject().getName() + " in this slot."));
                }
                // 2. Faculty conflict
                if (e.getFaculty().getId().equals(faculty.getId())) {
                    return ResponseEntity.status(409).body(Map.of("message", 
                        "Conflict: Faculty " + faculty.getName() + " is already teaching " + e.getClassName() + " in this slot."));
                }
                // 3. Room conflict
                if (e.getRoom().getId().equals(room.getId())) {
                    return ResponseEntity.status(409).body(Map.of("message", 
                        "Conflict: Room " + room.getName() + " is already occupied by class " + e.getClassName() + " in this slot."));
                }
            }
        }

        // Apply change
        entry.setTimeSlot(slot);
        entry.setRoom(room);
        entry.setFaculty(faculty);
        timetableRepository.save(entry);

        return ResponseEntity.ok(entry);
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clear(@RequestParam Long departmentId) {
        timetableRepository.deleteByDepartmentId(departmentId);
        return ResponseEntity.ok(Map.of("message", "Timetable cleared successfully."));
    }

    @PostMapping("/seed")
    public ResponseEntity<?> seed() {
        // Clear all previous records
        timetableRepository.deleteAll();
        courseAssignmentRepository.deleteAll();
        facultyRepository.deleteAll();
        subjectRepository.deleteAll();
        roomRepository.deleteAll();
        timeSlotRepository.deleteAll();
        departmentRepository.deleteAll();

        // 1. Create Departments
        Department cse = departmentRepository.save(new Department("Computer Science & Engineering"));
        Department ece = departmentRepository.save(new Department("Electronics & Communication"));

        // 2. Create Faculty
        Faculty f1 = facultyRepository.save(new Faculty("Dr. Alan Turing", "turing@smart.com", cse, 18, "MONDAY-1"));
        Faculty f2 = facultyRepository.save(new Faculty("Prof. Ada Lovelace", "lovelace@smart.com", cse, 22, "WEDNESDAY-5"));
        Faculty f3 = facultyRepository.save(new Faculty("Dr. Grace Hopper", "hopper@smart.com", cse, 20, "FRIDAY-4,FRIDAY-5"));
        Faculty f4 = facultyRepository.save(new Faculty("Mr. Claude Shannon", "shannon@smart.com", ece, 18, ""));

        // 3. Create Subjects
        Subject s1 = subjectRepository.save(new Subject("CS301", "Database Management Systems", 5, 4, "THEORY", cse));
        Subject s2 = subjectRepository.save(new Subject("CS302", "Design & Analysis of Algorithms", 5, 4, "THEORY", cse));
        Subject s3 = subjectRepository.save(new Subject("CS303", "DBMS Laboratory", 5, 3, "LAB", cse));
        Subject s4 = subjectRepository.save(new Subject("CS501", "Compiler Design", 7, 4, "THEORY", cse));
        Subject s5 = subjectRepository.save(new Subject("CS502", "Web Programming Lab", 7, 3, "LAB", cse));

        // 4. Create Rooms
        Room r1 = roomRepository.save(new Room("Room 101", 60, "CLASSROOM"));
        Room r2 = roomRepository.save(new Room("Room 102", 60, "CLASSROOM"));
        Room r3 = roomRepository.save(new Room("Systems Lab", 45, "LAB"));
        Room r4 = roomRepository.save(new Room("Network Lab", 45, "LAB"));

        // 5. Create TimeSlots (Monday to Friday, 6 periods each)
        String[] days = {"MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"};
        List<TimeSlot> slots = new ArrayList<>();
        for (String day : days) {
            slots.add(new TimeSlot(day, 1, "09:00", "09:50"));
            slots.add(new TimeSlot(day, 2, "09:55", "10:45"));
            slots.add(new TimeSlot(day, 3, "11:00", "11:50"));
            slots.add(new TimeSlot(day, 4, "11:55", "12:45"));
            slots.add(new TimeSlot(day, 5, "14:00", "14:50"));
            slots.add(new TimeSlot(day, 6, "14:55", "15:45"));
        }
        timeSlotRepository.saveAll(slots);

        // 6. Create Course Assignments
        // III CSE A (Semester 5)
        courseAssignmentRepository.save(new CourseAssignment("III CSE A", s1, f1, r1));
        courseAssignmentRepository.save(new CourseAssignment("III CSE A", s2, f2, r1));
        courseAssignmentRepository.save(new CourseAssignment("III CSE A", s3, f1, r3));
        
        // III CSE B (Semester 5)
        courseAssignmentRepository.save(new CourseAssignment("III CSE B", s1, f3, r2));
        courseAssignmentRepository.save(new CourseAssignment("III CSE B", s2, f2, r2));
        courseAssignmentRepository.save(new CourseAssignment("III CSE B", s3, f3, r3));

        // IV CSE A (Semester 7)
        courseAssignmentRepository.save(new CourseAssignment("IV CSE A", s4, f1, r1));
        courseAssignmentRepository.save(new CourseAssignment("IV CSE A", s5, f2, r4));

        return ResponseEntity.ok(Map.of("message", "Demo database seeded successfully."));
    }
}
