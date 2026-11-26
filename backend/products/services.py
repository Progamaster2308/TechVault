"""
Lógica de precios de TechVault.

- Patrón Strategy: cada estrategia sabe calcular el precio con su descuento.
- Patrón Facade: FinalPriceFacade oculta la selección de estrategia y el cálculo.
"""
import unicodedata
from abc import ABC, abstractmethod
from decimal import ROUND_HALF_UP, Decimal


def _normalize(text):
    text = unicodedata.normalize("NFKD", text or "")
    return "".join(c for c in text if not unicodedata.combining(c)).strip().lower()


class DiscountStrategy(ABC):
    name = "base"

    @abstractmethod
    def calculate(self, price: Decimal) -> Decimal: ...


class NoDiscountStrategy(DiscountStrategy):
    name = "Sin descuento"

    def calculate(self, price):
        return price


class ElectronicDiscountStrategy(DiscountStrategy):
    name = "Electrónica -10%"

    def calculate(self, price):
        return price * Decimal("0.90")


class PricingService:
    def __init__(self, strategy: DiscountStrategy):
        self.strategy = strategy

    def final_price(self, price: Decimal) -> Decimal:
        return self.strategy.calculate(price).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class FinalPriceFacade:
    @staticmethod
    def calculate(product):
        category_name = product.category.name if product.category_id else "General"
        strategy = (
            ElectronicDiscountStrategy() if _normalize(category_name) == "electronica" else NoDiscountStrategy()
        )
        final = PricingService(strategy).final_price(Decimal(product.price))
        return {
            "product_id": product.id,
            "product": product.name,
            "category": category_name,
            "strategy": strategy.name,
            "original_price": str(product.price),
            "final_price_with_discount": float(final),
        }
