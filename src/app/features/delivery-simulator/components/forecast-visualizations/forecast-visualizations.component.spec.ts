import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ForecastVisualizationsComponent } from './forecast-visualizations.component';
import { DEFAULT_SCENARIO_INPUTS, DeliveryForecast } from '../../domain/models/scenario.model';

describe('ForecastVisualizationsComponent chart contrast', () => {
  let fixture: ComponentFixture<ForecastVisualizationsComponent>;

  const forecast: DeliveryForecast = {
    adjustedWorkload: 264,
    effectiveSprintCapacity: 40,
    estimatedSprints: 7,
    deliveryDurationCalendarDays: 100,
    estimatedCompletionDate: '2027-03-21',
    capacityUtilizationPercent: 94.2857,
    deliveryBuffer: 16,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastVisualizationsComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ForecastVisualizationsComponent);
    fixture.componentRef.setInput('inputs', DEFAULT_SCENARIO_INPUTS);
    fixture.componentRef.setInput('forecast', forecast);
    fixture.componentRef.setInput('baseline', { ...forecast, deliveryDurationCalendarDays: 100 });
    fixture.detectChanges();
  });

  it('uses chart colors that meet 3:1 against the white chart background', () => {
    const colors = [
      ...asColors(fixture.componentInstance.deliveryData().datasets[0].backgroundColor),
      ...asColors(fixture.componentInstance.workloadData().datasets[0].backgroundColor),
      ...asColors(fixture.componentInstance.capacityData().datasets[0].backgroundColor),
      fixture.componentInstance.timelineData().datasets[0].borderColor as string,
    ];

    colors.forEach((color) => expect(contrastRatio(color, '#ffffff')).withContext(color).toBeGreaterThanOrEqual(3));
  });

  it('separates chart segments with white boundaries and preserves synchronized table values', () => {
    const datasets = [
      fixture.componentInstance.deliveryData().datasets[0],
      fixture.componentInstance.workloadData().datasets[0],
      fixture.componentInstance.capacityData().datasets[0],
    ];

    datasets.forEach((dataset) => {
      const boundary = dataset.borderColor as string;
      const colors = asColors(dataset.backgroundColor);
      expect(boundary).toBe('#ffffff');
      expect(dataset.borderWidth).toBeGreaterThan(0);
      colors.forEach((color) => {
        expect(contrastRatio(boundary, color))
          .withContext(`${boundary} against ${color}`)
          .toBeGreaterThanOrEqual(3);
      });
    });

    const timeline = fixture.componentInstance.timelineData().datasets[0];
    expect(contrastRatio(timeline.borderColor as string, timeline.backgroundColor as string))
      .toBeGreaterThanOrEqual(3);

    expect(fixture.componentInstance.deliveryRows().map((row) => row.value))
      .toEqual(asNumbers(fixture.componentInstance.deliveryData().datasets[0].data));
    expect(fixture.componentInstance.workloadRows().map((row) => row.value))
      .toEqual(asNumbers(fixture.componentInstance.workloadData().datasets[0].data));
    expect(fixture.componentInstance.capacityRows().map((row) => row.value))
      .toEqual(asNumbers(fixture.componentInstance.capacityData().datasets[0].data));
  });

  function asColors(value: unknown): string[] {
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  }

  function asNumbers(value: unknown): number[] {
    return Array.isArray(value) ? value.map(Number) : [];
  }

  function contrastRatio(first: string, second: string): number {
    const firstLuminance = luminance(first);
    const secondLuminance = luminance(second);
    return (Math.max(firstLuminance, secondLuminance) + 0.05) /
      (Math.min(firstLuminance, secondLuminance) + 0.05);
  }

  function luminance(color: string): number {
    const channels = color.match(/[a-f0-9]{2}/gi)?.map((channel) => parseInt(channel, 16) / 255);
    if (!channels || channels.length !== 3) throw new Error(`Unsupported color: ${color}`);
    const linear = channels.map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4),
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
});
