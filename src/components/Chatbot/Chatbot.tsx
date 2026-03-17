import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BotMessageSquare, Send, X } from 'lucide-react';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { useCalendar } from '../../context/useCalendar';
import type { CalendarEvent } from '../../utils/types';
import styles from './Chatbot.module.css';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type ChatRole = 'user' | 'bot';

type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
};

function id() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatEventLine(e: CalendarEvent) {
  const d = dayjs(e.date);
  const datePart = d.isValid() ? d.format('YYYY-MM-DD (ddd)') : e.date;
  const timePart = e.time ? ` · ${e.time}` : '';
  const src = e.source === 'india' ? ' · India' : '';
  return `- ${e.title} — ${datePart}${timePart}${src}`;
}

function normalize(text: string) {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isValidIsoDate(iso: string) {
  const d = dayjs(iso);
  return d.isValid() && d.format('YYYY-MM-DD') === iso;
}

function helpText(selectedDateIso: string) {
  return `Use the buttons below, or type a question (example: events on ${selectedDateIso}).`;
}

export const Chatbot: React.FC = () => {
  const { currentDate, selectedDate, events } = useCalendar();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const selectedIso = selectedDate.format('YYYY-MM-DD');
  const monthLabel = currentDate.format('MMMM YYYY');

  const initialMessages = useMemo<ChatMessage[]>(
    () => [
      {
        id: id(),
        role: 'bot',
        text: `Hi! I’m your calendar assistant.\n\n${helpText(selectedIso)}`,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
      inputRef.current?.focus();
    });
  }, [open]);

  const answer = (questionRaw: string) => {
    const q = normalize(questionRaw);
    const now = dayjs();
    const selectedHuman = selectedDate.format('dddd, D MMMM YYYY');
    const isGreeting =
      q === 'hi' ||
      q === 'hello' ||
      q === 'hey' ||
      q.startsWith('hi ') ||
      q.startsWith('hello ') ||
      q.startsWith('hey ');
    if (isGreeting) {
      return `Hi! Selected date is ${selectedHuman}. You’re viewing ${monthLabel}.\n\n${helpText(selectedIso)}`;
    }

    const isThanks = q === 'thanks' || q === 'thank you' || q.startsWith('thanks ') || q.startsWith('thank you');
    if (isThanks) return `You’re welcome.`;

    const isSmallTalk =
      q === 'how are you' ||
      q === 'how are you?' ||
      q.startsWith('how are you ') ||
      q.includes('how are you doing') ||
      q === 'who are you' ||
      q === "who are you?" ||
      q.includes('what are you') ||
      q.includes('what can you do');
    if (isSmallTalk) {
      return `I’m good — ready to help with your calendar.\n\n${helpText(selectedIso)}`;
    }

    const isHelp = q === 'help' || q.includes('what can you do') || q.includes('commands');
    if (isHelp) return helpText(selectedIso);

    if (q === 'clear' || q === 'clear chat' || q === 'reset' || q === 'reset chat') {
      return '__CLEAR__';
    }

    if (q.includes('month') && (q.includes('view') || q.includes('current') || q.includes('which'))) {
      return `You are viewing ${monthLabel}. Selected day is ${selectedIso}.`;
    }

    if (q.includes('selected') && q.includes('date')) {
      return `Selected date is ${selectedIso} (${selectedDate.format('dddd')}).`;
    }

    const askedDateMatch = q.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    const askedDateIso = askedDateMatch?.[1];
    if (askedDateIso && !isValidIsoDate(askedDateIso)) {
      return `That date doesn’t look valid: ${askedDateIso}. Use YYYY-MM-DD (example: 2026-03-17).`;
    }

    if (q.includes('today')) {
      const target = now.format('YYYY-MM-DD');
      const dayEvents = events.filter((e) => e.date === target);
      if (dayEvents.length === 0) return `No events found today (${target}).`;
      return [`Events today (${target}):`, ...dayEvents.map(formatEventLine)].join('\n');
    }

    if (q.includes('tomorrow')) {
      const target = now.add(1, 'day').format('YYYY-MM-DD');
      const dayEvents = events.filter((e) => e.date === target);
      if (dayEvents.length === 0) return `No events found tomorrow (${target}).`;
      return [`Events tomorrow (${target}):`, ...dayEvents.map(formatEventLine)].join('\n');
    }

    const holidayIntent = q.includes('holiday') || q.includes('india') || q.includes('indian');
    if (holidayIntent) {
      const target = askedDateIso ?? selectedIso;

      const indiaOnly = events.filter((e) => e.source === 'india');
      if (indiaOnly.length === 0) {
        return `India holidays haven’t loaded yet. Try again in a moment (or refresh).`;
      }

      if (q.includes('next')) {
        const nextHoliday = indiaOnly
          .map((e) => ({ e, d: dayjs(e.date) }))
          .filter(({ d }) => d.isValid() && (d.isSame(now, 'day') || d.isAfter(now)))
          .sort((a, b) => a.d.valueOf() - b.d.valueOf())[0]?.e;
        if (!nextHoliday) return `No upcoming India holidays found.`;
        return `Next India holiday:\n${formatEventLine(nextHoliday)}`;
      }

      if (q.includes('this month')) {
        const start = currentDate.startOf('month');
        const end = currentDate.endOf('month');
        const holidays = indiaOnly
          .filter((e) => {
            const d = dayjs(e.date);
            return d.isValid() && d.isSameOrAfter(start, 'day') && d.isSameOrBefore(end, 'day');
          })
          .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());
        if (holidays.length === 0) return `No India holidays in ${monthLabel}.`;
        return [`India holidays in ${monthLabel}:`, ...holidays.map(formatEventLine)].join('\n');
      }

      const dayEvents = indiaOnly.filter((e) => e.date === target);
      if (dayEvents.length === 0) return `No India holiday events on ${target}.`;
      return [`India holiday events on ${target}:`, ...dayEvents.map(formatEventLine)].join('\n');
    }

    if (q.includes('events') && (q.includes('on') || askedDateIso)) {
      const target = askedDateIso ?? selectedIso;
      const dayEvents = events.filter((e) => e.date === target);
      if (dayEvents.length === 0) return `No events found on ${target}.`;
      return [`Events on ${target}:`, ...dayEvents.map(formatEventLine)].join('\n');
    }

    if (q.includes('upcoming') || (q.includes('next') && q.includes('event')) || q.includes('coming')) {
      const upcoming = events
        .map((e) => ({ e, d: dayjs(e.date) }))
        .filter(({ d }) => d.isValid() && (d.isSame(now, 'day') || d.isAfter(now)))
        .sort((a, b) => a.d.valueOf() - b.d.valueOf())
        .slice(0, 10)
        .map(({ e }) => e);

      if (upcoming.length === 0) return `No upcoming events found.`;
      return [`Here are the next ${upcoming.length} upcoming events:`, ...upcoming.map(formatEventLine)].join('\n');
    }

    if (q.includes('how many') || q.includes('count') || q.includes('total')) {
      if (q.includes('month')) {
        const start = currentDate.startOf('month');
        const end = currentDate.endOf('month');
        const count = events.filter((e) => {
          const d = dayjs(e.date);
          return d.isValid() && d.isSameOrAfter(start, 'day') && d.isSameOrBefore(end, 'day');
        }).length;
        return `There are ${count} events in ${monthLabel}.`;
      }
      return `You have ${events.length} total events loaded (personal + India holidays).`;
    }

    return `I didn’t understand that yet.\n\n${helpText(selectedIso)}`;
  };

  const quickReplies = useMemo(
    () => [
      { label: 'Events (selected day)', text: `events on ${selectedIso}`, primary: true },
      { label: 'Upcoming events', text: 'upcoming events' },
      { label: 'Count this month', text: 'how many events this month' },
      { label: 'Next India holiday', text: 'next india holiday' },
      { label: 'India holidays this month', text: 'india holidays this month' },
      { label: 'Help', text: 'help' },
      { label: 'Clear chat', text: 'clear chat' },
    ],
    [selectedIso]
  );

  const sendText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = { id: id(), role: 'user', text: trimmed };
    const botText = answer(trimmed);
    if (botText === '__CLEAR__') {
      setMessages([
        {
          id: id(),
          role: 'bot',
          text: `Chat cleared.\n\n${helpText(selectedIso)}`,
        },
      ]);
      setInput('');
      return;
    }
    const botMsg: ChatMessage = { id: id(), role: 'bot', text: botText };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');

    requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    });
  };

  const send = () => {
    sendText(input);
  };

  if (!open) {
    return (
      <button className={styles.fab} onClick={() => setOpen(true)} title="Open chatbot">
        <BotMessageSquare size={22} />
      </button>
    );
  }

  return (
    <div className={styles.panel} role="dialog" aria-label="Calendar chatbot" aria-modal="false">
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <div className={styles.title}>Calendar Chatbot</div>
          <div className={styles.subtitle}>Ask about events, dates, and holidays</div>
        </div>
        <button className={styles.iconBtn} onClick={() => setOpen(false)} title="Close">
          <X size={18} />
        </button>
      </div>

      <div className={styles.messages} ref={listRef}>
        {messages.map((m) => (
          <div
            key={m.id}
            className={`${styles.bubble} ${m.role === 'bot' ? styles.bot : styles.user}`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className={styles.quickReplies} aria-label="Quick replies">
        {quickReplies.map((q) => (
          <button
            key={q.label}
            className={`${styles.chip} ${q.primary ? styles.chipPrimary : ''}`}
            onClick={() => sendText(q.text)}
            title={q.text}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className={styles.composer}>
        <input
          className={styles.input}
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Type a question…'
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) send();
          }}
        />
        <button className={styles.sendBtn} onClick={send} disabled={!input.trim()} title="Send">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

