"""Fills an empty database with FAKE demo data (made-up names and phone numbers)."""
from datetime import date, time, timedelta

from django.core.management.base import BaseCommand

from clinic.models import Appointment, Doctor


class Command(BaseCommand):
    help = "Create fake demo doctors and appointments if the database is empty."

    def handle(self, *args, **options):
        if Doctor.objects.exists():
            self.stdout.write("Data already present, skipping demo seed.")
            return

        doctors = [
            Doctor.objects.create(name="Dr. Demo Adams", specialty="General Dentistry"),
            Doctor.objects.create(name="Dr. Demo Baker", specialty="Orthodontics"),
            Doctor.objects.create(name="Dr. Demo Clark", specialty="Endodontics"),
            Doctor.objects.create(name="Dr. Demo Davis", specialty="Pediatric Dentistry"),
        ]
        today = date.today()
        rows = [
            ("Sample Patient One", "0100000001", 0, time(10, 0), "Check-up", "confirmed"),
            ("Sample Patient Two", "0100000002", 0, time(11, 30), "Teeth cleaning", "pending"),
            ("Sample Patient Three", "0100000003", 1, time(9, 0), "Braces adjustment", "confirmed"),
            ("Sample Patient Four", "0100000004", 1, time(14, 0), "Root canal", "pending"),
            ("Sample Patient Five", "0100000005", 2, time(12, 0), "Child check-up", "pending"),
            ("Sample Patient Six", "0100000006", -1, time(16, 0), "Filling", "completed"),
        ]
        for i, (name, phone, offset, at, reason, status) in enumerate(rows):
            Appointment.objects.create(
                patient_name=name,
                patient_phone=phone,
                doctor=doctors[i % len(doctors)],
                appointment_date=today + timedelta(days=offset),
                appointment_time=at,
                reason=reason,
                status=status,
            )
        self.stdout.write("Seeded fake demo data.")
