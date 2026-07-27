package com.smart.timetable.model;
 
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
 
@Document(collection = "rooms")
public class Room {
    @Id
    private Long id;
 
    @Indexed(unique = true)
    private String name;
 
    private int studentCount;
    private String type; // "CLASSROOM" or "LAB"
    private String allottedClass;
 
    public Room() {}
 
    public Room(String name, int studentCount, String type, String allottedClass) {
        this.name = name;
        this.studentCount = studentCount;
        this.type = type;
        this.allottedClass = allottedClass;
    }
 
    public Room(String name, int studentCount, String type) {
        this.name = name;
        this.studentCount = studentCount;
        this.type = type;
        this.allottedClass = "";
    }
 
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getStudentCount() { return studentCount; }
    public void setStudentCount(int studentCount) { this.studentCount = studentCount; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getAllottedClass() { return allottedClass; }
    public void setAllottedClass(String allottedClass) { this.allottedClass = allottedClass; }
}
