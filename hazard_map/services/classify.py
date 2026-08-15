from hazard_map.models import HazardThreshold


def classify(hazard_type, value):
    """Look up the threshold row for this hazard type and decide green/blue/red."""
    threshold = HazardThreshold.objects.get(hazard_type=hazard_type)
    if value <= threshold.green_max:
        return "green"
    elif value <= threshold.blue_max:
        return "blue"
    return "red"
