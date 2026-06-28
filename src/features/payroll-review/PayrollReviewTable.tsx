import { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnOrderState,
  type ColumnSizingState,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown, GripVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatMoney, type EmployeeLine, type EmployeeResult, type PayRunResult } from '@/payroll';

type PayrollReviewTableProps = {
  result: PayRunResult;
  updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void;
  addEmployee?: () => void;
  compact?: boolean;
  canEditPayroll?: boolean;
};

const PROVINCES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'];
const DEFAULT_COLUMN_ORDER = ['employeeNumber', 'name', 'workerType', 'province', 'salary', 'contractorFee', 'contractHoursPerWeek', 'hourlyRate', 'regularHours', 'overtimeHours', 'groupInsurance', 'otherDeductions', 'grossPay', 'cpp', 'ei', 'federalTax', 'provincialTax', 'netPay', 'rspContribution', 'vacationAccrued', 'employerCost'];
const TOTAL_COLUMNS = new Set(['contractorFee', 'groupInsurance', 'grossPay', 'cpp', 'ei', 'federalTax', 'provincialTax', 'netPay', 'rspContribution', 'vacationAccrued', 'employerCost']);

export function PayrollReviewTable({ result, updateEmployee, addEmployee, compact = false, canEditPayroll = true }: PayrollReviewTableProps) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'detail' | 'summary'>('detail');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(DEFAULT_COLUMN_ORDER);
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);
  const normalized = query.trim().toLowerCase();
  const rows = useMemo(() => normalized ? result.rows.filter((row) => searchableRow(row).includes(normalized)) : result.rows, [normalized, result.rows]);
  const searched = Boolean(normalized);
  const totals = useMemo(() => Object.fromEntries([...TOTAL_COLUMNS].map((key) => [key, sumVisible(rows, key as keyof EmployeeResult)])), [rows]);

  const columns = useMemo<ColumnDef<EmployeeResult>[]>(() => [
    textColumn('employeeNumber', '#', 92),
    textColumn('name', 'Employee', 180),
    workerTypeColumn(updateEmployee, canEditPayroll),
    {
      id: 'province',
      accessorKey: 'province',
      header: 'Province',
      size: 116,
      cell: ({ row }) => (
        <select className="cell-input text-cell" value={row.original.province} onChange={(event) => updateEmployee(row.original.id, { province: event.target.value })} disabled={!canEditPayroll}>
          {PROVINCES.map((province) => <option key={province}>{province}</option>)}
        </select>
      ),
    },
    moneyEditColumn('salary', 'Salary', updateEmployee, canEditPayroll, undefined, (row) => row.workerType === 'contractor'),
    moneyEditColumn('contractorFee', 'Contractor Fee', updateEmployee, canEditPayroll, (row) => row.contractorFee ?? 0, (row) => row.workerType !== 'contractor'),
    moneyEditColumn('contractHoursPerWeek', 'Contract Hrs/Wk', updateEmployee, canEditPayroll, (row) => row.contractHoursPerWeek ?? 40, (row) => row.workerType === 'contractor'),
    moneyEditColumn('hourlyRate', 'Hourly', updateEmployee, canEditPayroll, (row) => row.hourlyRate, (row) => row.salary > 0),
    moneyEditColumn('regularHours', 'Reg', updateEmployee, canEditPayroll),
    moneyEditColumn('overtimeHours', 'OT', updateEmployee, canEditPayroll, undefined, (row) => row.workerType === 'contractor'),
    moneyEditColumn('groupInsurance', 'Group Ins', updateEmployee, canEditPayroll, undefined, (row) => row.workerType === 'contractor'),
    moneyEditColumn('otherDeductions', 'Other', updateEmployee, canEditPayroll, undefined, (row) => row.workerType === 'contractor'),
    moneyColumn('grossPay', 'Gross Pay'),
    moneyColumn('cpp', 'CPP'),
    moneyColumn('ei', 'EI'),
    moneyColumn('federalTax', 'Federal Tax'),
    moneyColumn('provincialTax', 'Provincial Tax'),
    moneyColumn('netPay', 'Net Pay', 'money'),
    moneyEditColumn('rspContribution', 'RSP', updateEmployee, canEditPayroll, (row) => row.rspContribution, (row) => row.workerType === 'contractor'),
    moneyColumn('vacationAccrued', 'Vacation'),
    moneyColumn('employerCost', 'Employer Cost'),
  ], [canEditPayroll, updateEmployee]);

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, columnSizing, columnOrder },
    columnResizeMode: 'onChange',
    onSortingChange: setSorting,
    onColumnSizingChange: setColumnSizing,
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function moveColumn(targetColumn: string) {
    if (!draggedColumn || draggedColumn === targetColumn) return;
    setColumnOrder((current) => {
      const next = [...current];
      const from = next.indexOf(draggedColumn);
      const to = next.indexOf(targetColumn);
      if (from < 0 || to < 0) return current;
      next.splice(from, 1);
      next.splice(to, 0, draggedColumn);
      return next;
    });
    setDraggedColumn(null);
  }

  return (
    <section className="panel review-panel">
      <div className="panel-title"><h2>Live Calculation Review</h2><Badge variant="secondary">Calculated locally</Badge></div>
      <div className="toolbar">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, amount, CPP, EI, net..." />
        <Button variant="outline" onClick={() => setQuery('')}>Filter</Button>
        <Button variant={mode === 'summary' ? 'default' : 'outline'} onClick={() => setMode('summary')}>Summary</Button>
        <Button variant={mode === 'detail' ? 'default' : 'outline'} onClick={() => setMode('detail')}>Detail</Button>
        {addEmployee && canEditPayroll && <Button variant="outline" onClick={addEmployee}>Add Employee</Button>}
      </div>
      {searched && <p className="search-note">Showing {rows.length} match(es). Searches employee names and visible payroll values.</p>}
      <div className="table-wrap payroll-review-table">
        <p className="sr-only">Column sorting is keyboard accessible. Column drag reorder and resizing are pointer enhancements.</p>
        <Table style={{ width: table.getCenterTotalSize() }}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    draggable
                    onDragStart={() => setDraggedColumn(header.column.id)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => moveColumn(header.column.id)}
                    style={{ width: header.getSize() }}
                    title="Drag with a pointer to reorder this column. Use the button to sort."
                  >
                    <div className="column-header">
                      <GripVertical aria-hidden="true" focusable="false" />
                      <Button variant="ghost" size="sm" onClick={header.column.getToggleSortingHandler()}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === 'asc' ? <ArrowUp data-icon="inline-end" /> : header.column.getIsSorted() === 'desc' ? <ArrowDown data-icon="inline-end" /> : <ChevronsUpDown data-icon="inline-end" />}
                      </Button>
                      <span className="column-resizer" aria-hidden="true" onMouseDown={header.getResizeHandler()} onTouchStart={header.getResizeHandler()} />
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {mode === 'detail' && table.getRowModel().rows.map((row) => (
              <TableRow className={searched ? 'search-hit' : ''} key={row.id}>
                {row.getVisibleCells().map((cell) => <TableCell className={cell.column.id === 'netPay' ? 'money' : undefined} key={cell.id} style={{ width: cell.column.getSize() }}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="total">
              {table.getVisibleLeafColumns().map((column, index) => <TableCell className={column.id === 'netPay' ? 'money' : undefined} key={column.id}>{index === 0 ? (mode === 'summary' && searched ? 'Filtered Totals' : 'Totals') : TOTAL_COLUMNS.has(column.id) ? formatMoney(Number(totals[column.id] ?? 0)) : ''}</TableCell>)}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      {!compact && result.warnings.map((warning) => <p className="warning" key={warning}>{warning}</p>)}
    </section>
  );
}

function textColumn(key: keyof EmployeeResult, label: string, size: number): ColumnDef<EmployeeResult> {
  return { id: String(key), accessorKey: String(key), header: label, size, cell: ({ getValue }) => String(getValue() ?? '') };
}

function moneyColumn(key: keyof EmployeeResult, label: string, className?: string): ColumnDef<EmployeeResult> {
  return { id: String(key), accessorKey: String(key), header: label, size: 128, cell: ({ getValue }) => <span className={className}>{formatMoney(Number(getValue() ?? 0))}</span> };
}

function moneyEditColumn(key: keyof EmployeeLine, label: string, updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void, canEditPayroll: boolean, value?: (row: EmployeeResult) => number | undefined, disabled?: (row: EmployeeResult) => boolean): ColumnDef<EmployeeResult> {
  return {
    id: String(key),
    accessorFn: (row) => Number(value?.(row) ?? row[key] ?? 0),
    header: label,
    size: 122,
    cell: ({ row, getValue }) => <Input className="cell-input" type="number" step="0.01" value={Number(getValue() ?? 0)} onChange={(event) => updateEmployee(row.original.id, { [key]: Number(event.target.value) } as Partial<EmployeeLine>)} disabled={!canEditPayroll || Boolean(disabled?.(row.original))} />,
  };
}

function workerTypeColumn(updateEmployee: (id: string, patch: Partial<EmployeeLine>) => void, canEditPayroll: boolean): ColumnDef<EmployeeResult> {
  return {
    id: 'workerType',
    accessorFn: (row) => row.workerType ?? 'employee',
    header: 'Type',
    size: 138,
    cell: ({ row, getValue }) => <select className="cell-input text-cell" value={String(getValue())} onChange={(event) => updateEmployee(row.original.id, event.target.value === 'contractor' ? { workerType: 'contractor', salary: 0, overtimeHours: 0, vacationPaid: 0, rspContribution: 0, extraTax: 0, otherDeductions: 0, groupInsurance: 0, cppExempt: true, eiExempt: true } : { workerType: 'employee', contractorFee: 0, cppExempt: false, eiExempt: false })} disabled={!canEditPayroll}><option value="employee">Employee</option><option value="contractor">Contractor</option></select>,
  };
}

function searchableRow(row: EmployeeResult) {
  return [row.employeeNumber, row.name, row.workerType ?? 'employee', row.province, row.salary, row.contractorFee, row.hourlyRate, row.regularHours, row.overtimeHours, row.groupInsurance, row.otherDeductions, row.grossPay, row.cpp, row.ei, row.federalTax, row.provincialTax, row.netPay, row.rspContribution, row.vacationAccrued, row.employerCost].join(' ').toLowerCase();
}

function sumVisible(rows: EmployeeResult[], key: keyof EmployeeResult) {
  return Math.round(rows.reduce((sum, row) => sum + Number(row[key] ?? 0), 0) * 100) / 100;
}
