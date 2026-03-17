import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCalendar } from '../../context/useCalendar';
import { EventModal } from '../EventModal/EventModal';
import type { CalendarEvent } from '../../utils/types';
import styles from './DayPanel.module.css';

export const DayPanel: React.FC = () => {
  const { selectedDate, events, addEvent, updateEvent, deleteEvent } = useCalendar();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  const currentDayEvents = useMemo(() => {
    const target = selectedDate.format('YYYY-MM-DD');
    return events.filter(event => event.date === target);
  }, [events, selectedDate]);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.dateTitle}>{selectedDate.format('D [of] MMMM')}</h2>
        <div className={styles.dayName}>{selectedDate.format('dddd')}</div>
      </div>

      <div className={styles.eventList}>
        {currentDayEvents.length === 0 ? (
          <div className={styles.emptyState}>No events for this day.</div>
        ) : (
          currentDayEvents.map(event => (
            <div key={event.id} className={styles.eventCard}>
               <div className={styles.eventInfo}>
                 <h3 className={styles.eventTitle}>{event.title}</h3>
                 {event.time && <div className={styles.eventTime}>{event.time}</div>}
                 {event.description && <div className={styles.eventDesc}>{event.description}</div>}
               </div>
               <div className={styles.eventActions}>
                 {event.readOnly ? null : (
                   <>
                     <button
                       className={styles.iconBtn}
                       title="Edit event"
                       onClick={() => {
                         setEditingEvent(event);
                         setModalOpen(true);
                       }}
                     >
                       <Pencil size={16} />
                     </button>
                     <button
                       className={styles.iconBtn}
                       title="Delete event"
                       onClick={() => {
                         deleteEvent(event.id);
                       }}
                     >
                       <Trash2 size={16} />
                     </button>
                   </>
                 )}
               </div>
            </div>
          ))
        )}
      </div>

      <button
        className={styles.addButton}
        title="Add New Event"
        onClick={() => {
          setEditingEvent(null);
          setModalOpen(true);
        }}
      >
        <Plus size={24} color="#fff" />
      </button>

      <EventModal
        key={`${modalOpen ? 'open' : 'closed'}-${editingEvent?.id ?? 'new'}-${selectedDate.format('YYYY-MM-DD')}`}
        open={modalOpen}
        mode={editingEvent ? 'edit' : 'create'}
        date={selectedDate}
        initialEvent={editingEvent ?? undefined}
        onClose={() => setModalOpen(false)}
        onSave={(event) => {
          if (editingEvent) updateEvent(event);
          else addEvent(event);
        }}
      />
    </div>
  );
};
