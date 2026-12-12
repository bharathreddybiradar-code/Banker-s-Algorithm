import React from 'react';
import { ValidationError } from '../algorithms/simulationTypes';

interface MatrixTableProps {
  title: string;
  subtitle: string;
  processNames: string[];
  resourceNames: string[];
  matrix: number[][];
  readOnly?: boolean;
  errors?: ValidationError[];
  errorScope?: 'allocation' | 'max';
  onCellChange?: (processIndex: number, resourceIndex: number, value: number) => void;
}

export const MatrixTable: React.FC<MatrixTableProps> = ({
  title,
  subtitle,
  processNames,
  resourceNames,
  matrix,
  readOnly = false,
  errors = [],
  errorScope,
  onCellChange,
}) => {
  const getCellError = (pIdx: number, rIdx: number) =>
    errors.find(
      (e) =>
        (!errorScope || e.scope === errorScope) &&
        e.processIndex === pIdx &&
        e.resourceIndex === rIdx
    );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col">
      <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span
          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold border ${
            readOnly
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          {readOnly ? 'Calculated' : 'Editable'}
        </span>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Process
              </th>
              {resourceNames.map((rName, rIdx) => (
                <th
                  key={`head-${rIdx}`}
                  className="px-2 py-2.5 text-center font-mono text-xs font-semibold text-slate-700"
                >
                  {rName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processNames.map((pName, pIdx) => (
              <tr key={`row-${pIdx}`} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-4 py-2 font-mono text-xs font-semibold text-slate-800">
                  {pName}
                </td>
                {resourceNames.map((rName, rIdx) => {
                  const val = matrix[pIdx]?.[rIdx];
                  const cellErr = getCellError(pIdx, rIdx);

                  if (readOnly) {
                    const validNum = typeof val === 'number' && Number.isFinite(val);
                    const isNegative = validNum && val < 0;
                    return (
                      <td key={`cell-${pIdx}-${rIdx}`} className="px-2 py-2 text-center">
                        <span
                          aria-label={`${title} ${pName} ${rName}: ${validNum ? val : 'invalid'}`}
                          className={`inline-flex h-8 w-11 items-center justify-center rounded-lg border font-mono text-xs font-semibold ${
                            isNegative
                              ? 'border-red-300 bg-red-50 text-red-700'
                              : 'border-slate-200 bg-slate-50 text-slate-800'
                          }`}
                        >
                          {validNum ? val : '—'}
                        </span>
                      </td>
                    );
                  }

                  return (
                    <td key={`cell-${pIdx}-${rIdx}`} className="px-2 py-2 text-center">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={Number.isNaN(val) || val === undefined ? '' : val}
                        onChange={(e) => {
                          const raw = e.target.value;
                          onCellChange?.(pIdx, rIdx, raw.trim() === '' ? NaN : Number(raw));
                        }}
                        aria-label={`${title} ${pName} Resource ${rName}`}
                        title={cellErr?.message}
                        className={`h-8 w-11 rounded-lg border text-center font-mono text-xs transition-colors focus:outline-hidden ${
                          cellErr
                            ? 'border-red-400 bg-red-50 text-red-700 focus:ring-2 focus:ring-red-100'
                            : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/40 px-4 py-2 text-[11px] text-slate-500 flex items-center justify-between">
        <span>{processNames.length} Processes</span>
        <span>{resourceNames.length} Resources</span>
      </div>
    </div>
  );
};
