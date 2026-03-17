import { createContext } from 'react';
import type { Dayjs } from 'dayjs';
import type { CalendarEvent } from '../utils/types';

export interface CalendarContextType {
  currentDate: Dayjs;
  selectedDate: Dayjs;
  events: CalendarEvent[];
  setCurrentDate: (date: Dayjs) => void;
  setSelectedDate: (date: Dayjs) => void;
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (event: CalendarEvent) => void;
  deleteEvent: (eventId: string) => void;
}

export const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

