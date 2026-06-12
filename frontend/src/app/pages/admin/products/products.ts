import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf, NgFor, DecimalPipe } from '@angular/common';
import { ProductsService, Product } from '../../../core/services/products.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmIconImports } from '@spartan-ng/helm/icon';
import { BrnDialogImports } from '@spartan-ng/brain/dialog';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DecimalPipe,
    ReactiveFormsModule,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    HlmLabelImports,
    HlmDialogImports,
    HlmIconImports,
    BrnDialogImports
  ],
  templateUrl: './products.html'
})
export class AdminProductsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly productsService = inject(ProductsService);

  readonly products = signal<Product[]>([]);
  readonly isFormLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  selectedProduct: Product | null = null;

  readonly productForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    image: ['', [Validators.required]],
    category: ['Whisky', [Validators.required]],
    stock: [0, [Validators.required, Validators.min(0)]]
  });

  constructor() {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productsService.getProducts().subscribe({
      next: (res) => this.products.set(res),
      error: (err) => console.error('Error loading products:', err)
    });
  }

  openCreate(): void {
    this.selectedProduct = null;
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      image: '',
      category: 'Whisky',
      stock: 0
    });
    this.errorMessage.set(null);
  }

  openEdit(product: Product): void {
    this.selectedProduct = product;
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      stock: product.stock
    });
    this.errorMessage.set(null);
  }

  onSubmit(closeBtn: () => void): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isFormLoading.set(true);
    this.errorMessage.set(null);

    const productPayload = {
      name: this.productForm.value.name!,
      description: this.productForm.value.description!,
      price: Number(this.productForm.value.price!),
      image: this.productForm.value.image!,
      category: this.productForm.value.category!,
      stock: Number(this.productForm.value.stock!)
    };

    if (this.selectedProduct) {
      this.productsService.updateProduct(this.selectedProduct.id, productPayload).subscribe({
        next: () => {
          this.isFormLoading.set(false);
          this.loadProducts();
          closeBtn();
        },
        error: (err) => {
          this.isFormLoading.set(false);
          this.errorMessage.set(err.error?.error || 'Error al actualizar el producto.');
        }
      });
    } else {
      this.productsService.createProduct(productPayload).subscribe({
        next: () => {
          this.isFormLoading.set(false);
          this.loadProducts();
          closeBtn();
        },
        error: (err) => {
          this.isFormLoading.set(false);
          this.errorMessage.set(err.error?.error || 'Error al crear el producto.');
        }
      });
    }
  }

  deleteProduct(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      this.productsService.deleteProduct(id).subscribe({
        next: () => this.loadProducts(),
        error: (err) => alert(err.error?.error || 'Error al eliminar el producto.')
      });
    }
  }
}
