import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDocs,
  getDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { STARTER_PERSONA } from "../config";

/* =========================================================
   데이터 구조
   users/{uid}/personas/{personaId}
   users/{uid}/conversations/{convId}
   users/{uid}/conversations/{convId}/messages/{msgId}
========================================================= */

// ---------- 페르소나 ----------
export async function fetchPersonas(uid) {
  const ref = collection(db, "users", uid, "personas");
  const snap = await getDocs(query(ref, orderBy("createdAt", "asc")));
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  // 페르소나가 하나도 없으면 기본 페르소나를 만들어 줍니다.
  if (list.length === 0) {
    const created = await createPersona(uid, STARTER_PERSONA);
    return [created];
  }
  return list;
}

export async function createPersona(uid, data) {
  const ref = collection(db, "users", uid, "personas");
  const docRef = await addDoc(ref, {
    name: data.name || "새 페르소나",
    systemPrompt: data.systemPrompt || "",
    referenceDocs: data.referenceDocs || "",
    voiceEnabled: !!data.voiceEnabled,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...data };
}

export async function updatePersona(uid, personaId, data) {
  const ref = doc(db, "users", uid, "personas", personaId);
  await updateDoc(ref, {
    name: data.name,
    systemPrompt: data.systemPrompt,
    referenceDocs: data.referenceDocs,
    voiceEnabled: !!data.voiceEnabled,
  });
}

export async function deletePersona(uid, personaId) {
  await deleteDoc(doc(db, "users", uid, "personas", personaId));
}

// ---------- 대화 ----------
export async function fetchConversations(uid) {
  const ref = collection(db, "users", uid, "conversations");
  const snap = await getDocs(query(ref, orderBy("updatedAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createConversation(uid, { title, persona }) {
  const ref = collection(db, "users", uid, "conversations");
  const docRef = await addDoc(ref, {
    title: title || "새 대화",
    personaId: persona?.id || null,
    personaName: persona?.name || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function renameConversation(uid, convId, title) {
  await updateDoc(doc(db, "users", uid, "conversations", convId), { title });
}

export async function touchConversation(uid, convId) {
  await updateDoc(doc(db, "users", uid, "conversations", convId), {
    updatedAt: serverTimestamp(),
  });
}

export async function deleteConversation(uid, convId) {
  // 메시지 서브컬렉션 먼저 삭제
  const msgRef = collection(
    db,
    "users",
    uid,
    "conversations",
    convId,
    "messages"
  );
  const snap = await getDocs(msgRef);
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  await deleteDoc(doc(db, "users", uid, "conversations", convId));
}

// ---------- 메시지 ----------
export async function fetchMessages(uid, convId) {
  const ref = collection(
    db,
    "users",
    uid,
    "conversations",
    convId,
    "messages"
  );
  const snap = await getDocs(query(ref, orderBy("createdAt", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addMessage(uid, convId, { role, content }) {
  const ref = collection(
    db,
    "users",
    uid,
    "conversations",
    convId,
    "messages"
  );
  await addDoc(ref, { role, content, createdAt: serverTimestamp() });
}
