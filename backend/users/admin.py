from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("id", "username", "email", "first_name", "last_name", "telefono", "matricula", "is_staff", "is_active")
    list_filter = ("is_staff", "is_active", "is_superuser")
    search_fields = ("username", "email", "matricula", "telefono")
    ordering = ("id",)
    fieldsets = BaseUserAdmin.fieldsets + (("Datos TechVault", {"fields": ("telefono", "matricula")}),)
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Datos TechVault", {"fields": ("email", "first_name", "last_name", "telefono", "matricula")}),
    )
