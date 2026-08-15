from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status

from .models import Shelter, ShelterAllocation
from .serializers import ShelterSerializer, ShelterAllocationSerializer


class ShelterViewSet(viewsets.ModelViewSet):

    queryset = Shelter.objects.all()
    serializer_class = ShelterSerializer


class ShelterAllocationViewSet(viewsets.ModelViewSet):

    queryset = ShelterAllocation.objects.all()
    serializer_class = ShelterAllocationSerializer

    def create(self, request, *args, **kwargs):

        victim_id = request.data.get("victim")
        shelter_id = request.data.get("shelter")

        if not victim_id or not shelter_id:
            return Response(
                {
                    "error": "Victim and shelter are required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            shelter = Shelter.objects.get(id=shelter_id)

        except Shelter.DoesNotExist:
            return Response(
                {
                    "error": "Shelter not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Check available beds
        if shelter.available_beds <= 0:
            return Response(
                {
                    "error": "No beds available in this shelter."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create allocation
        serializer = self.get_serializer(data=request.data)

        if serializer.is_valid():

            allocation = serializer.save(
                status="Allocated"
            )

            # Get victim
            victim = allocation.victim

            # Update victim location and status
            victim.current_location = shelter.shelter_name
            victim.status = "Shelter Allocated"
            victim.save()

            # Decrease available beds
            shelter.available_beds -= 1

            # If no beds remain, mark shelter as Full
            if shelter.available_beds == 0:
                shelter.status = "Full"

            shelter.save()

            return Response(
                {
                    "message": "Victim allocated successfully.",
                    "allocation": ShelterAllocationSerializer(
                        allocation
                    ).data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )