import { doc, setDoc, getDoc, collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export const saveUserProfile = async (uid: string, profile: any) => {
  await setDoc(doc(db, "users", uid), { ...profile, updatedAt: new Date() });
};

export const saveMealPlan = async (uid: string, plan: any) => {
  const col = collection(db, "users", uid, "plans");
  const docRef = await addDoc(col, { ...plan, createdAt: new Date() });
  return docRef.id;
};

export const getMealPlans = async (uid: string) => {
  const col = collection(db, "users", uid, "plans");
  const snap = await getDocs(col);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const addMetric = async (uid: string, metric: any) => {
  const col = collection(db, "users", uid, "metrics");
  await addDoc(col, { ...metric, createdAt: new Date() });
};
