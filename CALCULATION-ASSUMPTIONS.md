# Calculation Assumptions

This forecast is a deterministic planning model, not a delivery guarantee. Input bounds follow the controls: team size 1–30, total-team sprint velocity 5–200 points, remaining work 10–1,000 points, scope increase 0–100%, blockers 0–30 calendar days, and sprint duration 1, 2, or 3 weeks. Invalid input is rejected at the state boundary.

## Formulas

1. `adjustedWorkload = remainingWorkload × (1 + scopeIncreaseFraction)`; retain fractional points internally.
2. `effectiveSprintCapacity = sprintVelocity × (overtimeEnabled ? 1.10 : 1)`; the 10% overtime uplift is a configurable planning assumption, not a productivity promise.
3. `estimatedSprints = ceil(adjustedWorkload / effectiveSprintCapacity)`; effective capacity must be positive.
4. `deliveryDurationCalendarDays = estimatedSprints × sprintDurationWeeks × 7 + blockerDays`; blocker days are added once to the whole forecast, not per sprint.
5. `estimatedCompletionDate = startDate + deliveryDurationCalendarDays`, using UTC date-only arithmetic.
6. `projectedDelayCalendarDays = revisedCompletionDate − baselineCompletionDate`; the baseline is the captured default plan and is restored together with inputs by reset.
7. `capacityUtilization = adjustedWorkload / (estimatedSprints × effectiveSprintCapacity) × 100`, bounded to 0–100% for display.
8. `deliveryBuffer = estimatedSprints × effectiveSprintCapacity − adjustedWorkload`, displayed as modeled unused story-point capacity.

## Calendar and limitations

Durations and delay use calendar days; weekends and holidays are included. UTC date arithmetic covers month/year boundaries and leap days without timezone shifts. Sprint rounding creates a modeled buffer. Utilization is not a confidence score, and the model does not account for holidays, team-member variability, historical velocity trends, dependencies beyond aggregate blocker delay, or changing throughput over time.