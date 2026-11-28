'use client';

import React from 'react';
import {
  Filter,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  FILTER_FIELD_LIST,
  FILTER_FIELD_REGISTRY,
  SORTABLE_FIELDS,
  type FilterCondition,
  type FilterFieldKey,
  type FilterOperator,
  type SortableField,
} from '@/lib/filter-engine/schema';

interface FilterBuilderPanelProps {
  combinator: 'AND' | 'OR';
  conditions: FilterCondition[];
  search: string;
  sortBy: SortableField;
  sortOrder: 'asc' | 'desc';
  loading: boolean;
  onChangeCombinator: (c: 'AND' | 'OR') => void;
  onChangeConditions: (conditions: FilterCondition[]) => void;
  onChangeSearch: (search: string) => void;
  onChangeSort: (sortBy: SortableField, sortOrder: 'asc' | 'desc') => void;
  onApply: () => void;
  onClearAll: () => void;
}

const OPERATOR_LABELS: Record<FilterOperator, string> = {
  eq: 'equals (=)',
  neq: 'not equals (!=)',
  gte: '>= (at least)',
  lte: '<= (at most)',
  between: 'between',
  in: 'is any of',
  ilike: 'contains',
  contains_any: 'has any of',
  contains_all: 'has all of',
};

function createDefaultCondition(fieldKey: FilterFieldKey = 'degree'): FilterCondition {
  const def = FILTER_FIELD_REGISTRY[fieldKey];
  let defaultValue: FilterCondition['value'] = '';
  if (def.valueType === 'enum' && def.defaultOperator === 'in') {
    defaultValue = def.options?.length ? [def.options[0]] : [];
  } else if (def.valueType === 'enum') {
    defaultValue = def.options?.[0] || '';
  } else if (def.valueType === 'skill') {
    defaultValue = [];
  } else if (def.valueType === 'boolean') {
    defaultValue = true;
  } else if (def.valueType === 'number') {
    defaultValue = def.min ?? 0;
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    field: fieldKey,
    operator: def.defaultOperator,
    value: defaultValue,
    valueTo: def.defaultOperator === 'between' ? def.max ?? 100 : undefined,
  };
}

export function FilterBuilderPanel({
  combinator,
  conditions,
  search,
  sortBy,
  sortOrder,
  loading,
  onChangeCombinator,
  onChangeConditions,
  onChangeSearch,
  onChangeSort,
  onApply,
  onClearAll,
}: FilterBuilderPanelProps) {
  const addCondition = (field: FilterFieldKey = 'degree') => {
    onChangeConditions([...conditions, createDefaultCondition(field)]);
  };

  const updateCondition = (id: string, patch: Partial<FilterCondition>) => {
    onChangeConditions(
      conditions.map((c) => {
        if (c.id !== id) return c;
        if (patch.field && patch.field !== c.field) {
          return { ...createDefaultCondition(patch.field), id: c.id };
        }
        return { ...c, ...patch };
      })
    );
  };

  const removeCondition = (id: string) => {
    onChangeConditions(conditions.filter((c) => c.id !== id));
  };

  const applyPreset = (preset: 'looking_high_cgpa' | 'experienced_devs' | 'cse_it') => {
    if (preset === 'looking_high_cgpa') {
      onChangeCombinator('AND');
      onChangeConditions([
        {
          id: 'preset-1',
          field: 'degree',
          operator: 'in',
          value: ['B.Tech', 'B.E.'],
        },
        {
          id: 'preset-2',
          field: 'current_cgpa',
          operator: 'gte',
          value: 8,
        },
        {
          id: 'preset-3',
          field: 'internship_status',
          operator: 'eq',
          value: 'Looking for Internship',
        },
        {
          id: 'preset-4',
          field: 'number_of_projects',
          operator: 'gte',
          value: 2,
        },
      ]);
    } else if (preset === 'experienced_devs') {
      onChangeCombinator('AND');
      onChangeConditions([
        {
          id: 'preset-exp-1',
          field: 'previous_internship',
          operator: 'eq',
          value: true,
        },
        {
          id: 'preset-exp-2',
          field: 'technical_skills',
          operator: 'contains_any',
          value: ['Web Development', 'Software Development', 'Cloud Computing'],
        },
      ]);
    } else {
      onChangeCombinator('AND');
      onChangeConditions([
        {
          id: 'preset-cse-1',
          field: 'branch',
          operator: 'in',
          value: [
            'Computer Science Engineering',
            'Information Technology',
            'Artificial Intelligence and Data Science',
            'Artificial Intelligence and Machine Learning',
          ],
        },
        {
          id: 'preset-cse-2',
          field: 'number_of_backlogs',
          operator: 'eq',
          value: 0,
        },
      ]);
    }
  };

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Filter className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Student Data Explorer
            </h2>
            <p className="text-xs text-slate-500">
              Filter across 21 academic, skill, experience, and internship attributes
            </p>
          </div>
        </div>

        {/* AND / OR Combinator Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Match Logic:</span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {(['AND', 'OR'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeCombinator(mode)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  combinator === mode
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Filter Presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-brand-600" />
          Quick Filters:
        </span>
        <button
          type="button"
          onClick={() => applyPreset('looking_high_cgpa')}
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          CGPA ≥ 8 &amp; Looking for Internship
        </button>
        <button
          type="button"
          onClick={() => applyPreset('experienced_devs')}
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          Prior Internship + Dev/Cloud
        </button>
        <button
          type="button"
          onClick={() => applyPreset('cse_it')}
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          CS / IT / AI &amp; 0 Backlogs
        </button>
      </div>

      {/* Search & Sort Bar */}
      <div className="mt-4 grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search by student name, email, college, or enrollment number..."
            className="input-field pl-9"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value as SortableField, sortOrder)}
            className="input-field"
            aria-label="Sort field"
          >
            {SORTABLE_FIELDS.map((f) => (
              <option key={f} value={f}>
                Sort: {f.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={sortOrder}
            onChange={(e) =>
              onChangeSort(sortBy, e.target.value as 'asc' | 'desc')
            }
            className="input-field"
            aria-label="Sort direction"
          >
            <option value="desc">Descending (High → Low)</option>
            <option value="asc">Ascending (Low → High)</option>
          </select>
        </div>
      </div>

      {/* Dynamic Filter Conditions */}
      <div className="mt-5 space-y-3">
        {conditions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              No filter rules added yet. Click <strong>Add Filter</strong> to build a
              custom query across degree, branch, CGPA, skills, projects, stipend, and
              status.
            </p>
          </div>
        ) : (
          conditions.map((cond, index) => {
            const def = FILTER_FIELD_REGISTRY[cond.field];
            return (
              <div
                key={cond.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60 lg:flex-row lg:items-start"
              >
                <div className="flex items-center gap-2 lg:w-16 lg:pt-2">
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {index === 0 ? 'WHERE' : combinator}
                  </span>
                </div>

                {/* Field Selector */}
                <div className="lg:w-56">
                  <select
                    value={cond.field}
                    onChange={(e) =>
                      updateCondition(cond.id, {
                        field: e.target.value as FilterFieldKey,
                      })
                    }
                    className="input-field"
                  >
                    {FILTER_FIELD_LIST.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Operator Selector */}
                <div className="lg:w-44">
                  <select
                    value={cond.operator}
                    onChange={(e) => {
                      const nextOp = e.target.value as FilterOperator;
                      let nextVal = cond.value;
                      if (
                        (nextOp === 'in' ||
                          nextOp === 'contains_any' ||
                          nextOp === 'contains_all') &&
                        !Array.isArray(cond.value)
                      ) {
                        nextVal = cond.value ? [String(cond.value)] : [];
                      } else if (
                        nextOp !== 'in' &&
                        nextOp !== 'contains_any' &&
                        nextOp !== 'contains_all' &&
                        Array.isArray(cond.value)
                      ) {
                        nextVal = cond.value[0] ?? '';
                      }
                      updateCondition(cond.id, {
                        operator: nextOp,
                        value: nextVal,
                        valueTo:
                          nextOp === 'between' ? cond.valueTo ?? def.max ?? 100 : undefined,
                      });
                    }}
                    className="input-field"
                  >
                    {def.allowedOperators.map((op) => (
                      <option key={op} value={op}>
                        {OPERATOR_LABELS[op]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dynamic Value Input */}
                <div className="flex-1">
                  {def.valueType === 'boolean' ? (
                    <select
                      value={String(cond.value)}
                      onChange={(e) =>
                        updateCondition(cond.id, { value: e.target.value === 'true' })
                      }
                      className="input-field"
                    >
                      <option value="true">Yes / True</option>
                      <option value="false">No / False</option>
                    </select>
                  ) : (def.valueType === 'enum' || def.valueType === 'skill') &&
                    (cond.operator === 'in' ||
                      cond.operator === 'contains_any' ||
                      cond.operator === 'contains_all') ? (
                    <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                      {(def.options || []).map((opt) => {
                        const arr = Array.isArray(cond.value)
                          ? cond.value.map(String)
                          : [];
                        const active = arr.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? arr.filter((x) => x !== opt)
                                : [...arr, opt];
                              updateCondition(cond.id, { value: next });
                            }}
                            className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                              active
                                ? 'bg-brand-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : def.valueType === 'enum' && def.options ? (
                    <select
                      value={String(cond.value)}
                      onChange={(e) =>
                        updateCondition(cond.id, { value: e.target.value })
                      }
                      className="input-field"
                    >
                      <option value="">Select value...</option>
                      {def.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : cond.operator === 'between' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step={def.step ?? 'any'}
                        min={def.min}
                        max={def.max}
                        value={String(cond.value ?? '')}
                        onChange={(e) =>
                          updateCondition(cond.id, { value: Number(e.target.value) })
                        }
                        placeholder="Min"
                        className="input-field"
                      />
                      <span className="text-xs font-medium text-slate-500">to</span>
                      <input
                        type="number"
                        step={def.step ?? 'any'}
                        min={def.min}
                        max={def.max}
                        value={String(cond.valueTo ?? '')}
                        onChange={(e) =>
                          updateCondition(cond.id, { valueTo: Number(e.target.value) })
                        }
                        placeholder="Max"
                        className="input-field"
                      />
                    </div>
                  ) : def.valueType === 'number' && cond.operator === 'in' ? (
                    <input
                      type="text"
                      value={
                        Array.isArray(cond.value)
                          ? cond.value.join(', ')
                          : String(cond.value ?? '')
                      }
                      onChange={(e) =>
                        updateCondition(cond.id, {
                          value: e.target.value
                            .split(',')
                            .map((s) => Number(s.trim()))
                            .filter((n) => !Number.isNaN(n)),
                        })
                      }
                      placeholder="Comma-separated numbers (e.g. 2026, 2027)"
                      className="input-field"
                    />
                  ) : def.valueType === 'number' ? (
                    <input
                      type="number"
                      step={def.step ?? 'any'}
                      min={def.min}
                      max={def.max}
                      value={String(cond.value ?? '')}
                      onChange={(e) =>
                        updateCondition(cond.id, { value: Number(e.target.value) })
                      }
                      className="input-field"
                    />
                  ) : (
                    <input
                      type="text"
                      value={String(cond.value ?? '')}
                      onChange={(e) =>
                        updateCondition(cond.id, { value: e.target.value })
                      }
                      placeholder={def.placeholder || 'Enter value...'}
                      className="input-field"
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeCondition(cond.id)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-2.5 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/50"
                  aria-label="Remove filter"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => addCondition('degree')}
            className="btn-secondary text-xs"
          >
            <Plus className="h-4 w-4" />
            Add Filter
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="btn-secondary text-xs"
          >
            <XCircle className="h-4 w-4" />
            Clear All Filters
          </button>
        </div>

        <button
          type="button"
          onClick={onApply}
          disabled={loading}
          className="btn-primary text-xs sm:text-sm"
        >
          <Play className="h-4 w-4" />
          {loading ? 'Filtering Database...' : 'Apply Filters'}
        </button>
      </div>
    </section>
  );
}
