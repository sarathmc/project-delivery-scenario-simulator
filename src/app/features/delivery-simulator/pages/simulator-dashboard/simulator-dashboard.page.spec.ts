import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DEFAULT_SCENARIO_INPUTS } from '../../domain/models/scenario.model';
import { SimulatorDashboardPage } from './simulator-dashboard.page';

describe('SimulatorDashboardPage', () => {
  let fixture: ComponentFixture<SimulatorDashboardPage>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SimulatorDashboardPage],
    }).compileComponents();
    fixture = TestBed.createComponent(SimulatorDashboardPage);
    fixture.detectChanges();
  });

  it('updates forecast KPIs from the scenario controls', () => {
    const workloadSlider = fixture.nativeElement.querySelector('[aria-label="Remaining workload in story points"]') as HTMLInputElement;
    workloadSlider.value = '480';
    workloadSlider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.scenario.inputs().remainingWorkload).toBe(480);
    expect(fixture.componentInstance.scenario.forecast().estimatedSprints).toBe(14);
    expect(fixture.nativeElement.textContent).toContain('480 points remaining');
  });

  it('resets controls and forecast to the original defaults', () => {
    const overtimeToggle = fixture.nativeElement.querySelector('[aria-label="Enable overtime capacity assumption"]') as HTMLInputElement;
    overtimeToggle.checked = true;
    overtimeToggle.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    const resetButton = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    resetButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.scenario.inputs()).toEqual(DEFAULT_SCENARIO_INPUTS);
    expect(fixture.componentInstance.scenario.forecast().estimatedSprints).toBe(7);
  });

  it('renders four charts with an accessible text alternative for each', () => {
    const canvases = fixture.nativeElement.querySelectorAll('canvas[aria-label]');

    expect(canvases.length).toBe(4);
    expect(fixture.nativeElement.textContent).toContain('Modeled burn-down over 7 sprints');
  });
});