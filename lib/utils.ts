import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "Not set";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatTime(timestamp: string | null | undefined): string {
  if (!timestamp) return "Never";
  try {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date);
  } catch {
    return timestamp;
  }
}

export function computeDayDate(startDate: string, weekNumber: number, dayNumber: number): string {
  try {
    const start = new Date(startDate);
    const dayOffset = (weekNumber - 1) * 7 + (dayNumber - 1);
    const targetDate = new Date(start.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    return targetDate.toISOString().split("T")[0];
  } catch {
    return startDate;
  }
}

export function computeCurrentWeekAndDay(startDate: string): { week: number; day: number; dayTotal: number } {
  try {
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = Math.max(0, now.getTime() - start.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const clampedDay = Math.min(84, Math.max(1, diffDays));
    const week = Math.min(12, Math.ceil(clampedDay / 7));
    const day = ((clampedDay - 1) % 7) + 1;
    return { week, day, dayTotal: clampedDay };
  } catch {
    return { week: 1, day: 1, dayTotal: 1 };
  }
}
