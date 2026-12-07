import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DeliveryForecast, ScenarioInputs } from '../../domain/models/scenario.model';

@Component({
  selector: 'app-explanation-panel',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './explanation-panel.component.html',
  styleUrl: './explanation-panel.component.scss',
})
export class ExplanationPanelComponent {
  @Input({ required: true }) inputs!: ScenarioInputs;
  @Input({ required: true }) forecast!: DeliveryForecast;
  @Input({ required: true }) delayDays!: number;
}