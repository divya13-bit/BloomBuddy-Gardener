import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
export const isMockPayments = () => process.env.MOCK_PAYMENTS === '1';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
  
}
