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

  const checkbox = page.getByRole('checkbox', { name: 'Higher scope' });
  await checkbox.check();
  await expect(page.getByRole('row', { name: /Higher scope/ })).toBeVisible();

  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ]);
  expect(csvDownload.suggestedFilename()).toBe('delivery-scenario-comparison.csv');

  await page.locator('summary[aria-label="Rename scenario"]').click();
  await page.getByLabel('Rename Higher scope').fill('Scope plan revised');
  await page.getByRole('button', { name: 'Rename' }).click();
  await expect(page.getByRole('rowheader', { name: 'Scope plan revised' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No saved plans yet.')).toBeVisible();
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

test('keeps content usable at mobile, tablet, and desktop sizes and honors reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      overflowElements: Array.from(document.querySelectorAll('body *'))
        .map((element) => ({
          element: `${element.tagName.toLowerCase()}.${(element as HTMLElement).className}`,
          right: Math.round(element.getBoundingClientRect().right),
        }))
        .filter((element) => element.right > window.innerWidth + 1),
    }));
    expect(dimensions.scrollWidth, JSON.stringify(dimensions.overflowElements)).toBeLessThanOrEqual(dimensions.viewportWidth);
    expect(dimensions.reducedMotion).toBe(true);
  }

  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', 'Project Delivery Simulator home');
  await expect(page.getByRole('slider', { name: 'Remaining workload in story points' })).toHaveAccessibleName('Remaining workload in story points');
  await expect(page.locator('canvas[aria-label]')).toHaveCount(4);
});