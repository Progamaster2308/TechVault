from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, FinalPriceFacadeView, ProductViewSet

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="categories")
router.register(r"products", ProductViewSet, basename="products")

urlpatterns = [
    path("precio-final/<int:pk>/", FinalPriceFacadeView.as_view(), name="precio-final"),
    path("", include(router.urls)),
]
