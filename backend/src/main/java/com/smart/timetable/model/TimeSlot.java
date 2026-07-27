package com.smart.timetable.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "timeslots")
@CompoundIndexes({
    @CompoundIndex(name = "day_period_idx", def = "{'day': 1, 'periodNo': 1}", unique = true)
})
public class TimeSlot {
    @Id
    private Long id;

    private String day; // "MONDAY", "TUESDAY", etc.
    private int periodNo;
    private String startTime;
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
