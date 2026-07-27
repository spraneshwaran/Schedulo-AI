package com.smart.timetable.controller;

import com.smart.timetable.model.Faculty;
import com.smart.timetable.repository.FacultyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "*")
public class FacultyController {
    @Autowired
    private FacultyRepository repository;

    @GetMapping
    public List<Faculty> getAll() { return repository.findAll(); }

    @GetMapping("/department/{deptId}")
    public List<Faculty> getByDept(@PathVariable Long deptId) { return repository.findByDepartmentId(deptId); }

    @PostMapping
    public Faculty create(@RequestBody Faculty faculty) { return repository.save(faculty); }

    @PutMapping("/{id}")
    public ResponseEntity<Faculty> update(@PathVariable Long id, @RequestBody Faculty details) {
        return repository.findById(id).map(fac -> {
            fac.setName(details.getName());
            fac.setEmail(details.getEmail());
            fac.setDepartment(details.getDepartment());
            fac.setMaxWorkload(details.getMaxWorkload());
            fac.setUnavailableSlots(details.getUnavailableSlots());
            fac.setSubjects(details.getSubjects());
            return ResponseEntity.ok(repository.save(fac));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(fac -> {
            repository.delete(fac);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
