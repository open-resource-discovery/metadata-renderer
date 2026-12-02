import { defineConfig } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4173/metadata-renderer/';

export default defineConfig({
    testDir: './tests/playground',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    workers: 2,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: baseUrl,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: (['chromium', 'webkit'] as const).flatMap((browserName) =>
        (['desktop', 'mobile'] as const).flatMap((size) =>
            (['light', 'dark'] as const).map((colorScheme) => ({
                name: `${browserName}-${size}-${colorScheme}`,
                use: {
                    browserName,
                    colorScheme,
                    viewport: size === 'mobile' ? { width: 393, height: 852 } : { width: 1440, height: 1000 },
                    isMobile: size === 'mobile',
                    hasTouch: size === 'mobile',
                },
            })),
        ),
    ),
    webServer: {
        command: 'npm run test:playground:serve',
        url: baseUrl,
        env: { BASE_URL: '/metadata-renderer/' },
        reuseExistingServer: false,
        timeout: 180_000,
    },
});
