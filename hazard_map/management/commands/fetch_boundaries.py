import requests
import time
import json
from django.core.management.base import BaseCommand
from hazard_map.models import Region


class Command(BaseCommand):
    help = "Fetch real city boundary polygons from OpenStreetMap Nominatim"

    def handle(self, *args, **kwargs):
        regions = Region.objects.all()
        total = regions.count()
        found = 0
        missing = 0

        for i, region in enumerate(regions, start=1):
            url = "https://nominatim.openstreetmap.org/search"
            params = {
                "city": region.name,
                "state": region.state,
                "country": "India",
                "format": "geojson",
                "polygon_geojson": 1,
                "limit": 1,
            }
            headers = {"User-Agent": "SIH-HazardMap/1.0 (student hackathon project)"}

            try:
                response = requests.get(url, params=params, headers=headers, timeout=15)
                data = response.json()
                features = data.get("features", [])

                if features:
                    geometry = features[0]["geometry"]
                    if geometry["type"] in ("Polygon", "MultiPolygon"):
                        region.boundary_geojson = json.dumps(geometry)
                        region.save()
                        found += 1
                        self.stdout.write(f"[{i}/{total}] {region.name}: boundary found ({geometry['type']})")
                    else:
                        missing += 1
                        self.stdout.write(f"[{i}/{total}] {region.name}: only a point available, no polygon")
                else:
                    missing += 1
                    self.stdout.write(f"[{i}/{total}] {region.name}: not found on OSM")

            except requests.exceptions.RequestException as e:
                missing += 1
                self.stdout.write(f"[{i}/{total}] {region.name}: request failed ({e})")

            time.sleep(1.1)

        self.stdout.write(self.style.SUCCESS(
            f"Done. {found} boundaries found, {missing} cities will use circle fallback."
        ))
