from django.db import models


class Region(models.Model):
    name = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    latitude = models.FloatField()
    longitude = models.FloatField()
    boundary_geojson = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.name}, {self.state}"


class HazardThreshold(models.Model):
    hazard_type = models.CharField(max_length=20)
    green_max = models.FloatField()
    blue_max = models.FloatField()
    unit = models.CharField(max_length=20)

    def __str__(self):
        return self.hazard_type


class DisasterEvent(models.Model):
    name = models.CharField(max_length=150)
    disaster_type = models.CharField(max_length=50)
    status = models.CharField(max_length=20, choices=[("active", "Active"), ("resolved", "Resolved")])
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)
    affected_regions = models.ManyToManyField(Region)

    def __str__(self):
        return self.name


class HazardReading(models.Model):
    region = models.ForeignKey(Region, on_delete=models.CASCADE)
    disaster_event = models.ForeignKey(DisasterEvent, null=True, blank=True, on_delete=models.SET_NULL)
    hazard_type = models.CharField(max_length=20)
    value = models.FloatField()
    zone_color = models.CharField(max_length=10)
    source = models.CharField(max_length=50)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.region} - {self.hazard_type}: {self.value} ({self.zone_color})"


class PopulationBaseline(models.Model):
    region = models.OneToOneField(Region, on_delete=models.CASCADE)
    baseline_population = models.IntegerField()
    source = models.CharField(max_length=50, default="census_2011")

    def __str__(self):
        return f"{self.region} - {self.baseline_population}"


class PopulationEstimate(models.Model):
    region = models.ForeignKey(Region, on_delete=models.CASCADE)
    disaster_event = models.ForeignKey(DisasterEvent, null=True, blank=True, on_delete=models.SET_NULL)
    estimated_population = models.IntegerField()
    source = models.CharField(max_length=50)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.region} - {self.estimated_population} ({self.source})"
