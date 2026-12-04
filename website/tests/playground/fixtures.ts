import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { test as base, expect, type Locator, type Page } from '@playwright/test';

export { expect } from '@playwright/test';

type PlaygroundFixtures = {
    playgroundPath: string;
    beforePlaygroundNavigation: { run: (page: Page) => Promise<void> } | null;
};

export const test = base.extend<PlaygroundFixtures>({
    playgroundPath: ['playground', { option: true }],
    beforePlaygroundNavigation: [null, { option: true }],
    page: async ({ page, context, colorScheme, playgroundPath, beforePlaygroundNavigation }, use, testInfo) => {
        // Read the generated namespace after Playwright starts the production server.
        const configFile = testInfo.config.configFile;
        if (!configFile) throw new Error('Playground tests require website/playwright.config.ts');
        const storage = JSON.parse(
            await readFile(resolve(dirname(configFile), '.docusaurus/site-storage.json'), 'utf8'),
        ) as { namespace: string };
        const theme = colorScheme === 'dark' ? 'dark' : 'light';
        await context.addInitScript(({ key, theme }) => localStorage.setItem(key, theme), {
            key: `theme${storage.namespace}`,
            theme,
        });

        const errors: string[] = [];
        page.on('pageerror', (error) => {
            // These browser notifications defer observer delivery during layout changes.
            if (
                error.message !== 'ResizeObserver loop completed with undelivered notifications.' &&
                error.message !== 'ResizeObserver loop limit exceeded'
            ) {
                errors.push(error.message);
            }
        });

        await beforePlaygroundNavigation?.run(page);
        await page.goto(playgroundPath, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('html')).toHaveAttribute('data-has-hydrated', 'true');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await use(page);
        expect(errors, 'Unexpected browser exceptions').toEqual([]);
    },
});

export function isMobileViewport(page: Page): boolean {
    return (page.viewportSize()?.width ?? 1440) <= 996;
}

export function settingsPanel(page: Page): Locator {
    return page.locator('[aria-label="Playground settings"]');
}

export async function openSettings(page: Page, category: 'Theme Editor' | 'Options'): Promise<Locator> {
    const panel = settingsPanel(page);
    if (isMobileViewport(page)) {
        if (!(await panel.isVisible())) {
            await page.getByRole('button', { name: 'Settings', exact: true }).click();
        }
        await panel.getByRole('tab', { name: category, exact: true }).click();
    } else {
        await page.getByRole('button', { name: category, exact: true }).click();
    }
    await expect(panel).toBeVisible();
    return panel;
}

export function measure(locator: Locator) {
    return locator.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
            x: box.x,
            y: box.y,
            right: box.right,
            bottom: box.bottom,
            width: box.width,
            height: box.height,
            weight: Number(style.fontWeight),
            fontSize: Number.parseFloat(style.fontSize),
            border: Number.parseFloat(style.borderBottomWidth),
            radius: Number.parseFloat(style.borderRadius),
            padding: Number.parseFloat(style.paddingLeft),
            background: style.backgroundColor,
        };
    });
}

export async function expectMenuVisibleAboveContent(page: Page): Promise<Locator> {
    const menu = page.getByRole('listbox');
    await expect(menu).toBeVisible();
    await expect
        .poll(async () => {
            const box = await measure(menu);
            const viewport = page.viewportSize();
            return Boolean(
                viewport && box.x >= 0 && box.y >= 0 && box.right <= viewport.width && box.bottom <= viewport.height,
            );
        })
        .toBe(true);
    const paint = await menu.evaluate((element) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas context is unavailable');
        context.fillStyle = getComputedStyle(element).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const box = element.getBoundingClientRect();
        const topElement = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return { alpha: context.getImageData(0, 0, 1, 1).data[3], onTop: element.contains(topElement) };
    });
    expect(paint.alpha, 'Dropdown background must be fully opaque').toBe(255);
    expect(paint.onTop, 'Dropdown must receive pointer events above the page').toBe(true);
    return menu;
}
