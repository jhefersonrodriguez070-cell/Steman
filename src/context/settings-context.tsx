"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { initialTechnicians } from '@/lib/data';

interface SettingsContextType {
  technicians: string[];
  setTechnicians: React.Dispatch<React.SetStateAction<string[]>>;
  dailyGoal: number;
  setDailyGoal: React.Dispatch<React.SetStateAction<number>>;
}

export const SettingsContext = createContext<SettingsContextType>({
  technicians: [],
  setTechnicians: () => {},
  dailyGoal: 1000,
  setDailyGoal: () => {},
});

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [technicians, setTechnicians] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState<number>(1000);

  useEffect(() => {
    try {
      const savedTechnicians = localStorage.getItem('technicians');
      if (savedTechnicians) {
        setTechnicians(JSON.parse(savedTechnicians));
      } else {
        setTechnicians(initialTechnicians);
      }
      
      const savedDailyGoal = localStorage.getItem('dailyGoal');
      if (savedDailyGoal) {
        setDailyGoal(JSON.parse(savedDailyGoal));
      }

    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
      setTechnicians(initialTechnicians);
      setDailyGoal(1000);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('technicians', JSON.stringify(technicians));
      localStorage.setItem('dailyGoal', JSON.stringify(dailyGoal));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  }, [technicians, dailyGoal]);

  return (
    <SettingsContext.Provider value={{ technicians, setTechnicians, dailyGoal, setDailyGoal }}>
      {children}
    </SettingsContext.Provider>
  );
};
