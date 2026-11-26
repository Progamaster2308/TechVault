"""Rutas principales de TechVault API."""
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import RedirectView
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework import permissions

from users.views import HealthView

schema_view = get_schema_view(
    openapi.Info(
        title="TechVault API - Sistema de Gestión y Tienda Tecnológica",
        default_version="v1",
        description=(
            "API RESTful con Django REST Framework, SimpleJWT y MySQL. "
            "Gestión de usuarios (con teléfono y matrícula), categorías, productos "
            "y cálculo de precio final con los patrones Strategy + Facade."
        ),
        contact=openapi.Contact(email="admin@techvault.com"),
        license=openapi.License(name="MIT"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    # http://localhost:8000/ redirige directamente a la documentación Swagger
    path("", RedirectView.as_view(url="/swagger/", permanent=False)),
    path("admin/", admin.site.urls),
    # Documentación OpenAPI
    re_path(r"^swagger(?P<format>\.json|\.yaml)$", schema_view.without_ui(cache_timeout=0), name="schema-json"),
    path("swagger/", schema_view.with_ui("swagger", cache_timeout=0), name="schema-swagger-ui"),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
    # API
    path("api/v1/health/", HealthView.as_view(), name="health"),
    path("api/v1/", include("users.urls")),
    path("products/", include("products.urls")),
]
