import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import type { CalendarEvent } from '../../utils/types';
import styles from './EventModal.module.css';

type Draft = {
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  description: string;
};

export type EventModalMode = 'create' | 'edit';

export type EventModalProps = {
  open: boolean;
  mode: EventModalMode;
  date: Dayjs;
  initialEvent?: CalendarEvent;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
};

function newId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const EventModal: React.FC<EventModalProps> = ({
  open,
  mode,
  date,
  initialEvent,
  onClose,
  onSave,
}) => {
  const titleText = mode === 'edit' ? 'Edit event' : 'Add event';
  const subtitleText = useMemo(() => dayjs(date).format('dddd, D MMMM YYYY'), [date]);

  const initialDraft = useMemo<Draft>(() => {
    if (mode === 'edit' && initialEvent) {
      return {
        title: initialEvent.title ?? '',
        date: initialEvent.date ?? date.format('YYYY-MM-DD'),
        time: initialEvent.time ?? '',
        description: initialEvent.description ?? '',
      };
    }
    return {
      title: '',
      date: date.format('YYYY-MM-DD'),
      time: '',
      description: '',
    };
  }, [mode, initialEvent, date]);

  const [draft, setDraft] = useState<Draft>(() => initialDraft);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    const title = draft.title.trim();
    if (!title) {
      setError('Title is required.');
      return;
    }
    const normalizedDate = dayjs(draft.date).format('YYYY-MM-DD');
    const event: CalendarEvent = {
      id: mode === 'edit' && initialEvent ? initialEvent.id : newId(),
      title,
      date: normalizedDate,
      time: draft.time.trim() || undefined,
      description: draft.description.trim() || undefined,
    };
    onSave(event);
    onClose();
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={titleText}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.title}>{titleText}</div>
            <div className={styles.subtitle}>{subtitleText}</div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.field}>
            <div className={styles.label}>Title</div>
            <input
              className={styles.input}
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="e.g. Team standup"
              autoFocus
            />
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <div className={styles.label}>Date</div>
              <input
                className={styles.input}
                type="date"
                value={draft.date}
                onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.label}>Time (optional)</div>
              <input
                className={styles.input}
                value={draft.time}
                onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
                placeholder="e.g. 09:00 - 10:00"
              />
            </div>
          </div>

          <div className={styles.field}>
            <div className={styles.label}>Description (optional)</div>
            <textarea
              className={styles.textarea}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="Add details…"
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}
        </div>

        <div className={styles.footer}>
          <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={onClose}>
            Cancel
          </button>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

