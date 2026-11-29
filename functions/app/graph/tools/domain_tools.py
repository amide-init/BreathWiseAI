"""Bounded deterministic domain tools for the 7-node LangGraph workflow.

Re-exports modular domain tools from `pollutant_tools`, `schedule_tools`, and `impact_tools`.
"""

from __future__ import annotations

from app.graph.tools.impact_tools import (
    analyze_my_impact_history,
    compare_commute_exposure_and_co2,
)
from app.graph.tools.pollutant_tools import (
    analyze_city_pollutants_and_weather,
    analyze_forecast_windows,
)
from app.graph.tools.schedule_tools import (
    analyze_family_schedule_risks,
    estimate_indoor_outdoor_interaction,
    lookup_harm_reduction_playbooks,
)

TOOL_REGISTRY: dict[str, str] = {
    "analyze_forecast_windows": "Inspect real hourly forecast points for cleaner/peak hours.",
    "estimate_indoor_outdoor_interaction": "Combine live outdoor AQI with household gear & indoor habits.",
    "lookup_harm_reduction_playbooks": "Return realistic minimum-loss steps for daily habits and gaps.",
    "compare_commute_exposure_and_co2": "Compare commute exposure and estimated CO2e trade-offs.",
    "analyze_my_impact_history": "Summarize 14-day emissions avoided and exposure-protection streak.",
    "analyze_family_schedule_risks": "Map household member routines & exercise window against hourly AQI.",
    "analyze_city_pollutants_and_weather": "Analyze city pollutant mix (PM2.5/PM10 ratio), wind dispersion & haze.",
}

__all__ = [
    "TOOL_REGISTRY",
    "analyze_city_pollutants_and_weather",
    "analyze_family_schedule_risks",
    "analyze_forecast_windows",
    "analyze_my_impact_history",
    "compare_commute_exposure_and_co2",
    "estimate_indoor_outdoor_interaction",
    "lookup_harm_reduction_playbooks",
]
