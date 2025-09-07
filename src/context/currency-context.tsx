"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

type Currency = {
  name: string;
  symbol: string;
};

export const currencies: Record<string, Currency> = {
  USD: { name: 'Dólar Estadounidense', symbol: '$' },
  EUR: { name: 'Euro', symbol: '€' },
  COP: { name: 'Peso Colombiano', symbol: '$' },
  MXN: { name: 'Peso Mexicano', symbol: '$' },
};

interface CurrencyContextType {
  currency: string;
  setCurrency: (currency: string) => void;
  currencySymbol: string;
}

export const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'USD',
  setCurrency: () => {},
  currencySymbol: '$',
});

interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider = ({ children }: CurrencyProviderProps) => {
  const [currency, setCurrencyState] = useState<string>('USD');
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');

  useEffect(() => {
    const savedCurrency = localStorage.getItem('app-currency');
    if (savedCurrency && currencies[savedCurrency]) {
      setCurrencyState(savedCurrency);
      setCurrencySymbol(currencies[savedCurrency].symbol);
    }
  }, []);

  const setCurrency = (newCurrency: string) => {
    if (currencies[newCurrency]) {
      localStorage.setItem('app-currency', newCurrency);
      setCurrencyState(newCurrency);
      setCurrencySymbol(currencies[newCurrency].symbol);
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencySymbol }}>
      {children}
    </CurrencyContext.Provider>
  );
};
