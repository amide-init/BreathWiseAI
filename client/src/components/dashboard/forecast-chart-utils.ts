import type { AqiCategory } from '@/types';

export type MetricMode = 'naqi' | 'pm25' | 'pm10';

export interface ChartDatum {
  index: number;
  iso: string;
  timeLabel: string;
  fullTimeLabel: string;
  naqi: number | null;
  pm25: number | null;
  pm10: number | null;
  tempC: number | null;
  windSpeedKmh: number | null;
}

export function classifyNaqi(aqi: number | null): {
  category: AqiCategory;
  color: string;
  badgeClass: string;
} {
  if (aqi === null) {
    return {
      category: 'Unavailable',
      color: '#5F6368',
      badgeClass: 'bg-[#F1F3F4] text-[#5F6368] dark:bg-white/[0.1] dark:text-[#9AA0A6]',
    };
  }
  if (aqi <= 50) {
    return {
      category: 'Good',
      color: '#34A853',
      badgeClass: 'bg-[#34A853]/15 text-[#137333] dark:bg-[#81C995]/20 dark:text-[#81C995]',
    };
  }
  if (aqi <= 100) {
    return {
      category: 'Satisfactory',
      color: '#34A853',
      badgeClass: 'bg-[#34A853]/15 text-[#137333] dark:bg-[#81C995]/20 dark:text-[#81C995]',
    };
  }
  if (aqi <= 200) {
    return {
      category: 'Moderate',
      color: '#F9AB00',
      badgeClass: 'bg-[#FBBC05]/20 text-[#9A6700] dark:bg-[#FDD663]/20 dark:text-[#FDD663]',
    };
  }
  if (aqi <= 300) {
    return {
      category: 'Poor',
      color: '#F97316',
      badgeClass: 'bg-[#F97316]/15 text-[#C2410C] dark:bg-[#F97316]/25 dark:text-[#FDBA74]',
    };
  }
  if (aqi <= 400) {
    return {
      category: 'Very Poor',
      color: '#EA4335',
      badgeClass: 'bg-[#EA4335]/15 text-[#C5221F] dark:bg-[#F28B82]/20 dark:text-[#F28B82]',
    };
  }
  return {
    category: 'Severe',
    color: '#B31412',
    badgeClass: 'bg-[#B31412]/18 text-[#A50E0E] dark:bg-[#F28B82]/25 dark:text-[#F28B82]',
  };
}

export function formatHourLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso.slice(11, 16);
  }
  return date.toLocaleTimeString(undefined, { hour: 'numeric', hour12: true });
}

export function formatFullTimeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  const dayLabel = isToday
    ? 'Today'
    : date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${dayLabel} · ${time}`;
}
