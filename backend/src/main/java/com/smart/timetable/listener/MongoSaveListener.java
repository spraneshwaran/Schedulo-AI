package com.smart.timetable.listener;

import com.smart.timetable.model.*;
import com.smart.timetable.service.DatabasePersistenceService;
import com.smart.timetable.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.data.mongodb.core.mapping.event.AfterSaveEvent;
import org.springframework.data.mongodb.core.mapping.event.AfterDeleteEvent;
import org.springframework.stereotype.Component;

@Component
public class MongoSaveListener extends AbstractMongoEventListener<Object> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Autowired
    private DatabasePersistenceService persistenceService;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Object> event) {
        Object source = event.getSource();
        
        if (source instanceof Department dept) {
            if (dept.getId() == null || dept.getId() == 0) {
                dept.setId(sequenceGenerator.generateSequence(Department.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof Faculty fac) {
            if (fac.getId() == null || fac.getId() == 0) {
                fac.setId(sequenceGenerator.generateSequence(Faculty.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof Room room) {
            if (room.getId() == null || room.getId() == 0) {
                room.setId(sequenceGenerator.generateSequence(Room.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof Subject sub) {
            if (sub.getId() == null || sub.getId() == 0) {
                sub.setId(sequenceGenerator.generateSequence(Subject.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof TimeSlot slot) {
            if (slot.getId() == null || slot.getId() == 0) {
                slot.setId(sequenceGenerator.generateSequence(TimeSlot.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof CourseAssignment assign) {
            if (assign.getId() == null || assign.getId() == 0) {
                assign.setId(sequenceGenerator.generateSequence(CourseAssignment.class.getSimpleName() + "_sequence"));
            }
        } else if (source instanceof TimetableEntry entry) {
            if (entry.getId() == null || entry.getId() == 0) {
                entry.setId(sequenceGenerator.generateSequence(TimetableEntry.class.getSimpleName() + "_sequence"));
            }
        }
    }

    @Override
    public void onAfterSave(AfterSaveEvent<Object> event) {
        persistenceService.backupDatabase();
    }

    @Override
    public void onAfterDelete(AfterDeleteEvent<Object> event) {
        persistenceService.backupDatabase();
    }
}
