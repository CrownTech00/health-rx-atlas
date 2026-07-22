import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Medication, Dose, UserProfile, DoseStatus, Disease, Symptom, HealthArticle, NotificationSettings, PrivacySettings } from '@/types';
import { MOCK_USER, MOCK_MEDICATIONS, MOCK_DOSES, MOCK_DISEASES, MOCK_SYMPTOMS, MOCK_ARTICLES } from '@/lib/mock-data';
import { addMinutes, formatISO } from 'date-fns';

interface AppContextType {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  medications: Medication[];
  addMedication: (med: Omit<Medication, 'id' | 'color'>) => void;
  deleteMedication: (id: string) => void;
  updateMedication: (med: Medication) => void;
  doses: Dose[];
  updateDoseStatus: (doseId: string, status: DoseStatus) => void;
  snoozeDose: (doseId: string) => void;
  adherenceRate: number;
  diseases: Disease[];
  symptoms: Symptom[];
  healthArticles: HealthArticle[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      const savedUser = JSON.parse(saved);
      // Ensure new settings are merged from mock if they don't exist
      return {
        ...MOCK_USER, ...savedUser,
        notificationSettings: { ...MOCK_USER.notificationSettings, ...savedUser.notificationSettings },
        privacySettings: { ...MOCK_USER.privacySettings, ...savedUser.privacySettings },
      };
    }
    return MOCK_USER;
  });

  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('medications');
    return saved ? JSON.parse(saved) : MOCK_MEDICATIONS;
  });

  const [doses, setDoses] = useState<Dose[]>(() => {
    const saved = localStorage.getItem('doses');
    return saved ? JSON.parse(saved) : MOCK_DOSES;
  });

  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('medications', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem('doses', JSON.stringify(doses));
  }, [doses]);

  const addMedication = (med: Omit<Medication, 'id' | 'color'>) => {
    const newMed: Medication = {
      ...med,
      id: `med-${Date.now()}`,
      color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
    };
    setMedications(prev => [...prev, newMed]);
  };

  const deleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
    setDoses(prev => prev.filter(d => d.medicationId !== id));
  };

  const updateMedication = (med: Medication) => {
    setMedications(prev => prev.map(m => (m.id === med.id ? med : m)));
  };

  const updateDoseStatus = (doseId: string, status: DoseStatus) => {
    setDoses(prev =>
      prev.map(d =>
        d.id === doseId
          ? { ...d, status, actualTime: status === 'taken' ? formatISO(new Date()) : undefined }
          : d
      )
    );
  };

  const snoozeDose = (doseId: string) => {
    setDoses(prev =>
      prev.map(d => {
        if (d.id === doseId) {
          const duration = user?.snoozeDuration || 15;
          return {
            ...d,
            status: 'snoozed',
            scheduledTime: formatISO(addMinutes(new Date(), duration)),
          };
        }
        return d;
      })
    );
  };

  const adherenceRate = useMemo(() => {
    const relevant = doses.filter(d => new Date(d.scheduledTime) < new Date() && !['pending', 'snoozed'].includes(d.status));
    if (relevant.length === 0) return 100;
    const taken = relevant.filter(d => d.status === 'taken').length;
    return Math.round((taken / relevant.length) * 100);
  }, [doses]);

  return (
    <AppContext.Provider
      value={{
        user, setUser, medications, addMedication, deleteMedication, updateMedication,
        doses, updateDoseStatus, snoozeDose, adherenceRate,
        diseases: MOCK_DISEASES, symptoms: MOCK_SYMPTOMS, healthArticles: MOCK_ARTICLES,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error('useApp must be used within an AppProvider');
  return context;
}
