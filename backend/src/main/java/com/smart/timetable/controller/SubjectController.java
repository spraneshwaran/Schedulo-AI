package com.smart.timetable.controller;

import com.smart.timetable.model.Subject;
import com.smart.timetable.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "*")
public class SubjectController {
    @Autowired
    private SubjectRepository repository;

    @GetMapping
    public List<Subject> getAll() { return repository.findAll(); }

    @GetMapping("/department/{deptId}")
    public List<Subject> getByDept(@PathVariable Long deptId) { return repository.findByDepartmentId(deptId); }

    @PostMapping
    public Subject create(@RequestBody Subject subject) { return repository.save(subject); }

    @PutMapping("/{id}")
    public ResponseEntity<Subject> update(@PathVariable Long id, @RequestBody Subject details) {
        return repository.findById(id).map(sub -> {
            sub.setName(details.getName());
            sub.setCode(details.getCode());
            sub.setSemester(details.getSemester());
            sub.setPeriodsPerWeek(details.getPeriodsPerWeek());
            sub.setType(details.getType());
            sub.setDepartment(details.getDepartment());
            return ResponseEntity.ok(repository.save(sub));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(sub -> {
            repository.delete(sub);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
