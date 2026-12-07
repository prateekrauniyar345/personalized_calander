import React from 'react';
import { Clock } from 'lucide-react';

export default function TimePicker({
  value,
  onChange,
  required = false,
  disabled = false,
  ariaLabel = 'Select time',
}) {
  return (
    <div className="picker-control">
      <Clock size={14} className="picker-icon" />
      <input
        type="time"
        className="picker-input"
        value={value || ''}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
