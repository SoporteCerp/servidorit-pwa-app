import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { auth } from './firebase';
import { setDocument, getDocument } from './firestoreService';

const ADMIN_EMAIL = 'servidorit.admin@gmail.com';

export const registerUser = async (email, password, name) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName: name });
  const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'tec';
  try {
    await setDocument('users', userCredential.user.uid, {
      uid: userCredential.user.uid,
      email: email || '',
      name,
      role
    });
  } catch (e) { console.warn('No se pudo crear el perfil', e); }
  return userCredential.user;
};

export const loginUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const logoutUser = async () => {
  await signOut(auth);
};

export const getUserRole = async (uid) => {
  try {
    const doc = await getDocument('users', uid);
    if (doc?.role) return doc.role;
    if (auth.currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return 'admin';
    return 'admin';
  } catch {
    return 'admin';
  }
};