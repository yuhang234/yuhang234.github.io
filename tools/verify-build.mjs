#!/usr/bin/env node
/**
 * 构建产物自检：保证根路径部署（https://yuhang234.github.io/）没有被破坏。
 *
 * 背景：本仓库是 GitHub Pages 用户主页（<user>.github.io），站点挂在域名根路径，
 * `_config.yml` 里 url 与 root 必须配对为 `https://yuhang234.github.io` 与 `/`。
 * 迁移前站点在 /hang/ 子路径下，如果产物里还残留 /hang/ 前缀，线上同样 404。
 * 本脚本做静态检查，hexo server 挂在根路径，测不出这类问题。
 *
 * 用法：
 *   node tools/verify-build.mjs          # 检查 public/
 *   node tools/verify-build.mjs --quiet
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://yuhang234.github.io';
const LEGACY_PREFIX = '/hang/';
const quiet = process.argv.includes('--quiet');

const errors = [];
const warnings = [];
const checks = [];

function ok(name, detail = '') {
  checks.push({ name, detail });
  if (!quiet) console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(message) {
  errors.push(message);
  console.error(`  ✗ ${message}`);
}
function warn(message) {
  warnings.push(message);
  console.warn(`  ! ${message}`);
}

/** 递归收集文件 */
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

console.log(`\n检查构建产物：${path.relative(ROOT, PUBLIC_DIR)}/\n`);

if (!fs.existsSync(PUBLIC_DIR)) {
  fail('public/ 不存在，先执行 hexo generate');
  process.exit(1);
}

// 1) 必需产物
const required = ['index.html', '404.html', 'css/style.min.css'];
for (const rel of required) {
  const full = path.join(PUBLIC_DIR, rel);
  if (fs.existsSync(full)) ok(`产物存在：${rel}`);
  else fail(`缺少产物：${rel}`);
}

// 1b) 反向检查：本仓库自建的样式覆盖层不得复活
if (fs.existsSync(path.join(PUBLIC_DIR, 'css/reading.css'))) {
  fail('产物里仍有 css/reading.css：外观必须由上游 style.min.css 决定，不要再加覆盖层');
} else {
  ok('产物里没有本仓库自建样式层（css/reading.css 已移除）');
}

// 2) 首页：站内绝对链接必须以 / 开头（根路径部署），且不得残留 /hang/ 前缀
if (fs.existsSync(path.join(PUBLIC_DIR, 'index.html'))) {
  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const refs = [...indexHtml.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m => m[1]);
  if (refs.length === 0) {
    fail('首页没有任何以 / 开头的站内资源引用，配置可能有问题');
  }
  const legacy = refs.filter(u => !u.startsWith('//') && u.startsWith(LEGACY_PREFIX));
  if (legacy.length > 0) {
    fail(`首页仍残留旧子路径前缀 ${LEGACY_PREFIX}：${legacy.join(', ')}`);
  } else {
    ok('首页站内链接均为根路径', `${refs.length} 处`);
  }
  if (indexHtml.includes('class="blog-posts"')) ok('首页渲染出文章列表');
  else fail('首页没有渲染出文章列表（主题布局可能未生效）');
}

// 2b) url 配对检查：atom.xml 里的绝对地址必须等于站点根
const atomPath = path.join(PUBLIC_DIR, 'atom.xml');
if (fs.existsSync(atomPath)) {
  const atom = fs.readFileSync(atomPath, 'utf8');
  const ids = [...atom.matchAll(/<id>(https?:\/\/[^<]+)<\/id>/g)].map(m => m[1]);
  const wrong = ids.filter(u => !u.startsWith(`${SITE_URL}/`));
  if (ids.length === 0) warn('atom.xml 里没有任何绝对地址，无法校验 _config.yml 的 url');
  else if (wrong.length > 0) fail(`atom.xml 的绝对地址与 ${SITE_URL}/ 不匹配：${wrong.slice(0, 3).join(', ')}`);
  else ok(`atom.xml 的绝对地址均为 ${SITE_URL}/`, `${ids.length} 条`);
} else {
  warn('没有生成 atom.xml，跳过 url 配对检查');
}

// 3) 全量扫描 HTML：不得残留 /hang/ 前缀
const htmlFiles = walk(PUBLIC_DIR).filter(f => f.endsWith('.html'));
const offenders = new Map();
const attrRe = /(?:href|src)="(\/[^"]*)"/g;

for (const file of htmlFiles) {
  const rel = path.relative(PUBLIC_DIR, file);
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(attrRe)) {
    const url = match[1];
    if (url.startsWith('//')) continue; // 协议相对外链
    if (url.startsWith(LEGACY_PREFIX)) {
      if (!offenders.has(url)) offenders.set(url, new Set());
      offenders.get(url).add(rel);
    }
  }
}

if (offenders.size === 0) {
  ok(`全部 ${htmlFiles.length} 个 HTML 页面都没有残留 ${LEGACY_PREFIX} 前缀`);
} else {
  for (const [url, pages] of offenders) {
    fail(`链接仍带旧前缀 ${LEGACY_PREFIX}：${url}（出现在 ${[...pages].slice(0, 3).join(', ')}）`);
  }
}

// 4) 被引用的站内资源真的存在（改 root 但没改 url 时这里最容易炸）
const referenced = new Set();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const url = match[1].split('#')[0].split('?')[0];
    if (url.startsWith('//')) continue;
    if (url.endsWith('/')) continue; // 目录，由 index.html 承接
    const relPath = decodeURIComponent(url.slice(1));
    if (!relPath.includes('.')) continue;
    referenced.add(relPath);
  }
}
const missingAssets = [...referenced].filter(rel => !fs.existsSync(path.join(PUBLIC_DIR, rel)));
if (missingAssets.length === 0) {
  ok(`被引用的站内资源都存在`, `${referenced.size} 个引用路径`);
} else {
  for (const rel of missingAssets) fail(`引用了不存在的文件：/${rel}`);
}

// 5) 文章页与基本约定
const postDirs = fs
  .readdirSync(PUBLIC_DIR, { withFileTypes: true })
  .filter(e => e.isDirectory() && /^\d{4}$/.test(e.name));
if (postDirs.length > 0) ok('存在按日期归档的文章目录', postDirs.map(d => d.name).join(', '));
else warn('没有生成任何文章页（source/_posts/ 为空？）');

// 6) 站点根下不应出现旧的子路径目录
if (fs.existsSync(path.join(PUBLIC_DIR, 'hang'))) {
  fail('产物里出现了 hang/ 目录：站点已迁到根路径，不应再有子路径产物');
} else {
  ok('产物里没有旧的 hang/ 子路径目录');
}

console.log('');
if (warnings.length > 0) {
  console.log(`注意：${warnings.length} 条提示`);
}
if (errors.length > 0) {
  console.error(`失败：${errors.length} 项检查未通过`);
  console.error('根路径部署会被破坏，请检查 _config.yml 的 url / root 配对，以及主题布局中的 href。\n');
  process.exit(1);
}
console.log(`通过：${checks.length} 项检查全部成功，产物可用于根路径部署（${SITE_URL}/）。\n`);
