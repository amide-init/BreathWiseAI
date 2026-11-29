import { Check, Users } from 'lucide-react';

import { AiFamilyInput } from '@/components/profile/AiFamilyInput';
import { cn } from '@/lib/cn';
import type { ParsedHouseholdDraft } from '@/services/profile-ai.service';

export type QuickGroupTag = 'solo' | 'couple' | 'school_kids' | 'toddlers' | 'elderly' | 'sensitive';

const GROUP_CHIPS: { id: QuickGroupTag; label: string; hint: string }[] = [
  { id: 'solo', label: 'Working Adults', hint: 'Commute & workouts' },
  { id: 'couple', label: 'Partner / Spouse', hint: '2 adults at home' },
  { id: 'school_kids', label: 'School Kids', hint: 'Outdoor play & bus' },
  { id: 'toddlers', label: 'Toddlers (0–5)', hint: 'Extra-gentle thresholds' },
  { id: 'elderly', label: 'Older Parents (60+)', hint: 'Morning walks & comfort' },
  { id: 'sensitive', label: 'Sensitive Lungs', hint: 'Optional private flag' },
];

interface OnboardingStepFamilyProps {
  selectedTags: QuickGroupTag[];
  onToggleTag: (tag: QuickGroupTag) => void;
  onApplyAiDraft: (draft: ParsedHouseholdDraft) => void;
}

export function OnboardingStepFamily({
  selectedTags,
  onToggleTag,
  onApplyAiDraft,
}: OnboardingStepFamilyProps) {
  return (
    <div className="space-y-5">
      <AiFamilyInput
        compact
        submitLabel="Use These Details & Continue"
        onApplyDraft={onApplyAiDraft}
      />

      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-400 dark:text-[#7C8999]">
          Or tap who you’re protecting:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {GROUP_CHIPS.map((opt) => {
            const active = selectedTags.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onToggleTag(opt.id)}
                className={cn(
                  'flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all',
                  active
                    ? 'border-teal-500/50 bg-teal-500/10 dark:border-teal-400/40 dark:bg-teal-400/12'
                    : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 dark:border-white/[0.07] dark:bg-white/[0.02]',
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#EEF2F6]">
                    {opt.label}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-[#8E9AA8]">
                    {opt.hint}
                  </p>
                </div>
                {active ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                ) : (
                  <Users className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-white/20" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
