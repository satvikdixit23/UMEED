from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from hazard_map.page_views import map_view as hazard_map_view
from portal import views as portal_views
from umeed_core import views as core_views

def api_status(request):
    return HttpResponse("Welcome to DRMS Backend API")

urlpatterns = [
    path("", portal_views.home, name="home"),
    path("signup/", core_views.signup_view, name="signup"),
    path("login/", core_views.login_view, name="login"),
    path("logout/", core_views.logout_view, name="logout"),
    path("profile/", core_views.profile_view, name="profile"),
    path("resources/", portal_views.supplies_page, name="resources"),
    path("api/status/", api_status),
    path("admin/", admin.site.urls),
    path("api/", include("victims.urls")),
    path("api/", include("transport.urls")),
    path("api/", include("medical.urls")),
    path("api/", include("shelter.urls")),
    path("api/", include("relief.urls")),
    path("api/", include("tracking.urls")),
    path(
    "api/",
    include("victim_status.urls")
),
    path("api/", include("rescue.urls")),
    path("api/hazard/", include("hazard_map.urls")),
    path("hazard-map/", hazard_map_view, name="hazard-map-page"),
    path("api/", include("supply_api.urls")),
    path("api/portal/", include("portal.urls")),
]