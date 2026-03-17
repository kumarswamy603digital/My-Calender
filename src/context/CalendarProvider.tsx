import React, { useEffect, useMemo, useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import type { CalendarEvent } from '../utils/types';
import { CalendarContext } from './calendarContext';
import { useAuth } from '../auth/useAuth';

type NagerHoliday = {
  date: string; // YYYY-MM-DD
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties?: string[] | null;
  launchYear?: number | null;
  types?: string[] | null;
};

function loadEventsFromStorage(userId: string): CalendarEvent[] | null {
  try {
    const raw = localStorage.getItem(`calendar.events.v1.${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter((e): e is CalendarEvent => {
      if (!e || typeof e !== 'object') return false;
      const maybe = e as Partial<CalendarEvent>;
      return typeof maybe.id === 'string' && typeof maybe.title === 'string' && typeof maybe.date === 'string';
    });
    return valid;
  } catch {
    return null;
  }
}

function loadIndiaHolidaysFromStorage(year: number): CalendarEvent[] | null {
  try {
    const raw = localStorage.getItem(`calendar.indiaHolidays.v1.${year}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter((e): e is CalendarEvent => {
      if (!e || typeof e !== 'object') return false;
      const maybe = e as Partial<CalendarEvent>;
      return typeof maybe.id === 'string' && typeof maybe.title === 'string' && typeof maybe.date === 'string';
    });
    return valid;
  } catch {
    return null;
  }
}

async function fetchIndiaHolidays(year: number, signal: AbortSignal): Promise<CalendarEvent[]> {
  const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/IN`, { signal });
  if (!res.ok) throw new Error(`Holiday fetch failed: ${res.status}`);
  const data = (await res.json()) as NagerHoliday[];
  return data.map((h) => ({
    id: `in-${h.date}-${h.name}`,
    title: h.localName || h.name,
    date: h.date,
    description: h.localName && h.name && h.localName !== h.name ? h.name : undefined,
    source: 'india',
    readOnly: true,
  }));
}

export const CalendarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: authUser } = useAuth();
  const [currentDate, setCurrentDate] = useState<Dayjs>(dayjs());
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

  const seedEvents = useMemo<CalendarEvent[]>(
    () => [
      {
        id: '1',
        title: 'Work Time',
        date: dayjs().format('YYYY-MM-DD'),
        time: '09:00 - 15:30',
      },
      {
        id: '2',
        title: 'Coffee Time at Frozen Coffee Shop',
        date: dayjs().add(1, 'day').format('YYYY-MM-DD'),
        time: '19:00 - 10:00',
      },
      {
        id: '3',
        title: 'Product Design Congress',
        date: dayjs().add(3, 'day').format('YYYY-MM-DD'),
        time: '12:00 - 14:00',
      },
      {
        id: '4',
        title: 'Fishing with family',
        date: dayjs().add(15, 'day').format('YYYY-MM-DD'),
        time: '06:00 - 10:00',
      },
    ],
    []
  );

  const userId = authUser?.id ?? 'anonymous';
  const [userEvents, setUserEvents] = useState<CalendarEvent[]>(() => loadEventsFromStorage(userId) ?? seedEvents);
  const [indiaEvents, setIndiaEvents] = useState<CalendarEvent[]>(() => loadIndiaHolidaysFromStorage(currentDate.year()) ?? []);

  useEffect(() => {
    if (!authUser) return;
    const loaded = loadEventsFromStorage(authUser.id);
    if (loaded) Promise.resolve().then(() => setUserEvents(loaded));
  }, [authUser]);

  useEffect(() => {
    const year = currentDate.year();
    const cached = loadIndiaHolidaysFromStorage(year);
    if (cached && cached.length > 0) {
      Promise.resolve().then(() => setIndiaEvents(cached));
      return () => {};
    }

    const controller = new AbortController();
    fetchIndiaHolidays(year, controller.signal)
      .then((holidays) => {
        setIndiaEvents(holidays);
        try {
          localStorage.setItem(`calendar.indiaHolidays.v1.${year}`, JSON.stringify(holidays));
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // ignore network errors; calendar still works with user events
      });

    return () => controller.abort();
  }, [currentDate]);

  const events = useMemo(() => {
    const normalizedUser = userEvents.map((e) => ({ ...e, source: e.source ?? 'user' }));
    return [...normalizedUser, ...indiaEvents];
  }, [userEvents, indiaEvents]);

  useEffect(() => {
    try {
      if (!authUser) return;
      localStorage.setItem(`calendar.events.v1.${authUser.id}`, JSON.stringify(userEvents));
    } catch {
      // Ignore quota / private mode errors
    }
  }, [userEvents, authUser]);

  const addEvent = (event: CalendarEvent) => setUserEvents((prev) => [...prev, { ...event, source: 'user' }]);
  const updateEvent = (event: CalendarEvent) =>
    setUserEvents((prev) => prev.map((e) => (e.id === event.id ? { ...event, source: 'user' } : e)));
  const deleteEvent = (eventId: string) => setUserEvents((prev) => prev.filter((e) => e.id !== eventId));

  return (
    <CalendarContext.Provider
      value={{
        currentDate,
        selectedDate,
        events,
        setCurrentDate,
        setSelectedDate,
        addEvent,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
};

