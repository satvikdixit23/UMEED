from rest_framework import serializers


class ZoneSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    state = serializers.CharField()
    latitude = serializers.FloatField()
    longitude = serializers.FloatField()
    zone_color = serializers.CharField()
    estimated_population = serializers.IntegerField()
    priority_score = serializers.FloatField()
