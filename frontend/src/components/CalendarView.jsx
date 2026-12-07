import React, { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { create, get, remove, update } from '../services/api';
import DatePicker from './DatePicker';
import Modal from './Modal';
import TimePicker from './TimePicker';
import {
  combineLocalDateTimeToUTC,
  formatLocalTime,
  isSameLocalDay,
  localDayKey,
  parseUTC,
  splitLocalDateTime,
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
  const startParts = splitLocalDateTime(start);
  const endParts = splitLocalDateTime(end);
  return {
    start_date: startParts.date,
    start_time: startParts.time,
    end_date: endParts.date,
    end_time: endParts.time,
  };
}

export default function CalendarView() {
  const [view, setView] = useState('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [itemKind, setItemKind] = useState('event'); // 'event' | 'task'
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const [eventForm, setEventForm] = useState(() => ({
    title: '',
    description: '',
    color: 'blue',
    ...defaultEventRange(),
  }));

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Medium',
    status: 'todo',
    due_date: '',
    due_time: '09:00',
    estimate_minutes: 30,
  });

  useEffect(() => {
    get('/events').then(setEvents).catch(() => {});
    get('/tasks').then(setTasks).catch(() => {});
    get('/categories').then(setCategories).catch(() => {});
    get('/priorities').then(setPriorities).catch(() => {});
  }, []);

  const today = useMemo(() => new Date(), []);

  const categoryColorMap = useMemo(() => {
    const map = {};
    for (const c of categories) {
      map[c.name.toLowerCase()] = c.color;
    }
    return map;
  }, [categories]);

  const priorityColorMap = useMemo(() => {
    const map = {};
    for (const p of priorities) {
      map[p.name.toLowerCase()] = p.color;
    }
    return map;
  }, [priorities]);

  const itemsByDay = useMemo(() => {
    const map = {};

    for (const ev of events) {
      const start = parseUTC(ev.starts_at);
      if (!start) continue;
      const key = localDayKey(start);
      if (!map[key]) map[key] = [];
      map[key].push({
        kind: 'event',
        id: `event-${ev.id}`,
        sortTime: start.getTime(),
        raw: ev,
      });
    }

    for (const task of tasks) {
      const targetIso = task.due_at || task.created_at;
      const dt = parseUTC(targetIso);
      if (!dt) continue;
      const key = localDayKey(dt);
      if (!map[key]) map[key] = [];
      map[key].push({
        kind: 'task',
        id: `task-${task.id}`,
        sortTime: dt.getTime(),
        raw: task,
      });
    }

    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => a.sortTime - b.sortTime);
    }

    return map;
  }, [events, tasks]);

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

  const openNewModal = (date = new Date(), kind = 'event') => {
    setItemKind(kind);
    setEditingId(null);
    setError('');
    const range = defaultEventRange(date);
    setEventForm({
      title: '',
      description: '',
      color: 'blue',
      ...range,
    });
    setTaskForm({
      title: '',
      description: '',
      category: categories[0]?.name || '',
      priority: priorities[1]?.name || priorities[0]?.name || 'Medium',
      status: 'todo',
      due_date: range.start_date,
      due_time: range.start_time,
      estimate_minutes: 30,
    });
    setModalOpen(true);
  };

  const openEditEvent = (ev, e) => {
    if (e) e.stopPropagation();
    setItemKind('event');
    setEditingId(ev.id);
    setError('');
    const startParts = splitLocalDateTime(ev.starts_at);
    const endParts = splitLocalDateTime(ev.ends_at);
    setEventForm({
      title: ev.title || '',
      description: ev.description || '',
      color: ev.color || 'blue',
      start_date: startParts.date,
      start_time: startParts.time,
      end_date: endParts.date,
      end_time: endParts.time,
    });
    setModalOpen(true);
  };

  const openEditTask = (task, e) => {
    if (e) e.stopPropagation();
    setItemKind('task');
    setEditingId(task.id);
    setError('');
    const dueParts = splitLocalDateTime(task.due_at);
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      category: task.category || '',
      priority: task.priority || 'Medium',
      status: task.status || 'todo',
      due_date: dueParts.date,
      due_time: dueParts.time || '09:00',
      estimate_minutes: task.estimate_minutes ?? 30,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (itemKind === 'event') {
      if (!eventForm.title.trim()) {
        setError('Title is required.');
        return;
      }

      const startsUTC = combineLocalDateTimeToUTC(
        eventForm.start_date,
        eventForm.start_time
      );
      const endsUTC = combineLocalDateTimeToUTC(
        eventForm.end_date,
        eventForm.end_time
      );
      if (!startsUTC || !endsUTC) {
        setError('Start and end date/time are required.');
        return;
      }
      if (new Date(endsUTC) < new Date(startsUTC)) {
        setError('End time must be after start time.');
        return;
      }

      const payload = {
        title: eventForm.title.trim(),
        description: eventForm.description.trim(),
        color: eventForm.color,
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
      return;
    }

    if (!taskForm.title.trim()) {
      setError('Task title is required.');
      return;
    }

    const matchedCategory = categories.find(
      (c) => c.name.toLowerCase() === (taskForm.category || '').toLowerCase()
    );

    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      category: taskForm.category || '',
      category_id: matchedCategory?.id || null,
      priority: taskForm.priority || 'Medium',
      status: taskForm.status || 'todo',
      due_at: taskForm.due_date
        ? combineLocalDateTimeToUTC(taskForm.due_date, taskForm.due_time)
        : null,
      estimate_minutes: Number(taskForm.estimate_minutes) || 0,
    };

    try {
      if (editingId) {
        const updated = await update(`/tasks/${editingId}`, payload);
        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await create('/tasks', payload);
        setTasks((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not save task.');
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    try {
      if (itemKind === 'event') {
        await remove(`/events/${editingId}`);
        setEvents((prev) => prev.filter((item) => item.id !== editingId));
      } else {
        await remove(`/tasks/${editingId}`);
        setTasks((prev) => prev.filter((item) => item.id !== editingId));
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not delete item.');
    }
  };

  const getTaskColor = (task) => {
    const catColor =
      task.category && categoryColorMap[task.category.toLowerCase()];
    if (catColor) return catColor;
    const priColor =
      task.priority && priorityColorMap[task.priority.toLowerCase()];
    return priColor || '#5b54d6';
  };

  const getPriorityColor = (priority) => {
    // color codes
    // High priority: red #ef4444
    // Medium priority: orange #eab308
    // Low priority: green #22c55e
    return priorityColorMap[(priority || '').toLowerCase()] || '#5b54d6';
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
            All events and tasks appear here in your local timezone.
          </p>
        </div>
        <div className="calendar-header-actions">
          <button
            className="btn btn-quiet"
            onClick={() => openNewModal(cursorDate, 'task')}
          >
            <Plus size={17} /> New task
          </button>
          <button
            className="btn btn-primary"
            onClick={() => openNewModal(cursorDate, 'event')}
          >
            <Plus size={17} /> New event
          </button>
        </div>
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

          <div
            className="view-switcher"
            role="tablist"
            aria-label="Calendar view"
          >
            {['month', 'week', 'year'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={view === mode ? 'view-tab active' : 'view-tab'}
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
              const dayItems = itemsByDay[key] || [];
              const isToday = isSameLocalDay(date, today);
              return (
                <div
                  key={key}
                  className={`calendar-day${isToday ? ' today' : ''}${
                    inMonth ? '' : ' outside'
                  }`}
                  onClick={() => openNewModal(date, 'event')}
                >
                  <span>{date.getDate()}</span>
                  <div className="calendar-day-events">
                    {dayItems.slice(0, 4).map((item) => {
                      if (item.kind === 'event') {
                        const ev = item.raw;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            className={`event-chip ${ev.color || 'blue'}`}
                            onClick={(e) => openEditEvent(ev, e)}
                          >
                            {formatLocalTime(ev.starts_at)} · {ev.title}
                          </button>
                        );
                      }

                      const task = item.raw;
                      const color = getTaskColor(task);
                      return (
                        <button
                          type="button"
                          key={item.id}
                          className={`event-chip task-chip${
                            task.status === 'done' ? ' done' : ''
                          }`}
                          style={{
                            backgroundColor: `${color}1f`,
                            color,
                            borderLeft: `3px solid ${color}`,
                          }}
                          onClick={(e) => openEditTask(task, e)}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <div
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0,
                              }}
                            >
                              {task.status === 'done' ? '✓ ' : '• '}
                              {task.due_at
                                ? `${formatLocalTime(task.due_at)} `
                                : ''}
                              {task.title}
                            </div>

                            <div
                              title={`${task.priority || 'Medium'} priority`}
                              style={{
                                backgroundColor: getPriorityColor(
                                  task.priority
                                ),
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                flexShrink: 0,
                              }}
                            />
                          </div>
                          
                        </button>
                      );
                    })}
                    {dayItems.length > 4 && (
                      <small className="more-events">
                        +{dayItems.length - 4} more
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
              const dayItems = itemsByDay[key] || [];
              const isToday = isSameLocalDay(date, today);
              return (
                <div
                  key={key}
                  className={`week-col${isToday ? ' today' : ''}`}
                  onClick={() => openNewModal(date, 'event')}
                >
                  <div className="week-col-head">
                    <span className="week-day-name">
                      {WEEKDAYS[date.getDay()]}
                    </span>
                    <strong className="week-day-num">{date.getDate()}</strong>
                  </div>
                  <div className="week-col-body">
                    {dayItems.length ? (
                      dayItems.map((item) => {
                        if (item.kind === 'event') {
                          const ev = item.raw;
                          return (
                            <button
                              type="button"
                              key={item.id}
                              className={`week-event-card ${
                                ev.color || 'blue'
                              }`}
                              onClick={(e) => openEditEvent(ev, e)}
                            >
                              <small>
                                {formatLocalTime(ev.starts_at)} –{' '}
                                {formatLocalTime(ev.ends_at)}
                              </small>
                              <strong>{ev.title}</strong>
                              {ev.description && (
                                <span>{ev.description}</span>
                              )}
                            </button>
                          );
                        }

                        const task = item.raw;
                        const color = getTaskColor(task);
                        return (
                          <button
                            type="button"
                            key={item.id}
                            className={`week-event-card${
                              task.status === 'done' ? ' done' : ''
                            }`}
                            style={{
                              backgroundColor: `${color}1f`,
                              color,
                              borderLeft: `3px solid ${color}`,
                            }}
                            onClick={(e) => openEditTask(task, e)}
                          >
                            <small>
                              {task.category || 'Task'} ·{' '}
                              {task.due_at
                                ? formatLocalTime(task.due_at)
                                : 'Anytime'}
                            </small>
                            <strong>
                              {task.status === 'done' ? '✓ ' : ''}
                              {task.title}
                            </strong>
                            <span>{task.priority} priority</span>
                          </button>
                        );
                      })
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
              const monthDate = new Date(
                cursorDate.getFullYear(),
                monthIdx,
                1
              );
              const cells = buildMonthGrid(
                cursorDate.getFullYear(),
                monthIdx
              );
              const monthLabel = monthDate.toLocaleDateString(undefined, {
                month: 'long',
              });
              const monthItemCount = cells.reduce((sum, cell) => {
                if (!cell.inMonth) return sum;
                return (
                  sum + (itemsByDay[localDayKey(cell.date)]?.length || 0)
                );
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
                    {monthItemCount > 0 && (
                      <span className="year-count">{monthItemCount}</span>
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
                      const hasItems =
                        inMonth && (itemsByDay[key]?.length || 0) > 0;
                      const isToday = isSameLocalDay(date, today);
                      return (
                        <button
                          type="button"
                          key={key}
                          className={`year-mini-day${
                            inMonth ? '' : ' outside'
                          }${isToday ? ' today' : ''}${
                            hasItems ? ' has-event' : ''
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
        <Modal
          title={
            editingId
              ? itemKind === 'event'
                ? 'Edit event'
                : 'Edit task'
              : itemKind === 'event'
                ? 'New event'
                : 'New task'
          }
          submitLabel={editingId ? 'Save' : 'Create'}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          onDelete={editingId ? handleDelete : null}
        >
          {!editingId && (
            <div className="view-switcher modal-kind-switcher">
              <button
                type="button"
                className={
                  itemKind === 'event' ? 'view-tab active' : 'view-tab'
                }
                onClick={() => {
                  setItemKind('event');
                  setError('');
                }}
              >
                Event
              </button>
              <button
                type="button"
                className={
                  itemKind === 'task' ? 'view-tab active' : 'view-tab'
                }
                onClick={() => {
                  setItemKind('task');
                  setError('');
                }}
              >
                Task
              </button>
            </div>
          )}

          {itemKind === 'event' ? (
            <div className="modal-fields">
              <label>
                Title
                <input
                  autoFocus
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, title: e.target.value })
                  }
                  placeholder="Event title"
                />
              </label>
              <label>
                Starts (local)
                <div className="picker-pair">
                  <DatePicker
                    value={eventForm.start_date}
                    onChange={(val) =>
                      setEventForm({ ...eventForm, start_date: val })
                    }
                    ariaLabel="Event start date"
                  />
                  <TimePicker
                    value={eventForm.start_time}
                    onChange={(val) =>
                      setEventForm({ ...eventForm, start_time: val })
                    }
                    ariaLabel="Event start time"
                  />
                </div>
              </label>
              <label>
                Ends (local)
                <div className="picker-pair">
                  <DatePicker
                    value={eventForm.end_date}
                    onChange={(val) =>
                      setEventForm({ ...eventForm, end_date: val })
                    }
                    ariaLabel="Event end date"
                  />
                  <TimePicker
                    value={eventForm.end_time}
                    onChange={(val) =>
                      setEventForm({ ...eventForm, end_time: val })
                    }
                    ariaLabel="Event end time"
                  />
                </div>
              </label>
              <label>
                Color
                <select
                  value={eventForm.color}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, color: e.target.value })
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
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Optional details"
                />
              </label>
              {error && <small className="auth-error-note">{error}</small>}
            </div>
          ) : (
            <div className="modal-fields">
              <label>
                Title
                <input
                  autoFocus
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  placeholder="What needs to get done?"
                />
              </label>
              <div className="modal-row">
                <label>
                  Category
                  <select
                    value={taskForm.category}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        category: e.target.value,
                      })
                    }
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        priority: e.target.value,
                      })
                    }
                  >
                    {priorities.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Due date & time (local)
                <div className="picker-pair">
                  <DatePicker
                    value={taskForm.due_date}
                    onChange={(val) =>
                      setTaskForm({ ...taskForm, due_date: val })
                    }
                    ariaLabel="Task due date"
                  />
                  <TimePicker
                    value={taskForm.due_time}
                    disabled={!taskForm.due_date}
                    onChange={(val) =>
                      setTaskForm({ ...taskForm, due_time: val })
                    }
                    ariaLabel="Task due time"
                  />
                </div>
              </label>
              <label>
                Status
                <select
                  value={taskForm.status}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, status: e.target.value })
                  }
                >
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Optional notes"
                />
              </label>
              {error && <small className="auth-error-note">{error}</small>}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
