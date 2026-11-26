from django.db import models


class Category(models.Model):
    name = models.CharField("nombre", max_length=100, unique=True)

    class Meta:
        verbose_name = "categoría"
        verbose_name_plural = "categorías"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField("nombre", max_length=200)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products", verbose_name="categoría")
    description = models.TextField("descripción", blank=True, default="")
    price = models.DecimalField("precio", max_digits=10, decimal_places=2)
    is_active = models.BooleanField("activo", default=True)
    created_at = models.DateTimeField("creado", auto_now_add=True)

    class Meta:
        verbose_name = "producto"
        verbose_name_plural = "productos"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} (${self.price})"
