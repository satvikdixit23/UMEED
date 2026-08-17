from django.db import models
from django.contrib.auth.models import User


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

class UserProfile(models.Model):
    ORGANIZATION_TYPES = [
        ("RESCUE_AGENCY", "Rescue Agency"),
        ("RELIEF_NGO", "Relief NGO"),
        ("VOLUNTEER", "Volunteer"),
        ("GOVERNMENT", "Government Agency"),
        ("OTHER", "Other"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    full_name = models.CharField(max_length=150)

    organization = models.CharField(max_length=200)

    organization_type = models.CharField(
        max_length=30,
        choices=ORGANIZATION_TYPES
    )

    def __str__(self):
        return self.user.username