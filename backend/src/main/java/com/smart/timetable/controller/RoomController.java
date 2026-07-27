package com.smart.timetable.controller;

import com.smart.timetable.model.Room;
import com.smart.timetable.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "*")
public class RoomController {
    @Autowired
    private RoomRepository repository;

    @GetMapping
    public List<Room> getAll() { return repository.findAll(); }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Room room) {
        // Validate Room name uniqueness
        boolean nameExists = repository.findAll().stream()
                .anyMatch(r -> r.getName().equalsIgnoreCase(room.getName().trim()));
        if (nameExists) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", 
                "Conflict: Room '" + room.getName() + "' already exists."));
        }

        // Validate Allotted Class uniqueness
        if (room.getAllottedClass() != null && !room.getAllottedClass().trim().isEmpty()) {
            boolean classExists = repository.findAll().stream()
                    .anyMatch(r -> r.getAllottedClass() != null && r.getAllottedClass().equalsIgnoreCase(room.getAllottedClass().trim()));
            if (classExists) {
                return ResponseEntity.badRequest().body(java.util.Map.of("message", 
                    "Conflict: Class '" + room.getAllottedClass() + "' is already allotted to another classroom."));
            }
            room.setAllottedClass(room.getAllottedClass().trim());
        } else {
            room.setAllottedClass("");
        }

        return ResponseEntity.ok(repository.save(room));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Room details) {
        return repository.findById(id).map(r -> {
            // Validate Room name uniqueness
            boolean nameExists = repository.findAll().stream()
                    .anyMatch(other -> !other.getId().equals(id) && other.getName().equalsIgnoreCase(details.getName().trim()));
            if (nameExists) {
                return ResponseEntity.badRequest().body(java.util.Map.of("message", 
                    "Conflict: Room '" + details.getName() + "' already exists."));
            }

            // Validate Allotted Class uniqueness
            if (details.getAllottedClass() != null && !details.getAllottedClass().trim().isEmpty()) {
                boolean classExists = repository.findAll().stream()
                        .anyMatch(other -> !other.getId().equals(id) && other.getAllottedClass() != null && other.getAllottedClass().equalsIgnoreCase(details.getAllottedClass().trim()));
                if (classExists) {
                    return ResponseEntity.badRequest().body(java.util.Map.of("message", 
                        "Conflict: Class '" + details.getAllottedClass() + "' is already allotted to another classroom."));
                }
                r.setAllottedClass(details.getAllottedClass().trim());
            } else {
                r.setAllottedClass("");
            }

            r.setName(details.getName().trim());
            r.setStudentCount(details.getStudentCount());
            r.setType(details.getType());
            return ResponseEntity.ok((Object) repository.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(r -> {
            repository.delete(r);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
