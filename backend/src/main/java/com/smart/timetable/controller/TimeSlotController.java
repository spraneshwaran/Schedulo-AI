package com.smart.timetable.controller;

import com.smart.timetable.model.TimeSlot;
import com.smart.timetable.repository.TimeSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timeslots")
@CrossOrigin(origins = "*")
public class TimeSlotController {
    @Autowired
    private TimeSlotRepository repository;

    @GetMapping
    public List<TimeSlot> getAll() { return repository.findAll(); }

    @PostMapping
    public TimeSlot create(@RequestBody TimeSlot slot) { return repository.save(slot); }

    @PostMapping("/bulk")
    public List<TimeSlot> saveAll(@RequestBody List<TimeSlot> slots) {
        // Clear and reload
        repository.deleteAll();
        return repository.saveAll(slots);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TimeSlot> update(@PathVariable Long id, @RequestBody TimeSlot details) {
        return repository.findById(id).map(s -> {
            s.setDay(details.getDay());
            s.setPeriodNo(details.getPeriodNo());
            s.setStartTime(details.getStartTime());
            s.setEndTime(details.getEndTime());
            return ResponseEntity.ok(repository.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repository.findById(id).map(s -> {
            repository.delete(s);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
