from hazard_map.models import PopulationBaseline, HazardReading


def estimate_population(region, disaster_event=None):
    try:
        baseline = PopulationBaseline.objects.get(region=region)
    except PopulationBaseline.DoesNotExist:
        return 0

    baseline_population = baseline.baseline_population

    if disaster_event is None or disaster_event.status != "active":
        return baseline_population

    latest_reading = (
        HazardReading.objects.filter(region=region)
        .order_by("-timestamp")
        .first()
    )

    if latest_reading is None:
        return baseline_population

    if latest_reading.zone_color == "red":
        hours_active = _hours_since(disaster_event.start_date)
        decay_factor = max(0.20, (1 - 0.15) ** hours_active)
        return int(baseline_population * decay_factor)

    return baseline_population


def _hours_since(start_date):
    from django.utils import timezone
    delta = timezone.now() - start_date
    return delta.total_seconds() / 3600
