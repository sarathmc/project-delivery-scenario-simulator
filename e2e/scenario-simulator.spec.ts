import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('renders forecast and recalculates workload and overtime changes', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'See the impact before the plan changes.' })).toBeVisible();
  await expect(page.getByText('Adjusted workload')).toBeVisible();

  const workload = page.getByRole('slider', { name: 'Remaining workload in story points' });
  await workload.evaluate((input: HTMLInputElement) => {
    input.value = '480';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(workload).toHaveValue('480');
  await expect(page.getByText('528 pts')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Enable overtime capacity assumption' }).check();
  await expect(page.getByText('44 total-team points per sprint')).toBeVisible();
});

test('saves, compares, renames, deletes, and exports a scenario', async ({ page }) => {
  await page.getByRole('slider', { name: 'Scope increase percentage' }).evaluate((input: HTMLInputElement) => {
    input.value = '50';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByLabel('New scenario name').fill('Higher scope');
  await page.getByRole('button', { name: 'Save current plan' }).click();
  await expect(page.getByRole('status')).toContainText('Higher scope saved.');
  await page.getByRole('slider', { name: 'Scope increase percentage' }).evaluate((input: HTMLInputElement) => {
    input.value = '0';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByRole('button', { name: 'Load' }).click();
  await expect(page.getByRole('slider', { name: 'Scope increase percentage' })).toHaveValue('50');
  await expect(page.getByRole('status')).toContainText('Higher scope loaded. Forecast updated.');

  const checkbox = page.getByRole('checkbox', { name: 'Higher scope' });
  await checkbox.check();
  await expect(page.getByRole('row', { name: /Higher scope/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/phase-15-scenario-comparison.png', fullPage: true });

  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ]);
  expect(csvDownload.suggestedFilename()).toBe('delivery-scenario-comparison.csv');

  await page.locator('summary[aria-label="Actions for Higher scope"]').click();
  await page.getByLabel('Rename Higher scope').fill('Scope plan revised');
  await page.getByRole('button', { name: 'Rename' }).click();
  await expect(page.getByRole('rowheader', { name: 'Scope plan revised' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No saved plans yet.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Scope plan revised deleted.');
  await expect(page.getByLabel('New scenario name')).toBeFocused();
});

test('restores current inputs after reload and exports JSON', async ({ page }) => {
  const workload = page.getByRole('slider', { name: 'Remaining workload in story points' });
  await workload.evaluate((input: HTMLInputElement) => {
    input.value = '350';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Remaining workload in story points' })).toHaveValue('350');

  const [jsonDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export current JSON' }).click(),
  ]);
  expect(jsonDownload.suggestedFilename()).toBe('delivery-scenario.json');
});

test('exposes chart names, descriptions, data tables, and keyboard disclosures', async ({ page }) => {
  const charts = page.getByRole('img');
  await expect(charts).toHaveCount(4);
  await expect(page.getByRole('img', { name: 'Baseline vs. revised' }))
    .toHaveAccessibleDescription(/calendar days from the plan start/i);
  await expect(page.getByRole('img', { name: 'Workload distribution' }))
    .toHaveAccessibleDescription(/remaining work, added scope, and adjusted total/i);
  await expect(page.getByRole('img', { name: 'Remaining workload' }))
    .toHaveAccessibleDescription(/through each estimated sprint/i);
  await expect(page.getByRole('img', { name: 'Utilized vs. buffer' }))
    .toHaveAccessibleDescription(/as percentages/i);

  const disclosures = page.locator('summary[aria-label^="View data table for"]');
  await expect(disclosures).toHaveCount(4);
  const timelineDisclosure = page.locator('summary[aria-label="View data table for Remaining workload"]');
  await expect(page.locator('summary[aria-label="View data table for Baseline vs. revised"]')).toBeVisible();
  await expect(page.locator('summary[aria-label="View data table for Workload distribution"]')).toBeVisible();
  await expect(page.locator('summary[aria-label="View data table for Utilized vs. buffer"]')).toBeVisible();

  await timelineDisclosure.focus();
  await page.keyboard.press('Enter');
  const timelineTable = page.getByRole('table', { name: /remaining workload by sprint in story points/i });
  await expect(timelineTable).toBeVisible();
  await expect(timelineTable).toHaveAccessibleDescription(/through each estimated sprint/i);
  await expect(timelineTable.getByRole('columnheader')).toHaveCount(2);
  await expect(timelineTable.getByRole('rowheader')).toHaveCount(8);
  await expect(page.getByText('No saved plans yet.')).toBeVisible();
  await expect(timelineDisclosure).toHaveCSS('outline-style', 'solid');

  const workload = page.getByRole('slider', { name: 'Remaining workload in story points' });
  await workload.evaluate((input: HTMLInputElement) => {
    input.value = '480';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const remainingRows = timelineTable.getByRole('row');
  await expect(remainingRows).toHaveCount(16);
  await expect(remainingRows.last().getByRole('cell')).toHaveText('0');
  await page.setViewportSize({ width: 375, height: 900 });
  await page.screenshot({ path: 'test-results/phase-15-chart-data-table-mobile.png', fullPage: true });
  const tableDimensions = await timelineTable.evaluate((table) => ({
    tableWidth: table.getBoundingClientRect().width,
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  expect(tableDimensions.tableWidth).toBeLessThanOrEqual(tableDimensions.viewportWidth);
  expect(tableDimensions.documentWidth).toBeLessThanOrEqual(tableDimensions.viewportWidth);
});

test('keeps content usable at mobile, tablet, and desktop sizes and honors reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `test-results/phase-15-viewport-${width}.png`, fullPage: true });
    const dimensions = await page.evaluate(() => {
      const selectors = ['.kpi-grid > *', '.workspace-grid > .controls-column, .workspace-grid > .results-column', '.visual-grid > .chart-card'];
      const overlapGroups = selectors.map((selector) => {
        const boxes = Array.from(document.querySelectorAll(selector)).map((element) => element.getBoundingClientRect());
        return boxes.some((box, index) => boxes.slice(index + 1).some((other) =>
          box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top,
        ));
      });
      const controls = Array.from(document.querySelectorAll('button, input, select, summary'));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
        overlappingGroups: overlapGroups.filter(Boolean).length,
        unusableControls: controls.filter((control) => {
          const box = control.getBoundingClientRect();
          return box.width === 0 || box.height === 0;
        }).length,
        overflowElements: Array.from(document.querySelectorAll('body *'))
          .map((element) => ({
            element: `${element.tagName.toLowerCase()}.${(element as HTMLElement).className}`,
            right: Math.round(element.getBoundingClientRect().right),
          }))
          .filter((element) => element.right > window.innerWidth + 1),
      };
    });
    expect(dimensions.scrollWidth, JSON.stringify(dimensions.overflowElements)).toBeLessThanOrEqual(dimensions.viewportWidth);
    expect(dimensions.overlappingGroups).toBe(0);
    expect(dimensions.unusableControls).toBe(0);

    const spacing = await page.evaluate(() => {
      const visualGrid = document.querySelector('.visual-grid') as HTMLElement;
      const controlsColumn = document.querySelector('.controls-column') as HTMLElement;
      const scenarioPanel = document.querySelector('app-scenario-comparison') as HTMLElement;
      const selects = Array.from(document.querySelectorAll('select'));
      return {
        visualGridGap: parseFloat(getComputedStyle(visualGrid).gap),
        controlsGap: parseFloat(getComputedStyle(controlsColumn).gap),
        scenarioMargin: parseFloat(getComputedStyle(scenarioPanel).marginTop),
        selectPaddingRight: Math.min(...selects.map((select) => parseFloat(getComputedStyle(select).paddingRight))),
      };
    });
    expect(spacing.visualGridGap).toBeGreaterThanOrEqual(20);
    expect(spacing.controlsGap).toBeGreaterThanOrEqual(20);
    expect(spacing.scenarioMargin).toBeGreaterThanOrEqual(20);
    expect(spacing.selectPaddingRight).toBeGreaterThanOrEqual(48);
  }

  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', 'Project Delivery Simulator home');
  await expect(page.getByRole('slider', { name: 'Remaining workload in story points' })).toHaveAccessibleName('Remaining workload in story points');
  await expect(page.locator('canvas[role="img"][aria-labelledby][aria-describedby]')).toHaveCount(4);
});

test('applies each named preset and updates inputs, KPIs, and status', async ({ page }) => {
  const presets = [
    { name: 'Original Plan', team: '6', velocity: '40', workload: '240', scope: '10', blockers: '2', overtime: false, adjustedWorkload: 264, sprints: 7, durationDays: 100 },
    { name: 'Increased Scope', team: '6', velocity: '40', workload: '240', scope: '50', blockers: '2', overtime: false, adjustedWorkload: 360, sprints: 9, durationDays: 128 },
    { name: 'Reduced Team', team: '3', velocity: '40', workload: '240', scope: '10', blockers: '2', overtime: false, adjustedWorkload: 264, sprints: 7, durationDays: 100 },
    { name: 'Additional Blockers', team: '6', velocity: '40', workload: '240', scope: '10', blockers: '10', overtime: false, adjustedWorkload: 264, sprints: 7, durationDays: 108 },
    { name: 'Overtime Enabled', team: '6', velocity: '40', workload: '240', scope: '10', blockers: '2', overtime: true, adjustedWorkload: 264, sprints: 6, durationDays: 86 },
  ];

  const preset = page.getByRole('combobox', { name: 'Scenario preset' });
  await preset.selectOption('');
  for (const item of presets) {
    await preset.selectOption({ label: item.name });
    await expect(page.getByRole('slider', { name: 'Team size' })).toHaveValue(item.team);
    await expect(page.getByRole('slider', { name: 'Sprint velocity in story points' })).toHaveValue(item.velocity);
    await expect(page.getByRole('slider', { name: 'Remaining workload in story points' })).toHaveValue(item.workload);
    await expect(page.getByRole('slider', { name: 'Scope increase percentage' })).toHaveValue(item.scope);
    await expect(page.getByRole('slider', { name: 'Blocker delay in calendar days' })).toHaveValue(item.blockers);
    await expect(page.getByRole('checkbox', { name: 'Enable overtime capacity assumption' })).toBeChecked({ checked: item.overtime });
    await expect(page.locator('.kpi-grid')).toContainText(String(item.adjustedWorkload));
    await expect(page.locator('.kpi-grid')).toContainText(String(item.sprints));
    await expect(page.getByRole('status')).toContainText(`${item.name} preset selected`);

    const data = await page.locator('.chart-data-table').evaluateAll((tables) => tables.map((table) =>
      Array.from(table.querySelectorAll('tbody tr'), (row) => Array.from(row.querySelectorAll('th,td'), (cell) => cell.textContent?.trim() ?? '')),
    ));
    expect(Number(data[0][1][1])).toBe(item.durationDays);
    expect(Number(data[1][2][1])).toBe(item.adjustedWorkload);
    expect(data[2].length).toBe(item.sprints + 1);
    expect(Number(data[2][data[2].length - 1][1])).toBe(0);
    expect(Number(data[3][0][1]) + Number(data[3][1][1])).toBeCloseTo(100, 8);
    if (item.name === 'Reduced Team') {
      await expect(page.locator('.note-panel')).toContainText('7 sprints');
      await expect(page.locator('.note-panel')).toContainText('40 total-team points per sprint');
    }
  }
});

test('keeps Custom Plan inputs unchanged and re-announces identical preset messages', async ({ page }) => {
  const preset = page.getByRole('combobox', { name: 'Scenario preset' });
  await preset.selectOption({ label: 'Increased Scope' });
  const workload = page.getByRole('slider', { name: 'Remaining workload in story points' });
  await expect(workload).toHaveValue('240');

  await preset.selectOption('');
  await expect(preset).toHaveValue('');
  await expect(workload).toHaveValue('240');
  await expect(page.getByRole('status')).toContainText('Current inputs preserved');

  await preset.selectOption({ label: 'Original Plan' });
  const firstId = await page.locator('[role="status"] [data-announcement-id]').getAttribute('data-announcement-id');
  await preset.selectOption({ label: 'Original Plan' });
  const repeatedId = await page.locator('[role="status"] [data-announcement-id]').getAttribute('data-announcement-id');
  expect(repeatedId).not.toBe(firstId);
  await expect(page.getByRole('status')).toContainText('Original Plan preset selected');
});

test('rejects blank and completion-overflow dates without a stale field value or forecast', async ({ page }) => {
  const date = page.getByLabel('Plan start date');
  const defaultDate = await date.inputValue();
  const originalForecast = await page.locator('.kpi-grid').innerText();

  await date.fill('');
  await expect(page.locator('#start-date-error')).toHaveText(/Start date must be a valid ISO date/);
  await expect(date).toHaveValue(defaultDate);
  expect(await page.locator('.kpi-grid').innerText()).toBe(originalForecast);

  await date.fill('9999-12-31');
  await expect(page.getByText(/Choose a start date early enough/)).toBeVisible();
  await expect(date).toHaveValue(defaultDate);
  expect(await page.locator('.kpi-grid').innerText()).toBe(originalForecast);
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('delivery-simulator.current-scenario') ?? 'null'));
  expect(persisted).toBeNull();
});

test('renders ISO forecast dates consistently across time zones', async ({ browser }) => {
  for (const timezoneId of ['UTC', 'Asia/Kolkata', 'America/Los_Angeles']) {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const start = await page.getByLabel('Plan start date').inputValue();
    const expected = new Date(`${start}T00:00:00.000Z`);
    expected.setUTCDate(expected.getUTCDate() + 100);
    const expectedText = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(expected);
    await expect(page.locator('.kpi-card:first-child strong')).toHaveText(expectedText);
    await expect(page.locator('.kpi-card--accent strong')).toHaveText(expectedText);
    await page.getByLabel('New scenario name').fill(`Date zone ${timezoneId}`);
    await page.getByRole('button', { name: 'Save current plan' }).click();
    const saved = page.getByRole('checkbox', { name: `Date zone ${timezoneId}` });
    await saved.check();
    await expect(page.getByRole('row', { name: new RegExp(`Date zone ${timezoneId}`) }).getByRole('cell').first()).toHaveText(expectedText);
    await context.close();
  }
});
