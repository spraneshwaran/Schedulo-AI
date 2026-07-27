package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "departments")
public class Department {
    @Id
    private Long id;

    @Indexed(unique = true)
    private String name;

    private String shortName;

    public Department() {}

    public Department(String name) {
        this.name = name;
    }

    public Department(String name, String shortName) {
        this.name = name;
        this.shortName = shortName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }
}
