from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppointmentViewSet, DoctorViewSet, dashboard_stats

router = DefaultRouter()
router.register("appointments", AppointmentViewSet, basename="appointment")
router.register("doctors", DoctorViewSet, basename="doctor")

urlpatterns = [
    path("dashboard/", dashboard_stats, name="dashboard-stats"),
    path("", include(router.urls)),
]
