from django.db import models


class DisasterEvent(models.Model):
    DISASTER_TYPES = [
        ("FLOOD", "Flood"),
        ("EARTHQUAKE", "Earthquake"),
        ("CYCLONE", "Cyclone"),
        ("LANDSLIDE", "Landslide"),
        ("FIRE", "Fire"),
        ("OTHER", "Other"),
    ]

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("COMPLETED", "Completed"),
    ]

    name = models.CharField(max_length=200)

    disaster_type = models.CharField(
        max_length=20,
        choices=DISASTER_TYPES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="ACTIVE"
    ) 

    
    affected_regions = models.ManyToManyField(
    "Region",
    blank=True,
    related_name="disaster_events"
    )

    start_date = models.DateTimeField()

    end_date = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name

class Region(models.Model):
    name = models.CharField(max_length=200)

    state = models.CharField(max_length=100)

    latitude = models.FloatField()

    longitude = models.FloatField()

    boundary_geojson = models.JSONField(
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.name}, {self.state}"