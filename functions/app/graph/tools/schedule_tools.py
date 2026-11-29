"""Indoor-outdoor interaction, harm reduction playbooks, and family schedule risk tools."""

from __future__ import annotations

import re
from typing import Any

from app.graph.tools.pollutant_tools import match_forecast_for_hour, parse_forecast_hour
from app.schemas.common import AqiCategory, FreshnessStatus
from app.schemas.environment import AirQualityResponse
from app.schemas.planner import IndoorQuestionnaire, RiskAssessmentResult
from app.schemas.profile import SanitizedContext

_TIME_HHMM_RE = re.compile(r"\b(\d{1,2}):(\d{2})\b")

_EXERCISE_WINDOW_HOURS: dict[str, tuple[int, int]] = {
    "morning": (6, 10),
    "afternoon": (12, 16),
    "evening": (17, 20),
    "flexible": (7, 19),
}


def estimate_indoor_outdoor_interaction(
    *,
    env: AirQualityResponse,
    context: SanitizedContext,
    questionnaire: IndoorQuestionnaire | None,
) -> dict[str, Any]:
    """Tool 2: Combine selected city's live AQI with indoor sources & gear."""
    cur = env.current
    city = env.location_name
    equip = context.indoor_equipment
    q = questionnaire

    smoking = bool(q.indoor_smoking_present if q is not None else equip.indoor_smoking_present)
    has_hepa = bool(q.has_hepa_purifier if q is not None else equip.has_hepa_purifier)
    uses_exhaust = bool(q.uses_kitchen_exhaust if q is not None else equip.has_kitchen_exhaust)
    incense = bool(q.incense_or_dhoop_daily if q is not None else False)
    cooking_fuel = q.cooking_fuel if q is not None else "lpg_gas"
    cleaning = q.dust_cleaning_method if q is not None else "wet_mop"
    sealing = q.window_sealing_quality if q is not None else "moderate"

    drivers: list[str] = []
    outdoor_high = cur.aqi is not None and cur.aqi > 200
    outdoor_moderate_plus = cur.aqi is not None and cur.aqi > 150

    vulnerable_groups: list[str] = []
    if context.has_toddlers:
        vulnerable_groups.append("toddlers (0–5)")
    elif context.has_children:
        vulnerable_groups.append("children")
    if context.has_elderly:
        vulnerable_groups.append("older adults (60+)")
    if context.has_respiratory_or_cardiac_sensitivity:
        vulnerable_groups.append("respiratory/cardiac sensitivity")

    if cur.freshness_status == FreshnessStatus.UNAVAILABLE or cur.aqi is None:
        outdoor_note = f"Live outdoor AQI for {city} is currently unavailable."
    else:
        outdoor_note = f"{city} outdoor AQI is {cur.aqi} ({cur.category.value})."
        if outdoor_high:
            drivers.append(f"High outdoor smog infiltration in {city} (AQI {cur.aqi})")

    if smoking:
        drivers.append("Indoor tobacco smoke (trapped PM2.5 compounds outdoor smog)")
    if not uses_exhaust and cooking_fuel != "electric_induction":
        drivers.append(f"Unvented {cooking_fuel.replace('_', ' ')} cooking fumes")
    if incense:
        drivers.append("Daily incense/dhoop combustion particles")
    if cleaning == "dry_broom":
        drivers.append("Dry broom sweeping resuspending settled PM10 dust")
    if sealing == "poor" and outdoor_high:
        drivers.append("Loose window/door gaps pulling outdoor smog indoors")
    if not has_hepa and (outdoor_high or smoking or incense):
        drivers.append("No HEPA purifier available — requires zero-cost sealing & exhaust tactics")
    if vulnerable_groups and (drivers or outdoor_moderate_plus):
        drivers.append(
            f"Heightened indoor sensitivity for household members ({', '.join(vulnerable_groups)})"
        )

    has_vulnerability = bool(vulnerable_groups)
    compound_severity = (
        "high"
        if (outdoor_high and (smoking or not uses_exhaust or not has_hepa or has_vulnerability))
        or (has_vulnerability and (smoking or len(drivers) >= 2))
        or len(drivers) >= 3
        else "elevated"
        if len(drivers) >= 1 or (has_vulnerability and outdoor_moderate_plus)
        else "moderate"
    )

    return {
        "city": city,
        "outdoorAqi": cur.aqi,
        "outdoorCategory": cur.category.value,
        "outdoorSummary": outdoor_note,
        "householdMembersCount": len(context.member_descriptors),
        "memberDescriptors": list(context.member_descriptors),
        "vulnerableGroups": vulnerable_groups,
        "hasHepaPurifier": has_hepa,
        "indoorSmokingPresent": smoking,
        "usesKitchenExhaust": uses_exhaust,
        "incenseOrDhoopDaily": incense,
        "cookingFuel": cooking_fuel,
        "dustCleaningMethod": cleaning,
        "windowSealingQuality": sealing,
        "compoundSeverity": compound_severity,
        "rankedDrivers": drivers or [f"General outdoor air balance in {city}"],
    }


def lookup_harm_reduction_playbooks(
    *,
    env: AirQualityResponse,
    context: SanitizedContext,
    questionnaire: IndoorQuestionnaire | None,
    risk: RiskAssessmentResult,
) -> list[dict[str, str]]:
    """Tool 3: Return realistic, non-preachy minimum-loss playbooks tailored to real habits."""
    city = env.location_name
    aqi_label = (
        f"{city} AQI {env.current.aqi} ({env.current.category.value})"
        if env.current.aqi is not None
        else f"{city} (live AQI unavailable)"
    )
    equip = context.indoor_equipment
    q = questionnaire

    smoking = bool(q.indoor_smoking_present if q is not None else equip.indoor_smoking_present)
    has_hepa = bool(q.has_hepa_purifier if q is not None else equip.has_hepa_purifier)
    uses_exhaust = bool(q.uses_kitchen_exhaust if q is not None else equip.has_kitchen_exhaust)
    incense = bool(q.incense_or_dhoop_daily if q is not None else False)
    cleaning = q.dust_cleaning_method if q is not None else "wet_mop"
    sealing = q.window_sealing_quality if q is not None else "moderate"

    playbooks: list[dict[str, str]] = []

    if smoking:
        playbooks.append(
            {
                "habit": "indoor_smoking",
                "honestRisk": (
                    f"With {aqi_label}, indoor smoking traps dense PM2.5 and toxic smoke indoors "
                    "for hours, compounding lung strain for everyone in the home."
                ),
                "idealOption": "Keep all indoor rooms completely smoke-free.",
                "ifYouContinue": (
                    "If you still smoke, step fully onto an open balcony or outdoors with the "
                    "connecting door shut tight, avoid smoking near bedroom windows or kids' rooms, "
                    "run an exhaust/fan outward for 15–20 minutes afterward, and wash hands/change "
                    "outer shirt before holding children."
                ),
            }
        )

    if incense:
        playbooks.append(
            {
                "habit": "daily_incense_or_dhoop",
                "honestRisk": (
                    f"Burning incense or dhoop in closed rooms during {aqi_label} adds fine smoke "
                    "particles that cannot disperse when windows stay shut."
                ),
                "idealOption": "Use fresh flowers or electric/smokeless options on high-AQI days.",
                "ifYouContinue": (
                    "If daily puja/dhoop is essential to your routine, burn just 1 short stick "
                    "(or charcoal-free low-smoke variety) near an open balcony edge or running "
                    "exhaust fan, and keep bedroom doors closed for 20 minutes."
                ),
            }
        )

    if not has_hepa and risk.severity_tier in (
        AqiCategory.MODERATE,
        AqiCategory.POOR,
        AqiCategory.VERY_POOR,
        AqiCategory.SEVERE,
    ):
        playbooks.append(
            {
                "habit": "no_hepa_purifier",
                "honestRisk": (
                    f"Without a HEPA purifier during {aqi_label}, outdoor fine dust seeps indoors "
                    "and builds up in sleeping rooms."
                ),
                "idealOption": "Seal one main bedroom as a cleaner-air sanctuary.",
                "ifYouContinue": (
                    "Without buying a purifier today, place a damp towel/draft stopper along main "
                    "door bottom gaps, keep curtains drawn on traffic-facing windows, wet-mop "
                    "instead of dry sweeping, and run kitchen/bath exhaust briefly after cooking."
                ),
            }
        )

    if not uses_exhaust:
        playbooks.append(
            {
                "habit": "no_kitchen_exhaust",
                "honestRisk": (
                    f"Cooking fumes on gas/solid fuel spike indoor PM2.5 and NO2 — especially "
                    f"when {aqi_label} limits keeping all windows open."
                ),
                "idealOption": "Use a kitchen exhaust fan or induction where available.",
                "ifYouContinue": (
                    "If you do not have a chimney/exhaust fan, cover pots with lids, cook on back "
                    "burners at lower flame, close doors to bedrooms/living room while frying, and "
                    "place a small table fan facing out a cracked kitchen window only while cooking."
                ),
            }
        )

    if cleaning == "dry_broom":
        playbooks.append(
            {
                "habit": "dry_broom_sweeping",
                "honestRisk": "Dry sweeping kicks settled PM10 dust back into breathing height.",
                "idealOption": "Switch to damp mopping or a HEPA vacuum.",
                "ifYouContinue": (
                    "If sweeping is quicker before mopping, lightly sprinkle water or use a "
                    "barely-damp cloth wrapped over the broom first, and keep kids/elders out of "
                    "that room for 15 minutes."
                ),
            }
        )

    if sealing == "poor" and risk.constraints.recommend_windows_closed:
        playbooks.append(
            {
                "habit": "poor_window_sealing",
                "honestRisk": f"Window gaps let {aqi_label} smog enter continuously.",
                "idealOption": "Add inexpensive rubber weather-stripping tape around frame gaps.",
                "ifYouContinue": (
                    "For an immediate zero-cost fix tonight, tuck a rolled towel at the bottom of "
                    "balcony doors and keep thick curtains closed during rush-hour smog peaks."
                ),
            }
        )

    if context.primary_commute_mode == "two_wheeler" and risk.constraints.recommend_mask_outdoors:
        playbooks.append(
            {
                "habit": "two_wheeler_commute",
                "honestRisk": (
                    f"Riding a two-wheeler in {aqi_label} puts you directly in roadside tailpipe "
                    "exhaust."
                ),
                "idealOption": "Shift to metro/bus or carpool on high-AQI days when feasible.",
                "ifYouContinue": (
                    "If you must ride your two-wheeler today, wear a tight-fitting N95 mask under "
                    "a closed-visor helmet, avoid idling right behind buses/trucks at signals, and "
                    "rinse your face and nose with plain water after arriving."
                ),
            }
        )

    return playbooks


def _classify_slot_risk(aqi: int | None, *, sensitive: bool) -> str:
    if aqi is None:
        return "unknown"
    if aqi > 200 or (sensitive and aqi > 150):
        return "high"
    if aqi > 100 or (sensitive and aqi > 80):
        return "moderate"
    return "low"


def analyze_family_schedule_risks(
    *,
    context: SanitizedContext,
    env: AirQualityResponse,
    risk: RiskAssessmentResult,
) -> dict[str, Any]:
    """Tool 6: Map PII-free family routines & exercise window against hourly city forecasts."""
    city = env.location_name
    valid_points = [pt for pt in (env.forecasts or []) if pt.estimated_naqi is not None]
    forecast_available = bool(valid_points)

    sensitive_groups: list[str] = []
    if context.has_toddlers:
        sensitive_groups.append("toddlers (0-5)")
    elif context.has_children:
        sensitive_groups.append("children")
    if context.has_elderly:
        sensitive_groups.append("older adults (60+)")
    if context.has_respiratory_or_cardiac_sensitivity:
        sensitive_groups.append("respiratory/cardiac sensitivity")

    schedule_risks: list[dict[str, Any]] = []
    for hint in context.member_schedule_hints[:6]:
        role_part = hint.split(":", 1)[0].strip()
        is_sensitive_member = any(
            tok in role_part.lower() for tok in ("child", "toddler", "elderly", "senior")
        ) or context.has_respiratory_or_cardiac_sensitivity

        times_found = _TIME_HHMM_RE.findall(hint)
        if not times_found:
            schedule_risks.append(
                {
                    "target": role_part,
                    "window": hint,
                    "projectedAqi": env.current.aqi,
                    "riskLevel": _classify_slot_risk(env.current.aqi, sensitive=is_sensitive_member),
                }
            )
            continue

        for hh_str, mm_str in times_found[:2]:
            hour = int(hh_str)
            if not (0 <= hour <= 23):
                continue
            matched = match_forecast_for_hour(valid_points, hour) if forecast_available else None
            projected_aqi = matched.estimated_naqi if matched else env.current.aqi
            slot_level = _classify_slot_risk(projected_aqi, sensitive=is_sensitive_member)
            schedule_risks.append(
                {
                    "target": role_part,
                    "window": f"{hour:02d}:{mm_str}",
                    "projectedAqi": projected_aqi,
                    "basis": "hourly_forecast" if matched else "current_reading",
                    "riskLevel": slot_level,
                }
            )

    ex_start, ex_end = _EXERCISE_WINDOW_HOURS.get(context.exercise_window, (6, 10))
    window_points = [
        pt
        for pt in valid_points
        if (h := parse_forecast_hour(pt.forecast_for)) is not None and ex_start <= h <= ex_end
    ]
    ex_aqi = (
        round(sum(pt.estimated_naqi or 0 for pt in window_points) / len(window_points))
        if window_points
        else env.current.aqi
    )
    exercise_slot_risk = _classify_slot_risk(ex_aqi, sensitive=bool(sensitive_groups))

    cleaner_hours = (
        list(risk.safe_forecast_windows[:3])
        if risk.constraints.allow_specific_safe_window_claims
        else []
    )

    if not forecast_available:
        summary = (
            f"Hourly forecast unavailable for {city}; evaluate {len(context.member_descriptors)} "
            "household member routine(s) strictly against current live AQI without claiming safer hours."
        )
    elif cleaner_hours:
        summary = (
            f"Evaluated {len(schedule_risks)} family routine slot(s) in {city}; "
            f"lower-AQI forecast hours exist around {', '.join(cleaner_hours)}."
        )
    else:
        summary = (
            f"Evaluated {len(schedule_risks)} family routine slot(s) in {city}; "
            "no low-pollution outdoor forecast window is available today."
        )

    return {
        "city": city,
        "profileComplete": context.profile_complete,
        "householdMemberCount": len(context.member_descriptors),
        "sensitiveGroups": sensitive_groups,
        "forecastAvailable": forecast_available,
        "scheduleRisks": schedule_risks[:6],
        "exercisePreference": {
            "window": context.exercise_window,
            "activity": context.exercise_activity_type,
            "prefersOutdoor": context.prefers_outdoor_exercise,
            "projectedAqi": ex_aqi,
            "riskLevel": exercise_slot_risk,
        },
        "cleanerForecastHours": cleaner_hours,
        "summary": summary,
    }
