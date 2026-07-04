package com.smart.timetable.model;

import jakarta.persistence.*;

@Entity
@Table(name = "timeslots", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"day", "period_no"})
})
public class TimeSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String day; // "MONDAY", "TUESDAY", etc.

    @Column(name = "period_no", nullable = false)
    private int periodNo;

    @Column(name = "start_time", nullable = false)
    private String startTime;

    @Column(name = "end_time", nullable = false)
    private String endTime;

    public TimeSlot() {}

    public TimeSlot(String day, int periodNo, String startTime, String endTime) {
        this.day = day;
        this.periodNo = periodNo;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDay() { return day; }
    public void setDay(String day) { this.day = day; }
    public int getPeriodNo() { return periodNo; }
    public void setPeriodNo(int periodNo) { this.periodNo = periodNo; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }
}
