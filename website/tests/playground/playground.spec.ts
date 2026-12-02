import {
    test,
    expect,
    expectMenuVisibleAboveContent,
    isMobileViewport,
    measure,
    openSettings,
    settingsPanel,
} from './fixtures';

test('keeps header controls compact and aligned across viewport changes', async ({ page }) => {
    const type = page.getByRole('combobox', { name: 'Metadata type' });
    const syntax = page.getByRole('combobox', { name: 'Syntax highlighting format' });
    const label = page.getByText('Syntax Highlight', { exact: true });
    const copy = page.getByRole('button', { name: 'Copy document' });
    const clear = page.getByRole('button', { name: 'Clear document' });

    for (const viewport of [
        { width: 1440, height: 1000 },
        { width: 393, height: 852 },
    ]) {
        await page.setViewportSize(viewport);
        for (const control of [type, syntax]) {
            await expect.poll(async () => (await measure(control)).height).toBe(32);
        }
        await expect
            .poll(async () => {
                const text = await measure(label);
                const dropdown = await measure(syntax);
                return (
                    text.right < dropdown.x && Math.abs(text.y + text.height / 2 - dropdown.y - dropdown.height / 2) < 1
                );
            })
            .toBe(true);

        const copyBox = await measure(copy);
        const clearBox = await measure(clear);
        for (const box of [copyBox, clearBox]) {
            expect(box.width).toBe(28);
            expect(box.height).toBe(28);
        }
        expect(clearBox.x - copyBox.right).toBeCloseTo(2, 0);
        expect((await measure(copy.locator('svg'))).width).toBe(14);
        expect((await measure(clear.locator('svg'))).width).toBe(14);
        expect(
            await syntax.evaluate((element) => {
                const header = element.closest('.ord-ui');
                if (!header) throw new Error('Editor header is missing');
                return getComputedStyle(header).borderBottomWidth;
            }),
        ).toBe('1px');

        if (isMobileViewport(page)) {
            for (const title of ['Editor', 'Preview']) {
                const pane = page.getByRole('button', { name: title, exact: true });
                await expect(pane).toBeVisible();
                expect((await measure(pane)).weight).toBeGreaterThan((await measure(label)).weight);
            }
        } else {
            for (const title of ['Editor', 'Preview']) {
                await expect(page.getByRole('heading', { name: title, exact: true, includeHidden: true })).toBeHidden();
            }
            const edge = await syntax.evaluate((element) => {
                const header = element.closest('.ord-ui');
                if (!header) throw new Error('Editor header is missing');
                return header.getBoundingClientRect().right - Number.parseFloat(getComputedStyle(header).paddingRight);
            });
            expect((await measure(syntax)).right).toBeCloseTo(edge, 0);
        }
    }
});

test('shows one settings navigation and hides the active desktop toolbar button', async ({ page }) => {
    if (!isMobileViewport(page)) {
        for (const name of ['Theme Editor', 'Options']) {
            const button = await measure(page.getByRole('button', { name, exact: true }));
            expect(button.border).toBe(1);
            expect(button.radius).toBeGreaterThan(0);
            expect(button.padding).toBe(10);
        }
    }

    const panel = await openSettings(page, 'Theme Editor');
    const tabs = panel.getByRole('tablist', { name: 'Settings category', includeHidden: true });
    if (isMobileViewport(page)) {
        await expect(tabs).toBeVisible();
        await expect(panel.getByRole('tab', { name: 'Theme Editor', exact: true })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        const heading = await measure(panel.getByRole('heading', { name: 'Settings', exact: true }));
        expect(heading.weight).toBeGreaterThanOrEqual(600);
        expect(heading.fontSize).toBeGreaterThan(16);
        const close = await measure(panel.getByRole('button', { name: 'Close settings', exact: true }));
        const inset = (await measure(panel)).right - close.right;
        expect(inset).toBeGreaterThanOrEqual(0);
        expect(inset).toBeLessThanOrEqual(12);
    } else {
        await expect(tabs).toBeHidden();
        await expect(page.getByRole('button', { name: 'Theme Editor', exact: true })).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Options', exact: true })).toBeVisible();
    }

    await openSettings(page, 'Options');
    if (isMobileViewport(page)) {
        await expect(panel.getByRole('tab', { name: 'Options', exact: true })).toHaveAttribute('aria-selected', 'true');
        await panel.getByRole('button', { name: 'Close settings', exact: true }).click();
    } else {
        await expect(page.getByRole('button', { name: 'Options', exact: true })).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Theme Editor', exact: true })).toBeVisible();
        await panel.getByRole('button', { name: 'Close options editor' }).click();
    }
    await expect(panel).toBeHidden();
});

test('keeps Type, Syntax Highlight, and preset menus opaque and inside the viewport', async ({ page }) => {
    for (const { name, option } of [
        { name: 'Metadata type', option: 'A2A' },
        { name: 'Syntax highlighting format', option: 'YAML' },
        { name: 'Theme preset', option: 'Forest' },
    ]) {
        if (name === 'Theme preset') await openSettings(page, 'Theme Editor');
        const control = page.getByRole('combobox', { name, exact: true });
        await expect.poll(async () => (await measure(control)).height).toBe(32);
        await control.click();
        const menu = await expectMenuVisibleAboveContent(page);
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
        if (name === 'Theme preset') await expect(settingsPanel(page)).toBeVisible();
        await control.click();
        await menu.getByRole('option', { name: option, exact: true }).click();
        await expect(control).toHaveText(option);
        await expect(menu).toBeHidden();
    }
});

test('keeps the inline color picker inside settings and applies hex, slider, and pointer edits', async ({ page }) => {
    const panel = await openSettings(page, 'Theme Editor');
    await expect(panel.locator('input[type=color]')).toHaveCount(0);
    const swatch = panel.getByRole('button', { name: 'Choose background color', exact: true }).first();
    const hex = panel.getByRole('textbox', { name: 'Background', exact: true }).first();
    await swatch.click();
    const picker = panel.getByRole('group', { name: 'Background color picker', exact: true });
    await expect(picker).toBeVisible();
    const box = await measure(picker);
    const container = await measure(panel);
    expect(box.x).toBeGreaterThanOrEqual(container.x);
    expect(box.right).toBeLessThanOrEqual(container.right);

    await hex.fill('#123456');
    await expect.poll(async () => (await measure(swatch)).background).toBe('rgb(18, 52, 86)');
    await picker.getByRole('slider', { name: /^Hue/ }).press('ArrowRight');
    await expect(hex).not.toHaveValue('#123456');
    const before = await hex.inputValue();
    const plane = picker.locator('div[aria-hidden=true]');
    await plane.scrollIntoViewIfNeeded();
    const planeBox = await measure(plane);
    const x = planeBox.x + planeBox.width * 0.75;
    const y = planeBox.y + planeBox.height * 0.25;
    if (isMobileViewport(page)) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect(hex).not.toHaveValue(before);
    await picker.getByRole('slider', { name: /^Hue/ }).focus();
    await page.keyboard.press('Escape');
    await expect(picker).toBeHidden();
    await expect(panel).toBeVisible();
    await expect(swatch).toBeFocused();
});

test('edits and clears an inherited component color override', async ({ page }) => {
    const panel = await openSettings(page, 'Theme Editor');
    await panel.getByText('Component overrides (advanced)', { exact: true }).click();
    await panel
        .locator('summary')
        .filter({ hasText: /^Button$/ })
        .click();
    const field = panel.getByRole('textbox', { name: 'button primary bg', exact: true });
    const swatch = panel.getByRole('button', { name: 'Choose button primary bg color', exact: true });
    await expect(field).toHaveValue('');
    const inheritedColor = (await measure(swatch)).background;
    await field.fill('#010203');
    await expect.poll(async () => (await measure(swatch)).background).toBe('rgb(1, 2, 3)');
    await panel.getByRole('button', { name: 'Clear button primary bg override', exact: true }).click();
    await expect(field).toHaveValue('');
    await expect.poll(async () => (await measure(swatch)).background).toBe(inheritedColor);
});

test('styles and changes the Options selectors consistently', async ({ page }) => {
    const panel = await openSettings(page, 'Options');
    await panel.getByText('AsyncAPI — Sidebar grouping', { exact: true }).click();
    for (const { name, option } of [
        { name: 'Show servers', option: 'By servers tags' },
        { name: 'Show operations', option: 'By operations tags' },
    ]) {
        const control = panel.getByRole('combobox', { name, exact: true });
        await expect.poll(async () => (await measure(control)).height).toBe(32);
        expect((await measure(control)).border).toBe(1);
        await control.click();
        const menu = await expectMenuVisibleAboveContent(page);
        await menu.getByRole('option', { name: option, exact: true }).click();
        await expect(control).toHaveText(option);
    }
});
