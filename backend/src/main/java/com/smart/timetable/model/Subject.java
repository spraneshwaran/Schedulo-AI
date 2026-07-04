package com.smart.timetable.model;

import jakarta.persistence.*;

@Entity
@Table(name = "subjects")
public class Subject {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private int semester;

    @Column(name = "periods_per_week", nullable = false)
    private int periodsPerWeek;

    @Column(nullable = false)
    private String type; // "THEORY" or "LAB"

    @ManyToOne
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    public Subject() {}

    public Subject(String code, String name, int semester, int periodsPerWeek, String type, Department department) {
        this.code = code;
        this.name = name;
        this.semester = semester;
        this.periodsPerWeek = periodsPerWeek;
        this.type = type;
        this.department = department;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }
    public int getPeriodsPerWeek() { return periodsPerWeek; }
    public void setPeriodsPerWeek(int periodsPerWeek) { this.periodsPerWeek = periodsPerWeek; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
}
