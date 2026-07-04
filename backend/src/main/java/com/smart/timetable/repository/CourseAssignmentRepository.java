package com.smart.timetable.repository;

import com.smart.timetable.model.CourseAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseAssignmentRepository extends JpaRepository<CourseAssignment, Long> {
    List<CourseAssignment> findByClassName(String className);
    List<CourseAssignment> findByFacultyId(Long facultyId);
    List<CourseAssignment> findBySubjectId(Long subjectId);
    void deleteByClassName(String className);
}
