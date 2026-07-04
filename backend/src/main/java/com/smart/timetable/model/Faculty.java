package com.smart.timetable.model;

import jakarta.persistence.*;

@Entity
@Table(name = "faculty")
public class Faculty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @ManyToOne
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Column(name = "max_workload", nullable = false)
    private int maxWorkload = 22; // max periods per week

    @Column(name = "unavailable_slots", length = 1000)
    private String unavailableSlots; // comma separated "DAY-PERIOD" e.g. "MONDAY-1,TUESDAY-3"

    public Faculty() {}

    public Faculty(String name, String email, Department department, int maxWorkload, String unavailableSlots) {
        this.name = name;
        this.email = email;
        this.department = department;
        this.maxWorkload = maxWorkload;
        this.unavailableSlots = unavailableSlots;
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
}
