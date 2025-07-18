import { defineConfig } from 'vite';
import { resolve } from 'path';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import { builtinModules } from 'node:module';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
	plugins: [
		nodeResolve({
			preferBuiltins: true,
		})
	],
	build: {
		outDir: 'lib',
		target: 'node16',
		lib: {
			entry: resolve(__dirname, 'src/index.ts'),
			name: 'looplan',
			formats: ['es', 'cjs'],
			fileName: (format) => `looplan-serverless.${format}.js`
		},
		rollupOptions: {
			plugins: [
				visualizer({
					filename: 'dist/stats.html', // 分析结果 HTML 文件
					open: true,                  // 打包后自动打开浏览器
					gzipSize: true,              // 显示 gzip 后体积
					brotliSize: true             // 显示 brotli 后体积
				})
			],
			external: [
				'bun',
				'looplan-orm',
				// 'zod/v4',
				// 'jose',
				'axios',
				'mongodb',
				// 'mysql2',
				...builtinModules,
				/^node:.*/  // 排除所有 Node.js 内置模块
			],
			output: {
				exports: 'named',
				preserveModules: false
			}
		},
	},
});