import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import type { Operation } from '@/lib/types';

const operationsCollection = collection(db, 'operations');

// Converte a data do Firestore (timestamp) para um objeto Date do JS.
const fromFirestore = (doc: any): Operation => {
    const data = doc.data();
    return {
        ...data,
        id: doc.id,
        date: data.date.toDate(),
    };
}

export const getOperations = async (): Promise<Operation[]> => {
    const q = query(operationsCollection, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(fromFirestore);
};

export const addOperation = async (operationData: Omit<Operation, 'id'>): Promise<Operation> => {
    const docRef = await addDoc(operationsCollection, operationData);
    return { ...operationData, id: docRef.id };
};

export const updateOperation = async (id: string, operationData: Partial<Omit<Operation, 'id'>>): Promise<void> => {
    const operationDoc = doc(db, 'operations', id);
    await updateDoc(operationDoc, operationData);
};

export const deleteOperation = async (id: string): Promise<void> => {
    const operationDoc = doc(db, 'operations', id);
    await deleteDoc(operationDoc);
};
