import React, { useEffect, useState } from 'react';
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Compass,
  FileText,
  Goal,
  LayoutDashboard,
  LockKeyhole,
  Moon,
  Palette,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
} from 'lucide-react';
import { create, get, remove, update } from './services/api';
import { useAuth } from './auth/AuthContext';
import CalendarView from './components/CalendarView';
import DatePicker from './components/DatePicker';
import Modal from './components/Modal';
import PersonalizeView from './components/PersonalizeView';
import TimePicker from './components/TimePicker';
import {
  combineLocalDateTimeToUTC,
  formatLocalDateTime,
  splitLocalDateTime,
} from './utils/date';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/goals', label: 'Goals', icon: Goal },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/personalize', label: 'Personalize', icon: Palette },
];

function Landing() {
  const { account, ready, configured, login, authError } = useAuth();

  if (!ready) {
    return (
      <div className="loading">
        <div className="loading-mark">p</div>
      </div>
    );
  }

  if (account) return <Navigate to="/dashboard" replace />;

  const signIn = () => login();

  return (
    <div className="landing-shell">
      <nav className="landing-nav">
        <div className="brand landing-brand">
          <span className="brand-mark">p</span>
          <span>personalized</span>
        </div>
        <div className="landing-nav-links">
          <a href="#product">Product</a>
          <a href="#signal">Why personalized</a>
          <a href="#security">Security</a>
        </div>
        <button className="landing-login" onClick={signIn}>
          Sign in with Microsoft <ArrowUpRight size={16} />
        </button>
      </nav>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="hero-copy">
            <div className="eyebrow landing-eyebrow">
              <Sparkles size={13} /> THE OPERATING SYSTEM FOR YOUR BEST WORK
            </div>
            <h1>
              Your ambition deserves a <em>better</em> place to land.
            </h1>
            <p>
              Personalized brings your tasks, time, goals, and ideas into one
              beautifully focused command center — so you can spend less energy
              organizing and more energy becoming.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary hero-cta" onClick={signIn}>
                Sign in with Microsoft <ChevronRight size={17} />
              </button>
              <span>
                <ShieldCheck size={16} /> Private by design
              </span>
            </div>
            {!configured && (
              <small className="auth-config-note">
                Add your Microsoft client ID to <code>frontend/.env</code> to
                enable sign-in.
              </small>
            )}
            {authError && (
              <small className="auth-error-note">{authError}</small>
            )}
          </div>
          <HeroPreview />
        </section>

        <section className="trust-strip">
          <span>BUILT FOR PEOPLE WHO</span>
          <b>think deeply</b>
          <b>move deliberately</b>
          <b>make momentum visible</b>
        </section>

        <section className="landing-proof" id="product">
          <div>
            <div className="eyebrow">ONE CLEAR SIGNAL</div>
            <h2>
              Everything important,
              <br />
              <em>finally in view.</em>
            </h2>
          </div>
          <p>
            From the next small action to the goal that changes your year,
            Personalized turns scattered intent into a calm, confident rhythm.
          </p>
          <div className="proof-grid">
            <div>
              <strong>01</strong>
              <h3>Capture without friction</h3>
              <p>
                Turn a thought into a task, a goal, or a note before it
                disappears.
              </p>
            </div>
            <div>
              <strong>02</strong>
              <h3>See what matters now</h3>
              <p>
                A living dashboard keeps your attention on the right work at
                the right time.
              </p>
            </div>
            <div>
              <strong>03</strong>
              <h3>Build your own momentum</h3>
              <p>
                Make progress visible and let small wins compound into
                meaningful change.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>© 2026 personalized</span>
        <span>Clarity for the work that matters.</span>
      </footer>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="hero-preview">
      <div className="preview-glow" />
      <div className="preview-window">
        <div className="preview-top">
          <span className="preview-dots">● ● ●</span>
          <span>monday, 09:41</span>
          <span>•••</span>
        </div>
        <div className="preview-body">
          <aside>
            <span className="preview-logo">p</span>
            <i />
            <i />
            <i />
            <i />
            <div className="preview-avatar">AK</div>
          </aside>
          <div className="preview-content">
            <div className="preview-heading">
              <div>
                <small>MONDAY, DECEMBER 7</small>
                <h3>Good morning, Alex.</h3>
              </div>
              <span className="preview-pill">
                Week 49 <ChevronRight size={12} />
              </span>
            </div>
            <div className="preview-stats">
              <span>
                <small>OPEN TASKS</small>
                <b>18</b>
                <em>+12% this week</em>
              </span>
              <span>
                <small>ACTIVE GOALS</small>
                <b>04</b>
                <em>2 ahead of pace</em>
              </span>
              <span>
                <small>FOCUS TIME</small>
                <b>6.4h</b>
                <em>↑ 42m today</em>
              </span>
            </div>
            <div className="preview-columns">
              <div className="preview-card">
                <div className="preview-card-head">
                  <b>Coming up</b>
                  <small>VIEW ALL →</small>
                </div>
                {[
                  ['coral', 'Finalize Q1 narrative', 'Today · 45 min', 'HIGH'],
                  ['purple', 'Review creative direction', 'Today · 30 min', 'MEDIUM'],
                  ['green', 'Book strategy retro', 'Tomorrow · 20 min', 'LOW'],
                ].map(([tone, title, meta, priority]) => (
                  <div className="preview-task" key={title}>
                    <span className={`task-dot ${tone}`} />
                    <p>
                      <b>{title}</b>
                      <small>{meta}</small>
                    </p>
                    <i>{priority}</i>
                  </div>
                ))}
              </div>
              <div className="preview-card goal-preview">
                <div className="preview-card-head">
                  <b>Goal progress</b>
                  <small>MANAGE →</small>
                </div>
                <p>
                  <b>Build a body of work</b>
                  <small>Long-term direction</small>
                </p>
                <div className="goal-line">
                  <span />
                  <b>72%</b>
                </div>
                <div className="goal-mini">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RequireAuth({ children }) {
  const { account, ready, configured } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="loading">
        <div className="loading-mark">p</div>
      </div>
    );
  }

  if (!configured || !account) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

function Layout({ dark, setDark }) {
  const [me, setMe] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const { account, logout } = useAuth();

  useEffect(() => {
    create('/me', {})
      .then(setMe)
      .catch(() => {
        get('/me').then(setMe).catch(() => {});
      });
  }, [account?.homeAccountId]);

  const displayName =
    me?.display_name && me.display_name !== 'Microsoft User'
      ? me.display_name
      : account?.name || me?.display_name || 'Planner';
  const displayEmail =
    me?.email && !me.email.endsWith('@microsoft.local')
      ? me.email
      : account?.username || me?.email || 'Microsoft account';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">p</span>
          <span>personalized</span>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === '/dashboard'}
              className={({ isActive }) =>
                isActive ? 'nav-item active' : 'nav-item'
              }
              to={to}
              key={to}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-label">YOUR ACCOUNT</div>
          <button
            type="button"
            className="profile profile-trigger"
            onClick={() => setProfileOpen(true)}
          >
            <span className="avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{displayName}</strong>
              <small>{displayEmail}</small>
            </div>
          </button>
          <button className="logout-button" onClick={logout}>
            <LockKeyhole size={14} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand">personalized</div>
          <div className="top-actions">
            <button
              className="icon-button"
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="profile-button"
              onClick={() => setProfileOpen(true)}
            >
              <UserRound size={17} />
              <span>{displayName.split(' ')[0] || 'Account'}</span>
            </button>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/personalize" element={<PersonalizeView />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>

      {profileOpen && (
        <Modal
          title="Your Profile"
          onClose={() => setProfileOpen(false)}
          footer={
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-quiet"
                onClick={logout}
              >
                <LockKeyhole size={14} /> Sign out
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setProfileOpen(false)}
              >
                Close
              </button>
            </div>
          }
        >
          <div className="profile-modal-summary">
            <span className="avatar profile-modal-avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{displayName}</strong>
              <small>{displayEmail}</small>
            </div>
          </div>
          <div className="profile-details">
            <div className="profile-detail-row">
              <span>User ID</span>
              <b>{me?.id ? `#${me.id}` : '—'}</b>
            </div>
            <div className="profile-detail-row">
              <span>Account</span>
              <b>Microsoft Entra ID</b>
            </div>
            <div className="profile-detail-row">
              <span>Member since</span>
              <b>
                {me?.created_at
                  ? formatLocalDateTime(me.created_at)
                  : '—'}
              </b>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Stat({ label, value, detail, accent }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className={accent ? 'stat-detail accent' : 'stat-detail'}>
        {detail}
      </div>
    </div>
  );
}

function Overview() {
  const [data, setData] = useState({
    stats: {},
    tasks: [],
    goals: [],
  });

  const loadDashboard = () => {
    get('/dashboard').then(setData).catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleTask = async (t) => {
    await update(`/tasks/${t.id}`, {
      status: t.status === 'done' ? 'todo' : 'done',
    });
    loadDashboard();
  };

  const upcoming = data.tasks
    .filter((t) => t.status !== 'done')
    .slice(0, 5);

  const todayLabel = new Date()
    .toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
    .toUpperCase();

  return (
    <>
      <PageHeader
        eyebrow={todayLabel}
        title="Good morning, Planner"
        description="A clear view of your day starts here."
        action={
          <NavLink className="btn btn-primary" to="/tasks">
            <Plus size={17} /> Quick add
          </NavLink>
        }
      />
      <div className="stats-grid">
        <Stat
          label="Open tasks"
          value={data.stats.total_tasks || 0}
          detail={`${data.stats.completed_tasks || 0} completed`}
          accent
        />
        <Stat
          label="Active goals"
          value={data.stats.active_goals || 0}
          detail="Keep your momentum"
        />
        <Stat
          label="Focus time"
          value={`${Math.round((data.stats.focus_minutes || 0) / 60)}h`}
          detail="Estimated remaining"
        />
        <Stat
          label="Coming up"
          value={upcoming.length}
          detail="Priority items"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Coming up</h2>
              <p>Your next priorities</p>
            </div>
            <NavLink to="/tasks" className="text-link">
              View all
            </NavLink>
          </div>
          {upcoming.length ? (
            upcoming.map((t) => (
              <TaskRow task={t} key={t.id} onDone={toggleTask} />
            ))
          ) : (
            <Empty text="Your task list is clear." />
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Goal progress</h2>
              <p>Long-term direction</p>
            </div>
            <NavLink to="/goals" className="text-link">
              Manage
            </NavLink>
          </div>
          {data.goals.slice(0, 4).map((g) => (
            <div className="goal-row" key={g.id}>
              <div className="goal-title">
                <span>{g.title}</span>
                <b>{g.progress}%</b>
              </div>
              <div className="progress">
                <div style={{ width: `${g.progress}%` }} />
              </div>
            </div>
          ))}
          {!data.goals.length && (
            <Empty text="Create your first goal." />
          )}
        </section>
      </div>
    </>
  );
}

function TaskRow({
  task,
  onDone,
  onEdit,
  categoryColors = {},
  priorityColors = {},
}) {
  const catColor =
    task.category && categoryColors[task.category.toLowerCase()];
  const priColor =
    task.priority && priorityColors[task.priority.toLowerCase()];

  return (
    <div className="task-row">
      <button
        type="button"
        className={task.status === 'done' ? 'check checked' : 'check'}
        onClick={() => onDone && onDone(task)}
        aria-label="Toggle task status"
      >
        {task.status === 'done' ? '✓' : ''}
      </button>
      <div className="task-info">
        <strong>{task.title}</strong>
        <small>
          {task.due_at
            ? formatLocalDateTime(task.due_at)
            : 'No due date'}{' '}
          · {task.estimate_minutes || 30} min
        </small>
      </div>
      {task.category && (
        <span
          className="priority"
          style={
            catColor
              ? { backgroundColor: `${catColor}1f`, color: catColor }
              : undefined
          }
        >
          {task.category}
        </span>
      )}
      <span
        className={`priority ${task.priority?.toLowerCase() || ''}`}
        style={
          priColor
            ? { backgroundColor: `${priColor}1f`, color: priColor }
            : undefined
        }
      >
        {task.priority}
      </span>
      {onEdit && (
        <button
          type="button"
          className="icon-button row-action-btn"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
        >
          <Pencil size={14} />
        </button>
      )}
    </div>
  );
}

const emptyTaskForm = {
  title: '',
  description: '',
  category: '',
  priority: 'Medium',
  status: 'todo',
  due_date: '',
  due_time: '09:00',
  estimate_minutes: 30,
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTaskForm);
  const [error, setError] = useState('');

  useEffect(() => {
    get('/categories').then(setCategories).catch(() => {});
    get('/priorities').then(setPriorities).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (categoryFilter !== 'all') params.set('category', categoryFilter);
    if (priorityFilter !== 'all') params.set('priority', priorityFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    const qs = params.toString();

    get(`/tasks${qs ? `?${qs}` : ''}`)
      .then(setTasks)
      .catch(() => {});
  }, [search, categoryFilter, priorityFilter, statusFilter]);

  const categoryColors = Object.fromEntries(
    categories.map((c) => [c.name.toLowerCase(), c.color])
  );
  const priorityColors = Object.fromEntries(
    priorities.map((p) => [p.name.toLowerCase(), p.color])
  );

  const openNew = () => {
    setEditingId(null);
    setError('');
    setForm({
      ...emptyTaskForm,
      category: categories[0]?.name || '',
      priority: priorities[1]?.name || priorities[0]?.name || 'Medium',
    });
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingId(task.id);
    setError('');
    const dueParts = splitLocalDateTime(task.due_at);
    setForm({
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

  const saveTask = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Task title is required.');
      return;
    }

    const matchedCategory = categories.find(
      (c) => c.name.toLowerCase() === (form.category || '').toLowerCase()
    );

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category || '',
      category_id: matchedCategory?.id || null,
      priority: form.priority,
      status: form.status,
      due_at: form.due_date
        ? combineLocalDateTimeToUTC(form.due_date, form.due_time)
        : null,
      estimate_minutes: Number(form.estimate_minutes) || 0,
    };

    try {
      if (editingId) {
        const updated = await update(`/tasks/${editingId}`, payload);
        setTasks((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x))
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

  const deleteTask = async () => {
    if (!editingId) return;
    try {
      await remove(`/tasks/${editingId}`);
      setTasks((prev) => prev.filter((x) => x.id !== editingId));
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not delete task.');
    }
  };

  const complete = async (t) => {
    const item = await update(`/tasks/${t.id}`, {
      status: t.status === 'done' ? 'todo' : 'done',
    });
    setTasks((prev) => prev.map((x) => (x.id === item.id ? item : x)));
  };

  return (
    <>
      <PageHeader
        eyebrow="PLANNING"
        title="Tasks"
        description="Capture, prioritize, and make progress on what matters."
        action={
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={17} /> New task
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All priorities</option>
          {priorities.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>All tasks</h2>
            <p>{tasks.length} items in your plan</p>
          </div>
        </div>
        {tasks.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            onDone={complete}
            onEdit={openEdit}
            categoryColors={categoryColors}
            priorityColors={priorityColors}
          />
        ))}
        {!tasks.length && <Empty text="No tasks match your filters." />}
      </section>
      {modalOpen && (
        <Modal
          title={editingId ? 'Edit task' : 'New task'}
          submitLabel={editingId ? 'Save' : 'Create'}
          onClose={() => setModalOpen(false)}
          onSave={saveTask}
          onDelete={editingId ? deleteTask : null}
        >
          <div className="modal-fields">
            <label>
              Title
              <input
                autoFocus
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="What needs to get done?"
              />
            </label>
            <div className="modal-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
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
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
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
            <div className="modal-row">
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </label>
              <label>
                Estimate (minutes)
                <input
                  type="number"
                  min={0}
                  value={form.estimate_minutes}
                  onChange={(e) =>
                    setForm({ ...form, estimate_minutes: e.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Due date & time (local)
              <div className="picker-pair">
                <DatePicker
                  value={form.due_date}
                  onChange={(val) => setForm({ ...form, due_date: val })}
                  ariaLabel="Task due date"
                />
                <TimePicker
                  value={form.due_time}
                  disabled={!form.due_date}
                  onChange={(val) => setForm({ ...form, due_time: val })}
                  ariaLabel="Task due time"
                />
              </div>
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Optional notes"
              />
            </label>
            {error && <small className="auth-error-note">{error}</small>}
          </div>
        </Modal>
      )}
    </>
  );
}

const emptyGoalForm = {
  title: '',
  description: '',
  progress: 0,
  deadline: '',
  goal_type: 'long_term',
};

function Goals() {
  const [goals, setGoals] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyGoalForm);
  const [error, setError] = useState('');

  useEffect(() => {
    get('/goals').then(setGoals).catch(() => {});
  }, []);

  const openNew = () => {
    setEditingId(null);
    setError('');
    setForm(emptyGoalForm);
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingId(goal.id);
    setError('');
    setForm({
      title: goal.title || '',
      description: goal.description || '',
      progress: goal.progress ?? 0,
      deadline: goal.deadline || '',
      goal_type: goal.goal_type || 'long_term',
    });
    setModalOpen(true);
  };

  const saveGoal = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Goal title is required.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      deadline: form.deadline || null,
      goal_type: form.goal_type,
    };

    try {
      if (editingId) {
        const updated = await update(`/goals/${editingId}`, payload);
        setGoals((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x))
        );
      } else {
        const created = await create('/goals', payload);
        setGoals((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not save goal.');
    }
  };

  const deleteGoal = async () => {
    if (!editingId) return;
    try {
      await remove(`/goals/${editingId}`);
      setGoals((prev) => prev.filter((x) => x.id !== editingId));
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not delete goal.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="DIRECTION"
        title="Goals"
        description="Turn meaningful ambitions into visible progress."
        action={
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={17} /> New goal
          </button>
        }
      />
      <div className="goal-cards">
        {goals.map((g) => (
          <div
            className="panel goal-card clickable-card"
            key={g.id}
            onClick={() => openEdit(g)}
          >
            <div className="goal-card-top">
              <span className="goal-icon">
                <Compass size={18} />
              </span>
              <span className="muted">
                {g.goal_type?.replace('_', ' ')}
              </span>
            </div>
            <h2>{g.title}</h2>
            <p>
              {g.description ||
                'Keep moving forward, one step at a time.'}
            </p>
            <div className="goal-title">
              <span>Progress</span>
              <b>{g.progress}%</b>
            </div>
            <div className="progress">
              <div style={{ width: `${g.progress}%` }} />
            </div>
          </div>
        ))}
        {!goals.length && (
          <div className="panel">
            <Empty text="No goals yet. Start with one thing you want to make real." />
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          title={editingId ? 'Edit goal' : 'New goal'}
          submitLabel={editingId ? 'Save' : 'Create'}
          onClose={() => setModalOpen(false)}
          onSave={saveGoal}
          onDelete={editingId ? deleteGoal : null}
        >
          <div className="modal-fields">
            <label>
              Title
              <input
                autoFocus
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="What do you want to achieve?"
              />
            </label>
            <div className="modal-row">
              <label>
                Type
                <select
                  value={form.goal_type}
                  onChange={(e) =>
                    setForm({ ...form, goal_type: e.target.value })
                  }
                >
                  <option value="long_term">Long term</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </label>
              <label>
                Deadline
                <DatePicker
                  value={form.deadline}
                  onChange={(val) => setForm({ ...form, deadline: val })}
                  ariaLabel="Goal deadline"
                />
              </label>
            </div>
            <label>
              Progress ({form.progress}%)
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) =>
                  setForm({ ...form, progress: Number(e.target.value) })
                }
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Why this matters"
              />
            </label>
            {error && <small className="auth-error-note">{error}</small>}
          </div>
        </Modal>
      )}
    </>
  );
}

const emptyNoteForm = {
  title: '',
  content: '',
  format: 'markdown',
};

function Notes() {
  const [notes, setNotes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyNoteForm);
  const [error, setError] = useState('');

  useEffect(() => {
    get('/notes').then(setNotes).catch(() => {});
  }, []);

  const openNew = () => {
    setEditingId(null);
    setError('');
    setForm(emptyNoteForm);
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditingId(note.id);
    setError('');
    setForm({
      title: note.title || '',
      content: note.content || '',
      format: note.format || 'markdown',
    });
    setModalOpen(true);
  };

  const saveNote = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Note title is required.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      content: form.content,
      format: form.format,
    };

    try {
      if (editingId) {
        const updated = await update(`/notes/${editingId}`, payload);
        setNotes((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x))
        );
      } else {
        const created = await create('/notes', payload);
        setNotes((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not save note.');
    }
  };

  const deleteNote = async () => {
    if (!editingId) return;
    try {
      await remove(`/notes/${editingId}`);
      setNotes((prev) => prev.filter((x) => x.id !== editingId));
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not delete note.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="THOUGHTS & IDEAS"
        title="Notes"
        description="A flexible space for ideas, reflections, and context."
        action={
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={17} /> New note
          </button>
        }
      />
      <div className="notes-grid">
        {notes.map((n) => (
          <div
            className="panel note-card clickable-card"
            key={n.id}
            onClick={() => openEdit(n)}
          >
            <div className="note-meta">
              {n.format || 'markdown'}{' '}
              <span>
                {n.updated_at && formatLocalDateTime(n.updated_at)}
              </span>
            </div>
            <h2>{n.title}</h2>
            <p>{n.content || 'Start writing...'}</p>
          </div>
        ))}
        {!notes.length && (
          <div className="panel">
            <Empty text="Your notes will live here." />
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          title={editingId ? 'Edit note' : 'New note'}
          submitLabel={editingId ? 'Save' : 'Create'}
          onClose={() => setModalOpen(false)}
          onSave={saveNote}
          onDelete={editingId ? deleteNote : null}
        >
          <div className="modal-fields">
            <label>
              Title
              <input
                autoFocus
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Note title"
              />
            </label>
            <label>
              Content
              <textarea
                rows={5}
                value={form.content}
                onChange={(e) =>
                  setForm({ ...form, content: e.target.value })
                }
                placeholder="Write your thoughts..."
              />
            </label>
            {error && <small className="auth-error-note">{error}</small>}
          </div>
        </Modal>
      )}
    </>
  );
}

function Empty({ text }) {
  return (
    <div className="empty">
      <div className="empty-icon">✦</div>
      <p>{text}</p>
    </div>
  );
}

export default function App({ dark, setDark }) {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="*"
        element={
          <RequireAuth>
            <Layout dark={dark} setDark={setDark} />
          </RequireAuth>
        }
      />
    </Routes>
  );
}
