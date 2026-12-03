import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, KeyRound, Layers, Link2, Search, Table2, X } from 'lucide-react';
import {
  BHARAT_STORE_NAME,
  BHARAT_STORE_TABLES,
  type RichTableDefinition,
} from '../data/bharatStore';
import type { SqlValue } from '../types/problem';

interface DatabaseTablesModalProps {
  open: boolean;
  onClose: () => void;
}

function formatTableCell(
  val: SqlValue,
  colName: string
): {
  text: string;
  hasWhitespaceNoise?: boolean;
} {
  if (val === null || val === undefined) {
    return { text: 'NULL' };
  }
  if (typeof val === 'number') {
    if (colName.endsWith('_inr')) {
      return {
        text: val.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      };
    }
    return { text: String(val) };
  }
  const str = String(val);
  const hasWhitespaceNoise = str !== str.trim();
  return { text: str, hasWhitespaceNoise };
}

function TableCard({
  table,
  onJumpToTable,
}: {
  table: RichTableDefinition;
  onJumpToTable: (tableName: string) => void;
}) {
  const fkCols = table.columnsMeta.filter((c) => c.foreignKey);
  const isWide = table.columnsMeta.length >= 6;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
      {/* Table Header & Description */}
      <div className="px-4 py-2.5 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-mono-code text-base font-semibold text-[var(--accent-indigo)]">
              {table.name}
            </span>
            <span className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-mono-code text-[var(--accent-cyan)]">
              {table.data.rows.length} rows × {table.data.columns.length} cols
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{table.description}</p>
        </div>

        {/* Foreign Key Jump Chips */}
        {fkCols.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {fkCols.map((col) => (
              <button
                key={col.name}
                type="button"
                onClick={() => onJumpToTable(col.foreignKey!.table)}
                title={`Jump to ${col.foreignKey!.table}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-teal)] text-[11px] font-mono-code text-[var(--text-secondary)] hover:text-[var(--accent-teal)] transition-colors cursor-pointer"
              >
                <Link2 className="w-3 h-3 text-[var(--accent-indigo)]" />
                <span>
                  {col.name} → {col.foreignKey!.table}.{col.foreignKey!.column}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Data Table: sized to fit all columns cleanly without horizontal scroll */}
      <div className="w-full overflow-x-auto">
        <table
          className={`w-full text-left border-collapse font-mono-code ${
            isWide ? 'text-[11px]' : 'text-xs'
          }`}
        >
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
              {table.columnsMeta.map((col) => (
                <th
                  key={col.name}
                  className={`${
                    isWide ? 'px-2 py-2' : 'px-3 py-2.5'
                  } align-top border-r border-[var(--border-subtle)]/50 last:border-r-0`}
                >
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="font-semibold text-[var(--text-primary)]">{col.name}</span>
                    {col.isPrimaryKey && (
                      <span
                        title="Primary Key"
                        className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-[var(--accent-amber-bg)] text-[9.5px] font-semibold text-[var(--accent-amber)] leading-none"
                      >
                        <KeyRound className="w-2.5 h-2.5" />
                        PK
                      </span>
                    )}
                    {col.foreignKey && (
                      <span
                        title={`Foreign Key -> ${col.foreignKey.table}(${col.foreignKey.column})`}
                        className="px-1 py-0.5 rounded bg-[var(--accent-indigo-bg)] text-[9.5px] font-semibold text-[var(--accent-indigo)] leading-none"
                      >
                        FK
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[9.5px] font-normal text-[var(--text-secondary)] leading-tight">
                    {col.sqlType} · {col.nullable ? 'NULL' : 'NOT NULL'}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {table.data.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b border-[var(--border-subtle)]/60 last:border-b-0 hover:bg-[var(--accent-teal-bg)]/50 transition-colors"
              >
                {row.map((cell, cIdx) => {
                  const col = table.columnsMeta[cIdx];
                  const { text, hasWhitespaceNoise } = formatTableCell(cell, col.name);
                  const isNull = cell === null || cell === undefined;
                  const isNum = typeof cell === 'number';

                  const isStatusCol = col.name === 'status';
                  const statusStyle =
                    text === 'Delivered'
                      ? 'border-[var(--accent-teal)]/40 bg-[var(--accent-teal-bg)] text-[var(--accent-teal)]'
                      : text === 'Shipped'
                        ? 'border-[var(--accent-indigo)]/40 bg-[var(--accent-indigo-bg)] text-[var(--accent-indigo)]'
                        : 'border-[var(--accent-rose)]/45 bg-[var(--accent-rose)]/10 text-[var(--accent-rose)]';

                  return (
                    <td
                      key={cIdx}
                      className={`${
                        isWide ? 'px-2 py-1.5' : 'px-3 py-2'
                      } border-r border-[var(--border-subtle)]/35 last:border-r-0 break-words`}
                    >
                      {isNull ? (
                        <span className="inline-block px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[11px] italic text-[var(--text-secondary)]">
                          NULL
                        </span>
                      ) : isStatusCol ? (
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-medium ${statusStyle}`}
                        >
                          {text}
                        </span>
                      ) : hasWhitespaceNoise ? (
                        <span
                          title="Contains leading/trailing whitespace"
                          className="inline-block px-1.5 py-0.5 rounded border border-dashed border-[var(--accent-amber)]/60 bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]"
                        >
                          &apos;{text}&apos;
                        </span>
                      ) : isNum ? (
                        <span
                          className={
                            col.isPrimaryKey || col.foreignKey
                              ? 'text-[var(--accent-indigo)] font-medium'
                              : 'text-[var(--accent-cyan)] font-medium'
                          }
                        >
                          {text}
                        </span>
                      ) : (
                        <span className="text-[var(--text-primary)]">{text}</span>
                      )}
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
}

export function DatabaseTablesModal({ open, onClose }: DatabaseTablesModalProps) {
  const [selectedTable, setSelectedTable] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const totalRows = useMemo(
    () => BHARAT_STORE_TABLES.reduce((sum, t) => sum + t.data.rows.length, 0),
    []
  );

  const filteredTables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BHARAT_STORE_TABLES.filter((t) => {
      if (selectedTable !== 'ALL' && t.name !== selectedTable) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.data.columns.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [selectedTable, searchQuery]);

  const handleJumpToTable = (tableName: string) => {
    setSearchQuery('');
    setSelectedTable(tableName);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[var(--bg-backdrop)] backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-2 sm:inset-3 md:inset-4 z-50 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="p-2 rounded-lg bg-[var(--accent-teal-bg)] text-[var(--accent-teal)]">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                      Database Schema &amp; Tables
                    </h2>
                    <span className="px-2 py-0.5 rounded-md border border-[var(--accent-indigo)]/40 bg-[var(--accent-indigo-bg)] text-xs font-mono-code font-medium text-[var(--accent-indigo)]">
                      {BHARAT_STORE_NAME}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {BHARAT_STORE_TABLES.length} tables · {totalRows} total rows · Monetary columns
                    in INR
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (e.target.value.trim()) setSelectedTable('ALL');
                    }}
                    placeholder="Filter table or column..."
                    className="pl-8 pr-3 py-1.5 w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-teal)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close database tables view"
                  className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body: Sidebar + Tables Canvas */}
            <div className="flex-1 flex min-h-0">
              {/* Left Table Navigation */}
              <aside className="w-44 lg:w-48 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col overflow-y-auto p-2.5 space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedTable('ALL')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${
                    selectedTable === 'ALL'
                      ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-bg)] text-[var(--accent-teal)] font-semibold'
                      : 'border-transparent hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span>All Tables</span>
                  </span>
                  <span className="text-xs font-mono-code opacity-80">
                    {BHARAT_STORE_TABLES.length}
                  </span>
                </button>

                <div className="pt-2 pb-1 px-2 text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                  Tables
                </div>

                {BHARAT_STORE_TABLES.map((t) => {
                  const active = selectedTable === t.name;
                  return (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTable(t.name);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-bg)]'
                          : 'border-transparent hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono-code text-xs font-semibold truncate ${
                            active ? 'text-[var(--accent-teal)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          <Table2 className="w-3.5 h-3.5 shrink-0" />
                          {t.name}
                        </span>
                        <span className="text-[11px] font-mono-code text-[var(--text-secondary)] shrink-0">
                          {t.data.rows.length}r
                        </span>
                      </div>
                    </button>
                  );
                })}

                <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] space-y-1.5 px-1">
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                    Key Relationships
                  </div>
                  <div className="space-y-1 text-[11px] font-mono-code text-[var(--text-secondary)] leading-relaxed">
                    <div>employees.dept_id → departments</div>
                    <div>employees.manager_id → employees</div>
                    <div>orders.customer_id → customers</div>
                    <div>order_items.order_id → orders</div>
                    <div>order_items.product_id → products</div>
                  </div>
                </div>
              </aside>

              {/* Right Tables View */}
              <div className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-4 space-y-4 bg-[var(--bg-canvas)]">
                {filteredTables.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <p className="text-base font-medium text-[var(--text-primary)]">
                        No matching tables or columns
                      </p>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Try clearing the search filter to view all 7 bharat_store tables.
                      </p>
                    </div>
                  </div>
                ) : (
                  filteredTables.map((table) => (
                    <TableCard key={table.name} table={table} onJumpToTable={handleJumpToTable} />
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
