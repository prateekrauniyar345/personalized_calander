import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { create, get, remove, update } from '../services/api';

const SWATCHES = [
  '#ef4444',
  '#f59e0b',
  '#eab308',
  '#22c55e',
  '#10b981',
  '#0ea5e9',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
];

function TagManager({
  title,
  subtitle,
  endpoint,
  defaultColor,
  placeholder,
  items,
  setItems,
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(defaultColor);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const resetForm = () => {
    setName('');
    setColor(defaultColor);
    setEditingId(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }

    try {
      if (editingId) {
        const updated = await update(`${endpoint}/${editingId}`, {
          name: name.trim(),
          color,
        });
        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await create(endpoint, {
          name: name.trim(),
          color,
        });
        setItems((prev) => [...prev, created]);
      }
      resetForm();
    } catch (err) {
      setError(err.message || 'Could not save tag.');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setColor(item.color);
    setError('');
  };

  const handleDelete = async (id) => {
    try {
      await remove(`${endpoint}/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.message || 'Could not delete tag.');
    }
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <form className="personalize-form" onSubmit={handleSubmit}>
        <div className="personalize-input-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={placeholder}
          />
          <input
            type="color"
            className="color-picker"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Pick color"
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> {editingId ? 'Save' : 'Add'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="swatch-row">
          {SWATCHES.map((swatch) => (
            <button
              type="button"
              key={swatch}
              className={
                color.toLowerCase() === swatch
                  ? 'swatch active'
                  : 'swatch'
              }
              style={{ backgroundColor: swatch }}
              onClick={() => setColor(swatch)}
              aria-label={`Select ${swatch}`}
            />
          ))}
        </div>
        {error && <small className="auth-error-note">{error}</small>}
      </form>

      <div className="tag-list">
        {items.map((item) => (
          <div className="tag-row" key={item.id}>
            <div className="tag-row-left">
              <span
                className="tag-color-dot"
                style={{ backgroundColor: item.color }}
              />
              <span
                className="custom-tag-pill"
                style={{
                  backgroundColor: `${item.color}1a`,
                  color: item.color,
                }}
              >
                {item.name}
              </span>
            </div>
            <div className="tag-row-actions">
              <button
                type="button"
                className="icon-button row-action-btn"
                onClick={() => handleEdit(item)}
                aria-label={`Edit ${item.name}`}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="icon-button row-action-btn"
                onClick={() => handleDelete(item.id)}
                aria-label={`Delete ${item.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function PersonalizeView() {
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);

  useEffect(() => {
    get('/categories').then(setCategories).catch(() => {});
    get('/priorities').then(setPriorities).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="eyebrow">CUSTOMIZATION</div>
          <h1>Personalize</h1>
          <p>
            Create task categories and priority tags with custom colors. They
            sync across your tasks and calendar.
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        <TagManager
          title="Task Categories"
          subtitle="Organize assignments, exams, meetings, interviews, and more"
          endpoint="/categories"
          defaultColor="#6366f1"
          placeholder="New category name (e.g. Project)"
          items={categories}
          setItems={setCategories}
        />

        <TagManager
          title="Priority Tags"
          subtitle="Customize priority levels and their colors"
          endpoint="/priorities"
          defaultColor="#eab308"
          placeholder="New priority name (e.g. Normal)"
          items={priorities}
          setItems={setPriorities}
        />
      </div>
    </>
  );
}
