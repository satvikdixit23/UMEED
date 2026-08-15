from rest_framework import serializers
from .models import Shelter, ShelterAllocation


class ShelterSerializer(serializers.ModelSerializer):

    class Meta:
        model = Shelter
        fields = "__all__"


class ShelterAllocationSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShelterAllocation
        fields = "__all__"