import React from 'react';
import { FileText, Truck } from 'lucide-react';
import { DocumentMode } from '../types';

interface ModeSwitcherProps {
  activeMode: DocumentMode;
  onModeChange: (mode: DocumentMode) => void;
}

export const ModeSwitcher: React.FC<ModeSwitcherProps> = ({ activeMode, onModeChange }) => {
  return (
    <div className="mode-switcher" role="tablist" aria-label="Document Type">
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === 'quotation'}
        className={`mode-tab ${activeMode === 'quotation' ? 'is-active' : ''}`}
        onClick={() => onModeChange('quotation')}
      >
        <FileText size={13} />
        <span>Quotation</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === 'challan'}
        className={`mode-tab ${activeMode === 'challan' ? 'is-active' : ''}`}
        onClick={() => onModeChange('challan')}
      >
        <Truck size={13} />
        <span>Delivery Challan</span>
      </button>
    </div>
  );
};
