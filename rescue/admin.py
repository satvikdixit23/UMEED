from django.contrib import admin

from .models import RescueRecord


@admin.register(RescueRecord)
class RescueRecordAdmin(admin.ModelAdmin):
    list_display = (
        "rescue_id",
        "full_name",
        "age",
        "gender",
        "disaster_type",
        "district",
        "city",
        "created_at",
    )
    search_fields = ("rescue_id", "full_name", "city", "district")
    list_filter = ("disaster_type", "gender", "rescue_priority", "rescue_status")
    ordering = ("-created_at",)
