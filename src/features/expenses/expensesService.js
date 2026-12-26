import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  getCountFromServer,
} from 'firebase/firestore';
import { db } from '../../lib/firestore';
import { fetchGroupById } from '../groups/groupsService';
import { timestampValue } from '../../utils/formatters';

/**
 * Fetch all expenses across all households using collectionGroup('expenses').
 */
export async function fetchAllExpenses({ pageSize = 20, cursor = null } = {}) {
  try {
    let snapshot;
    let limited = false;
    try {
      let q = query(
        collectionGroup(db, 'expenses'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );

      if (cursor) {
        q = query(
          collectionGroup(db, 'expenses'),
          orderBy('createdAt', 'desc'),
          startAfter(cursor),
          limit(pageSize)
        );
      }
      snapshot = await getDocs(q);
    } catch (indexError) {
      if (indexError.code !== 'failed-precondition') throw indexError;
      limited = true;
      console.warn('collectionGroup orderBy index pending, falling back to direct query:', indexError.message);
      // Fallback: fetch without server-side ordering so it works immediately without manual index
      const simpleQ = query(collectionGroup(db, 'expenses'), limit(50));
      snapshot = await getDocs(simpleQ);
    }

    const householdCache = new Map();
    const expenses = await Promise.all(snapshot.docs.map(async (record) => {
      const householdId = record.ref.parent.parent?.id ?? null;
      if (householdId && !householdCache.has(householdId)) {
        householdCache.set(householdId, fetchGroupById(householdId).catch(() => null));
      }
      const group = await householdCache.get(householdId);
      return { ...record.data(), id: record.id, householdId, groupName: group?.name || householdId || 'Unknown household', _rawDoc: record };
    }));
    expenses.sort((a, b) => timestampValue(b.createdAt || b.date) - timestampValue(a.createdAt || a.date));

    return {
      expenses,
      lastVisible: limited ? null : snapshot.docs.at(-1) ?? null,
      hasMore: !limited && snapshot.docs.length === pageSize,
      limited,
    };
  } catch (error) {
    console.error('Error fetching expenses with collectionGroup:', error);
    throw error;
  }
}

/**
 * Get total expense count using collectionGroup aggregation.
 */
export async function getExpensesCount() {
  try {
    const coll = collectionGroup(db, 'expenses');
    const snapshot = await getCountFromServer(coll);
    return snapshot.data().count;
  } catch (error) {
    console.warn('Count aggregation failed, falling back:', error.message);
    const snapshot = await getDocs(collectionGroup(db, 'expenses'));
    return snapshot.size;
  }
}

/**
 * Fetch a specific expense document by householdId and expenseId.
 */
export async function fetchExpenseById(householdId, expenseId) {
  try {
    const docRef = doc(db, 'households', householdId, 'expenses', expenseId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      householdId,
      ...docSnap.data(),
    };
  } catch (error) {
    console.error(`Error fetching expense ${expenseId}:`, error);
    throw error;
  }
}
