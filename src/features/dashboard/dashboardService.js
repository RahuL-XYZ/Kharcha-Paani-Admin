import { collection, collectionGroup, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firestore';
import { getUsersCount } from '../users/usersService';
import { getGroupsCount } from '../groups/groupsService';
import { getExpensesCount } from '../expenses/expensesService';

let inFlight;

function snapshotRecords(snapshot) {
  return snapshot.docs.map((record) => ({ ...record.data(), id: record.id }));
}

async function fetchExpenseSample() {
  const expenses = collectionGroup(db, 'expenses');
  let ordered = true;
  let snapshot;
  try {
    snapshot = await getDocs(query(expenses, orderBy('createdAt', 'desc'), limit(25)));
  } catch (error) {
    if (error.code !== 'failed-precondition') throw error;
    ordered = false;
    snapshot = await getDocs(query(expenses, limit(50)));
  }
  return {
    ordered,
    records: snapshot.docs.map((record) => ({
      ...record.data(),
      id: record.id,
      householdId: record.ref.parent.parent?.id,
    })),
  };
}

async function readDashboard() {
  const recent = async (name) => snapshotRecords(await getDocs(query(collection(db, name), orderBy('createdAt', 'desc'), limit(5))));
  const entries = [
    ['usersCount', getUsersCount()],
    ['groupsCount', getGroupsCount()],
    ['expensesCount', getExpensesCount()],
    ['sample', fetchExpenseSample()],
    ['recentUsers', recent('users')],
    ['recentGroups', recent('households')],
  ];
  const results = await Promise.allSettled(entries.map(([, request]) => request));
  return {
    ...Object.fromEntries(results.map((result, index) => [
      entries[index][0], result.status === 'fulfilled' ? result.value : null,
    ])),
    fetchedAt: results.some((result) => result.status === 'fulfilled') ? new Date() : null,
  };
}

export function fetchDashboardSummary() {
  inFlight ??= readDashboard().finally(() => { inFlight = undefined; });
  return inFlight;
}
