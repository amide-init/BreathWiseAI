"""Commute exposure/CO2 comparison and 14-day impact history tools."""

from __future__ import annotations

from typing import Any

from app.schemas.common import AqiCategory
from app.schemas.environment import AirQualityResponse
from app.schemas.planner import RiskAssessmentResult
from app.schemas.profile import SanitizedContext


def compare_commute_exposure_and_co2(
    *,
    env: AirQualityResponse,
    context: SanitizedContext,
) -> dict[str, Any]:
    """Tool 4: Evaluate realistic commute exposure + CO2 trade-offs for current city AQI."""
    city = env.location_name
    mode = context.primary_commute_mode
    km = round(context.daily_commute_km, 1)
    aqi = env.current.aqi

    if mode == "wfh" or km <= 0:
        return {
            "city": city,
            "mode": mode,
            "dailyKm": km,
            "exposureNote": "Working from home already avoids peak roadside exhaust exposure.",
            "realisticTip": "Focus on indoor ventilation and short errands during cleaner hours.",
        }

    solo_car_co2 = round(km * 0.171, 2)
    carpool_saved = round(solo_car_co2 * 0.5, 2) if mode == "personal_car" else 0.0

    if mode == "personal_car":
        realistic_tip = (
            f"Keep AC on recirculate mode in {city} traffic (not fresh-air intake) to cut cabin "
            f"PM2.5; carpooling your {km} km trip saves ~{carpool_saved} kg CO2e (estimate)."
        )
    elif mode == "two_wheeler":
        realistic_tip = (
            f"For your {km} km ride in {city}"
            + (f" (AQI {aqi})" if aqi is not None else "")
            + ", use a snug N95 under a closed-visor helmet or take metro/bus when available."
        )
    else:
        realistic_tip = (
            f"Keep a snug N95 mask handy while walking to/from transit stops in {city}"
            + (f" (AQI {aqi})." if aqi is not None else ".")
        )

    return {
        "city": city,
        "mode": mode,
        "dailyKm": km,
        "estimatedDailyCarCo2Kg": solo_car_co2 if mode == "personal_car" else None,
        "realisticTip": realistic_tip,
    }


def _compute_active_streak(daily_series: list[dict[str, Any]]) -> tuple[int, int]:
    """Compute (current_streak_days, active_days_in_window) from chronological dailySeries."""
    if not daily_series:
        return 0, 0

    active_flags = [
        (float(day.get("estimatedCo2Kg") or 0.0) > 0.0) or (int(day.get("exposureActions") or 0) > 0)
        for day in daily_series
    ]
    active_days = sum(1 for flag in active_flags if flag)

    idx = len(active_flags) - 1
    if idx >= 0 and not active_flags[idx]:
        idx -= 1
    streak = 0
    while idx >= 0 and active_flags[idx]:
        streak += 1
        idx -= 1
    return streak, active_days


def analyze_my_impact_history(
    *,
    impact_summary: dict[str, Any] | None,
    risk: RiskAssessmentResult,
) -> dict[str, Any]:
    """Tool 5: Deterministically summarize user's 14-day emissions & exposure logs."""
    if not impact_summary:
        return {
            "hasHistory": False,
            "windowDays": 14,
            "emissions": {
                "totalEstimatedCo2AvoidedKg": 0.0,
                "actionCount": 0,
                "isEstimate": True,
            },
            "exposure": {
                "totalProtectiveActions": 0,
                "totalProtectedMinutes": 0,
            },
            "activeDaysLast14": 0,
            "currentStreakDays": 0,
            "lastLoggedDate": None,
            "recommendedNextAction": (
                "No clean-air or commute actions logged yet. Log one protective habit (indoor workout or HEPA run) "
                "or one lower-emission commute swap (metro/carpool/WFH) to start tracking."
            ),
            "separationNote": "Emissions avoided (kg CO2e estimate) and personal exposure protection are tracked separately.",
        }

    emissions = impact_summary.get("emissions") or {}
    exposure = impact_summary.get("exposure") or {}
    daily_series = impact_summary.get("dailySeries") or []
    recent_logs = impact_summary.get("recentLogs") or []

    total_co2 = round(float(emissions.get("totalEstimatedCo2AvoidedKg") or 0.0), 3)
    emissions_count = int(emissions.get("actionCount") or 0)
    by_em_type = emissions.get("byActionTypeKg") or {}
    top_em_type = max(by_em_type.items(), key=lambda kv: float(kv[1]))[0] if by_em_type else None

    exposure_count = int(exposure.get("totalProtectiveActions") or 0)
    protected_minutes = int(exposure.get("totalProtectedMinutes") or 0)
    by_exp_type = exposure.get("byActionTypeCount") or {}
    top_exp_type = max(by_exp_type.items(), key=lambda kv: int(kv[1]))[0] if by_exp_type else None

    streak_days, active_days = _compute_active_streak(daily_series)
    last_logged = str(recent_logs[0].get("loggedDate")) if recent_logs else None
    has_history = (emissions_count + exposure_count) > 0

    avg_co2_per_action = round(total_co2 / emissions_count, 2) if emissions_count > 0 else 0.0
    projected_weekly_co2 = round(avg_co2_per_action * 2, 2) if emissions_count > 0 else None

    if risk.severity_tier in (AqiCategory.POOR, AqiCategory.VERY_POOR, AqiCategory.SEVERE):
        next_tip = (
            "Today's air is elevated — prioritize a personal exposure-protection action "
            "(indoor exercise swap, sealing rooms, or N95 commute) and log it under Exposure Protection."
        )
    elif emissions_count == 0:
        next_tip = (
            "Air allows flexible planning — try logging one emissions-saving commute swap "
            "(public transit, carpool, or WFH) to start your estimated CO2e tracker."
        )
    else:
        next_tip = (
            f"Repeating your top swap ({(top_em_type or 'commute_swap').replace('_', ' ')}) "
            f"twice a week would add ~{projected_weekly_co2} kg CO2e avoided/week (estimate)."
        )

    return {
        "hasHistory": has_history,
        "windowDays": int(impact_summary.get("windowDays") or 14),
        "emissions": {
            "totalEstimatedCo2AvoidedKg": total_co2,
            "actionCount": emissions_count,
            "topActionType": top_em_type,
            "projectedWeeklyIfRepeated2xKg": projected_weekly_co2,
            "isEstimate": True,
        },
        "exposure": {
            "totalProtectiveActions": exposure_count,
            "totalProtectedMinutes": protected_minutes,
            "topActionType": top_exp_type,
        },
        "activeDaysLast14": active_days,
        "currentStreakDays": streak_days,
        "lastLoggedDate": last_logged,
        "recommendedNextAction": next_tip,
        "separationNote": "Emissions avoided (kg CO2e estimate) and personal exposure protection are tracked separately.",
    }
