"""Pydantic Input/Output schemas for Compound Growth Simulator."""

from __future__ import annotations

from typing import List, Literal
from pydantic import BaseModel, Field


class CompoundGrowthInput(BaseModel):
    initial_principal: float = Field(
        default=10000.0, ge=0.0, le=100_000_000.0, description="Starting lump sum capital"
    )
    monthly_contribution: float = Field(
        default=500.0, ge=0.0, le=1_000_000.0, description="Monthly DCA contribution"
    )
    annual_return_pct: float = Field(
        default=7.0, ge=0.0, le=50.0, description="Expected nominal annual return (%)"
    )
    inflation_pct: float = Field(
        default=2.5, ge=0.0, le=20.0, description="Annual inflation assumption (%)"
    )
    years: int = Field(default=20, ge=1, le=60, description="Investment horizon in years")
    currency: Literal["USD", "CNY"] = Field(default="USD", description="Display currency")


class YearlyProjectionPoint(BaseModel):
    year: int
    total_contributed: float
    nominal_balance: float
    real_balance: float


class CompoundGrowthOutput(BaseModel):
    final_nominal_balance: float
    final_real_balance: float
    total_contributed: float
    total_compound_gain: float
    real_annual_rate_pct: float
    currency: Literal["USD", "CNY"]
    series: List[YearlyProjectionPoint]
