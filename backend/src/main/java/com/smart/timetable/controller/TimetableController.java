package com.smart.timetable.controller;

import com.smart.timetable.model.*;
import com.smart.timetable.repository.*;
import com.smart.timetable.service.TimetableGenerationService;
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
    private TimetableGenerationService timetableGenerationService;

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
    public ResponseEntity<?> generate(@RequestParam String className) {
        try {
            boolean success = timetableGenerationService.generate(className);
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
    public ResponseEntity<?> clear(@RequestParam String className) {
        timetableRepository.deleteByClassName(className);
        return ResponseEntity.ok(Map.of("message", "Timetable cleared successfully."));
    }

    @PostMapping("/seed")
    public ResponseEntity<?> seed() {
        return ResponseEntity.badRequest().body(Map.of("message", "Database seeding is disabled."));
    }
}
