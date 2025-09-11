
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { RepairTicket } from '@/lib/data';

export type UsedPart = {
    productId: string;
    productName: string;
    quantity: number;
};

export type WorkflowProcess = {
  id: string;
  ticket: RepairTicket;
  currentStep: number;
  pauseReason?: "Falta de tiempo" | "Pendiente por repuesto";
  status: 'active' | 'completed' | 'rejected';
  usedParts?: UsedPart[];
};

interface WorkflowContextType {
  activeProcesses: WorkflowProcess[];
  pausedProcesses: WorkflowProcess[];
  addProcess: (ticket: RepairTicket) => void;
  removeProcess: (processId: string) => void;
  pauseProcess: (processId: string, reason: "Falta de tiempo" | "Pendiente por repuesto") => void;
  resumeProcess: (processId: string) => void;
  advanceStep: (processId: string) => void;
  updateProcessStatus: (processId: string, status: 'completed' | 'rejected') => void;
  addUsedPartsToProcess: (processId: string, parts: UsedPart[]) => void;
  updateProcessLocation: (processId: string, location: string) => void;
}

export const WorkflowContext = createContext<WorkflowContextType>({
  activeProcesses: [],
  pausedProcesses: [],
  addProcess: () => {},
  removeProcess: () => {},
  pauseProcess: () => {},
  resumeProcess: () => {},
  advanceStep: () => {},
  updateProcessStatus: () => {},
  addUsedPartsToProcess: () => {},
  updateProcessLocation: () => {},
});

interface WorkflowProviderProps {
  children: ReactNode;
}

export const WorkflowProvider = ({ children }: WorkflowProviderProps) => {
  const [activeProcesses, setActiveProcesses] = useState<WorkflowProcess[]>([]);
  const [pausedProcesses, setPausedProcesses] = useState<WorkflowProcess[]>([]);

  useEffect(() => {
    try {
      const savedActive = localStorage.getItem('workflow-active');
      const savedPaused = localStorage.getItem('workflow-paused');
      if (savedActive) setActiveProcesses(JSON.parse(savedActive));
      if (savedPaused) setPausedProcesses(JSON.parse(savedPaused));
    } catch (error) {
      console.error("Failed to parse workflow from localStorage", error);
    }
  }, []);
  
  useEffect(() => {
    try {
        localStorage.setItem('workflow-active', JSON.stringify(activeProcesses));
        localStorage.setItem('workflow-paused', JSON.stringify(pausedProcesses));
    } catch (error) {
        console.error("Failed to save workflow to localStorage", error);
    }
  }, [activeProcesses, pausedProcesses]);


  const addProcess = (ticket: RepairTicket) => {
    const newProcess: WorkflowProcess = {
        id: ticket.id,
        ticket: ticket,
        currentStep: 0,
        status: 'active',
        usedParts: [],
    }
    setActiveProcesses(prev => [...prev, newProcess]);
  };

  const removeProcess = (processId: string) => {
    setActiveProcesses(prev => prev.filter(p => p.id !== processId));
  };

  const pauseProcess = (processId: string, reason: "Falta de tiempo" | "Pendiente por repuesto") => {
    const processToPause = activeProcesses.find(p => p.id === processId);
    if(processToPause) {
        const pausedProcess: WorkflowProcess = { ...processToPause, pauseReason: reason };
        setPausedProcesses(prev => [...prev, pausedProcess]);
        setActiveProcesses(prev => prev.filter(p => p.id !== processId));
    }
  };

  const resumeProcess = (processId: string) => {
    const processToResume = pausedProcesses.find(p => p.id === processId);
    if(processToResume) {
        const activeProcess: WorkflowProcess = { ...processToResume, pauseReason: undefined };
        setActiveProcesses(prev => [...prev, activeProcess]);
        setPausedProcesses(prev => prev.filter(p => p.id !== processId));
    }
  };

  const advanceStep = (processId: string) => {
    setActiveProcesses(prev => prev.map(p => {
        if (p.id === processId) {
            return { ...p, currentStep: p.currentStep + 1 };
        }
        return p;
    }));
  }

  const updateProcessStatus = (processId: string, status: 'completed' | 'rejected') => {
     setActiveProcesses(prev => prev.map(p => {
        if (p.id === processId) {
            if (status === 'rejected') {
                return { ...p, status: 'rejected', currentStep: 6 };
            }
            return { ...p, status: status };
        }
        return p;
    }));
  }

  const updateProcessLocation = (processId: string, location: string) => {
    setActiveProcesses(prev => prev.map(p => {
        if (p.id === processId) {
            const updatedTicket = { ...p.ticket, location };
            return { ...p, ticket: updatedTicket };
        }
        return p;
    }));
  }
  
  const addUsedPartsToProcess = (processId: string, parts: UsedPart[]) => {
    setActiveProcesses(prev => prev.map(p => {
      if (p.id === processId) {
        const updatedParts = [...(p.usedParts || [])];
        parts.forEach(part => {
            const existingPartIndex = updatedParts.findIndex(up => up.productId === part.productId);
            if (existingPartIndex > -1) {
                updatedParts[existingPartIndex].quantity += part.quantity;
            } else {
                updatedParts.push(part);
            }
        });
        return { ...p, usedParts: updatedParts };
      }
      return p;
    }));
  }


  return (
    <WorkflowContext.Provider value={{ activeProcesses, pausedProcesses, addProcess, removeProcess, pauseProcess, resumeProcess, advanceStep, updateProcessStatus, addUsedPartsToProcess, updateProcessLocation }}>
      {children}
    </WorkflowContext.Provider>
  );
};


    