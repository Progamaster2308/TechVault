from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Usuario de TechVault con los campos extra `telefono` y `matricula`."""

    email = models.EmailField("email address", unique=True)
    telefono = models.CharField("teléfono", max_length=20, blank=True, default="")
    matricula = models.CharField("matrícula", max_length=30, blank=True, default="")

    class Meta:
        verbose_name = "usuario"
        verbose_name_plural = "usuarios"
        ordering = ["id"]

    def __str__(self):
        return f"{self.username} <{self.email}>"
