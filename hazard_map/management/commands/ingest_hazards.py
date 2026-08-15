import requests
import time
from django.core.cache import cache
from django.core.management.base import BaseCommand
from django.utils import timezone
from hazard_map.models import Region, HazardReading, DisasterEvent
from hazard_map.fixtures.fallback_hazards import FALLBACK_WIND_RAIN
from hazard_map.services.classify import classify

CACHE_TIMEOUT = 600  # 10 minutes


class Command(BaseCommand):
    help = "Fetch live earthquake, wind, and rain data, classify, and auto-manage disaster events"

    def handle(self, *args, **kwargs):
        self.fetch_earthquake_data()
        self.fetch_wind_rain_data()
        self.sync_disaster_events()
        self.stdout.write(self.style.SUCCESS("Ingestion complete."))

    def fetch_earthquake_data(self):
        self.stdout.write("Fetching earthquake data from USGS...")

        cache_key = "usgs_earthquake_data"
        quakes = cache.get(cache_key)

        if quakes is not None:
            self.stdout.write("Using cached USGS data (fetched within last 10 min).")
        else:
            url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
            params = {
                "format": "geojson",
                "starttime": "now-1day",
                "minmagnitude": "2.5",
            }
            try:
                response = requests.get(url, params=params, timeout=15)
                data = response.json()
                quakes = data.get("features", [])
                cache.set(cache_key, quakes, CACHE_TIMEOUT)
            except requests.exceptions.RequestException as e:
                self.stdout.write(f"USGS request failed ({e}), assuming no earthquakes.")
                quakes = []

        self.stdout.write(f"Found {len(quakes)} earthquakes in the last 24 hours.")

        regions = Region.objects.all()

        for region in regions:
            closest_magnitude = None
            closest_distance = 300

            for quake in quakes:
                quake_lng, quake_lat, _ = quake["geometry"]["coordinates"]
                magnitude = quake["properties"]["mag"]
                if magnitude is None:
                    continue

                distance = self.haversine(region.latitude, region.longitude, quake_lat, quake_lng)

                if distance <= closest_distance:
                    if closest_magnitude is None or magnitude > closest_magnitude:
                        closest_magnitude = magnitude

            if closest_magnitude is not None:
                zone_color = classify("earthquake", closest_magnitude)
                HazardReading.objects.create(
                    region=region,
                    hazard_type="earthquake",
                    value=closest_magnitude,
                    zone_color=zone_color,
                    source="usgs",
                )
                self.stdout.write(f"{region.name}: earthquake magnitude {closest_magnitude} -> {zone_color}")
            else:
                HazardReading.objects.create(
                    region=region,
                    hazard_type="earthquake",
                    value=0.0,
                    zone_color="green",
                    source="usgs",
                )
                self.stdout.write(f"{region.name}: no nearby earthquake -> green")

    def fetch_wind_rain_data(self):
        self.stdout.write("Fetching wind + rain data from Open-Meteo...")
        regions = Region.objects.all()

        for region in regions:
            cache_key = f"open_meteo_{region.id}"
            cached = cache.get(cache_key)

            if cached is not None:
                wind_speed = cached["wind_speed_10m"]
                rain = cached["precipitation"]
                self.stdout.write(f"{region.name}: using cached wind/rain data.")
            else:
                url = "https://api.open-meteo.com/v1/forecast"
                params = {
                    "latitude": region.latitude,
                    "longitude": region.longitude,
                    "current": "wind_speed_10m,precipitation",
                }
                try:
                    response = requests.get(url, params=params, timeout=10)
                    data = response.json()
                    current = data.get("current", {})
                    wind_speed = current.get("wind_speed_10m")
                    rain = current.get("precipitation")

                    if wind_speed is not None and rain is not None:
                        cache.set(
                            cache_key,
                            {"wind_speed_10m": wind_speed, "precipitation": rain},
                            CACHE_TIMEOUT,
                        )
                except requests.exceptions.RequestException as e:
                    self.stdout.write(f"{region.name}: request failed ({e}), using fallback data.")
                    fallback = FALLBACK_WIND_RAIN.get(region.name)
                    if fallback:
                        wind_speed = fallback["wind_speed_10m"]
                        rain = fallback["precipitation"]
                    else:
                        wind_speed = None
                        rain = None

            if wind_speed is not None:
                wind_zone = classify("wind", wind_speed)
                HazardReading.objects.create(
                    region=region,
                    hazard_type="wind",
                    value=wind_speed,
                    zone_color=wind_zone,
                    source="open-meteo",
                )
                self.stdout.write(f"{region.name}: wind {wind_speed} km/h -> {wind_zone}")

            if rain is not None:
                rain_zone = classify("rain", rain)
                HazardReading.objects.create(
                    region=region,
                    hazard_type="rain",
                    value=rain,
                    zone_color=rain_zone,
                    source="open-meteo",
                )
                self.stdout.write(f"{region.name}: rain {rain} mm -> {rain_zone}")

            time.sleep(0.5)

    def sync_disaster_events(self):
        self.stdout.write("Syncing disaster events with live conditions...")
        regions = Region.objects.all()

        for region in regions:
            latest_by_type = {}
            for hazard_type in ["earthquake", "wind", "rain"]:
                reading = (
                    HazardReading.objects.filter(region=region, hazard_type=hazard_type)
                    .order_by("-timestamp")
                    .first()
                )
                if reading:
                    latest_by_type[hazard_type] = reading

            is_red = any(r.zone_color == "red" for r in latest_by_type.values())

            active_event = DisasterEvent.objects.filter(
                affected_regions=region, status="active"
            ).first()

            if is_red and not active_event:
                worst_type = next(
                    (t for t, r in latest_by_type.items() if r.zone_color == "red"),
                    "unknown",
                )
                event = DisasterEvent.objects.create(
                    name=f"Auto-detected {worst_type} event - {region.name}",
                    disaster_type=worst_type,
                    status="active",
                    start_date=timezone.now(),
                )
                event.affected_regions.add(region)
                self.stdout.write(f"{region.name}: RED detected -> auto-created active disaster event")

            elif not is_red and active_event:
                active_event.status = "resolved"
                active_event.end_date = timezone.now()
                active_event.save()
                self.stdout.write(f"{region.name}: conditions normal -> auto-resolved disaster event")

    def haversine(self, lat1, lon1, lat2, lon2):
        from math import radians, sin, cos, sqrt, atan2

        R = 6371
        dlat = radians(lat2 - lat1)
        dlon = radians(lon2 - lon1)
        a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
        c = 2 * atan2(sqrt(a), sqrt(1 - a))
        return R * c
