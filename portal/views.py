from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import login

from victims.models import Victim
from rescue.models import RescueRecord
from hazard_map.models import Region, DisasterEvent as HazardDisasterEvent
from supply_api.models import Supply
from django.contrib.auth.decorators import login_required


def home(request):
    return render(request, "portal/index.html")


@login_required
def supplies_page(request):
    return render(request, "portal/supplies.html")


def stats_view(request):
    """
    Real, live counts pulled directly from the integrated UMEED database.
    No hardcoded/demo numbers - every figure here reflects an actual row count
    in the unified backend at request time.
    """
    individuals_rescued = Victim.objects.count()
    rescue_ids_issued = RescueRecord.objects.count()
    regions_monitored = Region.objects.count()
    active_operations = HazardDisasterEvent.objects.filter(status="active").count()
    supply_items = Supply.objects.count()
    critical_supplies = Supply.objects.filter(status="critical").count()

    return JsonResponse({
        "individuals_rescued": individuals_rescued,
        "rescue_ids_issued": rescue_ids_issued,
        "regions_monitored": regions_monitored,
        "active_operations": active_operations,
        "supply_items_tracked": supply_items,
        "critical_supplies": critical_supplies,
    })

