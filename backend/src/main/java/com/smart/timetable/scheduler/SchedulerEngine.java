package com.smart.timetable.scheduler;

import com.smart.timetable.model.*;
import com.smart.timetable.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SchedulerEngine {

    @Autowired
    private CourseAssignmentRepository assignmentRepository;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private TimetableEntryRepository timetableRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    private static class ScheduleState {
        // className -> (timeSlotId -> Assignment)
        Map<String, Map<Long, CourseAssignment>> classSchedules = new HashMap<>();
        // facultyId -> Set of timeSlotIds where they are busy
        Map<Long, Set<Long>> facultyBusy = new HashMap<>();
        // roomId -> Set of timeSlotIds where it is busy
        Map<Long, Set<Long>> roomBusy = new HashMap<>();
    }

    @Transactional
    public boolean generate(Long departmentId) {
        // 1. Clear existing timetable entries for the department (or class assignments)
        timetableRepository.deleteByDepartmentId(departmentId);

        // 2. Fetch all assignments, timeslots, rooms
        List<CourseAssignment> allAssignments = assignmentRepository.findAll().stream()
                .filter(a -> a.getSubject().getDepartment().getId().equals(departmentId))
                .collect(Collectors.toList());

        List<TimeSlot> allTimeSlots = timeSlotRepository.findAll();
        List<Room> allRooms = roomRepository.findAll();

        if (allAssignments.isEmpty()) {
            throw new IllegalArgumentException("No course assignments found for this department.");
        }
        if (allTimeSlots.isEmpty()) {
            throw new IllegalArgumentException("No timeslots configured. Please configure timeslots first.");
        }
        if (allRooms.isEmpty()) {
            throw new IllegalArgumentException("No classrooms/labs configured. Please configure rooms first.");
        }

        // Get unique class names
        Set<String> classNames = allAssignments.stream()
                .map(CourseAssignment::getClassName)
                .collect(Collectors.toSet());

        // Parse faculty unavailability slots
        Map<Long, Set<String>> facultyUnavailability = new HashMap<>();
        List<Faculty> allFaculty = facultyRepository.findAll();
        for (Faculty fac : allFaculty) {
            Set<String> unavail = new HashSet<>();
            if (fac.getUnavailableSlots() != null && !fac.getUnavailableSlots().trim().isEmpty()) {
                String[] parts = fac.getUnavailableSlots().split(",");
                for (String part : parts) {
                    unavail.add(part.trim().toUpperCase());
                }
            }
            facultyUnavailability.put(fac.getId(), unavail);
        }

        // 3. Try to schedule with randomized restarts (to easily find solutions for hard constraints)
        ScheduleState bestState = null;
        int maxRestarts = 20;
        
        for (int attempt = 0; attempt < maxRestarts; attempt++) {
            ScheduleState state = new ScheduleState();
            
            // Initialize structures
            for (String cls : classNames) {
                state.classSchedules.put(cls, new HashMap<>());
            }
            for (Faculty fac : allFaculty) {
                state.facultyBusy.put(fac.getId(), new HashSet<>());
                // Add preset unavailable timeslots
                for (TimeSlot ts : allTimeSlots) {
                    String slotKey = ts.getDay().toUpperCase() + "-" + ts.getPeriodNo();
                    if (facultyUnavailability.getOrDefault(fac.getId(), Collections.emptySet()).contains(slotKey)) {
                        state.facultyBusy.get(fac.getId()).add(ts.getId());
                    }
                }
            }
            for (Room rm : allRooms) {
                state.roomBusy.put(rm.getId(), new HashSet<>());
            }

            // Shuffle assignments to randomize search path on restarts
            List<CourseAssignment> shuffledAssignments = new ArrayList<>(allAssignments);
            Collections.shuffle(shuffledAssignments);

            // Separate LAB assignments and THEORY assignments
            // Labs are harder to place (require consecutive slots and LAB room), so schedule them first!
            List<CourseAssignment> labAssignments = shuffledAssignments.stream()
                    .filter(a -> a.getSubject().getType().equalsIgnoreCase("LAB"))
                    .collect(Collectors.toList());
            List<CourseAssignment> theoryAssignments = shuffledAssignments.stream()
                    .filter(a -> !a.getSubject().getType().equalsIgnoreCase("LAB"))
                    .collect(Collectors.toList());

            // Build work lists of "Period Placements"
            // For theory, if periodsPerWeek = 4, we need 4 individual placements of 1 period.
            // For lab, if periodsPerWeek = 3, we need 1 placement of 3 consecutive periods.
            List<PlacementTask> tasks = new ArrayList<>();
            for (CourseAssignment ca : labAssignments) {
                tasks.add(new PlacementTask(ca, ca.getSubject().getPeriodsPerWeek(), true));
            }
            for (CourseAssignment ca : theoryAssignments) {
                for (int i = 0; i < ca.getSubject().getPeriodsPerWeek(); i++) {
                    tasks.add(new PlacementTask(ca, 1, false));
                }
            }

            if (backtrack(tasks, 0, state, allTimeSlots, allRooms)) {
                bestState = state;
                break;
            }
        }

        if (bestState == null) {
            return false; // Could not find a conflict-free timetable
        }

        final ScheduleState finalState = bestState;

        // 4. Save generated timetable entries to db
        List<TimetableEntry> entriesToSave = new ArrayList<>();
        for (String cls : classNames) {
            Map<Long, CourseAssignment> schedule = finalState.classSchedules.get(cls);
            for (Map.Entry<Long, CourseAssignment> slotEntry : schedule.entrySet()) {
                Long timeSlotId = slotEntry.getKey();
                CourseAssignment ca = slotEntry.getValue();
                
                TimeSlot ts = allTimeSlots.stream().filter(t -> t.getId().equals(timeSlotId)).findFirst().get();
                
                // Determine room (use assignment preferred room, or find a free room of matching type)
                Room room = ca.getRoom();
                if (room == null) {
                    // Fallback to find any room matching type that is free in this slot
                    String reqType = ca.getSubject().getType().equalsIgnoreCase("LAB") ? "LAB" : "CLASSROOM";
                    room = allRooms.stream()
                            .filter(r -> r.getType().equalsIgnoreCase(reqType) && !finalState.roomBusy.get(r.getId()).contains(timeSlotId))
                            .findFirst()
                            .orElse(allRooms.get(0)); // absolute fallback
                }

                TimetableEntry entry = new TimetableEntry(cls, ca.getSubject().getDepartment(), ca.getSubject(), ca.getFaculty(), room, ts);
                entriesToSave.add(entry);
            }
        }

        timetableRepository.saveAll(entriesToSave);
        return true;
    }

    private static class PlacementTask {
        CourseAssignment assignment;
        int duration; // e.g. 3 consecutive slots for lab, 1 for theory
        boolean isLab;

        PlacementTask(CourseAssignment assignment, int duration, boolean isLab) {
            this.assignment = assignment;
            this.duration = duration;
            this.isLab = isLab;
        }
    }

    private boolean backtrack(List<PlacementTask> tasks, int taskIndex, ScheduleState state, List<TimeSlot> allSlots, List<Room> allRooms) {
        if (taskIndex >= tasks.size()) {
            return true; // All tasks scheduled successfully
        }

        PlacementTask task = tasks.get(taskIndex);
        CourseAssignment ca = task.assignment;
        String className = ca.getClassName();
        Long facultyId = ca.getFaculty().getId();

        // Find available rooms for this subject type
        String requiredRoomType = task.isLab ? "LAB" : "CLASSROOM";
        List<Room> validRooms = allRooms.stream()
                .filter(r -> r.getType().equalsIgnoreCase(requiredRoomType))
                .collect(Collectors.toList());
        
        // Shuffle rooms to distribute usage
        Collections.shuffle(validRooms);

        // Try to place this task
        if (task.isLab) {
            // Lab placement requires "duration" consecutive periods on the SAME day
            // Let's find days and list of consecutive timeslots
            Map<String, List<TimeSlot>> slotsByDay = allSlots.stream()
                    .collect(Collectors.groupingBy(TimeSlot::getDay));

            List<String> days = new ArrayList<>(slotsByDay.keySet());
            Collections.shuffle(days);

            for (String day : days) {
                List<TimeSlot> daySlots = slotsByDay.get(day).stream()
                        .sorted(Comparator.comparingInt(TimeSlot::getPeriodNo))
                        .collect(Collectors.toList());

                // Look for a sequence of 'duration' slots
                for (int i = 0; i <= daySlots.size() - task.duration; i++) {
                    List<TimeSlot> candidateSlots = daySlots.subList(i, i + task.duration);
                    
                    // Verify all periods in sequence are consecutive and currently free for class, faculty, and at least one room
                    boolean possible = true;
                    Room chosenRoom = null;

                    for (Room r : validRooms) {
                        boolean roomFree = true;
                        for (TimeSlot ts : candidateSlots) {
                            if (state.classSchedules.get(className).containsKey(ts.getId()) ||
                                state.facultyBusy.get(facultyId).contains(ts.getId()) ||
                                state.roomBusy.get(r.getId()).contains(ts.getId())) {
                                roomFree = false;
                                break;
                            }
                        }
                        if (roomFree) {
                            chosenRoom = r;
                            break;
                        }
                    }

                    if (chosenRoom != null) {
                        // Apply allocation
                        for (TimeSlot ts : candidateSlots) {
                            state.classSchedules.get(className).put(ts.getId(), ca);
                            state.facultyBusy.get(facultyId).add(ts.getId());
                            state.roomBusy.get(chosenRoom.getId()).add(ts.getId());
                        }

                        // Recurse
                        if (backtrack(tasks, taskIndex + 1, state, allSlots, allRooms)) {
                            return true;
                        }

                        // Backtrack
                        for (TimeSlot ts : candidateSlots) {
                            state.classSchedules.get(className).remove(ts.getId());
                            state.facultyBusy.get(facultyId).remove(ts.getId());
                            state.roomBusy.get(chosenRoom.getId()).remove(ts.getId());
                        }
                    }
                }
            }
        } else {
            // Theory placement (1 period)
            // Shuffle slots to distribute assignments
            List<TimeSlot> shuffledSlots = new ArrayList<>(allSlots);
            Collections.shuffle(shuffledSlots);

            for (TimeSlot ts : shuffledSlots) {
                // Ensure class, faculty, and room are free in this slot
                if (state.classSchedules.get(className).containsKey(ts.getId()) ||
                    state.facultyBusy.get(facultyId).contains(ts.getId())) {
                    continue;
                }

                // Check room availability
                Room chosenRoom = null;
                for (Room r : validRooms) {
                    if (!state.roomBusy.get(r.getId()).contains(ts.getId())) {
                        chosenRoom = r;
                        break;
                    }
                }

                if (chosenRoom != null) {
                    // Apply allocation
                    state.classSchedules.get(className).put(ts.getId(), ca);
                    state.facultyBusy.get(facultyId).add(ts.getId());
                    state.roomBusy.get(chosenRoom.getId()).add(ts.getId());

                    // Recurse
                    if (backtrack(tasks, taskIndex + 1, state, allSlots, allRooms)) {
                        return true;
                    }

                    // Backtrack
                    state.classSchedules.get(className).remove(ts.getId());
                    state.facultyBusy.get(facultyId).remove(ts.getId());
                    state.roomBusy.get(chosenRoom.getId()).remove(ts.getId());
                }
            }
        }

        return false;
    }
}
