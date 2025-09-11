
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

export type Sale = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  total: number;
  date: string;
}

interface SettingsContextType {
  technicians: string[];
  setTechnicians: React.Dispatch<React.SetStateAction<string[]>>;
  dailyGoal: number;
  setDailyGoal: React.Dispatch<React.SetStateAction<number>>;
  workflowProcessLimit: number;
  setWorkflowProcessLimit: React.Dispatch<React.SetStateAction<number>>;
  commitments: PaymentCommitment[];
  addCommitment: (commitment: PaymentCommitment) => void;
  removeCommitment: (id: string) => void;
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  sales: Sale[];
  addSale: (sale: Sale) => void;
}

export const SettingsContext = createContext<SettingsContextType>({
  technicians: [],
  setTechnicians: () => {},
  dailyGoal: 1000,
  setDailyGoal: () => {},
  workflowProcessLimit: 3,
  setWorkflowProcessLimit: () => {},
  commitments: [],
  addCommitment: () => {},
  removeCommitment: () => {},
  expenses: [],
  addExpense: () => {},
  sales: [],
  addSale: () => {},
});

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [technicians, setTechnicians] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState<number>(1000);
  const [workflowProcessLimit, setWorkflowProcessLimit] = useState<number>(3);
  const [commitments, setCommitments] = useState<PaymentCommitment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    try {
      const savedTechnicians = localStorage.getItem('technicians');
      if (savedTechnicians) setTechnicians(JSON.parse(savedTechnicians));
      else setTechnicians(initialTechnicians);
      
      const savedDailyGoal = localStorage.getItem('dailyGoal');
      if (savedDailyGoal) setDailyGoal(JSON.parse(savedDailyGoal));

      const savedWorkflowLimit = localStorage.getItem('workflowProcessLimit');
      if (savedWorkflowLimit) setWorkflowProcessLimit(JSON.parse(savedWorkflowLimit));

      const savedCommitments = localStorage.getItem('commitments');
      if (savedCommitments) setCommitments(JSON.parse(savedCommitments));

      const savedExpenses = localStorage.getItem('expenses');
      if (savedExpenses) setExpenses(JSON.parse(savedExpenses));

      const savedSales = localStorage.getItem('sales');
      if (savedSales) setSales(JSON.parse(savedSales));

    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
      setTechnicians(initialTechnicians);
      setDailyGoal(1000);
      setWorkflowProcessLimit(3);
      setCommitments([]);
      setExpenses([]);
      setSales([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('technicians', JSON.stringify(technicians));
      localStorage.setItem('dailyGoal', JSON.stringify(dailyGoal));
      localStorage.setItem('workflowProcessLimit', JSON.stringify(workflowProcessLimit));
      localStorage.setItem('commitments', JSON.stringify(commitments));
      localStorage.setItem('expenses', JSON.stringify(expenses));
      localStorage.setItem('sales', JSON.stringify(sales));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  }, [technicians, dailyGoal, workflowProcessLimit, commitments, expenses, sales]);

  const addCommitment = (commitment: PaymentCommitment) => {
    setCommitments(prev => [...prev, commitment]);
  }

  const removeCommitment = (id: string) => {
    setCommitments(prev => prev.filter(c => c.id !== id));
  }

  const addExpense = (expense: Expense) => {
    setExpenses(prev => [...prev, expense]);
  }

  const addSale = (sale: Sale) => {
    setSales(prev => [...prev, sale]);
  }

  return (
    <SettingsContext.Provider value={{ 
        technicians, setTechnicians, 
        dailyGoal, setDailyGoal,
        workflowProcessLimit, setWorkflowProcessLimit,
        commitments, addCommitment, removeCommitment,
        expenses, addExpense,
        sales, addSale
    }}>
      {children}
    </SettingsContext.Provider>
  );
};
