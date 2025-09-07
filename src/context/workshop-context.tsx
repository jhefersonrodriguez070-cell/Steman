"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

type WorkshopInfo = {
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  socialMedia: string;
  logo: string | null;
};

const initialWorkshopInfo: WorkshopInfo = {
    name: 'TecnoTaller',
    ownerName: '',
    phone: '911-234-5678',
    address: 'Calle Ficticia 123, Ciudad',
    socialMedia: 'hola@tecnotaller.es',
    logo: null,
};

interface WorkshopContextType {
  workshopInfo: WorkshopInfo;
  setWorkshopInfo: React.Dispatch<React.SetStateAction<WorkshopInfo>>;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
}

export const WorkshopContext = createContext<WorkshopContextType>({
  workshopInfo: initialWorkshopInfo,
  setWorkshopInfo: () => {},
  isEditing: false,
  setIsEditing: () => {},
});

interface WorkshopProviderProps {
  children: ReactNode;
}

export const WorkshopProvider = ({ children }: WorkshopProviderProps) => {
  const [workshopInfo, setWorkshopInfo] = useState<WorkshopInfo>(initialWorkshopInfo);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    try {
        const savedInfo = localStorage.getItem('workshopInfo');
        if (savedInfo) {
            setWorkshopInfo(JSON.parse(savedInfo));
        }
    } catch (error) {
        console.error("Failed to parse workshop info from localStorage", error);
        setWorkshopInfo(initialWorkshopInfo);
    }
  }, []);

  return (
    <WorkshopContext.Provider value={{ workshopInfo, setWorkshopInfo, isEditing, setIsEditing }}>
      {children}
    </WorkshopContext.Provider>
  );
};
