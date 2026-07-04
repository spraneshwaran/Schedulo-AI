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
    public Room create(@RequestBody Room room) { return repository.save(room); }

    @PutMapping("/{id}")
    public ResponseEntity<Room> update(@PathVariable Long id, @RequestBody Room details) {
        return repository.findById(id).map(r -> {
            r.setName(details.getName());
            r.setCapacity(details.getCapacity());
            r.setType(details.getType());
            return ResponseEntity.ok(repository.save(r));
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
