"""Deterministic monthly compounding engine shared by web forms and workbench chat."""

from __future__ import annotations

from typing import Any, Dict, List, Tuple

from app.tools.compound_growth.schema import (
    CompoundGrowthInput,
    CompoundGrowthOutput,
    YearlyProjectionPoint,
)


def execute(
    inp: CompoundGrowthInput,
    _memory_context: Dict[str, Any] | None = None,
) -> Tuple[CompoundGrowthOutput, List[Dict[str, Any]], str, str]:
    """Run deterministic monthly compounding + inflation adjustment."""
    monthly_rate = (inp.annual_return_pct / 100.0) / 12.0
    inflation_rate = inp.inflation_pct / 100.0
    balance = float(inp.initial_principal)
    contributed = float(inp.initial_principal)
    series: List[YearlyProjectionPoint] = []

    for yr in range(1, inp.years + 1):
        for _ in range(12):
            balance = (balance + inp.monthly_contribution) * (1.0 + monthly_rate)
            contributed += inp.monthly_contribution
        real_val = balance / ((1.0 + inflation_rate) ** yr)
        series.append(
            YearlyProjectionPoint(
                year=yr,
                total_contributed=round(contributed, 2),
                nominal_balance=round(balance, 2),
                real_balance=round(real_val, 2),
            )
        )

    final_nom = series[-1].nominal_balance
    final_real = series[-1].real_balance
    gain = round(final_nom - contributed, 2)
    real_rate = (((1 + inp.annual_return_pct / 100.0) / (1 + inflation_rate)) - 1.0) * 100.0

    output = CompoundGrowthOutput(
        final_nominal_balance=final_nom,
        final_real_balance=final_real,
        total_contributed=round(contributed, 2),
        total_compound_gain=gain,
        real_annual_rate_pct=round(real_rate, 2),
        currency=inp.currency,
        series=series,
    )

    symbol = "$" if inp.currency == "USD" else "¥"
    summary_en = (
        f"Over {inp.years}y at {inp.annual_return_pct}% nominal return, your portfolio reaches "
        f"{symbol}{final_nom:,.0f} nominal ({symbol}{final_real:,.0f} in today's purchasing power)."
    )
    summary_zh = (
        f"按 {inp.annual_return_pct}% 年化定投 {inp.years} 年，名义总资产预计达到 "
        f"{symbol}{final_nom:,.0f}（扣除 {inp.inflation_pct}% 通胀后约合今日购买力 {symbol}{final_real:,.0f}）。"
    )

    proposed_writes = [
        {
            "domain_key": "portfolio_assets",
            "fact_key": "latest_compound_projection",
            "value_json": {
                "initial_principal": inp.initial_principal,
                "monthly_contribution": inp.monthly_contribution,
                "years": inp.years,
                "final_nominal_balance": final_nom,
                "final_real_balance": final_real,
                "currency": inp.currency,
            },
            "summary_en": summary_en,
            "summary_zh": summary_zh,
            "visibility": "shared",
        }
    ]
    return output, proposed_writes, summary_en, summary_zh
