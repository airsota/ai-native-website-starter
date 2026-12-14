"""ToolManifest declaration binding schema, engine, atoms, and memory domains."""

from __future__ import annotations

from app.schemas.tools import ToolManifest
from app.tools.compound_growth.schema import CompoundGrowthInput, CompoundGrowthOutput

MANIFEST = ToolManifest(
    slug="compound-growth",
    module="investing",
    name_en="Compound Growth & Real Return Simulator",
    name_zh="复利增长与实际购买力模拟器",
    description_for_llm=(
        "Simulate multi-year portfolio compounding with initial capital, monthly DCA contribution, "
        "nominal annual return, and inflation adjustment."
    ),
    input_schema=CompoundGrowthInput.model_json_schema(),
    output_schema=CompoundGrowthOutput.model_json_schema(),
    supported_modes=["inline_widget", "stage_panel", "full_page"],
    linked_atom_slugs=["compound-interest", "emergency-fund", "dca-vs-lump-sum"],
    memory_binding={
        "reads_domains": ["portfolio_assets", "cashflow_budget"],
        "writes_facts": ["latest_compound_projection"],
    },
    methodology_md_en=(
        "Applies monthly compounding `B_{t+1} = (B_t + PMT) * (1 + r/12)` and discounts ending "
        "balances by `(1 + inflation)^years` to show real purchasing power."
    ),
    methodology_md_zh=(
        "采用按月复利递推公式 `B_{t+1} = (B_t + PMT) * (1 + r/12)`，并按 `(1 + 通胀率)^年数` "
        "折现计算扣除通胀后的实际购买力。"
    ),
)
