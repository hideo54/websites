import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
    worker: {
        compatibilityDate: '2026-10-01',
        domains: ['img.hideo54.com'],
        entrypoint: 'src/index.ts',
        env: {
            IMG: bindings.r2({
                name: 'img-hideo54-com',
            }),
        },
        name: 'img-hideo54-com',
    },
});
