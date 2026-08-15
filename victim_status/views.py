from rest_framework import viewsets

from .models import Status
from .serializers import StatusSerializer


class StatusViewSet(viewsets.ModelViewSet):

    queryset = Status.objects.all()
    serializer_class = StatusSerializer

    def perform_create(self, serializer):

        status_update = serializer.save()

        victim = status_update.victim

        victim.status = status_update.final_status

        victim.save()