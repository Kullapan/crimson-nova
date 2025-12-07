import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, where, deleteDoc, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase only if config is present
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const saveResult = async (data: any) => {
    try {
        if (!firebaseConfig.apiKey) {
            console.warn("Firebase config missing, cannot save.");
            return null;
        }
        // Check if user already exists
        const safeName = data.name.trim();
        const q = query(collection(db, "results"), where("name", "==", safeName));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            // Overwrite existing
            const docId = querySnapshot.docs[0].id;
            await setDoc(doc(db, "results", docId), {
                ...data,
                timestamp: new Date()
            });
            console.log("Document updated with ID: ", docId);
            return docId;
        } else {
            // Create new
            const docRef = await addDoc(collection(db, "results"), {
                ...data,
                timestamp: new Date()
            });
            console.log("Document written with ID: ", docRef.id);
            return docRef.id;
        }
    } catch (e) {
        console.error("Error adding/updating document: ", e);
        return null;
    }
};

export const clearAllResults = async () => {
    try {
        if (!firebaseConfig.apiKey) return false;
        const querySnapshot = await getDocs(collection(db, "results"));
        const deletePromises = querySnapshot.docs.map(d => deleteDoc(doc(db, "results", d.id)));
        await Promise.all(deletePromises);
        return true;
    } catch (e) {
        console.error("Error clearing documents: ", e);
        return false;
    }
};

export const getTeamStats = async () => {
    try {
        if (!firebaseConfig.apiKey) {
            console.warn("Firebase config missing, returning mock stats");
            return [
                { name: 'Eagle', value: 12, color: '#f87171' },
                { name: 'Peacock', value: 19, color: '#fbbf24' },
                { name: 'Dove', value: 8, color: '#4ade80' },
                { name: 'Owl', value: 5, color: '#60a5fa' },
            ];
        }
        const querySnapshot = await getDocs(collection(db, "results"));
        const stats = { Eagle: 0, Peacock: 0, Dove: 0, Owl: 0 };
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const primary = data.primary as keyof typeof stats;
            if (primary && stats[primary] !== undefined) {
                stats[primary]++;
            }
        });

        const colors = {
            Eagle: '#f87171',
            Peacock: '#fbbf24',
            Dove: '#4ade80',
            Owl: '#60a5fa'
        };

        return Object.entries(stats).map(([name, value]) => ({
            name,
            value,
            color: colors[name as keyof typeof colors]
        }));
    } catch (e) {
        console.error("Error getting documents: ", e);
        return [];
    }
};

export const getAllResults = async () => {
    try {
        if (!firebaseConfig.apiKey) {
            return [];
        }
        const querySnapshot = await getDocs(collection(db, "results"));
        const results: any[] = [];
        querySnapshot.forEach((doc) => {
            results.push({ id: doc.id, ...doc.data() });
        });
        // Sort by timestamp descending if available
        return results.sort((a, b) => {
            const dateA = a.timestamp?.toDate ? a.timestamp.toDate() : new Date(0);
            const dateB = b.timestamp?.toDate ? b.timestamp.toDate() : new Date(0);
            return dateB - dateA;
        });
    } catch (e) {
        console.error("Error getting all results: ", e);
        return [];
    }
};
