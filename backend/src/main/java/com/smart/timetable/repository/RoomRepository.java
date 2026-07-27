package com.smart.timetable.repository;

import com.smart.timetable.model.Room;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends MongoRepository<Room, Long> {
    List<Room> findByType(String type);
}
