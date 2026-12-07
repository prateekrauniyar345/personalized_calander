import React, { useEffect, useState } from 'react';
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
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
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
} from 'lucide-react';
import { get, create, update } from './services/api';
import { useAuth } from './auth/AuthContext';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/goals', label: 'Goals', icon: Goal },
  { to: '/notes', label: 'Notes', icon: FileText },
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
  const { logout } = useAuth();

  useEffect(() => {
    get('/me').then(setMe).catch(() => {});
  }, []);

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
          <div className="profile">
            <span className="avatar">
              {me?.display_name?.slice(0, 1) || 'P'}
            </span>
            <div>
              <strong>{me?.display_name || 'Planner'}</strong>
              <small>{me?.email || 'Microsoft account'}</small>
            </div>
          </div>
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
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="profile-button">
              <UserRound size={17} />
              <span>{me?.display_name?.split(' ')[0] || 'Account'}</span>
            </button>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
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

  useEffect(() => {
    get('/dashboard').then(setData).catch(() => {});
  }, []);

  const upcoming = data.tasks
    .filter((t) => t.status !== 'done')
    .slice(0, 5);

  return (
    <>
      <PageHeader
        eyebrow="MONDAY, DECEMBER 7"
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
          label="This month"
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
            upcoming.map((t) => <TaskRow task={t} key={t.id} />)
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

function TaskRow({ task, onDone }) {
  return (
    <div className="task-row">
      <button
        className={task.status === 'done' ? 'check checked' : 'check'}
        onClick={() => onDone && onDone(task)}
      >
        {task.status === 'done' ? '✓' : ''}
      </button>
      <div className="task-info">
        <strong>{task.title}</strong>
        <small>
          {task.due_at
            ? new Date(task.due_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })
            : 'No due date'}{' '}
          · {task.estimate_minutes || 30} min
        </small>
      </div>
      <span className={`priority ${task.priority}`}>{task.priority}</span>
    </div>
  );
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState('');

  useEffect(() => {
    get(
      `/tasks?search=${encodeURIComponent(search)}${
        filter !== 'all' ? `&priority=${filter}` : ''
      }`
    )
      .then(setTasks)
      .catch(() => {});
  }, [search, filter]);

  const add = async () => {
    if (!title.trim()) return;

    const item = await create('/tasks', {
      title,
      priority: 'medium',
      status: 'todo',
      estimate_minutes: 30,
    });

    setTasks([item, ...tasks]);
    setTitle('');
    setShow(false);
  };

  const complete = async (t) => {
    const item = await update(`/tasks/${t.id}`, {
      status: t.status === 'done' ? 'todo' : 'done',
    });

    setTasks(tasks.map((x) => (x.id === item.id ? item : x)));
  };

  return (
    <>
      <PageHeader
        eyebrow="PLANNING"
        title="Tasks"
        description="Capture, prioritize, and make progress on what matters."
        action={
          <button className="btn btn-primary" onClick={() => setShow(true)}>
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
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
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
          <TaskRow key={t.id} task={t} onDone={complete} />
        ))}
        {!tasks.length && <Empty text="No tasks match your filters." />}
      </section>
      {show && (
        <Modal title="New task" onClose={() => setShow(false)} onSave={add}>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to get done?"
          />
        </Modal>
      )}
    </>
  );
}

function Calendar() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <>
      <PageHeader
        eyebrow="YOUR TIME"
        title="Calendar"
        description="A simple internal calendar for your personal rhythm."
        action={
          <button className="btn btn-primary">
            <Plus size={17} /> New event
          </button>
        }
      />
      <section className="panel calendar-panel">
        <div className="calendar-head">
          <button className="icon-button">‹</button>
          <h2>December 2026</h2>
          <button className="icon-button">›</button>
        </div>
        <div className="calendar-grid">
          {days.map((d) => (
            <div className="day-label" key={d}>
              {d}
            </div>
          ))}
          {Array.from({ length: 35 }, (_, i) => (
            <div
              className={
                i === 6 ? 'calendar-day today' : 'calendar-day'
              }
              key={i}
            >
              <span>{i < 3 ? '' : i - 2}</span>
              {i === 6 && <div className="event-chip">Focus block</div>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Goals() {
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    get('/goals').then(setGoals).catch(() => {});
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="DIRECTION"
        title="Goals"
        description="Turn meaningful ambitions into visible progress."
        action={
          <button className="btn btn-primary">
            <Plus size={17} /> New goal
          </button>
        }
      />
      <div className="goal-cards">
        {goals.map((g) => (
          <div className="panel goal-card" key={g.id}>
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
    </>
  );
}

function Notes() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    get('/notes').then(setNotes).catch(() => {});
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="THOUGHTS & IDEAS"
        title="Notes"
        description="A flexible space for ideas, reflections, and context."
        action={
          <button className="btn btn-primary">
            <Plus size={17} /> New note
          </button>
        }
      />
      <div className="notes-grid">
        {notes.map((n) => (
          <div className="panel note-card" key={n.id}>
            <div className="note-meta">
              {n.format || 'markdown'}{' '}
              <span>
                {n.updated_at &&
                  new Date(n.updated_at).toLocaleDateString()}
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

function Modal({ title, onClose, onSave, children }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="panel-head">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
        <div className="modal-actions">
          <button className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onSave}>
            Create
          </button>
        </div>
      </div>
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
