from django.shortcuts import render


def map_view(request):
    return render(request, "hazard_map/map.html")
