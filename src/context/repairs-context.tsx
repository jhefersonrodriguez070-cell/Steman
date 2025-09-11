
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { RepairTicket, initialRepairTickets } from '@/lib/data';
import { generateUniqueId } from '@/lib/utils';

interface RepairsContextType {
  tickets: RepairTicket[];
  addTicket: (ticket: RepairTicket) => void;
  updateTicket: (ticket: RepairTicket) => void;
  deleteTicket: (ticketId: string) => void;
  getTicketById: (ticketId: string) => RepairTicket | undefined;
  createWarrantyTicket: (originalTicket: RepairTicket) => void;
  recordWarrantyCost: (ticketId: string, cost: number) => void;
  markAsPickedUp: (ticketId: string) => void;
}

export const RepairsContext = createContext<RepairsContextType>({
  tickets: [],
  addTicket: () => {},
  updateTicket: () => {},
  deleteTicket: () => {},
  getTicketById: () => undefined,
  createWarrantyTicket: () => {},
  recordWarrantyCost: () => {},
  markAsPickedUp: () => {},
});

interface RepairsProviderProps {
  children: ReactNode;
}

export const RepairsProvider = ({ children }: RepairsProviderProps) => {
  const [tickets, setTickets] = useState<RepairTicket[]>([]);

  useEffect(() => {
    try {
      const savedTickets = localStorage.getItem('repair-tickets');
      if (savedTickets) {
        setTickets(JSON.parse(savedTickets));
      } else {
        setTickets(initialRepairTickets);
      }
    } catch (error) {
      console.error("Failed to parse tickets from localStorage", error);
      setTickets(initialRepairTickets);
    }
  }, []);
  
  useEffect(() => {
    try {
        localStorage.setItem('repair-tickets', JSON.stringify(tickets));
    } catch (error) {
        console.error("Failed to save tickets to localStorage", error);
    }
  }, [tickets]);


  const addTicket = (ticket: RepairTicket) => {
    setTickets(prevTickets => [ticket, ...prevTickets]);
  };

  const updateTicket = (updatedTicket: RepairTicket) => {
    setTickets(prevTickets =>
      prevTickets.map(ticket => (ticket.id === updatedTicket.id ? updatedTicket : ticket))
    );
  };

  const deleteTicket = (ticketId: string) => {
    setTickets(prevTickets => prevTickets.filter(ticket => ticket.id !== ticketId));
  };

  const getTicketById = (ticketId: string) => {
    return tickets.find(ticket => ticket.id === ticketId);
  }

  const createWarrantyTicket = (originalTicket: RepairTicket) => {
    const warrantyTicket: RepairTicket = {
        ...originalTicket,
        id: generateUniqueId().toString(),
        status: 'En cola de espera',
        paymentStatus: 'GARANTIA',
        createdAt: new Date().toISOString(),
        repairCost: 0, // Reset cost for warranty
        depositAmount: 0,
        warrantyCost: 0,
        issue: `Garantía de Orden #${originalTicket.id}: ${originalTicket.issue}`
    }
    addTicket(warrantyTicket);
  }

  const recordWarrantyCost = (ticketId: string, cost: number) => {
    setTickets(prevTickets =>
      prevTickets.map(ticket => 
        ticket.id === ticketId ? { ...ticket, warrantyCost: cost } : ticket
      )
    );
  }

  const markAsPickedUp = (ticketId: string) => {
    setTickets(prevTickets =>
      prevTickets.map(ticket =>
        ticket.id === ticketId ? { ...ticket, status: 'Entregado', location: 'Entregado', departureDate: new Date().toISOString(), paymentStatus: 'PAGADO' } : ticket
      )
    );
  }

  return (
    <RepairsContext.Provider value={{ tickets, addTicket, updateTicket, deleteTicket, getTicketById, createWarrantyTicket, recordWarrantyCost, markAsPickedUp }}>
      {children}
    </RepairsContext.Provider>
  );

    


