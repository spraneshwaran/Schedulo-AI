package com.smart.timetable.repository;

import com.smart.timetable.model.TimeSlot;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimeSlotRepository extends MongoRepository<TimeSlot, Long> {
    List<TimeSlot> findByDayOrderByPeriodNoAsc(String day);
}
