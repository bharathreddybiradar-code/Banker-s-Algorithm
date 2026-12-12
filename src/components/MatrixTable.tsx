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
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium border ${
              readOnly
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {readOnly ? 'Calculated' : 'Input'}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/40">
              <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">
                Process
              </th>
              {resourceNames.map((rName, rIdx) => (
                <th
                  key={`head-${rIdx}`}
                  className="px-2 py-2 text-center font-mono text-xs font-semibold text-slate-700"
                >
                  {rName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processNames.map((pName, pIdx) => (
              <tr key={`row-${pIdx}`} className="hover:bg-slate-50/60">
                <td className="px-3 py-2 font-mono text-xs font-semibold text-slate-800">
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
                          className={`inline-flex h-9 w-12 items-center justify-center rounded-lg border font-mono text-sm font-semibold ${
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
                        className={`h-9 w-12 rounded-lg border text-center font-mono text-sm transition-colors focus:outline-hidden ${
                          cellErr
                            ? 'border-red-400 bg-red-50 text-red-700 focus:ring-2 focus:ring-red-200'
                            : 'border-slate-300 bg-white text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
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
    </div>
  );
};
