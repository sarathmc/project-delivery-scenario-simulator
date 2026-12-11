import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ForecastVisualizationsComponent } from '../../components/forecast-visualizations/forecast-visualizations.component';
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

  it('renders labeled charts and data tables with matching values', () => {
    const canvases = fixture.nativeElement.querySelectorAll('canvas[role="img"][aria-labelledby][aria-describedby]') as NodeListOf<HTMLCanvasElement>;
    const tables = fixture.nativeElement.querySelectorAll('.chart-data-table') as NodeListOf<HTMLTableElement>;
    const visualizations = fixture.debugElement.query(By.directive(ForecastVisualizationsComponent)).componentInstance as ForecastVisualizationsComponent;
    const expectedValues: number[][] = [
      Array.from(visualizations.deliveryData().datasets[0].data, Number),
      Array.from(visualizations.workloadData().datasets[0].data, Number),
      Array.from(visualizations.timelineData().datasets[0].data, Number),
      Array.from(visualizations.capacityData().datasets[0].data, Number),
    ];

    expect(canvases.length).toBe(4);
    expect(tables.length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('.chart-data-disclosure > summary').length).toBe(4);
    Array.from(canvases).forEach((canvas: Element) => {
      const titleId = canvas.getAttribute('aria-labelledby');
      const descriptionId = canvas.getAttribute('aria-describedby');

      expect(fixture.nativeElement.querySelector(`#${titleId}`)?.textContent.trim()).toBeTruthy();
      expect(fixture.nativeElement.querySelector(`#${descriptionId}`)?.textContent.trim()).toBeTruthy();
    });
    Array.from(tables).forEach((table: HTMLTableElement, index: number) => {
      expect(table.querySelector('caption')?.textContent?.trim()).toBeTruthy();
      expect(table.querySelectorAll('thead th[scope="col"]').length).toBe(2);
      expect(table.querySelectorAll('tbody th[scope="row"]').length).toBe(expectedValues[index].length);
      expect(Array.from(table.querySelectorAll('tbody td')).map((cell) => Number(cell.textContent))).toEqual(expectedValues[index]);
      expect(fixture.nativeElement.querySelector(`#${table.getAttribute('aria-describedby')}`)?.textContent.trim()).toBeTruthy();
    });
    expect(fixture.nativeElement.textContent).toContain('Modeled burn-down over 7 sprints');
  });

  it('updates chart tables when forecast inputs change', () => {
    const workloadSlider = fixture.nativeElement.querySelector('[aria-label="Remaining workload in story points"]') as HTMLInputElement;
    workloadSlider.value = '480';
    workloadSlider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    const overtimeToggle = fixture.nativeElement.querySelector('[aria-label="Enable overtime capacity assumption"]') as HTMLInputElement;
    overtimeToggle.checked = true;
    overtimeToggle.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    const visualizations = fixture.debugElement.query(By.directive(ForecastVisualizationsComponent)).componentInstance as ForecastVisualizationsComponent;
    const chartValues = [
      visualizations.deliveryData().datasets[0].data,
      visualizations.workloadData().datasets[0].data,
      visualizations.timelineData().datasets[0].data,
      visualizations.capacityData().datasets[0].data,
    ];
    const tables = fixture.nativeElement.querySelectorAll('.chart-data-table') as NodeListOf<HTMLTableElement>;

    Array.from(tables).forEach((table: HTMLTableElement, index: number) => {
      const tableValues = Array.from(table.querySelectorAll('tbody td')).map((cell) => Number(cell.textContent));
      expect(tableValues).toEqual(Array.from(chartValues[index], Number));
    });
    const timelineValues = Array.from(tables[2].querySelectorAll('tbody td')).map((cell) => Number(cell.textContent));
    expect(timelineValues.length).toBe(fixture.componentInstance.scenario.forecast().estimatedSprints + 1);
    expect(timelineValues[timelineValues.length - 1]).toBe(0);
  });

  it('replaces identical live-region content so repeated announcements remain observable', () => {
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    fixture.componentInstance.scenario.applyPreset('original-plan');
    fixture.detectChanges();
    const firstAnnouncement = status.querySelector('[data-announcement-id]') as HTMLElement;
    const firstId = firstAnnouncement.dataset['announcementId'];

    fixture.componentInstance.scenario.applyPreset('original-plan');
    fixture.detectChanges();
    const repeatedAnnouncement = status.querySelector('[data-announcement-id]') as HTMLElement;

    expect(repeatedAnnouncement).not.toBe(firstAnnouncement);
    expect(repeatedAnnouncement.dataset['announcementId']).not.toBe(firstId);
    expect(repeatedAnnouncement.textContent).toContain('Original Plan preset selected');
  });

  it('keeps KPI updates in an atomic polite live region', () => {
    const kpiRegion = fixture.nativeElement.querySelector('.kpi-grid') as HTMLElement;
    expect(kpiRegion.getAttribute('aria-live')).toBe('polite');
    expect(kpiRegion.getAttribute('aria-atomic')).toBe('true');

    const workloadSlider = fixture.nativeElement.querySelector('[aria-label="Remaining workload in story points"]') as HTMLInputElement;
    workloadSlider.value = '480';
    workloadSlider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(kpiRegion.textContent).toContain('528 pts');
  });

  it('selects Custom Plan without resetting inputs', () => {
    const preset = fixture.nativeElement.querySelector('#scenario-preset') as HTMLSelectElement;
    preset.value = 'increased-scope';
    preset.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    const presetInputs = fixture.componentInstance.scenario.inputs();

    preset.value = '';
    preset.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.scenario.inputs()).toEqual(presetInputs);
    expect(fixture.componentInstance.scenario.selectedPresetId()).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('Current inputs preserved');
  });

  it('updates KPIs, charts, and explanation for the Reduced Team preset', () => {
    const preset = fixture.nativeElement.querySelector('#scenario-preset') as HTMLSelectElement;
    preset.value = 'reduced-team';
    preset.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    const visualizations = fixture.debugElement.query(By.directive(ForecastVisualizationsComponent)).componentInstance as ForecastVisualizationsComponent;
    expect(fixture.componentInstance.scenario.inputs().teamSize).toBe(3);
    expect(fixture.componentInstance.scenario.inputs().sprintVelocity).toBe(40);
    expect(fixture.componentInstance.scenario.forecast().estimatedSprints).toBe(7);
    expect(fixture.componentInstance.scenario.forecast().deliveryDurationCalendarDays).toBe(100);
    expect(visualizations.deliveryRows()[1].value).toBe(100);
    expect(visualizations.timelineRows().length).toBe(8);
    expect(fixture.nativeElement.querySelector('.kpi-grid').textContent).toContain('7 estimated sprints');
    expect(fixture.nativeElement.querySelector('.note-panel').textContent).toContain('40 total-team points per sprint');
  });
});