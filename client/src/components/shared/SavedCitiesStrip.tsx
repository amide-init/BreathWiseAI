import { CalendarCheck2, Pencil, Star } from 'lucide-react';

import type { SavedCityModel } from '@/services/saved-cities.service';
import type { LocationOption } from '@/types';

interface SavedCitiesStripProps {
  savedCities: SavedCityModel[];
  selectedLocationId: string;
  plannedLocationIds: Set<string>;
  togglingPinId: string | null;
  onSelect: (city: LocationOption) => Promise<void>;
  onEditLabel: (city: LocationOption) => void;
  onTogglePin: (city: LocationOption) => Promise<void>;
}

export function SavedCitiesStrip({
  savedCities,
  selectedLocationId,
  plannedLocationIds,
  togglingPinId,
  onSelect,
  onEditLabel,
  onTogglePin,
}: SavedCitiesStripProps) {
  if (savedCities.length === 0) {
    return null;
  }

  return (
    <div className="mb-3 space-y-1.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5F6368] dark:text-[#9AA0A6]">
        Saved Cities
      </p>
      <div className="flex flex-wrap gap-1.5" data-no-translate="true">
        {savedCities.map((city) => {
          const isSelected = city.locationId === selectedLocationId;
          return (
            <div
              key={city.locationId}
              className={`inline-flex items-center gap-1 rounded-full border py-1 pr-1.5 pl-3 text-xs transition-colors ${
                isSelected
                  ? 'border-[#4285F4]/50 bg-[#E8F0FE] font-semibold text-[#174EA6] dark:border-[#8AB4F8]/45 dark:bg-[#4285F4]/20 dark:text-[#D2E3FC]'
                  : 'border-[#DADCE0] bg-[#F8F9FA] text-[#3C4043] hover:border-[#4285F4]/40 dark:border-white/[0.1] dark:bg-[#131314] dark:text-[#E3E3E3]'
              }`}
            >
              <button
                type="button"
                onClick={() => void onSelect(city)}
                className="inline-flex max-w-[190px] cursor-pointer items-center gap-1 truncate"
              >
                <span className="truncate">
                  {city.nickname ? `${city.nickname} · ${city.city}` : city.city}
                </span>
                {plannedLocationIds.has(city.locationId) ? (
                  <CalendarCheck2
                    className="h-3 w-3 shrink-0 text-[#1E8E3E] dark:text-[#81C995]"
                    aria-label="Today's plan ready"
                  />
                ) : null}
              </button>
              <button
                type="button"
                aria-label={`Edit label for ${city.city}`}
                title={`Label ${city.city} (e.g. My City, Home Town)`}
                onClick={() => onEditLabel(city)}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[#5F6368] hover:bg-black/5 hover:text-[#1A73E8] dark:text-[#9AA0A6] dark:hover:bg-white/10 dark:hover:text-[#8AB4F8]"
              >
                <Pencil className="h-2.5 w-2.5" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${city.city} from saved cities`}
                disabled={togglingPinId === city.locationId}
                onClick={() => void onTogglePin(city)}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[#FBBC05] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Star className="h-3 w-3 fill-current" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
