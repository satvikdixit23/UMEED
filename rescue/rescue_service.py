"""
Business logic for rescue registration.

Rescue records are stored permanently in the Django database.
"""

from django.db import IntegrityError, transaction
from django.utils import timezone

from .id_generator import generate_rescue_id, get_city_code, get_disaster_code
from .utils import normalize_option
from .validator import validate_rescue_data
from .models import RescueRecord


class RescueValidationError(Exception):
    """Raised when rescue input validation fails."""

    def __init__(self, errors):
        self.errors = errors
        super().__init__("Rescue data validation failed.")


# ---------------------------------------------------------------------------
# Database functions
# ---------------------------------------------------------------------------

def save_rescue_record(rescue_record):
    """
    Save one rescue record permanently in the database.
    """

    RescueRecord.objects.create(
        rescue_id=rescue_record["rescue_id"],
        full_name=rescue_record["full_name"],
        age=rescue_record["age"],
        gender=rescue_record["gender"],
        phone_number=rescue_record["phone_number"],
        email=rescue_record["email"],
        blood_group=rescue_record["blood_group"],
        disaster_type=rescue_record["disaster_type"],
        state=rescue_record["state"],
        district=rescue_record["district"],
        city=rescue_record["city"],
        rescue_priority=rescue_record["rescue_priority"],
        rescue_status=rescue_record["rescue_status"],
        medical_condition=rescue_record["medical_condition"],
        family_members=rescue_record["family_members"],
        emergency_contact=rescue_record["emergency_contact"],
        created_at=rescue_record["created_at"],
    )

    return True


def get_rescue_record(rescue_id):
    """
    Fetch one rescue record permanently from the database.
    """

    try:
        record = RescueRecord.objects.get(rescue_id=rescue_id)
    except RescueRecord.DoesNotExist:
        return None

    return {
        "rescue_id": record.rescue_id,
        "full_name": record.full_name,
        "age": record.age,
        "gender": record.gender,
        "phone_number": record.phone_number,
        "email": record.email,
        "blood_group": record.blood_group,
        "disaster_type": record.disaster_type,
        "state": record.state,
        "district": record.district,
        "city": record.city,
        "rescue_priority": record.rescue_priority,
        "rescue_status": record.rescue_status,
        "medical_condition": record.medical_condition,
        "family_members": record.family_members,
        "emergency_contact": record.emergency_contact,
        "created_at": record.created_at.isoformat(),
    }


def update_rescue_status(rescue_id, rescue_status):
    """
    Update a rescue status in the database.
    """

    updated = RescueRecord.objects.filter(
        rescue_id=rescue_id
    ).update(
        rescue_status=rescue_status
    )

    return updated > 0


def get_next_sequence_number(disaster_type, city, generated_at):
    """
    Get the next global Rescue ID sequence number.

    The sequence is shared across all disaster types, cities,
    states and dates.

    Example:
        FLD-KNP-20260809-0001
        EQK-LKO-20260809-0002
        FLD-PAT-20260810-0003

    The highest existing suffix is used instead of row count,
    so deleting a record cannot cause an old DRID to be reused.
    """

    existing_ids = RescueRecord.objects.values_list(
        "rescue_id",
        flat=True
    )

    highest_sequence = 0

    for rescue_id in existing_ids:
        suffix = rescue_id.rsplit("-", 1)[-1]

        if suffix.isdigit():
            highest_sequence = max(
                highest_sequence,
                int(suffix)
            )

    return highest_sequence + 1


# ---------------------------------------------------------------------------
# Rescue registration
# ---------------------------------------------------------------------------

def register_rescue(data):
    """
    Validate data, generate a Rescue ID,
    and permanently save the rescue record.
    """

    errors = validate_rescue_data(data)

    if errors:
        raise RescueValidationError(errors)

    generated_at = timezone.now()

    rescue_record = {
        "full_name": data.get("full_name", "").strip(),
        "age": int(data["age"]),
        "gender": data.get("gender", "").strip(),
        "phone_number": data.get("phone_number", "").strip(),
        "email": data.get("email", "").strip(),
        "blood_group": data.get("blood_group", "").strip(),
        "disaster_type": data.get("disaster_type", "").strip(),
        "state": data.get("state", "").strip(),
        "district": data.get("district", "").strip(),
        "city": data.get("city", "").strip(),
        "rescue_priority": data.get("rescue_priority", "").strip(),
        "rescue_status": data.get("rescue_status", "").strip(),
        "medical_condition": data.get("medical_condition", "").strip(),
        "family_members": int(data.get("family_members") or 0),
        "emergency_contact": data.get("emergency_contact", "").strip(),
        "created_at": generated_at,
    }

    # The database unique constraint is the final authority for uniqueness.
    # If two requests race for the same sequence number, retry with the next
    # sequence rather than exposing a database error to the user.
    for _ in range(5):
        sequence_number = get_next_sequence_number(
            disaster_type=rescue_record["disaster_type"],
            city=rescue_record["city"],
            generated_at=generated_at,
        )

        rescue_id = generate_rescue_id(
            disaster_type=rescue_record["disaster_type"],
            city=rescue_record["city"],
            sequence_number=sequence_number,
            generated_at=generated_at,
        )

        rescue_record["rescue_id"] = rescue_id

        try:
            with transaction.atomic():
                save_rescue_record(rescue_record)
            break
        except IntegrityError:
            continue
    else:
        raise RuntimeError("Unable to allocate a unique Rescue ID.")

    return {
        "success": True,
        "message": "Rescue Registered Successfully",
        "rescue_id": rescue_id,
        "record": {
            "rescue_id": rescue_record["rescue_id"],
            "full_name": rescue_record["full_name"],
            "age": rescue_record["age"],
            "gender": rescue_record["gender"],
            "phone_number": rescue_record["phone_number"],
            "email": rescue_record["email"],
            "blood_group": rescue_record["blood_group"],
            "disaster_type": rescue_record["disaster_type"],
            "state": rescue_record["state"],
            "district": rescue_record["district"],
            "city": rescue_record["city"],
            "rescue_priority": rescue_record["rescue_priority"],
            "rescue_status": rescue_record["rescue_status"],
            "medical_condition": rescue_record["medical_condition"],
            "family_members": rescue_record["family_members"],
            "emergency_contact": rescue_record["emergency_contact"],
            "created_at": generated_at.isoformat(),
        },
        "timestamp": generated_at.replace(microsecond=0).isoformat(),
    }


def search_rescue(rescue_id):
    """
    Search for a rescue record in the permanent database.
    """

    return get_rescue_record(rescue_id)