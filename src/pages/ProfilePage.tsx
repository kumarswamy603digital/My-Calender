import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { useCalendar } from '../context/useCalendar';
import styles from './ProfilePage.module.css';

function formatWhen(dateIso: string, time?: string) {
  const d = dayjs(dateIso);
  const datePart = d.isValid() ? d.format('ddd, D MMM YYYY') : dateIso;
  return time ? `${datePart} · ${time}` : datePart;
}

export const ProfilePage: React.FC = () => {
  const nav = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { events, currentDate } = useCalendar();

  const [draftName, setDraftName] = useState(() => user?.name ?? '');
  const [draftAvatar, setDraftAvatar] = useState(() => user?.avatarUrl ?? '');

  const stats = useMemo(() => {
    const now = dayjs();
    const start = currentDate.startOf('month');
    const end = currentDate.endOf('month');

    const userEvents = events.filter((e) => e.source !== 'india');
    const thisMonth = userEvents.filter((e) => {
      const d = dayjs(e.date);
      return d.isValid() && (d.isSame(start, 'day') || (d.isAfter(start) && d.isBefore(end)) || d.isSame(end, 'day'));
    }).length;

    const upcoming = userEvents
      .map((e) => ({ e, d: dayjs(e.date) }))
      .filter(({ d }) => d.isValid() && (d.isSame(now, 'day') || d.isAfter(now)))
      .sort((a, b) => a.d.valueOf() - b.d.valueOf())
      .slice(0, 5)
      .map(({ e }) => e);

    return {
      total: userEvents.length,
      thisMonth,
      upcoming,
    };
  }, [events, currentDate]);

  if (!user) return null;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.title}>Profile</div>
            <div className={styles.subtitle}>Your account and calendar overview</div>
          </div>
          <div className={styles.actions}>
            <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => nav('/')}>
              Back to calendar
            </button>
            <button
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={() => {
                logout();
                nav('/login', { replace: true });
              }}
            >
              Logout
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Account</div>

            <div className={styles.profileRow}>
              <div className={styles.avatar}>
                <img src={draftAvatar || user.avatarUrl} alt="Avatar" />
              </div>
              <div>
                <div className={styles.meta}>{user.email}</div>
              </div>
            </div>

            <div className={styles.field}>
              <div className={styles.label}>Name</div>
              <input className={styles.input} value={draftName} onChange={(e) => setDraftName(e.target.value)} />
            </div>

            <div className={styles.field}>
              <div className={styles.label}>Profile photo URL</div>
              <input className={styles.input} value={draftAvatar} onChange={(e) => setDraftAvatar(e.target.value)} placeholder="https://…" />
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Stats</div>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.total}</div>
                <div className={styles.statLabel}>Your events</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.thisMonth}</div>
                <div className={styles.statLabel}>Your events this month</div>
              </div>
            </div>

            <div className={styles.sectionTitle} style={{ marginTop: 14 }}>
              Upcoming
            </div>
            {stats.upcoming.length === 0 ? (
              <div className={styles.empty}>No upcoming events.</div>
            ) : (
              <div className={styles.eventList}>
                {stats.upcoming.map((e) => (
                  <div key={e.id} className={styles.eventItem}>
                    <div className={styles.eventTitle}>{e.title}</div>
                    <div className={styles.eventMeta}>{formatWhen(e.date, e.time)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => {
              updateProfile({
                name: draftName.trim() || user.name,
                avatarUrl: draftAvatar.trim() || user.avatarUrl,
              });
            }}
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
};

