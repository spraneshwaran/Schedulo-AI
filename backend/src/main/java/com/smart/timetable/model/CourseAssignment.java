package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "course_assignments")
public class CourseAssignment {
    @Id
    private Long id;

    private String className; // e.g. "III CSE A"

    @DBRef
    private Subject subject;

    @DBRef
    private Faculty faculty;

    @DBRef
    private Room room; // preferred room/classroom for this assignment

    private int periodsPerWeek;

    public CourseAssignment() {}

    public CourseAssignment(String className, Subject subject, Faculty faculty, Room room, int periodsPerWeek) {
        this.className = className;
        this.subject = subject;
        this.faculty = faculty;
        this.room = room;
        this.periodsPerWeek = periodsPerWeek;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Faculty getFaculty() { return faculty; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }
    public int getPeriodsPerWeek() { return periodsPerWeek; }
    public void setPeriodsPerWeek(int periodsPerWeek) { this.periodsPerWeek = periodsPerWeek; }
}
