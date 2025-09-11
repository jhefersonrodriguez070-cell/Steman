
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const usedIds = new Set<number>();

export function generateUniqueId(): number {
  let id: number;
  do {
    id = Math.floor(10000 + Math.random() * 90000);
  } while (usedIds.has(id));
  usedIds.add(id);
  return id;
}

export const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(adjustedDate);
};

    