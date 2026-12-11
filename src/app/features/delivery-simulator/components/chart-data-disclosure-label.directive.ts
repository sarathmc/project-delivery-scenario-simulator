import { AfterViewInit, Directive, ElementRef, Renderer2, inject } from '@angular/core';

@Directive({ selector: '[appChartDataDisclosureLabels]', standalone: true })
export class ChartDataDisclosureLabelDirective implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  ngAfterViewInit(): void {
    const host = this.host.nativeElement as HTMLElement;
    const cards = host.querySelectorAll<HTMLElement>('article.chart-card');
    for (const card of cards) {
      const heading = card.querySelector('h2')?.textContent?.trim();
      const summary = card.querySelector('details.chart-data-disclosure > summary');
      if (summary && heading) this.renderer.setAttribute(summary, 'aria-label', `View data table for ${heading}`);
    }
  }
}
