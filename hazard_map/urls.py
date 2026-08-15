from django.urls import path
from hazard_map import api_views

urlpatterns = [
    path("zones/", api_views.zones_view, name="zones"),
    path("regions/<int:region_id>/summary/", api_views.region_summary_view, name="region-summary"),
]
