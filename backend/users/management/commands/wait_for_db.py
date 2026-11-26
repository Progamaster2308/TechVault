import time

from django.core.management.base import BaseCommand
from django.db import connections
from django.db.utils import OperationalError


class Command(BaseCommand):
    """Espera a que MySQL acepte conexiones (refuerzo extra al healthcheck de Compose)."""

    help = "Espera hasta que la base de datos esté disponible."

    def add_arguments(self, parser):
        parser.add_argument("--retries", type=int, default=30)
        parser.add_argument("--delay", type=float, default=2.0)

    def handle(self, *args, **options):
        self.stdout.write("⏳ Esperando a la base de datos MySQL...")
        for attempt in range(1, options["retries"] + 1):
            try:
                connections["default"].ensure_connection()
                self.stdout.write(self.style.SUCCESS("✅ Base de datos disponible."))
                return
            except OperationalError as exc:
                self.stdout.write(f"   Intento {attempt}/{options['retries']}: {exc}")
                time.sleep(options["delay"])
        raise SystemExit("❌ No fue posible conectar con la base de datos.")
