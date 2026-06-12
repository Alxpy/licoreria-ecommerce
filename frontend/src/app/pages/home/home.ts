import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { ProductsService, Product } from '../../core/services/products.service';
import { CartService } from '../../core/services/cart.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmIconImports } from '@spartan-ng/helm/icon';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    NgFor,
    NgIf,
    DecimalPipe,
    HlmButtonImports,
    HlmCardImports,
    HlmBadgeImports,
    HlmIconImports
  ],
  templateUrl: './home.html'
})
export class HomeComponent {
  private readonly productsService = inject(ProductsService);
  private readonly cartService = inject(CartService);

  readonly featuredProducts = signal<Product[]>([]);

  readonly categories = [
    { name: 'Whisky', icon: '🥃', slug: 'Whisky', desc: 'Maltas y Blends selectos' },
    { name: 'Vinos', icon: '🍷', slug: 'Vino', desc: 'Tintos, Blancos y Rosados' },
    { name: 'Cervezas', icon: '🍺', slug: 'Cerveza', desc: 'Crafts, Importadas y Locales' },
    { name: 'Ron y Varios', icon: '🍹', slug: 'Ron', desc: 'Rones, Vodkas, Ginebras y más' }
  ];

  constructor() {
    this.loadFeaturedProducts();
  }

  loadFeaturedProducts(): void {
    this.productsService.getProducts().subscribe({
      next: (res) => {
        // Take the first 4 products as featured items
        this.featuredProducts.set(res.slice(0, 4));
      },
      error: (err) => {
        console.error('Error loading featured products:', err);
      }
    });
  }

  addToCart(product: Product): void {
    const success = this.cartService.addToCart(product, 1);
    if (!success) {
      alert(`No hay suficiente stock disponible para ${product.name}`);
    }
  }

  isOutOfStock(product: Product): boolean {
    const cartItems = this.cartService.items();
    const cartItem = cartItems.find((item) => item.product.id === product.id);
    const cartQty = cartItem ? cartItem.quantity : 0;
    return product.stock <= cartQty;
  }
}

