import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipBadgeProps {
  term: string;
  definition: string;
}

export const TooltipBadge: React.FC<TooltipBadgeProps> = ({ term, definition }) => {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className="relative inline-flex items-center gap-1 cursor-help"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      tabIndex={0}
      aria-label={`${term}: ${definition}`}
    >
      <span className="border-b border-dashed border-slate-400 dark:border-slate-500">
        {term}
      </span>
      <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
      {visible && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-64 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-normal text-slate-100 shadow-xl"
        >
          <span className="block font-semibold text-blue-400 mb-0.5">{term}</span>
          {definition}
        </span>
      )}
    </span>
  );
};
