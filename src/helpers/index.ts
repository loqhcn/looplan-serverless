
import { resolve, isAbsolute, join } from 'path';

/**
 * 解析目录
 * @param dir 目录路径，可以是绝对路径或相对路径
 * @param currentDir 当前目录，如果dir是相对路径且未提供此参数，则基于运行目录来解析
 * @returns 解析后的绝对路径
 */
function parsePath(dir: string, currentDir?: string): string {
    // 如果是绝对路径，直接返回
    if (isAbsolute(dir)) {
        return dir;
    }
    
    // 如果是相对路径
    if (currentDir) {
        // 如果提供了currentDir，基于currentDir解析
        return resolve(currentDir, dir);
    } else {
        // 如果没有提供currentDir，基于运行目录解析
        return resolve(process.cwd(), dir);
    }
}

export {
    parsePath
}