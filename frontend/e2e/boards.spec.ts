import { test, expect } from '@playwright/test';
import { mockApi } from './mocks';

const BOARDS_URL = 'https://raw.githubusercontent.com/jemmy8oy-northstar/balenthiran.co.uk/boards/boards.json';

const file = {
  updated: '2026-12-28T12:00:00Z',
  featureStages: ['Backlog', 'Complete'],
  boards: [
    {
      id: 'projects',
      name: 'Projects',
      stages: ['On Going - Passive', 'Backlog', 'On Hold'],
      items: [
        { id: 'website', name: 'Website', stage: 'Backlog' },
        {
          id: 'app', name: 'The app', note: 'In use', stage: 'On Going - Passive', about: 'An app to film with.',
          features: [
            { name: 'Films', note: 'From a phone', stage: 'Complete' },
            { name: 'Faster', stage: 'Backlog' },
          ],
        },
      ],
    },
    { id: 'videos', name: 'Videos', stages: ['Uploaded'], items: [{ id: 'one', name: 'Video one', stage: 'Uploaded' }] },
  ],
};

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.route(BOARDS_URL, (route) => route.fulfill({ json: file }));
});

test('boards page shows each stage that has cards, in the order of the file', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Boards' }).click();

  await expect(page).toHaveURL(/\/boards$/);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([/^On Going - Passive 1$/, /^Backlog 1$/]);
  await expect(page.getByRole('region', { name: 'Backlog' }).getByRole('listitem')).toHaveText(['Website']);
  await expect(page.getByText('Updated 28 December 2026')).toBeVisible();
});

test('a project opens its own board, and only a project that has one is a link', async ({ page }) => {
  await page.goto('/boards');
  await expect(page.getByRole('link', { name: 'The app' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Website' })).toHaveCount(0);

  await page.getByRole('link', { name: 'The app' }).click();
  await expect(page).toHaveURL(/\/boards\/projects\/app$/);
  await expect(page.getByRole('heading', { name: 'The app', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Complete' }).getByRole('listitem')).toHaveText([/Films/]);

  await page.getByRole('link', { name: '‹ Projects' }).click();
  await expect(page).toHaveURL(/\/boards\/projects$/);
});

test('tabs switch board, and a link to a board opens that board', async ({ page }) => {
  await page.goto('/boards');
  await page.getByRole('link', { name: 'Videos' }).click();
  await expect(page.getByText('Video one')).toBeVisible();

  await page.goto('/boards/videos');
  await expect(page.getByText('Video one')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Videos' })).toHaveAttribute('aria-current', 'page');
});

test('an address with no board says so', async ({ page }) => {
  for (const path of ['/boards/nope', '/boards/projects/nope', '/boards/projects/website']) {
    await page.goto(path);
    await expect(page.getByText("There's no board here.")).toBeVisible();
  }
});

test('boards page says so when the file cannot be read', async ({ page }) => {
  await page.route(BOARDS_URL, (route) => route.fulfill({ status: 404, body: '404: Not Found' }));
  await page.goto('/boards');
  await expect(page.getByRole('status')).toContainText("The boards didn't load");
});
