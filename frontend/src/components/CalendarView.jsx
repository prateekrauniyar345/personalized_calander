import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { create, get, remove, update } from '../services/api';
import {
  formatLocalTime,
  isSameLocalDay,
  localDayKey,
  parseUTC,
  toLocalDateTimeInput,
  toUTCISOString,
} from '../utils/date';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const EVENT_COLORS = ['blue', 'purple', 'green', 'coral'];

function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function buildMonthGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, idx) => {
    const cellDate = new Date(year, month, 1 - startDay + idx);
    return {
      date: cellDate,
      inMonth: cellDate.getMonth() === month,
    };
  });
}

function defaultEventRange(baseDate = new Date()) {
  const start = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    9,
    0,
    0,
    0
  );
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return {
    starts_at: toLocalDateTimeInput(start),
    ends_at: toLocalDateTimeInput(end),
  };
}

export default function CalendarView() {
  const [view, setView] = useState('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => ({
    title: '',
    description: '',
    color: 'blue',
    ...defaultEventRange(),
  }));

  useEffect(() => {
    get('/events')
      .then(setEvents)
      .catch(() => {});
  }, []);

  const today = useMemo(() => new Date(), []);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const start = parseUTC(ev.starts_at);
      if (!start) continue;
      const key = localDayKey(start);
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    for (const key of Object.keys(map)) {
      map[key].sort(
        (a, b) =>
          (parseUTC(a.starts_at)?.getTime() || 0) -
          (parseUTC(b.starts_at)?.getTime() || 0)
      );
    }
    return map;
  }, [events]);

  const headerTitle = useMemo(() => {
    if (view === 'year') {
      return String(cursorDate.getFullYear());
    }
    if (view === 'week') {
      const start = startOfWeek(cursorDate);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const startLabel = start.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      const endLabel = end.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startLabel} – ${endLabel}`;
    }
    return cursorDate.toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
  }, [cursorDate, view]);

  const stepCursor = (direction) => {
    setCursorDate((prev) => {
      if (view === 'year') {
        return new Date(prev.getFullYear() + direction, prev.getMonth(), 1);
      }
      if (view === 'week') {
        return new Date(
          prev.getFullYear(),
          prev.getMonth(),
          prev.getDate() + direction * 7
        );
      }
      return new Date(prev.getFullYear(), prev.getMonth() + direction, 1);
    });
  };

  const openNewModal = (date = new Date()) => {
    setEditingId(null);
    setError('');
    setForm({
      title: '',
      description: '',
      color: 'blue',
      ...defaultEventRange(date),
    });
    setModalOpen(true);
  };

  const openEditModal = (ev, e) => {
    if (e) e.stopPropagation();
    setEditingId(ev.id);
    setError('');
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      color: ev.color || 'blue',
      starts_at: toLocalDateTimeInput(ev.starts_at),
      ends_at: toLocalDateTimeInput(ev.ends_at),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }

    const startsUTC = toUTCISOString(form.starts_at);
    const endsUTC = toUTCISOString(form.ends_at);
    if (!startsUTC || !endsUTC) {
      setError('Start and end date/time are required.');
      return;
    }
    if (new Date(endsUTC) < new Date(startsUTC)) {
      setError('End time must be after start time.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      color: form.color,
      starts_at: startsUTC,
      ends_at: endsUTC,
    };

    try {
      if (editingId) {
        const updated = await update(`/events/${editingId}`, payload);
        setEvents((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await create('/events', payload);
        setEvents((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not save event.');
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    try {
      await remove(`/events/${editingId}`);
      setEvents((prev) => prev.filter((item) => item.id !== editingId));
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not delete event.');
    }
  };

  const monthCells = useMemo(
    () => buildMonthGrid(cursorDate.getFullYear(), cursorDate.getMonth()),
    [cursorDate]
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursorDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="eyebrow">YOUR TIME</div>
          <h1>Calendar</h1>
          <p>
            All events are stored in UTC and displayed in your local timezone.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => openNewModal(cursorDate)}
        >
          <Plus size={17} /> New event
        </button>
      </div>

      <section className="panel calendar-panel">
        <div className="calendar-toolbar">
          <div className="calendar-nav-group">
            <button
              className="icon-button"
              onClick={() => stepCursor(-1)}
              aria-label="Previous"
            >
              ‹
            </button>
            <button
              className="btn btn-quiet calendar-today-btn"
              onClick={() => setCursorDate(new Date())}
            >
              Today
            </button>
            <button
              className="icon-button"
              onClick={() => stepCursor(1)}
              aria-label="Next"
            >
              ›
            </button>
            <h2 className="calendar-title">{headerTitle}</h2>
          </div>

          <div className="view-switcher" role="tablist" aria-label="Calendar view">
            {['month', 'week', 'year'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={
                  view === mode ? 'view-tab active' : 'view-tab'
                }
                onClick={() => setView(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {view === 'month' && (
          <div className="calendar-grid">
            {WEEKDAYS.map((d) => (
              <div className="day-label" key={d}>
                {d}
              </div>
            ))}
            {monthCells.map(({ date, inMonth }) => {
              const key = localDayKey(date);
              const dayEvents = eventsByDay[key] || [];
              const isToday = isSameLocalDay(date, today);
              return (
                <div
                  key={key}
                  className={`calendar-day${isToday ? ' today' : ''}${
                    inMonth ? '' : ' outside'
                  }`}
                  onClick={() => openNewModal(date)}
                >
                  <span>{date.getDate()}</span>
                  <div className="calendar-day-events">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <button
                        type="button"
                        key={ev.id}
                        className={`event-chip ${ev.color || 'blue'}`}
                        onClick={(e) => openEditModal(ev, e)}
                      >
                        {formatLocalTime(ev.starts_at)} · {ev.title}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <small className="more-events">
                        +{dayEvents.length - 3} more
                      </small>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === 'week' && (
          <div className="week-grid">
            {weekDays.map((date) => {
              const key = localDayKey(date);
              const dayEvents = eventsByDay[key] || [];
              const isToday = isSameLocalDay(date, today);
              return (
                <div
                  key={key}
                  className={`week-col${isToday ? ' today' : ''}`}
                  onClick={() => openNewModal(date)}
                >
                  <div className="week-col-head">
                    <span className="week-day-name">
                      {WEEKDAYS[date.getDay()]}
                    </span>
                    <strong className="week-day-num">{date.getDate()}</strong>
                  </div>
                  <div className="week-col-body">
                    {dayEvents.length ? (
                      dayEvents.map((ev) => (
                        <button
                          type="button"
                          key={ev.id}
                          className={`week-event-card ${ev.color || 'blue'}`}
                          onClick={(e) => openEditModal(ev, e)}
                        >
                          <small>
                            {formatLocalTime(ev.starts_at)} –{' '}
                            {formatLocalTime(ev.ends_at)}
                          </small>
                          <strong>{ev.title}</strong>
                          {ev.description && <span>{ev.description}</span>}
                        </button>
                      ))
                    ) : (
                      <div className="week-empty">Click to add</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === 'year' && (
          <div className="year-grid">
            {Array.from({ length: 12 }, (_, monthIdx) => {
              const monthDate = new Date(cursorDate.getFullYear(), monthIdx, 1);
              const cells = buildMonthGrid(cursorDate.getFullYear(), monthIdx);
              const monthLabel = monthDate.toLocaleDateString(undefined, {
                month: 'long',
              });
              const monthEventCount = cells.reduce((sum, cell) => {
                if (!cell.inMonth) return sum;
                return sum + (eventsByDay[localDayKey(cell.date)]?.length || 0);
              }, 0);

              return (
                <div className="year-month-card" key={monthIdx}>
                  <button
                    type="button"
                    className="year-month-head"
                    onClick={() => {
                      setCursorDate(monthDate);
                      setView('month');
                    }}
                  >
                    <strong>{monthLabel}</strong>
                    {monthEventCount > 0 && (
                      <span className="year-count">{monthEventCount}</span>
                    )}
                  </button>
                  <div className="year-mini-grid">
                    {SHORT_WEEKDAYS.map((d, i) => (
                      <span className="year-mini-label" key={i}>
                        {d}
                      </span>
                    ))}
                    {cells.map(({ date, inMonth }) => {
                      const key = localDayKey(date);
                      const hasEvents =
                        inMonth && (eventsByDay[key]?.length || 0) > 0;
                      const isToday = isSameLocalDay(date, today);
                      return (
                        <button
                          type="button"
                          key={key}
                          className={`year-mini-day${
                            inMonth ? '' : ' outside'
                          }${isToday ? ' today' : ''}${
                            hasEvents ? ' has-event' : ''
                          }`}
                          onClick={() => {
                            setCursorDate(date);
                            setView('month');
                          }}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleSave}>
            <div className="panel-head">
              <h2>{editingId ? 'Edit event' : 'New event'}</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-fields">
              <label>
                Title
                <input
                  autoFocus
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Event title"
                />
              </label>
              <div className="modal-row">
                <label>
                  Starts (local)
                  <input
                    type="datetime-local"
                    value={form.starts_at}
                    onChange={(e) =>
                      setForm({ ...form, starts_at: e.target.value })
                    }
                  />
                </label>
                <label>
                  Ends (local)
                  <input
                    type="datetime-local"
                    value={form.ends_at}
                    onChange={(e) =>
                      setForm({ ...form, ends_at: e.target.value })
                    }
                  />
                </label>
              </div>
              <label>
                Color
                <select
                  value={form.color}
                  onChange={(e) =>
                    setForm({ ...form, color: e.target.value })
                  }
                >
                  {EVENT_COLORS.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Optional details"
                />
              </label>
              {error && <small className="auth-error-note">{error}</small>}
            </div>
            <div className="modal-actions">
              {editingId && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                >
                  <Trash2 size={15} /> Delete
                </button>
              )}
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
