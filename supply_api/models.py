from django.db import models


class Supply(models.Model):
    CATEGORY_CHOICES = [
        ('food', 'Food'),
        ('water', 'Water'),
        ('medical', 'Medical'),
        ('shelter', 'Shelter'),
        ('equipment', 'Equipment'),
    ]
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('low', 'Low Stock'),
        ('critical', 'Critical'),
    ]

    name = models.CharField(max_length=255)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    quantity = models.IntegerField(default=0)
    min_stock = models.IntegerField(default=0)
    unit = models.CharField(max_length=50, default='units')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    location = models.CharField(max_length=255, blank=True, default='')
    last_updated = models.DateField(auto_now=True)

    class Meta:
        ordering = ['-last_updated']

    def __str__(self):
        return f"{self.name} ({self.get_category_display()}) — {self.quantity} {self.unit}"
