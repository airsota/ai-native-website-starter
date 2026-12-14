"""Lightweight in-memory sliding-window rate limiter for public endpoints."""

from __future__ import annotations

import time
from collections import defaultdict, deque
from typing import Deque, Dict

from fastapi import HTTPException, Request, status

_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)


def check_rate_limit(request: Request, scope: str, max_calls: int = 30, window_s: int = 60) -> None:
    """Enforce per-IP sliding-window rate limit."""
    client_ip = request.client.host if request.client else "unknown"
    key = f"{scope}:{client_ip}"
    now = time.monotonic()
    bucket = _BUCKETS[key]
    while bucket and (now - bucket[0]) > window_s:
        bucket.popleft()
    if len(bucket) >= max_calls:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded; please retry shortly.",
        )
    bucket.append(now)
