import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgIf, NgFor, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product } from '../../core/services/products.service';
import { CartService } from '../../core/services/cart.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmIconImports } from '@spartan-ng/helm/icon';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DecimalPipe,
    FormsModule,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmIconImports
  ],
  templateUrl: './products.html'
})
export class ProductsComponent {
  private readonly productsService = inject(ProductsService);
  private readonly cartService = inject(CartService);
  private readonly route = inject(ActivatedRoute);

  // States
  readonly allProducts = signal<Product[]>([]);
  readonly searchQuery = signal('');
  readonly selectedCategory = signal('Todos');
  readonly selectedSort = signal('name-asc');
  readonly categories = ['Todos', 'Whisky', 'Vino', 'Cerveza', 'Ron'];

  readonly filteredProducts = computed(() => {
    let list = this.allProducts();

    // 1. Category Filter
    const cat = this.selectedCategory();
    if (cat !== 'Todos') {
      list = list.filter((p) => p.category.toLowerCase() === cat.toLowerCase());
    }

    // 2. Search Query
    const search = this.searchQuery().toLowerCase().trim();
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    // 3. Sorting
    const sort = this.selectedSort();
    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  });

  constructor() {
    this.loadProducts();

    // Listen to query params changes
    this.route.queryParams.subscribe((params) => {
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      }
    });
  }

  loadProducts(): void {
    this.productsService.getProducts().subscribe({
      next: (res) => {
        this.allProducts.set(res);
      },
      error: (err) => {
        console.error('Error loading products:', err);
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
