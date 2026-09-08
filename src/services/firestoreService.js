import { 
  collection, addDoc, setDoc, updateDoc, deleteDoc, doc, 
  getDocs, getDoc, query, where, orderBy, limit, serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebase';

export const addDocument = async (collectionName, data) => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return docRef.id;
};

export const getDocument = async (collectionName, docId) => {
  const snap = await getDoc(doc(db, collectionName, docId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const setDocument = async (collectionName, docId, data) => {
  await setDoc(doc(db, collectionName, docId), {
    ...data,
    updatedAt: serverTimestamp()
  }, { merge: true });
  return docId;
};

export const updateDocument = async (collectionName, docId, data) => {
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
};

export const deleteDocument = async (collectionName, docId) => {
  await deleteDoc(doc(db, collectionName, docId));
};

export const getDocuments = async (collectionName, filters = [], orderByField = 'createdAt', orderDir = 'desc', limitCount = 100) => {
  let q = collection(db, collectionName);
  filters.forEach(f => {
    q = query(q, where(f.field, f.operator, f.value));
  });
  q = query(q, orderBy(orderByField, orderDir), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
};
