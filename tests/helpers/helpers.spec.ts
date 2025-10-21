import { parsePath } from '../../src/helpers';
import { describe, it, expect } from 'bun:test';
import { resolve, join } from 'path';

// 通过 `bun test .\tests\helpers\helpers.spec.ts` 来运行测试



describe('parsePath', () => {
    it('应该正确处理绝对路径', () => {
        const absolutePath = 'C:\\Users\\test\\documents';
        const result = parsePath(absolutePath);
        expect(result).toBe(absolutePath);
    });

    it('应该正确处理Unix风格的绝对路径', () => {
        const absolutePath = '/home/user/documents';
        const result = parsePath(absolutePath);
        expect(result).toBe(absolutePath);
    });

    it('应该基于运行目录解析相对路径（无currentDir参数）', () => {
        const relativePath = 'src/helpers';
        const result = parsePath(relativePath);
        console.log('解析相对路径(无currentDir参数)', result);
        const expected = resolve(process.cwd(), relativePath);
        expect(result).toBe(expected);
    });

    it('应该基于提供的currentDir解析相对路径', () => {
        const relativePath = 'helpers';
        const currentDir = 'C:\\project\\src';
        const result = parsePath(relativePath, currentDir);
        console.log('解析相对路径', result);
        const expected = resolve(currentDir, relativePath);
        expect(result).toBe(expected);
    });

    it('应该处理相对路径中的..和.', () => {
        const relativePath = '../test/./data';
        const currentDir = 'C:\\project\\src\\helpers';
        const result = parsePath(relativePath, currentDir);
        console.log('解析相对路径(..|.)', result);
        const expected = resolve(currentDir, relativePath);
        expect(result).toBe(expected);
    });

    it('应该处理空字符串相对路径', () => {
        const relativePath = '';
        const currentDir = 'C:\\project\\src';
        const result = parsePath(relativePath, currentDir);
        const expected = resolve(currentDir, relativePath);
        expect(result).toBe(expected);
    });

    it('应该处理单个点相对路径', () => {
        const relativePath = '.';
        const currentDir = 'C:\\project\\src';
        const result = parsePath(relativePath, currentDir);
        const expected = resolve(currentDir, relativePath);
        expect(result).toBe(expected);
    });
});
