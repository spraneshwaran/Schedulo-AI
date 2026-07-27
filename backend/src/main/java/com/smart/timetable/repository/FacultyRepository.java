package com.smart.timetable.repository;

import com.smart.timetable.model.Faculty;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FacultyRepository extends MongoRepository<Faculty, Long> {
    @Query("{'department.$id': ?0}")
    List<Faculty> findByDepartmentId(Long departmentId);
}
