import React, { useRef, useState } from 'react';
import { sanitizeNumericInput } from '../utils/currency';

interface PercentInputProps {
  id: string;
  value: string;
  onChange: (rawValue: string) => void;
  placeholder?: string;
  className?: string;
}

function formatPercent(raw: string): string {
  const clean = sanitizeNumericInput(raw);
  if (!clean || clean === '.') return '';
  return `${clean}%`;
}

export const PercentInput: React.FC<PercentInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  className = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const rawNumeric = sanitizeNumericInput(value);
  const displayValue = isFocused ? rawNumeric : formatPercent(value);

  const commitAndFormat = () => {
    if (rawNumeric.endsWith('.')) {
      onChange(rawNumeric.slice(0, -1));
    }
    setIsFocused(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    commitAndFormat();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.code === 'NumpadEnter') {
      e.preventDefault();
      commitAndFormat();
      inputRef.current?.blur();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = sanitizeNumericInput(e.target.value);
    onChange(clean);
  };

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="decimal"
      className={`tabular-input ${className}`.trim()}
      value={displayValue}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onChange={handleChange}
      placeholder={placeholder}
    />
  );
};
