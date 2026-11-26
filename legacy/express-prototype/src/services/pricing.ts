import { store, Product } from '../models/store.js';

// Strategy Pattern Interface
export interface DiscountStrategy {
  calculateDiscount(price: number): number;
}

// Strategy 1: Sin descuento
export class NoDiscountStrategy implements DiscountStrategy {
  calculateDiscount(price: number): number {
    return price;
  }
}

// Strategy 2: Descuento por categoría electrónica (10%)
export class ElectronicDiscountStrategy implements DiscountStrategy {
  calculateDiscount(price: number): number {
    return price * 0.90;
  }
}

// Service Layer using the strategy
export class PricingService {
  private strategy: DiscountStrategy;

  constructor(strategy: DiscountStrategy) {
    this.strategy = strategy;
  }

  getFinalPrice(price: number): number {
    return this.strategy.calculateDiscount(price);
  }
}

// Facade Result Interface matching Django FinalPriceFacadeView
export interface FinalPriceResult {
  product: string;
  category: string;
  original_price: string;
  final_price_with_discount: number;
}

// Structural Pattern: Facade (Fachada) para simplificar la lógica de precios y descuentos
export class FinalPriceFacade {
  public static calculateFinalPrice(product: Product): FinalPriceResult {
    const category = store.getCategory(product.category);
    const categoryName = category ? category.name : 'General';

    // Selección dinámica de estrategia según la categoría (Strategy Pattern)
    const strategy: DiscountStrategy = categoryName.toLowerCase() === 'electronica'
      ? new ElectronicDiscountStrategy()
      : new NoDiscountStrategy();

    // Uso de la capa de servicios a través de la Fachada
    const pricingService = new PricingService(strategy);
    const rawPrice = parseFloat(product.price);
    const finalPrice = pricingService.getFinalPrice(rawPrice);

    return {
      product: product.name,
      category: categoryName,
      original_price: product.price,
      final_price_with_discount: Number(finalPrice.toFixed(2))
    };
  }
}
