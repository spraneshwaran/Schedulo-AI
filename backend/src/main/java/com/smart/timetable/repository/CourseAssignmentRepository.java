package com.smart.timetable.repository;

import com.smart.timetable.model.CourseAssignment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseAssignmentRepository extends MongoRepository<CourseAssignment, Long> {
    List<CourseAssignment> findByClassName(String className);

    @Query("{'faculty.$id': ?0}")
    List<CourseAssignment> findByFacultyId(Long facultyId);

    @Query("{'subject.$id': ?0}")
    List<CourseAssignment> findBySubjectId(Long subjectId);

    void deleteByClassName(String className);
}
