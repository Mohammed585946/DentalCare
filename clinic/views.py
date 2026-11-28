from datetime import date
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Appointment, Doctor
from .serializers import AppointmentSerializer, DoctorSerializer

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.select_related("doctor").all()
    serializer_class = AppointmentSerializer

class DoctorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Doctor.objects.filter(is_active=True).order_by("name")
    serializer_class = DoctorSerializer

@api_view(["GET"])
def dashboard_stats(request):
    today = date.today()
    appointments = Appointment.objects.all()
    return Response({
        "total_appointments": appointments.count(),
        "today_appointments": appointments.filter(appointment_date=today).count(),
        "pending_appointments": appointments.filter(status="pending").count(),
        "total_doctors": Doctor.objects.filter(is_active=True).count(),
    })
