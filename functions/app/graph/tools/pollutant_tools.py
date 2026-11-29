"""Pollutant, forecast window, and weather dispersion deterministic tools."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any

from app.schemas.common import FreshnessStatus
from app.schemas.environment import AirQualityResponse, ForecastPoint
from app.schemas.planner import RiskAssessmentResult

_TIME_HHMM_RE = re.compile(r"\b(\d{1,2}):(\d{2})\b")


def parse_forecast_hour(forecast_for: str) -> int | None:
    """Extract 0-23 hour from an ISO timestamp or HH:MM string."""
    try:
        return datetime.fromisoformat(forecast_for.replace("Z", "+00:00")).hour
    except ValueError:
        match = _TIME_HHMM_RE.search(forecast_for)
        if match:
            hour = int(match.group(1))
            if 0 <= hour <= 23:
                return hour
        return None


def format_clock_label(iso_timestamp: str) -> str:
    """Convert an ISO timestamp into a clean clock string like '2:00 PM'."""
    hour = parse_forecast_hour(iso_timestamp)
    if hour is None:
        return iso_timestamp
    suffix = "AM" if hour < 12 else "PM"
    hour_12 = 12 if hour % 12 == 0 else hour % 12
    return f"{hour_12}:00 {suffix}"


def match_forecast_for_hour(
    valid_points: list[ForecastPoint], target_hour: int
) -> ForecastPoint | None:
    """Find the closest hourly forecast point within +-2 hours of `target_hour`."""
    best: tuple[int, ForecastPoint] | None = None
    for pt in valid_points:
        pt_hour = parse_forecast_hour(pt.forecast_for)
        if pt_hour is None:
            continue
        diff = min(abs(pt_hour - target_hour), 24 - abs(pt_hour - target_hour))
        if best is None or diff < best[0]:
            best = (diff, pt)
    if best is not None and best[0] <= 2:
        return best[1]
    return None


def analyze_forecast_windows(
    *,
    env: AirQualityResponse,
    risk: RiskAssessmentResult,
) -> dict[str, Any]:
    """Tool 1: Inspect real hourly forecast points for the selected city."""
    city = env.location_name
    forecasts = env.forecasts or []
    valid_points = [pt for pt in forecasts if pt.estimated_naqi is not None]

    if not valid_points:
        return {
            "city": city,
            "hasForecastData": False,
            "allowSpecificSafeWindowClaims": False,
            "summary": (
                f"No hourly forecast points available for {city}; do NOT claim specific "
                "cleaner hours today."
            ),
            "safeWindows": [],
        }

    cleanest = min(valid_points, key=lambda p: p.estimated_naqi or 999)
    worst = max(valid_points, key=lambda p: p.estimated_naqi or 0)
    cleanest_clock = format_clock_label(cleanest.forecast_for)
    worst_clock = format_clock_label(worst.forecast_for)
    safe_windows = list(risk.safe_forecast_windows)

    if safe_windows:
        summary = (
            f"Forecast for {city} shows cleaner hours around {', '.join(safe_windows[:3])} "
            f"(lowest projected AQI ~{cleanest.estimated_naqi} around {cleanest_clock})."
        )
    else:
        summary = (
            f"Forecast for {city} stays above AQI 100 all day (no Good/Satisfactory outdoor window); "
            f"lowest projected hour is around {cleanest_clock} (~AQI {cleanest.estimated_naqi}) "
            f"vs. peak around {worst_clock} (~AQI {worst.estimated_naqi})."
        )

    return {
        "city": city,
        "hasForecastData": True,
        "allowSpecificSafeWindowClaims": bool(risk.constraints.allow_specific_safe_window_claims),
        "lowestForecastAqi": cleanest.estimated_naqi,
        "lowestForecastTime": cleanest.forecast_for,
        "lowestForecastClock": cleanest_clock,
        "peakForecastAqi": worst.estimated_naqi,
        "peakForecastTime": worst.forecast_for,
        "peakForecastClock": worst_clock,
        "safeWindows": safe_windows[:4],
        "summary": summary,
    }


def analyze_city_pollutants_and_weather(
    *,
    env: AirQualityResponse,
    risk: RiskAssessmentResult,
) -> dict[str, Any]:
    """Tool 7: Deterministically analyze city pollutant mix, PM2.5/PM10 ratio & wind dispersion."""
    city = env.location_name
    cur = env.current
    weather = env.weather

    measured: dict[str, float] = {}
    unavailable: list[str] = []
    for reading in cur.readings:
        if reading.value is not None and reading.freshness_status != FreshnessStatus.UNAVAILABLE:
            measured[reading.pollutant] = round(float(reading.value), 1)
        else:
            unavailable.append(reading.pollutant)

    pm25 = measured.get("PM2.5")
    pm10 = measured.get("PM10")
    ratio: float | None = None
    signature = "unavailable"
    filtration_hint = "Follow live AQI precautions; pollutant breakdown is partial."

    if pm25 is not None and pm10 is not None and pm10 > 0:
        ratio = round(pm25 / pm10, 2)
        if ratio >= 0.6:
            signature = "fine_combustion_smog"
            filtration_hint = (
                "High PM2.5/PM10 ratio indicates fine combustion/traffic smog — cloth masks are "
                "ineffective; use snug N95 outdoors and sealed doors/HEPA indoors."
            )
        elif ratio <= 0.4:
            signature = "coarse_dust_dominant"
            filtration_hint = (
                "Coarse dust (PM10) dominates — keep road-facing windows shut, wet-mop settled "
                "dust, and wear an N95 near construction or dusty roads."
            )
        else:
            signature = "mixed_urban_particulate"
            filtration_hint = (
                "Mixed fine smog and road dust — combine sealed indoor spaces with wet mopping "
                "and snug N95 protection during outdoor commutes."
            )
    elif pm25 is not None:
        signature = "pm25_measured_only"
        filtration_hint = (
            "PM2.5 is measured while PM10 is unavailable — focus on fine-particle protection "
            "(N95 outdoors, tight window sealing indoors)."
        )

    wind = weather.wind_speed_kmh
    if wind is None:
        wind_dispersion = "unavailable"
    elif wind < 6.0:
        wind_dispersion = "stagnant_trapping"
    elif wind <= 15.0:
        wind_dispersion = "moderate_mixing"
    else:
        wind_dispersion = "active_clearing"

    humidity = weather.humidity_pct
    if humidity is None:
        humidity_note = "unavailable"
    elif humidity >= 75.0:
        humidity_note = "high_humidity_haze"
    elif humidity <= 30.0:
        humidity_note = "dry_dust_prone"
    else:
        humidity_note = "normal"

    summary_parts = [
        f"{city} AQI {cur.aqi} ({cur.category.value})"
        if cur.aqi is not None
        else f"{city} live AQI unavailable"
    ]
    if ratio is not None:
        summary_parts.append(f"PM2.5/PM10={ratio} ({signature.replace('_', ' ')})")
    if wind is not None:
        summary_parts.append(f"wind {round(wind, 1)} km/h ({wind_dispersion.replace('_', ' ')})")
    if unavailable:
        summary_parts.append(f"unavailable sensors: {', '.join(unavailable)}")

    return {
        "city": city,
        "freshness": cur.freshness_status.value,
        "riskTier": risk.severity_tier.value,
        "dominantPollutant": cur.dominant_pollutant,
        "measuredPollutants": measured,
        "unavailablePollutants": unavailable,
        "pm25ToPm10Ratio": ratio,
        "particleSignature": signature,
        "filtrationHint": filtration_hint,
        "windSpeedKmh": round(wind, 1) if wind is not None else None,
        "windDispersion": wind_dispersion,
        "humidityPct": round(humidity, 1) if humidity is not None else None,
        "humidityNote": humidity_note,
        "tempC": round(weather.temp_c, 1) if weather.temp_c is not None else None,
        "summary": "; ".join(summary_parts),
    }
