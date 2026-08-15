import json

from django.db import connection
from django.test import TestCase
from django.urls import reverse

from .models import RescueRecord


VALID_PAYLOAD = {
    "full_name": "Ravi Kumar",
    "age": 28,
    "gender": "Male",
    "phone_number": "9876543210",
    "email": "ravi@example.com",
    "blood_group": "O+",
    "disaster_type": "Flood",
    "state": "Uttar Pradesh",
    "district": "Kanpur Nagar",
    "city": "Kanpur",
    "rescue_priority": "high",
    "rescue_status": "pending",
    "medical_condition": "No known medical concern",
    "family_members": 2,
    "emergency_contact": "9876543211",
}


class DRIDGenerationTests(TestCase):

    def post_payload(self, payload=None):
        data = payload or VALID_PAYLOAD
        return self.client.post(
            reverse("generate_id"),
            data=json.dumps(data),
            content_type="application/json",
        )

    def test_valid_data_generates_and_saves_drid(self):
        response = self.post_payload()

        self.assertEqual(response.status_code, 201)
        body = response.json()

        self.assertTrue(body["success"])
        self.assertRegex(
            body["rescue_id"],
            r"^FLD-KNP-\d{8}-\d{4}$",
        )
        self.assertTrue(
            RescueRecord.objects.filter(
                rescue_id=body["rescue_id"]
            ).exists()
        )

    def test_generated_drid_is_unique(self):
        first = self.post_payload()
        second = self.post_payload()

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        self.assertNotEqual(
            first.json()["rescue_id"],
            second.json()["rescue_id"],
        )

    def test_invalid_age_is_rejected(self):
        payload = VALID_PAYLOAD.copy()
        payload["age"] = -5

        response = self.post_payload(payload)

        self.assertEqual(response.status_code, 400)
        self.assertIn("age", response.json()["errors"])

    def test_empty_name_is_rejected(self):
        payload = VALID_PAYLOAD.copy()
        payload["full_name"] = ""

        response = self.post_payload(payload)

        self.assertEqual(response.status_code, 400)
        self.assertIn("name", response.json()["errors"])

    def test_required_fields_are_validated(self):
        payload = VALID_PAYLOAD.copy()
        payload["city"] = ""
        payload["disaster_type"] = ""

        response = self.post_payload(payload)

        self.assertEqual(response.status_code, 400)
        errors = response.json()["errors"]
        self.assertIn("city", errors)
        self.assertIn("disaster_type", errors)

    def test_record_remains_available_after_database_connection_reopens(self):
        response = self.post_payload()
        rescue_id = response.json()["rescue_id"]

        connection.close()

        saved = RescueRecord.objects.get(rescue_id=rescue_id)
        self.assertEqual(saved.full_name, "Ravi Kumar")
        self.assertEqual(saved.city, "Kanpur")

    def test_drid_page_is_independently_accessible(self):
        response = self.client.get(reverse("drid"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "DISASTER RESCUE ID (DRID) GENERATION")
