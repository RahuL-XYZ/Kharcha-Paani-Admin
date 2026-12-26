import { useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import DetailField from '../../components/DetailField';
import ErrorState from '../../components/ErrorState';
import PageHeading from '../../components/PageHeading';
import RecordLink from '../../components/RecordLink';
import RecordStatus from '../../components/RecordStatus';
import Badge from '../../components/ui/Badge';
import { useRecord } from '../../hooks/useRecord';
import { fetchExpenseById } from './expensesService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function ExpenseDetailsPage() {
  const { expenseId } = useParams();
  const [searchParams] = useSearchParams();
  const householdId = searchParams.get('householdId');
  const fetchExpense = useCallback((id) => fetchExpenseById(householdId, id), [householdId]);
  const record = useRecord(fetchExpense, householdId ? expenseId : null);
  if (!householdId) return (
    <div className="space-y-5"><PageHeading title="Expense details" /><ErrorState title="Household context is missing" message="Open this expense from the transaction ledger or a household's expense tab." /><RecordLink to="/expenses">Return to expenses</RecordLink></div>
  );

  const expense = record.data;
  if (!expense) return <RecordStatus title="Expense details" record={record} />;
  const participants = Array.isArray(expense.participants) ? [...new Set(expense.participants)] : [];

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeading title={expense.title || 'Untitled expense'} description="Expense transaction">
        <Badge>{expense.category || 'Other'}</Badge>
      </PageHeading>
      <section className="panel p-4 sm:p-5" aria-label="Expense details">
        <p className="text-sm font-medium text-muted-foreground">Recorded amount</p>
        <p className="mt-1 wrap-break-word text-[28px] font-[650] tracking-tight tabular-nums">{formatCurrency(expense.amount)}</p>
        <dl className="mt-4 grid gap-5 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="Expense ID"><code>{expense.id}</code></DetailField>
          <DetailField label="Expense date">{formatDate(expense.date || expense.createdAt)}</DetailField>
          <DetailField label="Household"><RecordLink to={'/groups/' + encodeURIComponent(householdId)}>View household</RecordLink></DetailField>
          <DetailField label="Payer ID"><code>{expense.paidBy || '—'}</code></DetailField>
          <DetailField label="Split type" className="capitalize">{expense.splitType || 'Equal'}</DetailField>
        </dl>
      </section>
      <section className="panel p-4 sm:p-5">
        <h2 className="section-title">Notes</h2>
        <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm text-secondary-foreground">{expense.notes || 'No notes recorded.'}</p>
      </section>
      <section className="panel p-4 sm:p-5">
        <h2 className="section-title">Split participants <span className="text-sm text-muted-foreground">({participants.length})</span></h2>
        {participants.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {participants.map((uid) => (
              <li key={uid} className="min-w-0">
                <RecordLink to={'/users/' + encodeURIComponent(uid)} className="min-h-9 max-w-full rounded-lg bg-muted px-2.5 font-mono text-xs wrap-break-word">{uid}</RecordLink>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-muted-foreground">No participants recorded.</p>}
      </section>
    </div>
  );
}
