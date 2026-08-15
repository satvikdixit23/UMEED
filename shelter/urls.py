from rest_framework.routers import DefaultRouter

from .views import (
    ShelterViewSet,
    ShelterAllocationViewSet
)


router = DefaultRouter()


router.register(
    r'shelters',
    ShelterViewSet
)


router.register(
    r'shelter-allocations',
    ShelterAllocationViewSet
)


urlpatterns = router.urls