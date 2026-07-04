package com.smart.timetable.controller;

import com.smart.timetable.model.CourseAssignment;
import com.smart.timetable.repository.CourseAssignmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/course-assignments")
@CrossOrigin(origins = "*")
public class CourseAssignmentController {
    @Autowired
    private CourseAssignmentRepository repository;

    @GetMapping
    public List<CourseAssignment> getAll() { return repository.findAll(); }

    @GetMapping("/class/{className}")
    public List<CourseAssignment> getByClass(@PathVariable String className) {
        return repository.findByClassName(className);
    }

    @PostMapping
    public CourseAssignment create(@RequestBody CourseAssignment ca) { return repository.save(ca); }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(ca -> {
            repository.delete(ca);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
