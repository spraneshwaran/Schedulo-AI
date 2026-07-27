package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.util.ArrayList;

@Document(collection = "faculty")
public class Faculty {
    @Id
    private Long id;

    private String name;

    @Indexed(unique = true)
    private String email;

    @DBRef
    private Department department;

    private int maxWorkload = 22; // max periods per week

    private String unavailableSlots; // comma separated "DAY-PERIOD" e.g. "MONDAY-1,TUESDAY-3"

    @DBRef
    private List<Subject> subjects = new ArrayList<>();

    public Faculty() {}

    public Faculty(String name, String email, Department department, int maxWorkload, String unavailableSlots, List<Subject> subjects) {
        this.name = name;
        this.email = email;
        this.department = department;
        this.maxWorkload = maxWorkload;
        this.unavailableSlots = unavailableSlots;
        this.subjects = subjects != null ? subjects : new ArrayList<>();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
    public int getMaxWorkload() { return maxWorkload; }
    public void setMaxWorkload(int maxWorkload) { this.maxWorkload = maxWorkload; }
    public String getUnavailableSlots() { return unavailableSlots; }
    public void setUnavailableSlots(String unavailableSlots) { this.unavailableSlots = unavailableSlots; }
    public List<Subject> getSubjects() { return subjects; }
    public void setSubjects(List<Subject> subjects) { this.subjects = subjects; }
}
