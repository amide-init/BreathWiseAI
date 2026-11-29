import { CheckCircle2, Home, Save } from 'lucide-react';
import type { FormEvent } from 'react';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TRANSPORT_LABELS, type TransportMode } from '@/models/family.model';

const FIELD_CLASS =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50';
const LABEL_CLASS = 'text-xs font-medium text-zinc-700 dark:text-zinc-300';

export interface HouseholdFormState {
  householdName: string;
  primaryMode: TransportMode;
  dailyCommuteKm: string;
  vehicleFuelType: string;
  occupancy: string;
  prefersOutdoor: boolean;
  preferredWindow: string;
  activityType: string;
  hasHepaPurifier: boolean;
  purifierRoomsCount: string;
  hasKitchenExhaust: boolean;
  hasCrossVentilation: boolean;
  hasN95Masks: boolean;
  indoorSmokingPresent: boolean;
}

interface HouseholdSettingsCardProps {
  form: HouseholdFormState;
  saving: boolean;
  feedback: string | null;
  error: string | null;
  onChange: <K extends keyof HouseholdFormState>(key: K, value: HouseholdFormState[K]) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

export function HouseholdSettingsCard({
  form,
  saving,
  feedback,
  error,
  onChange,
  onSubmit,
}: HouseholdSettingsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          Household, Commute &amp; Indoor Air Equipment
        </CardTitle>
        <CardDescription>
          Used by the LangGraph Daily Planner and Sustainability Advisor to tailor commute swaps,
          exercise alternatives, and indoor filtration guidance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-5">
          {error ? <Alert variant="danger">{error}</Alert> : null}
          {feedback ? (
            <Alert variant="info" className="items-center">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{feedback}</span>
            </Alert>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Household Name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={form.householdName}
                onChange={(e) => onChange('householdName', e.target.value)}
                placeholder="e.g. Sharma Family"
                className={FIELD_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Primary Commute</span>
              <select
                value={form.primaryMode}
                onChange={(e) => onChange('primaryMode', e.target.value as TransportMode)}
                className={FIELD_CLASS}
              >
                {(Object.keys(TRANSPORT_LABELS) as TransportMode[]).map((mode) => (
                  <option key={mode} value={mode}>
                    {TRANSPORT_LABELS[mode]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Daily Commute Distance (km)</span>
              <input
                type="number"
                min={0}
                max={500}
                step={1}
                value={form.dailyCommuteKm}
                onChange={(e) => onChange('dailyCommuteKm', e.target.value)}
                className={FIELD_CLASS}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Vehicle Fuel Type</span>
              <select
                value={form.vehicleFuelType}
                onChange={(e) => onChange('vehicleFuelType', e.target.value)}
                className={FIELD_CLASS}
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="cng">CNG</option>
                <option value="electric">Electric</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Typical Car Occupancy</span>
              <input
                type="number"
                min={1}
                max={10}
                value={form.occupancy}
                onChange={(e) => onChange('occupancy', e.target.value)}
                className={FIELD_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className={LABEL_CLASS}>Preferred Exercise Routine</span>
              <div className="flex items-center gap-2 pt-1.5">
                <input
                  type="checkbox"
                  checked={form.prefersOutdoor}
                  onChange={(e) => onChange('prefersOutdoor', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Outdoor {form.activityType}
                </span>
                <select
                  value={form.preferredWindow}
                  onChange={(e) => onChange('preferredWindow', e.target.value)}
                  aria-label="Exercise time window"
                  className="ml-auto rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>
            </label>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Indoor Air Equipment
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.hasHepaPurifier}
                  onChange={(e) => onChange('hasHepaPurifier', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                HEPA Air Purifier Available
              </label>

              {form.hasHepaPurifier ? (
                <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                  <span>Units:</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.purifierRoomsCount}
                    onChange={(e) => onChange('purifierRoomsCount', e.target.value)}
                    className="w-16 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>
              ) : null}

              <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.hasKitchenExhaust}
                  onChange={(e) => onChange('hasKitchenExhaust', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                Kitchen Exhaust / Chimney
              </label>

              <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.hasCrossVentilation}
                  onChange={(e) => onChange('hasCrossVentilation', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                Cross-Ventilation Windows
              </label>

              <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.hasN95Masks}
                  onChange={(e) => onChange('hasN95Masks', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                N95 / KN95 Masks at Home
              </label>

              <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.indoorSmokingPresent}
                  onChange={(e) => onChange('indoorSmokingPresent', e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                Indoor Smoking Present
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save Household Profile'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
