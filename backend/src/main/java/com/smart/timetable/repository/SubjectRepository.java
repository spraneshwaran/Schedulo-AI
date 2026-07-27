package com.smart.timetable.repository;

import com.smart.timetable.model.Subject;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubjectRepository extends MongoRepository<Subject, Long> {
    @Query("{'department.$id': ?0}")
    List<Subject> findByDepartmentId(Long departmentId);
}
