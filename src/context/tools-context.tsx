
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

export type ToolType = 'Herramienta' | 'Máquina' | 'Consumible';

export const toolTypes: ToolType[] = ['Herramienta', 'Máquina', 'Consumible'];

export type Tool = {
  id: string;
  name: string;
  type: ToolType;
  cost: number;
  purchaseDate: string; // ISO date string
  quantity: number;
};

export const initialTools: Tool[] = [
    { id: 'tool-1', name: 'Estación de Calor Baku 858D', type: 'Máquina', cost: 150.50, purchaseDate: '2023-01-15', quantity: 1 },
    { id: 'tool-2', name: 'Destornillador Phillips #00', type: 'Herramienta', cost: 12.00, purchaseDate: '2023-05-20', quantity: 3 },
    { id: 'tool-3', name: 'Alcohol Isopropílico (1L)', type: 'Consumible', cost: 8.75, purchaseDate: '2024-06-10', quantity: 5 },
];

interface ToolsContextType {
  tools: Tool[];
  addTool: (tool: Tool) => void;
  removeTool: (toolId: string) => void;
}

export const ToolsContext = createContext<ToolsContextType>({
  tools: [],
  addTool: () => {},
  removeTool: () => {},
});

interface ToolsProviderProps {
  children: ReactNode;
}

export const ToolsProvider = ({ children }: ToolsProviderProps) => {
  const [tools, setTools] = useState<Tool[]>([]);

  useEffect(() => {
    try {
      const savedTools = localStorage.getItem('workshop-tools');
      if (savedTools) {
        setTools(JSON.parse(savedTools));
      } else {
        setTools(initialTools);
      }
    } catch (error) {
      console.error("Failed to parse tools from localStorage", error);
      setTools(initialTools);
    }
  }, []);
  
  useEffect(() => {
    try {
        localStorage.setItem('workshop-tools', JSON.stringify(tools));
    } catch (error) {
        console.error("Failed to save tools to localStorage", error);
    }
  }, [tools]);


  const addTool = (tool: Tool) => {
    setTools(prevTools => [tool, ...prevTools]);
  };

  const removeTool = (toolId: string) => {
    setTools(prevTools => prevTools.filter(tool => tool.id !== toolId));
  };


  return (
    <ToolsContext.Provider value={{ tools, addTool, removeTool }}>
      {children}
    </ToolsContext.Provider>
  );
};
