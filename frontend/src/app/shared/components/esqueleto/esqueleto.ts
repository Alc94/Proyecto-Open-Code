import { Component, input } from '@angular/core';

@Component({
  selector: 'app-esqueleto',
  template: `<div class="animate-pulse rounded-md bg-per-superficie" [class]="clase()" aria-hidden="true"></div>`,
})
export class Esqueleto {
  readonly clase = input('h-4 w-full');
}
