from rest_framework import serializers
from .models import Appointment, Doctor

class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = ["id", "name", "specialty", "is_active"]

class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.name", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Appointment
        fields = [
            "id", "patient_name", "patient_phone", "doctor",
            "doctor_name", "appointment_date", "appointment_time",
            "reason", "status", "status_label", "created_at",
        ]
