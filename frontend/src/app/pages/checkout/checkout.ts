import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf, NgFor, DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmIconImports } from '@spartan-ng/helm/icon';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    HlmLabelImports,
    HlmIconImports
  ],
  templateUrl: './checkout.html'
})
export class CheckoutComponent {
  private readonly fb = inject(FormBuilder);
  readonly cartService = inject(CartService);
  private readonly ordersService = inject(OrdersService);
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly checkoutForm = this.fb.group({
    address: ['', [Validators.required, Validators.minLength(10)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.minLength(7)]]
  });

  errorMessage = signal<string | null>(null);
  isLoading = signal(false);

  constructor() {
    if (this.cartService.items().length === 0) {
      this.router.navigate(['/products']);
    }
  }

  onSubmit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const orderData = {
      items: this.cartService.items().map((item) => ({
        productId: item.product.id,
        quantity: item.quantity
      })),
      address: this.checkoutForm.value.address!,
      phone: this.checkoutForm.value.phone!
    };

    this.ordersService.createOrder(orderData).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.sendWhatsAppMessage(res);
        this.cartService.clearCart();
        this.router.navigate(['/my-orders']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.error || 'Error al procesar el pedido. Intenta de nuevo.');
      }
    });
  }

  private sendWhatsAppMessage(order: any): void {
    const itemsText = order.items
      .map((item: any) => `- ${item.quantity}x ${item.product?.name || 'Producto'} ($${(item.unitPrice * item.quantity).toFixed(2)})`)
      .join('\n');

    const message = `¡Hola! Me gustaría confirmar mi pedido de *Licorería Premium* (Pedido #${order.id}).

*Detalle del Pedido:*
${itemsText}

*Total:* $${order.total.toFixed(2)}
*Dirección de entrega:* ${order.address}
*Teléfono de contacto:* ${order.phone}

¡Muchas gracias!`;

    const encodedMessage = encodeURIComponent(message);
    const waNumber = environment.whatsappNumber;
    const waUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;
    window.open(waUrl, '_blank');
  }
}
