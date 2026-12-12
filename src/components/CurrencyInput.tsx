import React, { useRef, useState } from 'react';
import { formatInr, sanitizeNumericInput } from '../utils/currency';

interface CurrencyInputProps {
  id: string;
  value: string;
  onChange: (rawValue: string) => void;
  placeholder?: string;
  className?: string;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  className = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue = isFocused ? value : formatInr(value);

  const commitAndFormat = () => {
    if (value.endsWith('.')) {
      onChange(value.slice(0, -1));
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
