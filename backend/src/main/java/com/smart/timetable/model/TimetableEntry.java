package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "timetable_entries")
public class TimetableEntry {
    @Id
    private Long id;

    private String className; // e.g. "III CSE A"

    @DBRef
    private Department department;

    @DBRef
    private Subject subject;

    @DBRef
    private Faculty faculty;

    @DBRef
    private Room room;

    @DBRef
    private TimeSlot timeSlot;

    public TimetableEntry() {}

    public TimetableEntry(String className, Department department, Subject subject, Faculty faculty, Room room, TimeSlot timeSlot) {
        this.className = className;
        this.department = department;
        this.subject = subject;
        this.faculty = faculty;
        this.room = room;
        this.timeSlot = timeSlot;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Faculty getFaculty() { return faculty; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }
    public TimeSlot getTimeSlot() { return timeSlot; }
    public void setTimeSlot(TimeSlot timeSlot) { this.timeSlot = timeSlot; }
}
