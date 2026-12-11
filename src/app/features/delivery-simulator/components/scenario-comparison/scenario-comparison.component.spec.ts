import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScenarioComparisonComponent } from './scenario-comparison.component';
import { ScenarioSnapshot } from '../../domain/models/scenario.model';

describe('ScenarioComparisonComponent focus management', () => {
  let fixture: ComponentFixture<ScenarioComparisonComponent>;

  const scenarios: ScenarioSnapshot[] = [
    {
      id: 'one',
      name: 'One',
      inputs: {} as ScenarioSnapshot['inputs'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'two',
      name: 'Two',
      inputs: {} as ScenarioSnapshot['inputs'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'three',
      name: 'Three',
      inputs: {} as ScenarioSnapshot['inputs'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScenarioComparisonComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ScenarioComparisonComponent);
    fixture.componentRef.setInput('scenarios', scenarios);
    fixture.componentRef.setInput('selectedIds', []);
    fixture.componentRef.setInput('rows', []);
    fixture.detectChanges();
  });

  it('moves focus to the next available scenario after deletion', async () => {
    const next = fixture.nativeElement.querySelector('[data-scenario-id="two"]') as HTMLInputElement;
    await deleteAndRender(scenarios.slice(1), 'one');

    expect(document.activeElement).toBe(next);
  });

  it('moves focus to the previous scenario when deleting the last scenario', async () => {
    const previous = fixture.nativeElement.querySelector('[data-scenario-id="two"]') as HTMLInputElement;
    await deleteAndRender(scenarios.slice(0, 2), 'three');

    expect(document.activeElement).toBe(previous);
  });

  it('moves focus to the scenario name field when no scenario remains', async () => {
    const nameField = fixture.nativeElement.querySelector('#scenario-name') as HTMLInputElement;
    await deleteAndRender([], 'one');

    expect(document.activeElement).toBe(nameField);
  });

  it('does not move focus when the deleted scenario is unknown', () => {
    const nameField = fixture.nativeElement.querySelector('#scenario-name') as HTMLInputElement;
    nameField.focus();

    fixture.componentInstance.delete('unknown');
    fixture.detectChanges();

    expect(document.activeElement).toBe(nameField);
  });

  async function deleteAndRender(remaining: ScenarioSnapshot[], deletedId: string): Promise<void> {
    fixture.componentInstance.delete(deletedId);
    fixture.componentRef.setInput('scenarios', remaining);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
});
