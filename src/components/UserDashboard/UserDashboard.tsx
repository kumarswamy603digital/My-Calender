import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import dayjs from 'dayjs';
import { useCalendar } from '../../context/useCalendar';
import type { CalendarEvent } from '../../utils/types';
import styles from './UserDashboard.module.css';

export type UserProfile = {
  name: string;
  avatarUrl: string;
};

export type UserDashboardProps = {
  user: UserProfile;
  onClose: () => void;
  onSaveUser: (user: UserProfile) => void;
};

function formatEventWhen(e: CalendarEvent) {
  const d = dayjs(e.date);
  const datePart = d.isValid() ? d.format('ddd, D MMM') : e.date;
  return e.time ? `${datePart} · ${e.time}` : datePart;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user, onClose, onSaveUser }) => {
  const { events, currentDate } = useCalendar();

  const [draft, setDraft] = useState<UserProfile>(() => user);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const stats = useMemo(() => {
    const now = dayjs();
    const monthStart = currentDate.startOf('month');
    const monthEnd = currentDate.endOf('month');

    const eventsThisMonth = events.filter((e) => {
      const d = dayjs(e.date);
      return d.isValid() && (d.isSame(monthStart, 'day') || (d.isAfter(monthStart) && d.isBefore(monthEnd)) || d.isSame(monthEnd, 'day'));
    });

    const upcoming = events
      .map((e) => ({ e, d: dayjs(e.date) }))
      .filter(({ d }) => d.isValid() && (d.isSame(now, 'day') || d.isAfter(now)))
      .sort((a, b) => a.d.valueOf() - b.d.valueOf())
      .slice(0, 5)
      .map(({ e }) => e);

    return {
      total: events.length,
      thisMonth: eventsThisMonth.length,
      upcoming,
    };
  }, [events, currentDate]);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="User dashboard"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.drawer}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.title}>Dashboard</div>
            <div className={styles.subtitle}>Profile and calendar overview</div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Profile</div>
            <div className={styles.profileRow}>
              <div className={styles.avatar}>
                <img src={draft.avatarUrl} alt="Avatar" />
              </div>
              <div className={styles.field}>
                <div className={styles.label}>Name</div>
                <input
                  className={styles.input}
                  value={draft.name}
                  onChange={(e) => setDraft((u) => ({ ...u, name: e.target.value }))}
                  placeholder="Your name"
                />
              </div>
            </div>
            <div className={styles.field}>
              <div className={styles.label}>Avatar URL</div>
              <input
                className={styles.input}
                value={draft.avatarUrl}
                onChange={(e) => setDraft((u) => ({ ...u, avatarUrl: e.target.value }))}
                placeholder="https://…"
              />
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Stats</div>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.total}</div>
                <div className={styles.statLabel}>Total events</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.thisMonth}</div>
                <div className={styles.statLabel}>Events this month</div>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Upcoming</div>
            {stats.upcoming.length === 0 ? (
              <div className={styles.empty}>No upcoming events.</div>
            ) : (
              <div className={styles.eventList}>
                {stats.upcoming.map((e) => (
                  <div key={e.id} className={styles.eventItem}>
                    <div>
                      <div className={styles.eventTitle}>{e.title}</div>
                      <div className={styles.eventMeta}>{formatEventWhen(e)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={onClose}>
            Close
          </button>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => {
              onSaveUser({
                name: draft.name.trim() || 'User',
                avatarUrl: draft.avatarUrl.trim() || user.avatarUrl,
              });
              onClose();
            }}
          >
            Save profile
          </button>
        </div>
      </div>
    </div>
  );
};

