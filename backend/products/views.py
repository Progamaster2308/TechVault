from django.shortcuts import get_object_or_404
from rest_framework import permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer
from .services import FinalPriceFacade


class CategoryViewSet(viewsets.ModelViewSet):
    """/products/categories/ — lectura pública; crear/editar requiere JWT."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


class ProductViewSet(viewsets.ModelViewSet):
    """/products/products/ — catálogo de tecnología (requiere JWT)."""

    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated]


class FinalPriceFacadeView(APIView):
    """GET /products/precio-final/<id>/ — precio final con descuento dinámico (Strategy + Facade)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        product = get_object_or_404(Product.objects.select_related("category"), pk=pk)
        return Response(FinalPriceFacade.calculate(product))
