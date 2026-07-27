package com.smart.timetable.repository;

import com.smart.timetable.model.Department;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DepartmentRepository extends MongoRepository<Department, Long> {
    Optional<Department> findByName(String name);
}
