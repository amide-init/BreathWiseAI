import { Compass, Droplets, ShieldCheck, Sparkles, Thermometer } from 'lucide-react';
import { Link } from 'react-router-dom';

import { MetricInfoButton } from '@/components/shared/MetricInfoModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { APP_ROUTES } from '@/config/routes';
import { formatMeasurement, formatWindDirection } from '@/lib/formatters';
import type { WeatherSnapshot } from '@/types';

interface WeatherAndActionsCardProps {
  weather: WeatherSnapshot | null | undefined;
}

export function WeatherAndActionsCard({ weather }: WeatherAndActionsCardProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Local Weather</CardTitle>
          <CardDescription>Source: {weather?.source ?? 'Open-Meteo'}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-2.5 dark:border-white/[0.07] dark:bg-[#0B0E12]/70">
            <Thermometer
              className="mx-auto h-4 w-4 text-teal-600 dark:text-teal-400"
              aria-hidden="true"
            />
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-[#EEF2F6]">
              {formatMeasurement(weather?.tempC, '°C')}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#8E9AA8]">Temp</p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-2.5 dark:border-white/[0.07] dark:bg-[#0B0E12]/70">
            <Droplets className="mx-auto h-4 w-4 text-sky-400" aria-hidden="true" />
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-[#EEF2F6]">
              {formatMeasurement(weather?.humidityPct, '%')}
            </p>
            <div className="flex items-center justify-center gap-0.5">
              <span className="text-[11px] text-slate-500 dark:text-[#8E9AA8]">Humidity</span>
              <MetricInfoButton
                metricKey="humidity"
                currentValue={weather?.humidityPct}
                formattedValue={formatMeasurement(weather?.humidityPct, '%')}
                className="h-4 w-4"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-2.5 dark:border-white/[0.07] dark:bg-[#0B0E12]/70">
            <Compass
              className="mx-auto h-4 w-4 text-slate-400 dark:text-[#8E9AA8]"
              aria-hidden="true"
            />
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-[#EEF2F6]">
              {formatMeasurement(weather?.windSpeedKmh, 'km/h')}
            </p>
            <div className="flex items-center justify-center gap-0.5">
              <span className="text-[11px] text-slate-500 dark:text-[#8E9AA8]">
                Wind {formatWindDirection(weather?.windDirectionDeg)}
              </span>
              <MetricInfoButton
                metricKey="wind"
                currentValue={weather?.windSpeedKmh}
                formattedValue={formatMeasurement(weather?.windSpeedKmh, 'km/h')}
                className="h-4 w-4"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldCheck
              className="h-4 w-4 text-teal-600 dark:text-teal-400"
              aria-hidden="true"
            />
            Quick Shortcuts
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Link to={APP_ROUTES.ASSISTANT}>
            <Button className="w-full justify-start" size="sm" variant="primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask BreathWiseAI
            </Button>
          </Link>
          <Link to={`${APP_ROUTES.PLANNER}?tab=indoor`}>
            <Button className="w-full justify-start" size="sm" variant="outline">
              Check Indoor Home Air
            </Button>
          </Link>
          <Link to={APP_ROUTES.PROFILE}>
            <Button className="w-full justify-start" size="sm" variant="secondary">
              AI Family &amp; Home Setup
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
