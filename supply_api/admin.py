from django.contrib import admin
from .models import Supply

@admin.register(Supply)
class SupplyAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'quantity', 'min_stock', 'status', 'location', 'last_updated')
    list_filter = ('category', 'status', 'location')
    search_fields = ('name', 'location')
