import { Component, inject, signal } from '@angular/core';
import { NgIf, NgFor, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrdersService, Order } from '../../../core/services/orders.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmIconImports } from '@spartan-ng/helm/icon';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DatePipe,
    DecimalPipe,
    FormsModule,
    HlmButtonImports,
    HlmCardImports,
    HlmBadgeImports,
    HlmIconImports
  ],
  templateUrl: './orders.html'
})
export class AdminOrdersComponent {
  private readonly ordersService = inject(OrdersService);

  readonly orders = signal<Order[]>([]);
  isLoading = signal(true);

  constructor() {
    this.loadOrders();
  }

  loadOrders(): void {
    this.ordersService.getAllOrders().subscribe({
      next: (res) => {
        this.orders.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.isLoading.set(false);
      }
    });
  }

  onStatusChange(orderId: number, newStatus: string): void {
    this.ordersService.updateOrderStatus(orderId, newStatus).subscribe({
      next: (updatedOrder) => {
        this.orders.update((list) =>
          list.map((o) => (o.id === orderId ? { ...o, status: updatedOrder.status } : o))
        );
      },
      error: (err) => {
        alert(err.error?.error || 'Error al actualizar el estado del pedido.');
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border-amber-500/30';
      case 'confirmed':
        return 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border-blue-500/30';
      case 'shipped':
        return 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400 border-purple-500/30';
      case 'delivered':
        return 'bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 border-green-500/30';
      case 'cancelled':
        return 'bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive border-destructive/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'confirmed':
        return 'Confirmado';
      case 'shipped':
        return 'Enviado';
      case 'delivered':
        return 'Entregado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  }
}
