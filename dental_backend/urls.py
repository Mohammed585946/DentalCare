
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def home(request):
    return JsonResponse({
        "project": "Dental Clinic API",
        "status": "Running",
        "message": "Welcome to Dental Clinic Backend"
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("clinic.urls")),
]
