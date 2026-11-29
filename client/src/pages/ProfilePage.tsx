import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  Save,
  Settings as SettingsIcon,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { FamilyHomeIllustration } from '@/components/illustrations/GoogleAirIllustrations';
import { AiFamilyInput } from '@/components/profile/AiFamilyInput';
import { FamilyMembersCard } from '@/components/profile/FamilyMembersCard';
import {
  HouseholdSettingsCard,
  type HouseholdFormState,
} from '@/components/profile/HouseholdSettingsCard';
import { MemberFormModal } from '@/components/profile/MemberFormModal';
import { DataStateWrapper } from '@/components/shared/DataStateWrapper';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { APP_ROUTES } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { useFamilyProfile } from '@/hooks/useFamilyProfile';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';
import type { FamilyMemberModel, SaveMemberInput } from '@/models/family.model';
import type { AqiScalePreference } from '@/models/user.model';
import type { ParsedHouseholdDraft } from '@/services/profile-ai.service';

const FIELD_CLASS =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50';
const LABEL_CLASS = 'text-xs font-medium text-zinc-700 dark:text-zinc-300';

const DEFAULT_HOUSEHOLD_FORM: HouseholdFormState = {
  householdName: 'My Family',
  primaryMode: 'personal_car',
  dailyCommuteKm: '18',
  vehicleFuelType: 'petrol',
  occupancy: '1',
  prefersOutdoor: true,
  preferredWindow: 'morning',
  activityType: 'walk',
  hasHepaPurifier: false,
  purifierRoomsCount: '1',
  hasKitchenExhaust: true,
  hasCrossVentilation: true,
  hasN95Masks: false,
  indoorSmokingPresent: false,
};

export function ProfilePage() {
  const { user, userProfile, updateUser } = useAuth();
  const { selectedLocation, openPicker } = useSelectedLocation();
  const {
    family,
    members,
    isLoading,
    error: familyLoadError,
    saveFamily,
    createMember,
    editMember,
    removeMember,
    reload,
  } = useFamilyProfile();

  const [displayName, setDisplayName] = useState(
    userProfile?.displayName ?? user?.displayName ?? '',
  );
  const [aqiScale, setAqiScale] = useState<AqiScalePreference>(
    userProfile?.aqiScalePreference ?? 'CPCB_NAQI',
  );
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountFeedback, setAccountFeedback] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);

  const [householdForm, setHouseholdForm] = useState<HouseholdFormState>(DEFAULT_HOUSEHOLD_FORM);
  const [savingHousehold, setSavingHousehold] = useState(false);
  const [householdFeedback, setHouseholdFeedback] = useState<string | null>(null);
  const [householdError, setHouseholdError] = useState<string | null>(null);

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMemberModel | null>(null);
  const [showManualForms, setShowManualForms] = useState(false);

  function updateHouseholdField<K extends keyof HouseholdFormState>(
    key: K,
    value: HouseholdFormState[K],
  ) {
    setHouseholdForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleApplyAiDraft(draft: ParsedHouseholdDraft) {
    setHouseholdError(null);
    setHouseholdFeedback(null);
    const saved = await saveFamily({
      householdName: draft.householdName || householdForm.householdName || 'My Family',
      location: selectedLocation,
      transportationHabits: {
        primaryMode: draft.primaryCommuteMode,
        dailyCommuteKm: draft.dailyCommuteKm,
        vehicleFuelType: 'petrol',
        occupancy: 1,
      },
      exercisePreferences: {
        prefersOutdoor: draft.prefersOutdoorExercise,
        preferredWindow: 'morning',
        activityType: draft.exerciseActivityType || 'walk',
      },
      indoorEquipment: {
        hasHepaPurifier: draft.hasHepaPurifier,
        purifierRoomsCount: draft.hasHepaPurifier ? 1 : 0,
        hasKitchenExhaust: draft.hasKitchenExhaust,
        hasCrossVentilation: true,
        hasN95Masks: householdForm.hasN95Masks,
        indoorSmokingPresent: draft.indoorSmokingPresent,
      },
    });

    let addedCount = 0;
    const failedNames: string[] = [];

    if (saved.familyId && draft.members.length > 0) {
      const existingNames = new Set(members.map((m) => m.nickname.trim().toLowerCase()));
      const newOnes = draft.members.filter(
        (m) => !existingNames.has(m.nickname.trim().toLowerCase()),
      );
      const results = await Promise.allSettled(
        newOnes.map((m) =>
          createMember(
            {
              nickname: m.nickname,
              role: m.role,
              ageGroup: m.ageGroup,
              optionalHealthProfile:
                m.hasRespiratorySensitivity || m.hasCardiacSensitivity || m.isPregnant
                  ? {
                      hasRespiratorySensitivity: m.hasRespiratorySensitivity,
                      hasCardiacSensitivity: m.hasCardiacSensitivity,
                      isPregnant: m.isPregnant,
                      notes: null,
                    }
                  : null,
            },
            saved.familyId,
          ),
        ),
      );
      results.forEach((res, idx) => {
        if (res.status === 'fulfilled') {
          addedCount += 1;
        } else {
          failedNames.push(newOnes[idx]?.nickname ?? 'Member');
        }
      });
    }

    if (failedNames.length > 0) {
      setHouseholdError(`Household saved, but could not add: ${failedNames.join(', ')}.`);
    } else if (addedCount > 0) {
      setHouseholdFeedback(
        `AI updated your household & added ${addedCount} new member profile${addedCount === 1 ? '' : 's'}. Refresh your Daily Plan to apply!`,
      );
    } else {
      setHouseholdFeedback(
        'AI updated your household habits (all mentioned members were already in your family list).',
      );
    }
  }

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setAqiScale(userProfile.aqiScalePreference);
    }
  }, [userProfile]);

  useEffect(() => {
    if (!family) {
      return;
    }
    setHouseholdForm({
      householdName: family.householdName,
      primaryMode: family.transportationHabits.primaryMode,
      dailyCommuteKm: String(family.transportationHabits.dailyCommuteKm),
      vehicleFuelType: family.transportationHabits.vehicleFuelType ?? 'petrol',
      occupancy: String(family.transportationHabits.occupancy),
      prefersOutdoor: family.exercisePreferences.prefersOutdoor,
      preferredWindow: family.exercisePreferences.preferredWindow ?? 'morning',
      activityType: family.exercisePreferences.activityType ?? 'walk',
      hasHepaPurifier: family.indoorEquipment.hasHepaPurifier,
      purifierRoomsCount: String(Math.max(1, family.indoorEquipment.purifierRoomsCount)),
      hasKitchenExhaust: family.indoorEquipment.hasKitchenExhaust,
      hasCrossVentilation: family.indoorEquipment.hasCrossVentilation,
      hasN95Masks: family.indoorEquipment.hasN95Masks,
      indoorSmokingPresent: family.indoorEquipment.indoorSmokingPresent,
    });
  }, [family]);

  async function handleSaveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingAccount(true);
    setAccountError(null);
    setAccountFeedback(null);
    try {
      await updateUser({
        displayName,
        aqiScalePreference: aqiScale,
        primaryLocation: selectedLocation,
      });
      setAccountFeedback('Account profile saved to Firestore.');
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Unable to save account details.');
    } finally {
      setSavingAccount(false);
    }
  }

  async function handleSaveHousehold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingHousehold(true);
    setHouseholdError(null);
    setHouseholdFeedback(null);
    try {
      await saveFamily({
        householdName: householdForm.householdName,
        location: selectedLocation,
        transportationHabits: {
          primaryMode: householdForm.primaryMode,
          dailyCommuteKm: Number(householdForm.dailyCommuteKm) || 0,
          vehicleFuelType: householdForm.vehicleFuelType,
          occupancy: Number(householdForm.occupancy) || 1,
        },
        exercisePreferences: {
          prefersOutdoor: householdForm.prefersOutdoor,
          preferredWindow: householdForm.preferredWindow,
          activityType: householdForm.activityType,
        },
        indoorEquipment: {
          hasHepaPurifier: householdForm.hasHepaPurifier,
          purifierRoomsCount: householdForm.hasHepaPurifier
            ? Number(householdForm.purifierRoomsCount) || 1
            : 0,
          hasKitchenExhaust: householdForm.hasKitchenExhaust,
          hasCrossVentilation: householdForm.hasCrossVentilation,
          hasN95Masks: householdForm.hasN95Masks,
          indoorSmokingPresent: householdForm.indoorSmokingPresent,
        },
      });
      setHouseholdFeedback(
        'Household profile saved! Refresh your Daily Plan to personalize guidance.',
      );
    } catch (err) {
      setHouseholdError(err instanceof Error ? err.message : 'Unable to save household profile.');
    } finally {
      setSavingHousehold(false);
    }
  }

  async function handleMemberSubmit(input: SaveMemberInput) {
    if (editingMember) {
      await editMember(editingMember.memberId, input);
    } else {
      await createMember(input);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <FamilyHomeIllustration className="hidden h-14 w-20 shrink-0 sm:block" />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#202124] dark:text-[#E3E3E3]">
              Family &amp; Home
            </h1>
            <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6]">
              Personalize clean-air routines for you and every member of your household.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-200/80 bg-white p-1 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
            role="tablist"
            aria-label="Account sections"
          >
            <Link
              to={APP_ROUTES.PROFILE}
              aria-current="page"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-300"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Profile
            </Link>
            <Link
              to={APP_ROUTES.SETTINGS}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <SettingsIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Settings
            </Link>
          </div>
          <Link to={APP_ROUTES.PLANNER}>
            <Button variant="outline" size="sm">
              Daily Plan
            </Button>
          </Link>
        </div>
      </div>

      <AiFamilyInput onApplyDraft={handleApplyAiDraft} />

      {householdFeedback ? (
        <Alert variant="info" className="items-center">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{householdFeedback}</span>
        </Alert>
      ) : null}

      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-500 dark:text-[#8E9AA8]">
          Prefer editing individual fields directly?
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowManualForms((prev) => !prev)}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showManualForms ? 'Hide Manual Form' : 'Edit Details Manually'}</span>
          {showManualForms ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {showManualForms ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Personal Account Details
              </CardTitle>
              <Badge variant="neutral">Private Account</Badge>
            </div>
            <CardDescription>Your name, preferred AQI scale, and default location.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSaveAccount(e)} className="space-y-4">
              {accountError ? <Alert variant="danger">{accountError}</Alert> : null}
              {accountFeedback ? (
                <Alert variant="info" className="items-center">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{accountFeedback}</span>
                </Alert>
              ) : null}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className={LABEL_CLASS}>Display Name</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={FIELD_CLASS}
                  />
                </label>

                <label className="block space-y-1">
                  <span className={LABEL_CLASS}>Email</span>
                  <input
                    type="email"
                    disabled
                    value={userProfile?.email ?? user?.email ?? ''}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500"
                  />
                </label>

                <label className="block space-y-1">
                  <span className={LABEL_CLASS}>Preferred AQI Scale</span>
                  <select
                    value={aqiScale}
                    onChange={(e) => setAqiScale(e.target.value as AqiScalePreference)}
                    className={FIELD_CLASS}
                  >
                    <option value="CPCB_NAQI">India CPCB NAQI (0–500 · Recommended)</option>
                    <option value="US_EPA">US EPA AQI (0–500)</option>
                  </select>
                </label>

                <div className="space-y-1">
                  <span className={`block ${LABEL_CLASS}`}>Primary City</span>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
                    <span className="flex min-w-0 items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span className="truncate">{selectedLocation.label}</span>
                    </span>
                    <Button type="button" variant="outline" size="sm" onClick={openPicker}>
                      Change
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={savingAccount}>
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  {savingAccount ? 'Saving…' : 'Save Account'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <DataStateWrapper isLoading={isLoading} error={familyLoadError} onRetry={() => void reload()}>
        <div className="space-y-6">
          {showManualForms ? (
            <HouseholdSettingsCard
              form={householdForm}
              saving={savingHousehold}
              feedback={householdFeedback}
              error={householdError}
              onChange={updateHouseholdField}
              onSubmit={handleSaveHousehold}
            />
          ) : null}

          <FamilyMembersCard
            hasFamily={Boolean(family)}
            members={members}
            onAdd={() => {
              setEditingMember(null);
              setMemberModalOpen(true);
            }}
            onEdit={(member) => {
              setEditingMember(member);
              setMemberModalOpen(true);
            }}
            onRemove={removeMember}
          />
        </div>
      </DataStateWrapper>

      {memberModalOpen ? (
        <MemberFormModal
          initial={editingMember}
          onClose={() => {
            setMemberModalOpen(false);
            setEditingMember(null);
          }}
          onSubmit={handleMemberSubmit}
        />
      ) : null}
    </div>
  );
}
