from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Supply
from .serializers import SupplySerializer


class SupplyViewSet(viewsets.ModelViewSet):
    queryset = Supply.objects.all()
    serializer_class = SupplySerializer

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Return aggregate summary counts."""
        all_items = Supply.objects.all()
        total = sum(s.quantity for s in all_items)
        low = all_items.filter(status='low').count()
        critical = all_items.filter(status='critical').count()
        warehouses = all_items.values('location').distinct().count()
        return Response({
            'total_items': total,
            'low_stock': low,
            'critical': critical,
            'warehouses': warehouses,
        })
