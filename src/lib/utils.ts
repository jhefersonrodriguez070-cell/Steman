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
