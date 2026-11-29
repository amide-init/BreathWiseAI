import { Thermometer, Wind } from 'lucide-react';

import {
  classifyNaqi,
  type ChartDatum,
  type MetricMode,
} from '@/components/dashboard/forecast-chart-utils';
import { cn } from '@/lib/cn';

interface ForecastTooltipProps {
  active?: boolean;
  payload?: { payload: ChartDatum }[];
  metric: MetricMode;
}

export function ForecastTooltip({ active, payload, metric }: ForecastTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const pt = payload[0].payload;
  const naqiMeta = classifyNaqi(pt.naqi);

  return (
    <div className="cloud-card min-w-[200px] rounded-2xl border border-[#DADCE0] bg-white/95 p-3 text-xs backdrop-blur-md dark:border-white/[0.12] dark:bg-[#1E1F20]/95">
      <div className="flex items-center justify-between gap-3 border-b border-[#E8EAED] pb-2 dark:border-white/[0.08]">
        <span className="font-semibold text-[#202124] dark:text-[#E3E3E3]">{pt.fullTimeLabel}</span>
        {pt.naqi !== null ? (
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', naqiMeta.badgeClass)}>
            {naqiMeta.category}
          </span>
        ) : null}
      </div>

      <div className="mt-2 space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#5F6368] dark:text-[#9AA0A6]">Est. CPCB NAQI</span>
          <span
            className={cn(
              'font-display tabular-nums',
              metric === 'naqi'
                ? 'text-sm font-bold text-[#202124] dark:text-[#E3E3E3]'
                : 'font-semibold text-[#3C4043] dark:text-[#C4C7C5]',
            )}
          >
            {pt.naqi !== null ? Math.round(pt.naqi) : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-[#5F6368] dark:text-[#9AA0A6]">PM2.5</span>
          <span
            className={cn(
              'tabular-nums',
              metric === 'pm25'
                ? 'font-bold text-[#1A73E8] dark:text-[#8AB4F8]'
                : 'font-medium text-[#3C4043] dark:text-[#C4C7C5]',
            )}
          >
            {pt.pm25 !== null ? `${pt.pm25.toFixed(1)} µg/m³` : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-[#5F6368] dark:text-[#9AA0A6]">PM10</span>
          <span
            className={cn(
              'tabular-nums',
              metric === 'pm10'
                ? 'font-bold text-[#9A6700] dark:text-[#FDD663]'
                : 'font-medium text-[#3C4043] dark:text-[#C4C7C5]',
            )}
          >
            {pt.pm10 !== null ? `${pt.pm10.toFixed(1)} µg/m³` : '—'}
          </span>
        </div>
      </div>

      {pt.tempC !== null || pt.windSpeedKmh !== null ? (
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#E8EAED] pt-2 text-[11px] text-[#5F6368] dark:border-white/[0.08] dark:text-[#9AA0A6]">
          {pt.tempC !== null ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Thermometer className="h-3 w-3 text-[#EA4335] dark:text-[#F28B82]" />
              {Math.round(pt.tempC)}°C
            </span>
          ) : null}
          {pt.windSpeedKmh !== null ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Wind className="h-3 w-3 text-[#4285F4] dark:text-[#8AB4F8]" />
              {Math.round(pt.windSpeedKmh)} km/h wind
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
