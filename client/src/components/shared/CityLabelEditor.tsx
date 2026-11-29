import { Check, Loader2, Tag, X } from 'lucide-react';

import type { LocationOption } from '@/types';

const PRESET_CITY_LABELS = ['My City', 'Home Town', 'Office', 'Parents', 'School'] as const;

interface CityLabelEditorProps {
  city: LocationOption;
  existingNickname: string | null | undefined;
  labelDraft: string;
  saving: boolean;
  error: string | null;
  onDraftChange: (value: string) => void;
  onSave: (overrideLabel?: string | null) => Promise<void>;
  onClose: () => void;
}

export function CityLabelEditor({
  city,
  existingNickname,
  labelDraft,
  saving,
  error,
  onDraftChange,
  onSave,
  onClose,
}: CityLabelEditorProps) {
  return (
    <div className="mb-3 rounded-2xl border border-[#4285F4]/35 bg-[#F8FAFF] p-3 dark:border-[#8AB4F8]/30 dark:bg-[#131314]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174EA6] dark:text-[#D2E3FC]">
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate">
            Label for <span data-no-translate="true">{city.city}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close label editor"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#5F6368] hover:bg-black/5 dark:text-[#9AA0A6] dark:hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {PRESET_CITY_LABELS.map((preset) => {
          const active = labelDraft.trim().toLowerCase() === preset.toLowerCase();
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onDraftChange(preset)}
              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'border-[#4285F4] bg-[#4285F4] text-white dark:border-[#8AB4F8] dark:bg-[#8AB4F8] dark:text-[#131314]'
                  : 'border-[#DADCE0] bg-white text-[#3C4043] hover:border-[#4285F4]/50 dark:border-white/[0.12] dark:bg-[#1E1F20] dark:text-[#E3E3E3]'
              }`}
            >
              {preset}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSave();
        }}
        className="flex items-center gap-1.5"
      >
        <input
          type="text"
          maxLength={40}
          value={labelDraft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="Custom label (e.g. My City, Home Town)…"
          className="min-w-0 flex-1 rounded-xl border border-[#DADCE0] bg-white px-3 py-1.5 text-xs text-[#202124] outline-none focus:border-[#4285F4] focus:ring-2 focus:ring-[#4285F4]/20 dark:border-white/[0.14] dark:bg-[#1E1F20] dark:text-[#E3E3E3] dark:placeholder:text-[#9AA0A6]"
        />
        {existingNickname ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => void onSave(null)}
            className="cursor-pointer rounded-xl border border-[#DADCE0] px-2.5 py-1.5 text-xs font-medium text-[#5F6368] hover:bg-black/5 disabled:opacity-50 dark:border-white/[0.12] dark:text-[#9AA0A6] dark:hover:bg-white/10"
          >
            Clear
          </button>
        ) : null}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#1A73E8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1765CC] disabled:opacity-60 dark:bg-[#8AB4F8] dark:text-[#131314] dark:hover:bg-[#A8C7FA]"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Save
        </button>
      </form>

      {error ? (
        <p className="mt-1.5 text-[11px] text-[#C5221F] dark:text-[#F28B82]">{error}</p>
      ) : null}
    </div>
  );
}
