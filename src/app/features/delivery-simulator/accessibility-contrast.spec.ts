import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ScenarioComparisonComponent } from './components/scenario-comparison/scenario-comparison.component';
import { ScenarioControlsComponent } from './components/scenario-controls/scenario-controls.component';
import { DEFAULT_SCENARIO_INPUTS } from './domain/models/scenario.model';
import { SimulatorDashboardPage } from './pages/simulator-dashboard/simulator-dashboard.page';

interface Rgb {
  red: number;
  green: number;
  blue: number;
  alpha: number;
}

describe('Phase 17 accessibility contrast', () => {
  let fixture: ComponentFixture<SimulatorDashboardPage>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SimulatorDashboardPage],
    }).compileComponents();
    fixture = TestBed.createComponent(SimulatorDashboardPage);
    fixture.detectChanges();
  });

  it('meets normal-text and interactive-component contrast requirements', () => {
    const comparison = fixture.debugElement.query(By.directive(ScenarioComparisonComponent)).componentInstance as ScenarioComparisonComponent;
    comparison.storageError = 'Storage unavailable.';
    comparison.newScenarioName = 'Contrast plan';
    comparison.scenarios = [{
      id: 'contrast',
      name: 'Contrast plan',
      inputs: { ...DEFAULT_SCENARIO_INPUTS },
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }];
    comparison.rows = [{
      id: 'contrast',
      name: 'Contrast plan',
      estimatedCompletionDate: '2026-05-01',
      adjustedWorkload: 264,
      estimatedSprints: 7,
      projectedDelayCalendarDays: 0,
      capacityUtilizationPercent: 94.3,
    }];
    const controls = fixture.debugElement.query(By.directive(ScenarioControlsComponent)).componentInstance as ScenarioControlsComponent;
    controls.issues = [{ field: 'startDate', message: 'Start date is required.' }];
    fixture.detectChanges();

    expectContrast('.brand', '.topbar', 4.5);
    expectContrast('.brand-light', '.topbar', 4.5);
    expectContrast('.controls-panel .eyebrow', '.controls-panel', 4.5);
    expectContrast('.range-ends', '.controls-panel', 4.5);
    expectContrast('.field-error', '.controls-panel', 4.5);
    expectContrast('.preset-control > span:last-child', '.controls-panel', 4.5);
    expectContrast('.primary-button', '.primary-button', 4.5);
    expectContrast('.outline-button', '.outline-button', 4.5);
    expectContrast('.subtle-button', '.subtle-button', 4.5);
    expectContrast('.scenario-date', '.scenario-panel', 4.5);
    expectContrast('.storage-alert', '.storage-alert', 4.5);
    expectContrast('.rename-form .delete-button', '.rename-form', 4.5);
    expectContrast('tbody td', '.table-scroll', 4.5);
    expectContrast('input[type="date"]', 'input[type="date"]', 4.5);
    expectContrast('.outline-button', '.outline-button', 3, 'border-color');
    expectContrast('input[type="date"]', 'input[type="date"]', 3, 'border-color');
  });

  it('meets graphical and focus-indicator contrast requirements', () => {
    const dateInput = fixture.nativeElement.querySelector('input[type="date"]') as HTMLInputElement;
    dateInput.focus();
    fixture.detectChanges();

    const focusStyle = getComputedStyle(dateInput);
    expect(focusStyle.outlineStyle).toBe('solid');
    expect(focusStyle.outlineWidth).toBe('3px');
    expect(contrastRatio(parseColor(focusStyle.outlineColor), parseColor(focusStyle.backgroundColor))).toBeGreaterThanOrEqual(3);

    expectContrast('.status-dot', '.topbar', 3);
    expectContrast('.live-indicator span', '.results-heading', 3);
    expectContrast('.chart-icon', '.chart-icon', 3);
    expectContrast('.chart-icon--gold', '.chart-icon--gold', 3);
    expectContrast('.chart-icon--green', '.chart-icon--green', 3);
    expectContrast('.chart-data-disclosure summary', '.chart-card', 4.5);
  });

  it('meets text contrast over the darkest hero gradient stop', () => {
    const hero = fixture.nativeElement.querySelector('.hero') as HTMLElement;
    const heroStyle = getComputedStyle(hero);
    const darkestStop = parseColor(heroStyle.backgroundImage.match(/rgba?\([^)]+\)/g)?.[0] ?? 'rgb(16, 39, 64)');

    expectContrast('.hero-kicker', '.hero', 4.5, 'color', darkestStop);
    expectContrast('.hero-description', '.hero', 4.5, 'color', darkestStop);
    expectContrast('h1 span', '.hero', 3, 'color', darkestStop);
    expectContrast('.art-label', '.hero', 4.5, 'color', darkestStop);
  });

  function expectContrast(
    foregroundSelector: string,
    backgroundSelector: string,
    minimum: number,
    property: 'color' | 'border-color' = 'color',
    overrideBackground?: Rgb,
  ): void {
    const foreground = fixture.nativeElement.querySelector(foregroundSelector) as HTMLElement;
    const background = fixture.nativeElement.querySelector(backgroundSelector) as HTMLElement;
    expect(foreground).withContext(`${foregroundSelector} should exist`).not.toBeNull();
    expect(background).withContext(`${backgroundSelector} should exist`).not.toBeNull();

    const style = getComputedStyle(foreground);
    const foregroundColor = parseColor(property === 'color' ? style.color : style.borderColor);
    const backgroundColor = overrideBackground ?? effectiveBackground(background);
    expect(contrastRatio(foregroundColor, backgroundColor))
      .withContext(`${foregroundSelector} against ${backgroundSelector}`)
      .toBeGreaterThanOrEqual(minimum);
  }

  function effectiveBackground(element: HTMLElement): Rgb {
    let current: HTMLElement | null = element;
    while (current) {
      const color = parseColor(getComputedStyle(current).backgroundColor);
      if (color.alpha > 0) return color;
      current = current.parentElement;
    }
    return parseColor('rgb(255, 255, 255)');
  }

  function parseColor(color: string): Rgb {
    const values = color.match(/[\d.]+/g)?.map(Number);
    if (!values || values.length < 3) throw new Error(`Unsupported color: ${color}`);
    return {
      red: values[0],
      green: values[1],
      blue: values[2],
      alpha: values[3] ?? 1,
    };
  }

  function contrastRatio(first: Rgb, second: Rgb): number {
    const firstLuminance = relativeLuminance(first);
    const secondLuminance = relativeLuminance(second);
    return (Math.max(firstLuminance, secondLuminance) + 0.05) /
      (Math.min(firstLuminance, secondLuminance) + 0.05);
  }

  function relativeLuminance(color: Rgb): number {
    const channels = [color.red, color.green, color.blue].map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : Math.pow((normalized + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }
});
