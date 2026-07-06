# app/utils/timers.py

import time
from contextlib import contextmanager
from dataclasses import dataclass


@dataclass
class TimerResult:
    started_at: float
    ended_at: float
    duration_ms: float


@contextmanager
def timer():
    start = time.perf_counter()

    yield lambda: round(
        (time.perf_counter() - start) * 1000,
        2,
    )


class ExecutionTimer:
    def __init__(self):
        self.start_time = None
        self.end_time = None

    def start(self):
        self.start_time = time.perf_counter()

    def stop(self):
        self.end_time = time.perf_counter()

    @property
    def duration_ms(self):
        if self.start_time is None or self.end_time is None:
            return 0

        return round(
            (self.end_time - self.start_time) * 1000,
            2,
        )

    def result(self) -> TimerResult:
        return TimerResult(
            started_at=self.start_time,
            ended_at=self.end_time,
            duration_ms=self.duration_ms,
        )