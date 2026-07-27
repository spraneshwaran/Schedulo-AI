package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "subjects")
public class Subject {
    @Id
    private Long id;

    @Indexed(unique = true)
    private String code;

    private String name;
    private String shortName;
    private int semester;
    private String type; // "THEORY" or "LAB"

    @DBRef
    private Department department;

    public Subject() {}

    public Subject(String code, String name, String shortName, int semester, String type, Department department) {
        this.code = code;
        this.name = name;
        this.shortName = shortName;
        this.semester = semester;
        this.type = type;
        this.department = department;
    }

    public Subject(String code, String name, int semester, String type, Department department) {
        this.code = code;
        this.name = name;
        this.shortName = "";
        this.semester = semester;
        this.type = type;
        this.department = department;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }
    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
}
