import { getDocument, setDocument } from './firestoreService';

const SETTING_ID = 'store';

export const DEFAULT_STORE = {
  name: 'SoporteCerp',
  whatsapp: '50767238540',
  phone: '6000-0000',
  tagline: 'Reparacion de PC y laptops',
  address: '',
  hours: 'Lun a Sab 9am - 6pm'
};

const normalizeWhatsapp = (v) => {
  const digits = (v || '').replace(/\D/g, '');
  return digits.replace(/^0/, '');
};

export const getStoreSettings = async () => {
  try {
    const doc = await getDocument('settings', SETTING_ID);
    return { ...DEFAULT_STORE, ...(doc || {}) };
  } catch {
    return { ...DEFAULT_STORE };
  }
};

export const saveStoreSettings = async (data) => {
  const whatsapp = normalizeWhatsapp(data.whatsapp);
  await setDocument('settings', SETTING_ID, { ...DEFAULT_STORE, ...data, whatsapp });
  return { ...DEFAULT_STORE, ...data, whatsapp };
};

export const formatWhatsapp = (v) => {
  const d = (v || '').replace(/\D/g, '');
  if (d.length < 10) return d;
  return '+' + d.slice(0, d.length - 8) + ' ' + d.slice(-8, -4) + '-' + d.slice(-4);
};