import { ArrowLeft, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  BreatheWiseLogoMark,
  FamilyHomeIllustration,
  GoogleAmbientBackdrop,
} from '@/components/illustrations/GoogleAirIllustrations';
import { OnboardingStepCity } from '@/components/onboarding/OnboardingStepCity';
import {
  OnboardingStepFamily,
  type QuickGroupTag,
} from '@/components/onboarding/OnboardingStepFamily';
import { OnboardingStepHabits } from '@/components/onboarding/OnboardingStepHabits';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { useDailyPlan } from '@/hooks/useDailyPlan';
import { useFamilyProfile } from '@/hooks/useFamilyProfile';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';
import { cn } from '@/lib/cn';
import { detectUserGpsLocation } from '@/lib/geolocation';
import { logNonFatalError } from '@/lib/logger';
import type { SaveMemberInput, TransportMode } from '@/models/family.model';
import type { ParsedHouseholdDraft } from '@/services/profile-ai.service';
import type { LocationOption } from '@/types';

function buildOnboardingMembers(
  aiDraft: ParsedHouseholdDraft | null,
  selectedTags: QuickGroupTag[],
  displayName?: string | null,
): SaveMemberInput[] {
  if (aiDraft && aiDraft.members.length > 0) {
    return aiDraft.members.map((m) => ({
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
    }));
  }

  const sensitivityObj = selectedTags.includes('sensitive')
    ? {
        hasRespiratorySensitivity: true,
        hasCardiacSensitivity: false,
        isPregnant: false,
        notes: null,
      }
    : null;

  const members: SaveMemberInput[] = [];
  if (selectedTags.includes('school_kids')) {
    members.push({
      nickname: 'School Child',
      role: 'child_school',
      ageGroup: '6_12',
      optionalHealthProfile: sensitivityObj,
    });
  }
  if (selectedTags.includes('toddlers')) {
    members.push({
      nickname: 'Toddler',
      role: 'child_toddler',
      ageGroup: '0_5',
      optionalHealthProfile: sensitivityObj,
    });
  }
  if (selectedTags.includes('elderly')) {
    members.push({
      nickname: 'Parent',
      role: 'elderly',
      ageGroup: '60_plus',
      optionalHealthProfile: sensitivityObj,
    });
  }
  if (selectedTags.includes('couple')) {
    members.push({
      nickname: 'Partner',
      role: 'working_adult',
      ageGroup: '18_45',
      optionalHealthProfile: null,
    });
  }
  if (members.length === 0) {
    members.push({
      nickname: displayName?.split(' ')[0] || 'Me',
      role: 'working_adult',
      ageGroup: '18_45',
      optionalHealthProfile: sensitivityObj,
    });
  }
  return members;
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user, userProfile, updateUser } = useAuth();
  const { selectedLocation, selectLocation } = useSelectedLocation();
  const { saveFamily, createMember } = useFamilyProfile();
  const { generate } = useDailyPlan();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [city, setCity] = useState<LocationOption>(selectedLocation);
  const [locatingGps, setLocatingGps] = useState(false);

  const [selectedTags, setSelectedTags] = useState<QuickGroupTag[]>(['solo']);
  const [aiDraft, setAiDraft] = useState<ParsedHouseholdDraft | null>(null);

  const [commuteMode, setCommuteMode] = useState<TransportMode>('personal_car');
  const [hasHepa, setHasHepa] = useState(false);
  const [hasExhaust, setHasExhaust] = useState(true);
  const [indoorSmoking, setIndoorSmoking] = useState(false);
  const [dailyIncense, setDailyIncense] = useState(false);
  const [dryBroom, setDryBroom] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTag(tag: QuickGroupTag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? (prev.length > 1 ? prev.filter((t) => t !== tag) : prev) : [...prev, tag],
    );
  }

  async function handleUseGps() {
    setLocatingGps(true);
    setError(null);
    try {
      const detected = await detectUserGpsLocation();
      setCity(detected);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to detect GPS location.');
    } finally {
      setLocatingGps(false);
    }
  }

  function handleAcceptAiDraft(draft: ParsedHouseholdDraft) {
    setAiDraft(draft);
    setCommuteMode(draft.primaryCommuteMode);
    setHasHepa(draft.hasHepaPurifier);
    setHasExhaust(draft.hasKitchenExhaust);
    setIndoorSmoking(draft.indoorSmokingPresent);
    setDailyIncense(draft.incenseOrDhoopDaily);
    setDryBroom(draft.dustCleaningMethod === 'dry_broom');
    setStep(3);
  }

  async function handleSkip() {
    if (user) {
      try {
        await updateUser({ onboardingCompleted: true });
      } catch (err) {
        logNonFatalError('OnboardingPage.skip', err);
      }
    }
    navigate(APP_ROUTES.HOME, { replace: true });
  }

  async function handleFinish() {
    setSaving(true);
    setError(null);
    try {
      await selectLocation(city);

      const savedFamily = await saveFamily({
        householdName:
          aiDraft?.householdName ||
          (userProfile?.displayName
            ? `${userProfile.displayName.split(' ')[0]}'s Home`
            : 'My Home'),
        location: city,
        transportationHabits: {
          primaryMode: commuteMode,
          dailyCommuteKm: aiDraft?.dailyCommuteKm ?? (commuteMode === 'wfh' ? 0 : 16),
          vehicleFuelType: 'petrol',
          occupancy: 1,
        },
        exercisePreferences: {
          prefersOutdoor: aiDraft?.prefersOutdoorExercise ?? true,
          preferredWindow: 'morning',
          activityType: aiDraft?.exerciseActivityType || 'walk',
        },
        indoorEquipment: {
          hasHepaPurifier: hasHepa,
          purifierRoomsCount: hasHepa ? 1 : 0,
          hasKitchenExhaust: hasExhaust,
          hasCrossVentilation: true,
          hasN95Masks: false,
          indoorSmokingPresent: indoorSmoking,
        },
      });

      const membersToCreate = buildOnboardingMembers(aiDraft, selectedTags, userProfile?.displayName);
      if (savedFamily.familyId) {
        await Promise.allSettled(
          membersToCreate.map((m) => createMember(m, savedFamily.familyId)),
        );
      }

      if (typeof window !== 'undefined' && user) {
        try {
          window.localStorage.setItem(
            `breathewise:habits:${user.uid}`,
            JSON.stringify({
              hasHepaPurifier: hasHepa,
              usesKitchenExhaust: hasExhaust,
              indoorSmokingPresent: indoorSmoking,
              incenseOrDhoopDaily: dailyIncense,
              dustCleaningMethod: dryBroom ? 'dry_broom' : 'wet_mop',
            }),
          );
        } catch (err) {
          logNonFatalError('OnboardingPage.saveLocalHabits', err);
        }
      }

      await updateUser({
        primaryLocation: city,
        defaultFamilyId: savedFamily.familyId,
        onboardingCompleted: true,
      });

      void generate(true);
      navigate(APP_ROUTES.HOME, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete setup. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bw-illustrated-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-10 text-[#202124] dark:text-[#E3E3E3]">
      <GoogleAmbientBackdrop variant="hero" />
      <div className="relative z-10 w-full max-w-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BreatheWiseLogoMark className="h-9 w-9" />
            <span className="font-display text-base font-bold tracking-tight">BreathWiseAI</span>
          </div>
          <button
            type="button"
            onClick={() => void handleSkip()}
            className="cursor-pointer text-xs font-medium text-[#5F6368] hover:text-[#202124] dark:text-[#9AA0A6] dark:hover:text-[#E3E3E3]"
          >
            Skip setup
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { idx: 1, color: 'bg-[#4285F4]' },
            { idx: 2, color: 'bg-[#FBBC05]' },
            { idx: 3, color: 'bg-[#34A853]' },
          ].map(({ idx, color }) => (
            <div
              key={idx}
              className={cn(
                'h-1.5 rounded-full transition-colors',
                idx <= step ? color : 'bg-[#DADCE0] dark:bg-white/[0.1]',
              )}
            />
          ))}
        </div>

        <div className="cloud-card overflow-hidden rounded-3xl border border-white/80 bg-white/95 backdrop-blur-sm dark:border-white/[0.09] dark:bg-[#1E1F20]/95">
          <div className="google-ribbon h-[3px] w-full" aria-hidden="true" />
          <div className="p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1A73E8] dark:text-[#8AB4F8]">
                  Step {step} of 3
                </p>
                <h1 className="font-display mt-1 text-2xl font-bold tracking-tight">
                  {step === 1
                    ? 'Which city are you breathing in?'
                    : step === 2
                      ? 'Who lives with you?'
                      : 'Your real commute & home setup'}
                </h1>
              </div>
              <FamilyHomeIllustration className="hidden h-16 w-24 shrink-0 sm:block" />
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-[#8E9AA8]">
              {step === 1
                ? 'We anchor every suggestion to your city’s live air quality.'
                : step === 2
                  ? 'Describe your family in 1 sentence with AI — or tap quick chips below.'
                  : 'Be honest — zero judgment. We tailor realistic, doable minimum-loss tips for your real routine.'}
            </p>

            {error ? (
              <Alert variant="danger" className="mt-4">
                {error}
              </Alert>
            ) : null}

            <div className="mt-6">
              {step === 1 ? (
                <OnboardingStepCity
                  city={city}
                  locatingGps={locatingGps}
                  onSelectCity={setCity}
                  onUseGps={handleUseGps}
                />
              ) : null}

              {step === 2 ? (
                <OnboardingStepFamily
                  selectedTags={selectedTags}
                  onToggleTag={toggleTag}
                  onApplyAiDraft={handleAcceptAiDraft}
                />
              ) : null}

              {step === 3 ? (
                <OnboardingStepHabits
                  commuteMode={commuteMode}
                  hasHepa={hasHepa}
                  hasExhaust={hasExhaust}
                  indoorSmoking={indoorSmoking}
                  dailyIncense={dailyIncense}
                  dryBroom={dryBroom}
                  onCommuteChange={setCommuteMode}
                  onToggleHepa={() => setHasHepa((v) => !v)}
                  onToggleExhaust={() => setHasExhaust((v) => !v)}
                  onToggleSmoking={() => setIndoorSmoking((v) => !v)}
                  onToggleIncense={() => setDailyIncense((v) => !v)}
                  onToggleDryBroom={() => setDryBroom((v) => !v)}
                />
              ) : null}
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/[0.07]">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </Button>
              ) : (
                <span className="text-xs text-slate-400 dark:text-[#64748B]">Takes ~30 seconds</span>
              )}

              {step < 3 ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="brand"
                  size="sm"
                  disabled={saving}
                  onClick={() => void handleFinish()}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {saving ? 'Building Your AI Plan…' : 'Launch My Clean-Air Copilot'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
