
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { initialTechnicians } from '@/lib/data';

export type PaymentCommitment = {
  id: string;
  name: string;
  amount: number;
}

export type Expense = {
  id: string;
  name: string;
  amount: number;
  date: string;
}

interface SettingsContextType {
  technicians: string[];
  setTechnicians: React.Dispatch<React.SetStateAction<string[]>>;
  dailyGoal: number;
  setDailyGoal: React.Dispatch<React.SetStateAction<number>>;
  commitments: PaymentCommitment[];
  addCommitment: (commitment: PaymentCommitment) => void;
  removeCommitment: (id: string) => void;
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
}

export const SettingsContext = createContext<SettingsContextType>({
  technicians: [],
  setTechnicians: () => {},
  dailyGoal: 1000,
  setDailyGoal: () => {},
  commitments: [],
  addCommitment: () => {},
  removeCommitment: () => {},
  expenses: [],
  addExpense: () => {},
});

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [technicians, setTechnicians] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState<number>(1000);
  const [commitments, setCommitments] = useState<PaymentCommitment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    try {
      const savedTechnicians = localStorage.getItem('technicians');
      if (savedTechnicians) setTechnicians(JSON.parse(savedTechnicians));
      else setTechnicians(initialTechnicians);
      
      const savedDailyGoal = localStorage.getItem('dailyGoal');
      if (savedDailyGoal) setDailyGoal(JSON.parse(savedDailyGoal));

      const savedCommitments = localStorage.getItem('commitments');
      if (savedCommitments) setCommitments(JSON.parse(savedCommitments));

      const savedExpenses = localStorage.getItem('expenses');
      if (savedExpenses) setExpenses(JSON.parse(savedExpenses));

    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
      setTechnicians(initialTechnicians);
      setDailyGoal(1000);
      setCommitments([]);
      setExpenses([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('technicians', JSON.stringify(technicians));
      localStorage.setItem('dailyGoal', JSON.stringify(dailyGoal));
      localStorage.setItem('commitments', JSON.stringify(commitments));
      localStorage.setItem('expenses', JSON.stringify(expenses));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  }, [technicians, dailyGoal, commitments, expenses]);

  const addCommitment = (commitment: PaymentCommitment) => {
    setCommitments(prev => [...prev, commitment]);
  }

  const removeCommitment = (id: string) => {
    setCommitments(prev => prev.filter(c => c.id !== id));
  }

  const addExpense = (expense: Expense) => {
    setExpenses(prev => [...prev, expense]);
  }

  return (
    <SettingsContext.Provider value={{ 
        technicians, setTechnicians, 
        dailyGoal, setDailyGoal,
        commitments, addCommitment, removeCommitment,
        expenses, addExpense
    }}>
      {children}
    </SettingsContext.Provider>
  );
};
