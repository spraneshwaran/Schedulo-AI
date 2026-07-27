package com.smart.timetable.repository;

import com.smart.timetable.model.TimetableEntry;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableEntryRepository extends MongoRepository<TimetableEntry, Long> {
    List<TimetableEntry> findByClassName(String className);

    @Query("{'faculty.$id': ?0}")
    List<TimetableEntry> findByFacultyId(Long facultyId);

    @Query("{'room.$id': ?0}")
    List<TimetableEntry> findByRoomId(Long roomId);

    void deleteByClassName(String className);

    @Query(value = "{'department.$id': ?0}", delete = true)
    void deleteByDepartmentId(Long departmentId);
}
