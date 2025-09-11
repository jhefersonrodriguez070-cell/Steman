
"use client";

import React, { createContext, useState, ReactNode } from 'react';

type Recording = {
    id: string;
    orderId: string;
    videoUrl: string;
    createdAt: string;
}

interface RecordingContextType {
  recordings: Recording[];
  addRecording: (recording: Omit<Recording, 'id' | 'createdAt'>) => void;
}

export const RecordingContext = createContext<RecordingContextType>({
  recordings: [],
  addRecording: () => {},
});

interface RecordingProviderProps {
  children: ReactNode;
}

export const RecordingProvider = ({ children }: RecordingProviderProps) => {
  const [recordings, setRecordings] = useState<Recording[]>([]);

  // In a real app, you'd likely use useEffect to load from localStorage or an API
  
  const addRecording = (newRecordingData: Omit<Recording, 'id' | 'createdAt'>) => {
    const newRecording: Recording = {
      ...newRecordingData,
      id: `rec-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setRecordings(prev => [...prev, newRecording]);
    // In a real app, you might also save to localStorage here
  };

  return (
    <RecordingContext.Provider value={{ recordings, addRecording }}>
      {children}
    </RecordingContext.Provider>
  );
};
