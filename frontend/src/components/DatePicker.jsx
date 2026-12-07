import React from 'react';
import { Calendar } from 'lucide-react';

export default function DatePicker({
  value,
  onChange,
  min,
  max,
  required = false,
  ariaLabel = 'Select date',
}) {
  return (
    <div className="picker-control">
      <Calendar size={14} className="picker-icon" />
      <input
        type="date"
        className="picker-input"
        value={value || ''}
        min={min}
        max={max}
        required={required}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
