from django.contrib import admin
from .models import Appointment, Doctor

@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "specialty", "is_active")
    search_fields = ("name", "specialty")

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        "id", "patient_name", "doctor", "appointment_date",
        "appointment_time", "status"
    )
    list_filter = ("status", "appointment_date", "doctor")
    search_fields = ("patient_name", "patient_phone", "doctor__name")
    date_hierarchy = "appointment_date"
