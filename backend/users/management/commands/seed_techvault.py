import os
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from products.models import Category, Product

User = get_user_model()

DEMO_USERS = [
    {
        "username": os.getenv("DJANGO_SUPERUSER_USERNAME", "admin"),
        "email": os.getenv("DJANGO_SUPERUSER_EMAIL", "admin@techvault.com"),
        "password": os.getenv("DJANGO_SUPERUSER_PASSWORD", "admin123"),
        "first_name": "Brian", "last_name": "De Jesús",
        "telefono": "+52 55 1234 5678", "matricula": "TECH-ADM-001",
        "is_staff": True, "is_superuser": True,
    },
    {
        "username": "progamaster", "email": "progamaster@techvault.com", "password": "progamaster",
        "first_name": "Master", "last_name": "Developer",
        "telefono": "+52 81 9876 5432", "matricula": "TECH-DEV-042",
        "is_staff": True, "is_superuser": False,
    },
    {
        "username": "carlos_lopez", "email": "carlos.lopez@techvault.com", "password": "cliente2024",
        "first_name": "Carlos", "last_name": "López",
        "telefono": "+52 33 5555 8899", "matricula": "TECH-CLI-105",
        "is_staff": False, "is_superuser": False,
    },
]

CATEGORIES = ["Electronica", "Accesorios & Periféricos", "Componentes PC", "General"]

PRODUCTS = [
    ("Laptop Gamer Nitro RTX 4070", "Electronica",
     'Laptop para renderizado 3D y gaming extremo, pantalla 16" QHD 165Hz', "1399.99"),
    ("Smartphone Pro Max 5G", "Electronica",
     "Terminal móvil de última generación con procesador de 3nm y cámara 200MP", "949.50"),
    ("Teclado Mecánico Inalámbrico RGB", "Accesorios & Periféricos",
     "Switches ópticos intercambiables, estructura de aluminio y conectividad triple", "89.99"),
    ("SSD NVMe PCIe 4.0 2TB", "Componentes PC",
     "Disco de estado sólido de ultra alta velocidad hasta 7450 MB/s", "159.00"),
]


class Command(BaseCommand):
    """
    Carga datos iniciales de TechVault. Es IDEMPOTENTE: si los registros ya
    existen (por ejemplo, después de `docker compose down` + `up`), no los duplica
    ni toca las contraseñas, así la prueba de persistencia no se altera.
    """

    help = "Crea usuarios demo, categorías y productos si aún no existen."

    def handle(self, *args, **options):
        if os.getenv("SEED_DEMO_DATA", "True").lower() not in ("1", "true", "yes"):
            self.stdout.write("SEED_DEMO_DATA desactivado; no se cargan datos demo.")
            return

        created_users = 0
        for data in DEMO_USERS:
            data = dict(data)
            password = data.pop("password")
            if User.objects.filter(username=data["username"]).exists() or \
                    User.objects.filter(email__iexact=data["email"]).exists():
                continue
            user = User(**data)
            user.set_password(password)
            user.save()
            created_users += 1

        categories = {}
        for name in CATEGORIES:
            categories[name], _ = Category.objects.get_or_create(name=name)

        created_products = 0
        for name, cat, description, price in PRODUCTS:
            _, created = Product.objects.get_or_create(
                name=name,
                defaults={"category": categories[cat], "description": description, "price": Decimal(price)},
            )
            created_products += int(created)

        self.stdout.write(self.style.SUCCESS(
            f"🌱 Seed TechVault: {created_users} usuarios nuevos, {created_products} productos nuevos. "
            f"Total usuarios en MySQL: {User.objects.count()}"
        ))
