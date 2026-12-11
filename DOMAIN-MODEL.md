# Domain Model

The domain contracts are defined in `src/app/features/delivery-simulator/domain/models/scenario.model.ts`.

## Contracts

- `ScenarioInputs`: team size, whole-team sprint velocity, remaining workload, fractional scope increase, aggregate blocker days, sprint duration in weeks (`1 | 2 | 3`), overtime flag, and ISO `YYYY-MM-DD` plan start date.
- `ScenarioSnapshot`: stable ID, editable name, immutable input snapshot, creation/update timestamps, and optional baseline marker.
- `DeliveryForecast`: adjusted workload, effective sprint capacity, estimated sprint count, calendar duration, completion date, capacity utilization, and modeled delivery buffer.
- `ScenarioComparisonRow`: scenario identity/name plus completion date, workload, sprint count, delay, and utilization for comparison/export.
- `ValidationIssue`: input field and readable validation message.
- `ScenarioPreset`: stable preset ID/name/description plus a complete validated `ScenarioInputs` snapshot.

## Ownership and boundaries

Inputs are persisted; derived forecasts are computed and not duplicated in storage. The signal store keeps the initial default plan as the comparison baseline and exposes derived forecast and delay state. Presets apply input snapshots through the store without replacing saved named scenarios. The repository validates current inputs and saved snapshots, including representable completion dates, during restore. Date strings remain ISO date-only values at persistence boundaries; calculations and display formatting use UTC date-only conversion to avoid timezone drift.

Velocity represents the team’s total sprint throughput, so team size is a planning descriptor and does not multiply velocity. User-facing decimal rounding is applied by Angular display pipes; calculations retain fractional precision.
