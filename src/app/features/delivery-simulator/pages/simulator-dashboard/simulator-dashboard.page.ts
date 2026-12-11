import { Component } from '@angular/core';
import { ScenarioFacade } from '../../application/scenario.facade';
import { ScenarioStore } from '../../application/scenario.store';
import { ScenarioControlsComponent } from '../../components/scenario-controls/scenario-controls.component';
import { KpiSummaryComponent } from '../../components/kpi-summary/kpi-summary.component';
import { ForecastVisualizationsComponent } from '../../components/forecast-visualizations/forecast-visualizations.component';
import { ExplanationPanelComponent } from '../../components/explanation-panel/explanation-panel.component';
import { AssumptionsPanelComponent } from '../../components/assumptions-panel/assumptions-panel.component';
import { ScenarioComparisonComponent } from '../../components/scenario-comparison/scenario-comparison.component';
import { ChartDataDisclosureLabelDirective } from '../../components/chart-data-disclosure-label.directive';

@Component({
  selector: 'app-simulator-dashboard-page',
  standalone: true,
  imports: [
    ScenarioControlsComponent,
    KpiSummaryComponent,
    ForecastVisualizationsComponent,
    ExplanationPanelComponent,
    AssumptionsPanelComponent,
    ScenarioComparisonComponent,
    ChartDataDisclosureLabelDirective,
  ],
  templateUrl: './simulator-dashboard.page.html',
  styleUrl: './simulator-dashboard.page.scss',
  providers: [ScenarioStore, ScenarioFacade],
})
export class SimulatorDashboardPage {
  constructor(readonly scenario: ScenarioFacade) {}
}
