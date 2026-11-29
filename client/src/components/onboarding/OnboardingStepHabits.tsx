import { Check } from 'lucide-react';

import { cn } from '@/lib/cn';
import type { TransportMode } from '@/models/family.model';

const COMMUTE_MODES: { id: TransportMode; label: string }[] = [
  { id: 'personal_car', label: 'Car' },
  { id: 'two_wheeler', label: 'Two-Wheeler' },
  { id: 'public_transit', label: 'Metro / Bus' },
  { id: 'wfh', label: 'Work From Home' },
  { id: 'walk_cycle', label: 'Walk / Cycle' },
];

interface OnboardingStepHabitsProps {
  commuteMode: TransportMode;
  hasHepa: boolean;
  hasExhaust: boolean;
  indoorSmoking: boolean;
  dailyIncense: boolean;
  dryBroom: boolean;
  onCommuteChange: (mode: TransportMode) => void;
  onToggleHepa: () => void;
  onToggleExhaust: () => void;
  onToggleSmoking: () => void;
  onToggleIncense: () => void;
  onToggleDryBroom: () => void;
}

export function OnboardingStepHabits({
  commuteMode,
  hasHepa,
  hasExhaust,
  indoorSmoking,
  dailyIncense,
  dryBroom,
  onCommuteChange,
  onToggleHepa,
  onToggleExhaust,
  onToggleSmoking,
  onToggleIncense,
  onToggleDryBroom,
}: OnboardingStepHabitsProps) {
  const habits = [
    {
      label: 'True-HEPA air purifier',
      hint: 'We adapt if you don’t own one',
      checked: hasHepa,
      toggle: onToggleHepa,
    },
    {
      label: 'Kitchen chimney / exhaust',
      hint: 'Helps vent cooking PM2.5',
      checked: hasExhaust,
      toggle: onToggleExhaust,
    },
    {
      label: 'Someone smokes at home',
      hint: 'Unlocks lower-loss steps, no preaching',
      checked: indoorSmoking,
      toggle: onToggleSmoking,
    },
    {
      label: 'Daily incense / dhoop',
      hint: 'Respectful low-smoke options',
      checked: dailyIncense,
      toggle: onToggleIncense,
    },
    {
      label: 'Dry broom sweeping',
      hint: 'Dust control tips',
      checked: dryBroom,
      toggle: onToggleDryBroom,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-700 dark:text-[#CBD5E1]">
          Usual Daily Commute
        </p>
        <div className="flex flex-wrap gap-2">
          {COMMUTE_MODES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onCommuteChange(opt.id)}
              className={cn(
                'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all',
                commuteMode === opt.id
                  ? 'border-teal-500 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400/90 dark:text-[#0B0E12]'
                  : 'border-slate-200/80 bg-white text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-[#CBD5E1]',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-slate-700 dark:text-[#CBD5E1]">
          Tap what applies in your home (helps us give realistic advice)
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {habits.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className={cn(
                'flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all',
                item.checked
                  ? 'border-teal-500/50 bg-teal-500/10 dark:border-teal-400/40 dark:bg-teal-400/12'
                  : 'border-slate-200/80 bg-slate-50/50 dark:border-white/[0.07] dark:bg-white/[0.02]',
              )}
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-[#EEF2F6]">
                  {item.label}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#8E9AA8]">{item.hint}</p>
              </div>
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                  item.checked
                    ? 'border-teal-500 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-[#0B0E12]'
                    : 'border-slate-300 dark:border-white/20',
                )}
              >
                {item.checked ? <Check className="h-3 w-3" /> : null}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
