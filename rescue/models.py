from django.db import models


class RescueRecord(models.Model):
    rescue_id = models.CharField(max_length=50, unique=True)

    full_name = models.CharField(max_length=100)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=20, blank=True)

    phone_number = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    blood_group = models.CharField(max_length=10, blank=True)

    disaster_type = models.CharField(max_length=50)
    state = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    city = models.CharField(max_length=100)

    rescue_priority = models.CharField(max_length=20, blank=True)
    rescue_status = models.CharField(max_length=30, blank=True)

    medical_condition = models.TextField(blank=True)
    family_members = models.IntegerField(blank=True, null=True)

    emergency_contact = models.CharField(max_length=20, blank=True)

    created_at = models.DateTimeField()

    def __str__(self):
        return self.rescue_id;