import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf, NgFor, DecimalPipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { HlmButton } from '@spartan-ng/helm/button';
import {
  HlmSheet,
  HlmSheetClose,
  HlmSheetContent,
  HlmSheetDescription,
  HlmSheetFooter,
  HlmSheetHeader,
  HlmSheetOverlay,
  HlmSheetPortal,
  HlmSheetTitle,
  HlmSheetTrigger
} from '@spartan-ng/helm/sheet';
import { NgIcon } from '@ng-icons/core';
import { BrnSheetContent } from '@spartan-ng/brain/sheet';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DecimalPipe,
    RouterLink,
    RouterLinkActive,
    HlmButton,
    HlmSheet,
    HlmSheetClose,
    HlmSheetContent,
    HlmSheetDescription,
    HlmSheetFooter,
    HlmSheetHeader,
    HlmSheetOverlay,
    HlmSheetPortal,
    HlmSheetTitle,
    HlmSheetTrigger,
    NgIcon,
    BrnSheetContent
  ],
  templateUrl: './navbar.html'
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  isMobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((val) => !val);
  }

  goToCheckout(closeSheetFn: () => void): void {
    closeSheetFn();
    this.router.navigate(['/checkout']);
  }
}
