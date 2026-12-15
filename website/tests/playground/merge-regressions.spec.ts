import type { Locator, Page } from '@playwright/test';
import { test, expect, isMobileViewport, openSettings, settingsPanel } from './fixtures';

const preview = (page: Page) => page.locator('#playground-preview');
const editorLines = (page: Page) => page.locator('#playground-editor .monaco-editor .view-lines');
const documentEditor = (page: Page) => page.getByRole('textbox', { name: /Metadata document editor/ });
const rendererTheme = (page: Page) => preview(page).locator('[style*="--ord-background"]').first();

async function expectExampleUrl(page: Page, id: string | null) {
    await expect.poll(() => new URL(page.url()).searchParams.get('example')).toBe(id);
}

async function expectMobilePreview(page: Page) {
    if (!isMobileViewport(page)) return;
    await expect(page.getByRole('button', { name: 'Editor', exact: true })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('button', { name: 'Preview', exact: true })).toHaveAttribute('aria-expanded', 'true');
}

async function expandEditor(page: Page) {
    if (!isMobileViewport(page)) return;
    const toggle = page.getByRole('button', { name: 'Editor', exact: true });
    if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
}

async function expectRendererBackground(renderer: Locator, value: string) {
    await expect
        .poll(() =>
            renderer.evaluate((element) => getComputedStyle(element).getPropertyValue('--ord-background').trim()),
        )
        .toBe(value);
}

async function switchSiteTheme(page: Page, theme: 'light' | 'dark') {
    await page.getByRole('button', { name: /Switch between dark and light mode/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

test('keeps Scalar sidebar to the left of its content on wide screens', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1200 });
    await page.getByRole('button', { name: 'OpenAPI', exact: true }).click();
    const sidebar = preview(page).locator('.t-doc__sidebar');
    const content = preview(page).locator('.references-rendered');
    await expect(sidebar).toBeVisible();
    await expect(content).toContainText('Petstore');
    await expect(preview(page).locator('.references-layout')).toHaveCSS('display', 'grid');
    await expect
        .poll(async () => {
            const navigation = await sidebar.boundingBox();
            const main = await content.boundingBox();
            return Boolean(navigation && main && navigation.x + navigation.width <= main.x + 1);
        })
        .toBe(true);
});

test('keeps Scalar painted background in the selected theme when the site mode changes', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1200 });
    await page.getByRole('button', { name: 'OpenAPI', exact: true }).click();
    await expect(preview(page)).toContainText('Petstore');
    const panel = await openSettings(page, 'Theme Editor');
    await panel.getByRole('combobox', { name: 'Theme preset' }).click();
    await page.getByRole('option', { name: 'Forest', exact: true }).click();
    await panel.getByRole('button', { name: 'Close theme editor' }).click();
    const initialTheme = (await page.locator('html').getAttribute('data-theme')) as 'light' | 'dark';
    for (const theme of [initialTheme, initialTheme === 'light' ? 'dark' : 'light', initialTheme] as const) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme) {
            await switchSiteTheme(page, theme);
        }
        await expect(preview(page).locator('.scalar-app').first()).toHaveCSS('background-color', 'rgb(26, 46, 26)');
        await expect(preview(page).locator('.references-rendered')).toHaveCSS('background-color', 'rgb(26, 46, 26)');
    }
});

for (const example of [
    { id: 'openapi', format: 'YAML', content: 'Petstore' },
    { id: 'a2a', format: 'JSON', content: 'Echo Agent' },
]) {
    test.describe(`${example.id} deep link`, () => {
        test.use({ playgroundPath: `playground?example=${example.id}&keep=yes` });

        test(`loads the ${example.id} example from its URL and clears only the example parameter`, async ({ page }) => {
            await expectMobilePreview(page);
            await expect(preview(page)).toContainText(example.content);
            await expandEditor(page);
            await expect(editorLines(page)).toContainText(example.content);
            await expect(page.getByRole('combobox', { name: 'Syntax highlighting format' })).toHaveText(example.format);

            await page.getByRole('button', { name: 'Clear document' }).click();
            await expectExampleUrl(page, null);
            expect(new URL(page.url()).searchParams.get('keep')).toBe('yes');
            await expect(page.getByRole('button', { name: 'OpenAPI', exact: true })).toBeVisible();
            await expect(page.getByRole('button', { name: 'Copy document' })).toBeDisabled();
            await expect(preview(page).locator('[data-renderer-id]')).toHaveCount(0);
        });
    });
}

test('selects an example by click or keyboard and opens the mobile preview', async ({ page }) => {
    await page.getByRole('button', { name: 'OpenAPI', exact: true }).click();
    await expectExampleUrl(page, 'openapi');
    await expectMobilePreview(page);
    await expect(preview(page)).toContainText('Petstore');
    await expandEditor(page);
    await expect(editorLines(page)).toContainText('Petstore');

    await page.getByRole('button', { name: 'Clear document' }).click();
    const example = page.getByRole('button', { name: 'A2A', exact: true });
    await example.focus();
    await example.press('Enter');
    await expectExampleUrl(page, 'a2a');
    await expectMobilePreview(page);
    await expect(preview(page)).toContainText('Echo Agent');
    await expandEditor(page);
    await expect(editorLines(page)).toContainText('Echo Agent');
});

test.describe('delayed editor startup', () => {
    let releaseLoader!: () => void;
    let requested: Promise<void>;
    test.use({
        playgroundPath: 'playground?example=a2a',
        beforePlaygroundNavigation: {
            run: async (page) => {
                let loaderRequested!: () => void;
                const gate = new Promise<void>((resolve) => {
                    releaseLoader = resolve;
                });
                requested = new Promise<void>((resolve) => {
                    loaderRequested = resolve;
                });
                await page.route('**/vs/loader.js', async (route) => {
                    loaderRequested();
                    await gate;
                    await route.continue();
                });
            },
        },
    });

    test('waits for Monaco before exposing the picker and loads a queued example URL', async ({ page }) => {
        try {
            await requested;
            await expect(
                page.getByRole('status', { includeHidden: true }).filter({ hasText: 'Loading editor…' }),
            ).toHaveCount(1);
            await expect(page.getByRole('button', { name: 'OpenAPI', exact: true, includeHidden: true })).toHaveCount(
                0,
            );
        } finally {
            releaseLoader();
        }

        await expectMobilePreview(page);
        await expect(preview(page)).toContainText('Echo Agent');
        await expandEditor(page);
        await expect(editorLines(page)).toContainText('Echo Agent');
        await expect(
            page.getByRole('status', { includeHidden: true }).filter({ hasText: 'Loading editor…' }),
        ).toHaveCount(0);
    });
});

test('does not restore a pending typing update after Clear or example selection', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole('button', { name: 'A2A', exact: true }).click();
    await expect(preview(page)).toContainText('Echo Agent');

    // Pause time so Clear and selection deterministically precede the typing debounce.
    const time = new Date('2026-01-01T00:00:00Z');
    const nativePerformance = await page.evaluateHandle(() => window.performance);
    await page.clock.install({ time });
    // Monaco measures input latency with timeline entries, which the fake Performance API omits.
    await page.evaluate((performance) => {
        Object.defineProperty(window, 'performance', { value: performance, configurable: true });
    }, nativePerformance);
    await nativePerformance.dispose();
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    const staleDocument = JSON.stringify({
        name: 'Stale typed agent',
        description: 'An edit that must not return after Clear.',
        version: '1.0.0',
        url: 'https://example.com/agents/stale',
        capabilities: {},
        defaultInputModes: ['text/plain'],
        defaultOutputModes: ['text/plain'],
        skills: [],
    });
    const replaceDocument = async () => {
        await documentEditor(page).focus();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.insertText(staleDocument);
    };

    await replaceDocument();
    await page.getByRole('button', { name: 'Clear document' }).click();
    await page.clock.runFor(600);
    await expectExampleUrl(page, null);
    await expect(preview(page).locator('[data-renderer-id]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'OpenAPI', exact: true })).toBeVisible();

    await replaceDocument();
    await page.getByRole('button', { name: 'Clear document' }).click();
    await page.getByRole('button', { name: 'OpenAPI', exact: true }).click();
    await page.clock.runFor(600);
    await page.clock.resume();
    await expectExampleUrl(page, 'openapi');
    await expect(editorLines(page)).toContainText('Petstore');
    await expect(preview(page)).toContainText('Petstore');
    await expect(preview(page)).not.toContainText('Stale typed agent');
});

test('follows the site theme until a preset or color is selected and resumes after Reset', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole('button', { name: 'A2A', exact: true }).click();
    await expect(preview(page)).toContainText('Echo Agent');
    const initialTheme = (await page.locator('html').getAttribute('data-theme')) as 'light' | 'dark';
    const otherTheme = initialTheme === 'light' ? 'dark' : 'light';
    const background = { light: '#ffffff', dark: '#1e1e1e' };
    const renderer = rendererTheme(page);
    await expectRendererBackground(renderer, background[initialTheme]);

    // Following must work while the settings panel is closed.
    await switchSiteTheme(page, otherTheme);
    await expectRendererBackground(renderer, background[otherTheme]);
    let panel = await openSettings(page, 'Theme Editor');
    const preset = panel.getByRole('combobox', { name: 'Theme preset' });
    const explicitPreset = 'Forest';
    await preset.click();
    await page.getByRole('option', { name: explicitPreset, exact: true }).click();
    await panel.getByRole('button', { name: 'Close theme editor' }).click();
    await switchSiteTheme(page, initialTheme);
    await expectRendererBackground(renderer, '#1a2e1a');

    panel = await openSettings(page, 'Theme Editor');
    await expect(panel.getByRole('combobox', { name: 'Theme preset' })).toHaveText(explicitPreset);
    await panel.getByRole('button', { name: 'Reset', exact: true }).click();
    await expectRendererBackground(renderer, background[initialTheme]);
    await panel.getByRole('textbox', { name: 'Background', exact: true }).first().fill('#123456');
    await panel.getByRole('button', { name: 'Close theme editor' }).click();
    await switchSiteTheme(page, otherTheme);
    await expectRendererBackground(renderer, '#123456');

    panel = await openSettings(page, 'Theme Editor');
    await expect(panel.getByRole('textbox', { name: 'Background', exact: true }).first()).toHaveValue('#123456');
    await panel.getByRole('button', { name: 'Reset', exact: true }).click();
    await expectRendererBackground(renderer, background[otherTheme]);
    await panel.getByRole('button', { name: 'Close theme editor' }).click();
    await switchSiteTheme(page, initialTheme);
    await expectRendererBackground(renderer, background[initialTheme]);
});

test('preserves the document, theme edits, and desktop split across viewport changes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole('button', { name: 'A2A', exact: true }).click();
    await expect(preview(page)).toContainText('Echo Agent');
    const workspace = page.locator('#playground-workspace');
    const panels = workspace.locator(':scope > [data-panel]');
    const sizes = () =>
        panels.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-panel-size')));
    const originalSizes = await sizes();
    await page.getByRole('separator', { name: 'Resize editor and preview' }).press('ArrowLeft');
    await expect.poll(sizes).not.toEqual(originalSizes);
    const desktopSizes = await sizes();
    const panel = await openSettings(page, 'Theme Editor');
    await panel.getByRole('textbox', { name: 'Background', exact: true }).first().fill('#123456');
    await expectRendererBackground(rendererTheme(page), '#123456');

    await page.setViewportSize({ width: 393, height: 852 });
    await expect(workspace).toHaveAttribute('data-panel-group-direction', 'vertical');
    await expect(settingsPanel(page)).toHaveAttribute('role', 'dialog');
    await openSettings(page, 'Options');
    await openSettings(page, 'Theme Editor');
    await expect(panel.getByRole('textbox', { name: 'Background', exact: true }).first()).toHaveValue('#123456');
    await panel.getByRole('button', { name: 'Close settings', exact: true }).click();
    const previewToggle = page.getByRole('button', { name: 'Preview', exact: true });
    if ((await previewToggle.getAttribute('aria-expanded')) === 'false') await previewToggle.click();
    await expect(preview(page)).toContainText('Echo Agent');

    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(workspace).toHaveAttribute('data-panel-group-direction', 'horizontal');
    await expect.poll(sizes).toEqual(desktopSizes);
    await expect(editorLines(page)).toContainText('Echo Agent');
    await expect(preview(page)).toContainText('Echo Agent');
    await expectRendererBackground(rendererTheme(page), '#123456');
    await expectExampleUrl(page, 'a2a');
});
