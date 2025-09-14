
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { RepairTicket, initialRepairTickets } from '@/lib/data';
import { generateUniqueId } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface RepairsContextType {
  tickets: RepairTicket[];
  historicalTickets: RepairTicket[];
  addTicket: (ticket: RepairTicket) => void;
  updateTicket: (ticket: RepairTicket) => void;
  deleteTicket: (ticketId: string) => void;
  getTicketById: (ticketId: string) => RepairTicket | undefined;
  createWarrantyTicket: (originalTicketId: string) => void;
  recordWarrantyCost: (ticketId: string, cost: number) => void;
  markAsPickedUp: (ticketId: string) => void;
  archiveDeliveredTickets: () => void;
}

export const RepairsContext = createContext<RepairsContextType>({
  tickets: [],
  historicalTickets: [],
  addTicket: () => {},
  updateTicket: () => {},
  deleteTicket: () => {},
  getTicketById: () => undefined,
  createWarrantyTicket: () => {},
  recordWarrantyCost: () => {},
  markAsPickedUp: () => {},
  archiveDeliveredTickets: () => {},
});

interface RepairsProviderProps {
  children: ReactNode;
}

export const RepairsProvider = ({ children }: RepairsProviderProps) => {
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [historicalTickets, setHistoricalTickets] = useState<RepairTicket[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedTickets = localStorage.getItem('repair-tickets');
      const savedHistorical = localStorage.getItem('historical-repair-tickets');
      
      if (savedTickets) {
        setTickets(JSON.parse(savedTickets));
      } else {
        setTickets(initialRepairTickets);
      }

      if(savedHistorical) {
        setHistoricalTickets(JSON.parse(savedHistorical));
      }

    } catch (error) {
      console.error("Failed to parse tickets from localStorage", error);
      setTickets(initialRepairTickets);
      setHistoricalTickets([]);
    }
  }, []);
  
  useEffect(() => {
    try {
        localStorage.setItem('repair-tickets', JSON.stringify(tickets));
        localStorage.setItem('historical-repair-tickets', JSON.stringify(historicalTickets));
    } catch (error) {
        console.error("Failed to save tickets to localStorage", error);
    }
  }, [tickets, historicalTickets]);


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
    setHistoricalTickets(prevHistorical => prevHistorical.filter(ticket => ticket.id !== ticketId));
  };

  const getTicketById = (ticketId: string) => {
    return tickets.find(ticket => ticket.id === ticketId) || historicalTickets.find(ticket => ticket.id === ticketId);
  }

  const createWarrantyTicket = (originalTicketId: string) => {
    const originalTicket = getTicketById(originalTicketId);
    if (!originalTicket) return;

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

    // If the original ticket was in historical, move it back to active
    const ticketInHistorical = historicalTickets.find(t => t.id === originalTicketId);
    if (ticketInHistorical) {
      setHistoricalTickets(prev => prev.filter(t => t.id !== originalTicketId));
      addTicket(ticketInHistorical); // Re-add to active list
    }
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
  
  const archiveDeliveredTickets = () => {
    const ticketsToArchive = tickets.filter(t => t.status === 'Entregado' && t.paymentStatus === 'PAGADO');
    if (ticketsToArchive.length === 0) {
      toast({
        title: "No hay órdenes para archivar",
        description: "No se encontraron órdenes en estado 'Entregado' y 'Pagado'."
      })
      return;
    }

    const remainingTickets = tickets.filter(t => !ticketsToArchive.some(archived => archived.id === t.id));
    
    setHistoricalTickets(prev => [...prev, ...ticketsToArchive]);
    setTickets(remainingTickets);

    toast({
      title: "Órdenes Archivadas",
      description: `${ticketsToArchive.length} órdenes han sido movidas al registro histórico.`
    });
  }


  return (
    <RepairsContext.Provider value={{ tickets, historicalTickets, addTicket, updateTicket, deleteTicket, getTicketById, createWarrantyTicket, recordWarrantyCost, markAsPickedUp, archiveDeliveredTickets }}>
      {children}
    </RepairsContext.Provider>
  );

    



