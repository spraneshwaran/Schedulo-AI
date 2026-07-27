package com.smart.timetable.service;

import com.smart.timetable.model.*;
import com.smart.timetable.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class TimetableGenerationService {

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
        int nodesVisited = 0;
    }

    private static class PlacementTask {
        CourseAssignment assignment;
        int duration; // e.g. consecutive periods
        boolean isConsecutive;
        String requiredRoomType;

        PlacementTask(CourseAssignment assignment, int duration, boolean isConsecutive, String requiredRoomType) {
            this.assignment = assignment;
            this.duration = duration;
            this.isConsecutive = isConsecutive;
            this.requiredRoomType = requiredRoomType;
        }
    }

    public boolean generate(String className) {
        // 1. Fetch all assignments for this specific class
        List<CourseAssignment> classAssignments = assignmentRepository.findByClassName(className);
        if (classAssignments.isEmpty()) {
            throw new IllegalArgumentException("No course assignments mapped for class: " + className);
        }

        // 2. Fetch all timeslots and rooms
        List<TimeSlot> allTimeSlots = timeSlotRepository.findAll();
        List<Room> allRooms = roomRepository.findAll();

        if (allTimeSlots.isEmpty()) {
            throw new IllegalArgumentException("No timeslots configured. Please configure timeslots first.");
        }
        if (allRooms.isEmpty()) {
            throw new IllegalArgumentException("No classrooms/labs configured. Please configure rooms first.");
        }

        // 3. Clear existing timetable entries for this class only
        timetableRepository.deleteByClassName(className);

        // 4. Fetch all other existing timetable entries to find occupied/blocked slots
        List<TimetableEntry> existingEntries = timetableRepository.findAll();

        ScheduleState state = new ScheduleState();
        state.classSchedules.put(className, new HashMap<>());

        // Initialize busy sets for all faculty & rooms
        List<Faculty> allFaculty = facultyRepository.findAll();
        for (Faculty fac : allFaculty) {
            state.facultyBusy.put(fac.getId(), new HashSet<>());
            
            // Block preset unavailable slots from their personal grid config
            if (fac.getUnavailableSlots() != null && !fac.getUnavailableSlots().trim().isEmpty()) {
                String[] parts = fac.getUnavailableSlots().split(",");
                for (String part : parts) {
                    String slotKey = part.trim().toUpperCase();
                    // Match with Timeslots
                    for (TimeSlot ts : allTimeSlots) {
                        String tsKey = ts.getDay().toUpperCase() + "-" + ts.getPeriodNo();
                        if (tsKey.equals(slotKey)) {
                            state.facultyBusy.get(fac.getId()).add(ts.getId());
                        }
                    }
                }
            }
        }
        for (Room rm : allRooms) {
            state.roomBusy.put(rm.getId(), new HashSet<>());
        }

        // 5. Populate busy maps using existing entries from other classes
        for (TimetableEntry entry : existingEntries) {
            if (!entry.getClassName().equalsIgnoreCase(className)) {
                if (entry.getFaculty() != null && entry.getTimeSlot() != null) {
                    state.facultyBusy.getOrDefault(entry.getFaculty().getId(), new HashSet<>()).add(entry.getTimeSlot().getId());
                }
                if (entry.getRoom() != null && entry.getTimeSlot() != null) {
                    state.roomBusy.getOrDefault(entry.getRoom().getId(), new HashSet<>()).add(entry.getTimeSlot().getId());
                }
            }
        }

        // 6. Build placement tasks for this class based on mapped periodsPerWeek
        List<PlacementTask> tasks = new ArrayList<>();
        
        // Consecutive assignments (LAB and PLACEMENT) first (harder to place)
        List<CourseAssignment> consecutiveAssignments = classAssignments.stream()
                .filter(a -> a.getSubject().getType().equalsIgnoreCase("LAB") || a.getSubject().getType().equalsIgnoreCase("PLACEMENT"))
                .collect(Collectors.toList());
        List<CourseAssignment> standardAssignments = classAssignments.stream()
                .filter(a -> !a.getSubject().getType().equalsIgnoreCase("LAB") && !a.getSubject().getType().equalsIgnoreCase("PLACEMENT"))
                .collect(Collectors.toList());

        for (CourseAssignment ca : consecutiveAssignments) {
            boolean isLab = ca.getSubject().getType().equalsIgnoreCase("LAB");
            String roomType = isLab ? "LAB" : "CLASSROOM";
            if (ca.getSubject().getType().equalsIgnoreCase("PLACEMENT")) {
                int remainingPeriods = ca.getPeriodsPerWeek();
                while (remainingPeriods > 0) {
                    int duration = Math.min(remainingPeriods, 4);
                    tasks.add(new PlacementTask(ca, duration, true, roomType));
                    remainingPeriods -= duration;
                }
            } else {
                tasks.add(new PlacementTask(ca, ca.getPeriodsPerWeek(), true, roomType));
            }
        }
        for (CourseAssignment ca : standardAssignments) {
            for (int i = 0; i < ca.getPeriodsPerWeek(); i++) {
                tasks.add(new PlacementTask(ca, 1, false, "CLASSROOM"));
            }
        }

        // Shuffle tasks randomly inside their priority groups or just run randomized solver restarts
        ScheduleState bestState = null;
        int maxRestarts = 20;

        for (int attempt = 0; attempt < maxRestarts; attempt++) {
            // Copy state for this attempt
            ScheduleState attemptState = new ScheduleState();
            attemptState.classSchedules.put(className, new HashMap<>());
            for (Faculty fac : allFaculty) {
                attemptState.facultyBusy.put(fac.getId(), new HashSet<>(state.facultyBusy.get(fac.getId())));
            }
            for (Room rm : allRooms) {
                attemptState.roomBusy.put(rm.getId(), new HashSet<>(state.roomBusy.get(rm.getId())));
            }

            // Shuffle rooms and tasks to vary the search tree
            List<PlacementTask> shuffledTasks = new ArrayList<>(tasks);
            List<PlacementTask> shuffledConsecutive = shuffledTasks.stream().filter(t -> t.isConsecutive).collect(Collectors.toList());
            List<PlacementTask> shuffledStandard = shuffledTasks.stream().filter(t -> !t.isConsecutive).collect(Collectors.toList());
            Collections.shuffle(shuffledConsecutive);
            Collections.shuffle(shuffledStandard);
            
            List<PlacementTask> finalTasks = new ArrayList<>();
            finalTasks.addAll(shuffledConsecutive);
            finalTasks.addAll(shuffledStandard);

            // Construct fast O(1) slot mapping lookup
            Map<Long, TimeSlot> slotMap = allTimeSlots.stream()
                    .collect(Collectors.toMap(TimeSlot::getId, s -> s));

            // Attempts 0-11 will strictly enforce "no duplicate subjects per day" for standard subjects
            // Attempts 12-19 will relax this constraint to allow fallback solving
            boolean strictNoDuplicate = attempt < 12;

            if (backtrack(finalTasks, 0, attemptState, allTimeSlots, slotMap, allRooms, strictNoDuplicate)) {
                bestState = attemptState;
                break;
            }
        }

        if (bestState == null) {
            return false;
        }

        // 7. Save generated entries to database
        final ScheduleState finalBestState = bestState;
        List<TimetableEntry> entriesToSave = new ArrayList<>();
        Map<Long, CourseAssignment> schedule = finalBestState.classSchedules.get(className);
        for (Map.Entry<Long, CourseAssignment> slotEntry : schedule.entrySet()) {
            Long timeSlotId = slotEntry.getKey();
            CourseAssignment ca = slotEntry.getValue();

            TimeSlot ts = allTimeSlots.stream().filter(t -> t.getId().equals(timeSlotId)).findFirst().get();

            // Determine room (use assignment preferred room, or find a free room of matching type)
            Room room = ca.getRoom();
            if (room == null) {
                String reqType = ca.getSubject().getType().equalsIgnoreCase("LAB") ? "LAB" : "CLASSROOM";
                room = allRooms.stream()
                        .filter(r -> r.getType().equalsIgnoreCase(reqType) && !finalBestState.roomBusy.get(r.getId()).contains(timeSlotId))
                        .findFirst()
                        .orElse(allRooms.get(0)); // absolute fallback
            }

            // Save entry
            TimetableEntry entry = new TimetableEntry(className, ca.getSubject().getDepartment(), ca.getSubject(), ca.getFaculty(), room, ts);
            entriesToSave.add(entry);
        }

        timetableRepository.saveAll(entriesToSave);
        return true;
    }

    private boolean backtrack(List<PlacementTask> tasks, int taskIndex, ScheduleState state, List<TimeSlot> allSlots, Map<Long, TimeSlot> slotMap, List<Room> allRooms, boolean strictNoDuplicate) {
        state.nodesVisited++;
        if (state.nodesVisited > 10000) {
            return false; // Prevent hanging on unsolvable state search paths
        }
        if (taskIndex >= tasks.size()) {
            return true;
        }

        PlacementTask task = tasks.get(taskIndex);
        CourseAssignment ca = task.assignment;
        String className = ca.getClassName();
        Long facultyId = ca.getFaculty().getId();

        List<Room> validRooms = allRooms.stream()
                .filter(r -> r.getType().equalsIgnoreCase(task.requiredRoomType))
                .collect(Collectors.toList());
        Collections.shuffle(validRooms);

        if (task.isConsecutive) {
            Map<String, List<TimeSlot>> slotsByDay = allSlots.stream()
                    .collect(Collectors.groupingBy(TimeSlot::getDay));

            List<String> days = new ArrayList<>(slotsByDay.keySet());
            Collections.shuffle(days);

            for (String day : days) {
                if (ca.getSubject().getType().equalsIgnoreCase("PLACEMENT")) {
                    boolean placementAlreadyOnDay = false;
                    for (Map.Entry<Long, CourseAssignment> activeSlot : state.classSchedules.get(className).entrySet()) {
                        TimeSlot activeTs = slotMap.get(activeSlot.getKey());
                        if (activeTs != null && activeTs.getDay().equalsIgnoreCase(day)) {
                            if (activeSlot.getValue().getSubject().getType().equalsIgnoreCase("PLACEMENT")) {
                                placementAlreadyOnDay = true;
                                break;
                            }
                        }
                    }
                    if (placementAlreadyOnDay) {
                        continue;
                    }
                }
                List<TimeSlot> daySlots = slotsByDay.get(day).stream()
                        .sorted(Comparator.comparingInt(TimeSlot::getPeriodNo))
                        .collect(Collectors.toList());

                for (int i = 0; i <= daySlots.size() - task.duration; i++) {
                    List<TimeSlot> candidateSlots = daySlots.subList(i, i + task.duration);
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
                        for (TimeSlot ts : candidateSlots) {
                            state.classSchedules.get(className).put(ts.getId(), ca);
                            state.facultyBusy.get(facultyId).add(ts.getId());
                            state.roomBusy.get(chosenRoom.getId()).add(ts.getId());
                        }

                        if (backtrack(tasks, taskIndex + 1, state, allSlots, slotMap, allRooms, strictNoDuplicate)) {
                            return true;
                        }

                        for (TimeSlot ts : candidateSlots) {
                            state.classSchedules.get(className).remove(ts.getId());
                            state.facultyBusy.get(facultyId).remove(ts.getId());
                            state.roomBusy.get(chosenRoom.getId()).remove(ts.getId());
                        }
                    }
                }
            }
        } else {
            List<TimeSlot> shuffledSlots = new ArrayList<>(allSlots);
            Collections.shuffle(shuffledSlots);

            for (TimeSlot ts : shuffledSlots) {
                if (state.classSchedules.get(className).containsKey(ts.getId()) ||
                    state.facultyBusy.get(facultyId).contains(ts.getId())) {
                    continue;
                }

                if (strictNoDuplicate) {
                    boolean subjectAlreadyOnDay = false;
                    for (Map.Entry<Long, CourseAssignment> activeSlot : state.classSchedules.get(className).entrySet()) {
                        TimeSlot activeTs = slotMap.get(activeSlot.getKey());
                        if (activeTs != null && activeTs.getDay().equalsIgnoreCase(ts.getDay())) {
                            if (activeSlot.getValue().getSubject().getId().equals(ca.getSubject().getId())) {
                                subjectAlreadyOnDay = true;
                                break;
                            }
                        }
                    }
                    if (subjectAlreadyOnDay) {
                        continue;
                    }
                }

                Room chosenRoom = null;
                for (Room r : validRooms) {
                    if (!state.roomBusy.get(r.getId()).contains(ts.getId())) {
                        chosenRoom = r;
                        break;
                    }
                }

                if (chosenRoom != null) {
                    state.classSchedules.get(className).put(ts.getId(), ca);
                    state.facultyBusy.get(facultyId).add(ts.getId());
                    state.roomBusy.get(chosenRoom.getId()).add(ts.getId());

                    if (backtrack(tasks, taskIndex + 1, state, allSlots, slotMap, allRooms, strictNoDuplicate)) {
                        return true;
                    }

                    state.classSchedules.get(className).remove(ts.getId());
                    state.facultyBusy.get(facultyId).remove(ts.getId());
                    state.roomBusy.get(chosenRoom.getId()).remove(ts.getId());
                }
            }
        }

        return false;
    }
}
