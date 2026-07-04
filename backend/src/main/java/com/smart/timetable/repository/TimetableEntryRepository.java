package com.smart.timetable.repository;

import com.smart.timetable.model.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableEntryRepository extends JpaRepository<TimetableEntry, Long> {
    List<TimetableEntry> findByClassName(String className);
    List<TimetableEntry> findByFacultyId(Long facultyId);
    List<TimetableEntry> findByRoomId(Long roomId);
    void deleteByClassName(String className);
    void deleteByDepartmentId(Long departmentId);
}
