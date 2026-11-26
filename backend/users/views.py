from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import connection
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    EmailOrUsernameTokenObtainPairSerializer,
    MeSerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()


class LoginView(TokenObtainPairView):
    """POST /api/v1/auth/token/ — Login con username o email + password."""

    serializer_class = EmailOrUsernameTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    """POST /api/v1/auth/register/ — Registro público de un nuevo cliente."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(generics.RetrieveAPIView):
    """GET /api/v1/auth/me/ — Datos personales del usuario autenticado."""

    serializer_class = MeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserApiViewSet(viewsets.ModelViewSet):
    """CRUD de usuarios: /api/v1/users/ (solo administradores / staff)."""

    queryset = User.objects.all().order_by("id")
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]

    def partial_update(self, request, *args, **kwargs):
        # Versión CORREGIDA del manual: ya NO se hace
        #   request.data["password"] = request.user.password
        # Si no se envía "password", el serializer conserva la contraseña actual
        # del usuario objetivo; si se envía, se cifra con set_password().
        return super().partial_update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        if self.get_object().pk == request.user.pk:
            return Response({"detail": "No puedes eliminar tu propia cuenta."}, status=status.HTTP_400_BAD_REQUEST)
        return super().destroy(request, *args, **kwargs)


class HealthView(APIView):
    """GET /api/v1/health/ — Estado del backend y de la conexión a MySQL."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        db = settings.DATABASES["default"]
        data = {
            "status": "ok",
            "service": "TechVault API (Django)",
            "timestamp": timezone.now().isoformat(),
            "database": {"engine": "MySQL", "host": db["HOST"], "name": db["NAME"], "connected": False},
        }
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT VERSION()")
                data["database"]["version"] = cursor.fetchone()[0]
            data["database"]["connected"] = True
            from products.models import Category, Product

            data["stats"] = {
                "users": User.objects.count(),
                "categories": Category.objects.count(),
                "products": Product.objects.count(),
            }
        except Exception as exc:  # pragma: no cover - solo diagnóstico
            data["status"] = "degraded"
            data["database"]["error"] = str(exc)
            return Response(data, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(data)
