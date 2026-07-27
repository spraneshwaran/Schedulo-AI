package com.smart.timetable.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smart.timetable.model.*;
import com.smart.timetable.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;
import java.util.*;

@Service
public class DatabasePersistenceService {

    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private SubjectRepository subjectRepository;
    @Autowired
    private FacultyRepository facultyRepository;
    @Autowired
    private RoomRepository roomRepository;
    @Autowired
    private TimeSlotRepository timeSlotRepository;
    @Autowired
    private CourseAssignmentRepository courseAssignmentRepository;
    @Autowired
    private TimetableEntryRepository timetableRepository;

    private static final String BACKUP_PATH = "data/db_backup.json";
    private final ObjectMapper objectMapper = new ObjectMapper();
    private boolean isRestoring = false;

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        restoreDatabase();
    }

    public synchronized void backupDatabase() {
        if (isRestoring) return;
        try {
            File backupFile = new File(BACKUP_PATH);
            File parentDir = backupFile.getParentFile();
            if (parentDir != null && !parentDir.exists()) {
                parentDir.mkdirs();
            }

            Map<String, Object> backupData = new HashMap<>();
            backupData.put("departments", departmentRepository.findAll());
            backupData.put("subjects", subjectRepository.findAll());
            backupData.put("faculty", facultyRepository.findAll());
            backupData.put("rooms", roomRepository.findAll());
            backupData.put("timeSlots", timeSlotRepository.findAll());
            backupData.put("courseAssignments", courseAssignmentRepository.findAll());
            backupData.put("timetableEntries", timetableRepository.findAll());

            objectMapper.writeValue(backupFile, backupData);
            System.out.println("Database successfully persisted to local file: " + backupFile.getAbsolutePath());
        } catch (Exception e) {
            System.err.println("Error backing up database to local file: " + e.getMessage());
        }
    }

    public synchronized void restoreDatabase() {
        try {
            File backupFile = new File(BACKUP_PATH);
            if (!backupFile.exists()) {
                System.out.println("No local database backup found. Creating initial backup from existing database...");
                backupDatabase();
                return;
            }

            System.out.println("Restoring database from local file: " + backupFile.getAbsolutePath());
            isRestoring = true;

            // Clear database
            timetableRepository.deleteAll();
            courseAssignmentRepository.deleteAll();
            facultyRepository.deleteAll();
            subjectRepository.deleteAll();
            roomRepository.deleteAll();
            timeSlotRepository.deleteAll();
            departmentRepository.deleteAll();

            // Read backup
            Map<String, List<Map<String, Object>>> backupData = objectMapper.readValue(backupFile, Map.class);

            // 1. Restore Departments
            List<Department> depts = objectMapper.convertValue(backupData.get("departments"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Department.class));
            departmentRepository.saveAll(depts);

            // 2. Restore Subjects
            List<Subject> subs = objectMapper.convertValue(backupData.get("subjects"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Subject.class));
            subjectRepository.saveAll(subs);

            // 3. Restore Faculty
            List<Faculty> facs = objectMapper.convertValue(backupData.get("faculty"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Faculty.class));
            facultyRepository.saveAll(facs);

            // 4. Restore Rooms
            List<Room> rooms = objectMapper.convertValue(backupData.get("rooms"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Room.class));
            roomRepository.saveAll(rooms);

            // 5. Restore TimeSlots
            List<TimeSlot> slots = objectMapper.convertValue(backupData.get("timeSlots"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, TimeSlot.class));
            timeSlotRepository.saveAll(slots);

            // 6. Restore CourseAssignments
            List<CourseAssignment> assigns = objectMapper.convertValue(backupData.get("courseAssignments"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, CourseAssignment.class));
            courseAssignmentRepository.saveAll(assigns);

            // 7. Restore TimetableEntries
            List<TimetableEntry> entries = objectMapper.convertValue(backupData.get("timetableEntries"), 
                    objectMapper.getTypeFactory().constructCollectionType(List.class, TimetableEntry.class));
            timetableRepository.saveAll(entries);

            System.out.println("Database successfully restored from local backup.");
        } catch (Exception e) {
            System.err.println("Error restoring database from local backup: " + e.getMessage());
            e.printStackTrace();
        } finally {
            isRestoring = false;
        }
    }

    private void seedDefaultData() {
        try {
            isRestoring = true;

            // Clear previous records
            timetableRepository.deleteAll();
            courseAssignmentRepository.deleteAll();
            facultyRepository.deleteAll();
            subjectRepository.deleteAll();
            roomRepository.deleteAll();
            timeSlotRepository.deleteAll();
            departmentRepository.deleteAll();

            // 1. Create Departments
            Department cse = departmentRepository.save(new Department("Computer Science & Engineering", "CSE"));
            Department ece = departmentRepository.save(new Department("Electronics & Communication", "ECE"));
            Department placement = departmentRepository.save(new Department("Placement", "Placement"));

            // 2. Create Subjects
            // CSE Theory
            Subject s1 = subjectRepository.save(new Subject("23CST601", "Object Oriented Software Engineering", "OOSE", 5, "THEORY", cse));
            Subject s2 = subjectRepository.save(new Subject("23CST503", "Embedded Systems and IoT", "ES-IoT", 5, "THEORY", cse));
            Subject s3 = subjectRepository.save(new Subject("23CST017", "Cloud Computing", "CC", 5, "THEORY", cse));
            Subject s4 = subjectRepository.save(new Subject("23CST037", "Digital Marketing", "DM", 5, "THEORY", cse));
            Subject s5 = subjectRepository.save(new Subject("23CST056", "Ethics And AI", "EAI", 5, "THEORY", cse));
            Subject s6 = subjectRepository.save(new Subject("23CST031", "Network Security", "NS", 5, "THEORY", cse));
            
            // ECE Theory
            Subject s7 = subjectRepository.save(new Subject("23ECT601", "VLSI Design", "VLSI", 5, "THEORY", ece));
            
            // CSE Labs
            Subject s8 = subjectRepository.save(new Subject("23CSE601", "Object Oriented Software Engineering Laboratory", "OOSE LAB", 5, "LAB", cse));
            Subject s9 = subjectRepository.save(new Subject("23CSE503", "Embedded Systems and IoT Laboratory", "ES-IoT LAB", 5, "LAB", cse));
            Subject s10 = subjectRepository.save(new Subject("23CSL017", "Cloud Computing Laboratory", "CC LAB", 5, "LAB", cse));
            Subject s11 = subjectRepository.save(new Subject("23CSL037", "Digital Marketing Laboratory", "DM LAB", 5, "LAB", cse));
            Subject s12 = subjectRepository.save(new Subject("23CSL031", "Network Security Laboratory", "NS LAB", 5, "LAB", cse));

            // Placement Subjects
            Subject sp1 = subjectRepository.save(new Subject("23PLM01", "Communication", "PCM", 6, "PLACEMENT", placement));
            Subject sp2 = subjectRepository.save(new Subject("23PLM02", "Coding", "PCO", 6, "PLACEMENT", placement));
            Subject sp3 = subjectRepository.save(new Subject("23PLM03", "Aptitude", "PAP", 6, "PLACEMENT", placement));

            // 3. Create Faculty
            Faculty f1 = facultyRepository.save(new Faculty("Mrs. Manimala", "manimala@smart.com", cse, 5, "", List.of(s1, s8)));
            Faculty f2 = facultyRepository.save(new Faculty("Mrs. Gayathri", "gayathrimani@smart.com", cse, 22, "", List.of(s3, s10)));
            Faculty f3 = facultyRepository.save(new Faculty("Srinath Yadav", "srinath@smart.com", cse, 20, "", List.of(s4, s6)));
            Faculty f4 = facultyRepository.save(new Faculty("Mr. S.Gunasekaran", "gunasekaran@smart.com", cse, 5, "", List.of(s2, s9)));
            Faculty f5 = facultyRepository.save(new Faculty("Kamatchi", "kamatchi@smart.com", placement, 4, "", List.of(sp1)));
            Faculty f6 = facultyRepository.save(new Faculty("Jihin Jino", "jihin@smart.com", placement, 8, "", List.of(sp2)));
            Faculty f7 = facultyRepository.save(new Faculty("Bavaani", "bavaani@smart.com", placement, 4, "", List.of(sp3)));

            // 4. Create Rooms
            Room r1 = roomRepository.save(new Room("Room 101", 60, "CLASSROOM", "III CSE A"));
            Room r2 = roomRepository.save(new Room("Room 102", 60, "CLASSROOM", "III CSE B"));
            Room r3 = roomRepository.save(new Room("Systems Lab", 45, "LAB", ""));
            Room r4 = roomRepository.save(new Room("Network Lab", 45, "LAB", ""));

            // 5. Create TimeSlots (Monday to Friday, 6 periods each)
            String[] days = {"MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"};
            List<TimeSlot> slots = new ArrayList<>();
            for (String day : days) {
                slots.add(new TimeSlot(day, 1, "09:00", "09:50"));
                slots.add(new TimeSlot(day, 2, "09:55", "10:45"));
                slots.add(new TimeSlot(day, 3, "11:00", "11:50"));
                slots.add(new TimeSlot(day, 4, "11:55", "12:45"));
                slots.add(new TimeSlot(day, 5, "14:00", "14:50"));
                slots.add(new TimeSlot(day, 6, "14:55", "15:45"));
            }
            timeSlotRepository.saveAll(slots);

            // 6. Create Course Assignments
            // III CSE A (Semester 5)
            courseAssignmentRepository.save(new CourseAssignment("III CSE A", s1, f1, r1, 4));
            courseAssignmentRepository.save(new CourseAssignment("III CSE A", s2, f4, r1, 4));
            courseAssignmentRepository.save(new CourseAssignment("III CSE A", s8, f1, r3, 3));
            
            // III CSE B (Semester 5)
            courseAssignmentRepository.save(new CourseAssignment("III CSE B", s1, f3, r2, 5));
            courseAssignmentRepository.save(new CourseAssignment("III CSE B", s2, f4, r2, 4));
            courseAssignmentRepository.save(new CourseAssignment("III CSE B", s10, f2, r3, 3));
            courseAssignmentRepository.save(new CourseAssignment("III CSE B", sp1, f5, r2, 4));
            courseAssignmentRepository.save(new CourseAssignment("III CSE B", sp2, f6, r2, 6));

            // IV CSE A (Semester 7)
            courseAssignmentRepository.save(new CourseAssignment("IV CSE A", s4, f3, r1, 4));
            courseAssignmentRepository.save(new CourseAssignment("IV CSE A", s5, f1, r4, 3));

            isRestoring = false;
            backupDatabase(); // Initial backup

        } catch (Exception e) {
            System.err.println("Error seeding default data: " + e.getMessage());
        } finally {
            isRestoring = false;
        }
    }
}
