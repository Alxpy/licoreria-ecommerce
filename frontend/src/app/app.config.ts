import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideIcons } from '@ng-icons/core';
import {
  lucideShoppingCart,
  lucideUser,
  lucideLogOut,
  lucidePlus,
  lucideMinus,
  lucideTrash2,
  lucideChevronDown,
  lucideCheck,
  lucideClock,
  lucidePencil,
  lucideTrash,
  lucideMenu,
  lucideX,
  lucideInfo,
  lucideShoppingBag
} from '@ng-icons/lucide';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideIcons({
      lucideShoppingCart,
      lucideUser,
      lucideLogOut,
      lucidePlus,
      lucideMinus,
      lucideTrash2,
      lucideChevronDown,
      lucideCheck,
      lucideClock,
      lucidePencil,
      lucideTrash,
      lucideMenu,
      lucideX,
      lucideInfo,
      lucideShoppingBag
    })
  ]
};
