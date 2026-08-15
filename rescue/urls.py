"""
URL routes for the Rescue ID Generator module.
"""

from django.urls import path

from .views import (
    drid_page_view,
    generate_id_view,
    health_view,
    search_rescue_view,
    rescue_records_view,
)

urlpatterns = [
    path("drid/", drid_page_view, name="drid"),
    path("generate-id/", generate_id_view, name="generate_id"),
    path("search/<str:rescue_id>/", search_rescue_view, name="search_rescue"),
    path("health/", health_view, name="health"),

    # Show all saved rescue records
    path("rescue-records/", rescue_records_view, name="rescue_records"),
]