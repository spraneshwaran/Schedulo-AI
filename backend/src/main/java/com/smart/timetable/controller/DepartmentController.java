package com.smart.timetable.controller;

import com.smart.timetable.model.Department;
import com.smart.timetable.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = "*")
public class DepartmentController {
    @Autowired
    private DepartmentRepository repository;

    @GetMapping
    public List<Department> getAll() { return repository.findAll(); }

    @PostMapping
    public Department create(@RequestBody Department dept) { return repository.save(dept); }

    @PutMapping("/{id}")
    public ResponseEntity<Department> update(@PathVariable Long id, @RequestBody Department deptDetails) {
        return repository.findById(id).map(dept -> {
            dept.setName(deptDetails.getName());
            dept.setShortName(deptDetails.getShortName());
            return ResponseEntity.ok(repository.save(dept));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(dept -> {
            repository.delete(dept);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
