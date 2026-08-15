from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
from hazard_map.models import Region, HazardReading, DisasterEvent
from hazard_map.services.population import estimate_population


SEVERITY_WEIGHT = {"green": 1, "blue": 3, "red": 8}
FRESHNESS_WINDOW_MINUTES = 30


def get_latest_reading(region, hazard_type=None):
    cutoff = timezone.now() - timedelta(minutes=FRESHNESS_WINDOW_MINUTES)
    qs = HazardReading.objects.filter(region=region, timestamp__gte=cutoff)
    if hazard_type:
        qs = qs.filter(hazard_type=hazard_type)
    return qs.order_by("-timestamp").first()


def get_active_disaster(region):
    return DisasterEvent.objects.filter(
        affected_regions=region, status="active"
    ).first()


def worst_zone_color(region):
    cutoff = timezone.now() - timedelta(minutes=FRESHNESS_WINDOW_MINUTES)
    readings = HazardReading.objects.filter(
        region=region, timestamp__gte=cutoff
    ).order_by("-timestamp")

    seen_types = set()
    worst = "green"
    rank = {"green": 0, "blue": 1, "red": 2}

    for reading in readings:
        if reading.hazard_type in seen_types:
            continue
        seen_types.add(reading.hazard_type)
        if rank[reading.zone_color] > rank[worst]:
            worst = reading.zone_color

    return worst


@api_view(["GET"])
def zones_view(request):
    hazard_type = request.GET.get("hazard")
    regions = Region.objects.all()
    results = []

    for region in regions:
        if hazard_type:
            reading = get_latest_reading(region, hazard_type)
            zone_color = reading.zone_color if reading else "green"
        else:
            zone_color = worst_zone_color(region)

        disaster = get_active_disaster(region)
        population = estimate_population(region, disaster)
        priority = SEVERITY_WEIGHT.get(zone_color, 1) * population

        earthquake_reading = get_latest_reading(region, "earthquake")
        wind_reading = get_latest_reading(region, "wind")
        rain_reading = get_latest_reading(region, "rain")

        results.append({
            "id": region.id,
            "name": region.name,
            "state": region.state,
            "latitude": region.latitude,
            "longitude": region.longitude,
            "zone_color": zone_color,
            "estimated_population": population,
            "priority_score": priority,
            "earthquake_magnitude": earthquake_reading.value if earthquake_reading else None,
            "wind_speed": wind_reading.value if wind_reading else None,
            "rainfall": rain_reading.value if rain_reading else None,
        })

    return Response(results)


@api_view(["GET"])
def region_summary_view(request, region_id):
    try:
        region = Region.objects.get(id=region_id)
    except Region.DoesNotExist:
        return Response({"error": "Region not found"}, status=404)

    disaster = get_active_disaster(region)
    population = estimate_population(region, disaster)

    readings = []
    for hazard_type in ["earthquake", "wind", "rain"]:
        reading = get_latest_reading(region, hazard_type)
        if reading:
            readings.append({
                "hazard_type": hazard_type,
                "value": reading.value,
                "zone_color": reading.zone_color,
                "timestamp": reading.timestamp,
            })

    zone_color = worst_zone_color(region)
    priority = SEVERITY_WEIGHT.get(zone_color, 1) * population

    return Response({
        "region": region.name,
        "state": region.state,
        "latitude": region.latitude,
        "longitude": region.longitude,
        "estimated_population": population,
        "zone_color": zone_color,
        "priority_score": priority,
        "active_disaster": disaster.name if disaster else None,
        "readings": readings,
    })
