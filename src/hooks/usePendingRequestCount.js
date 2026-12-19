import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

// Bilangan permintaan chat masuk yang belum dijawab. Tanpa notifikasi push,
// ini cara penerima tahu ada permintaan baru (badge pada tab Profil).
export function usePendingRequestCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user?.uid) {
      setCount(0);
      return;
    }
    const q = query(
      collection(db, 'chatRequests'),
      where('toUid', '==', user.uid),
      where('status', '==', 'pending')
    );
    return onSnapshot(
      q,
      (s) => setCount(s.size),
      () => setCount(0)
    );
  }, [user?.uid]);

  return count;
}