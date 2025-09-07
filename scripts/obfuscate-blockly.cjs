// 构建后对 dist/blockly 下的文件做二次处理：JS 混淆、HTML 压缩、CSS 压缩
const fs = require('fs');
const path = require('path');
const { obfuscate } = require('javascript-obfuscator');
const { minify: minifyHtml } = require('html-minifier-terser');
const CleanCSS = require('clean-css');

const root = path.resolve(process.cwd(), 'dist', 'blockly');
const libsDir = path.join(root, 'libs');
const mediaDir = path.join(root, 'media');

async function processFile(filePath) {
  if (filePath.endsWith('.js')) {
    const code = fs.readFileSync(filePath, 'utf8');
    const out = obfuscate(code, {
      compact: true,
      controlFlowFlattening: true,
      deadCodeInjection: false
    }).getObfuscatedCode();
    fs.writeFileSync(filePath, out);
    return;
  }
  if (filePath.endsWith('.html')) {
    const html = fs.readFileSync(filePath, 'utf8');
    const out = await minifyHtml(html, {
      collapseWhitespace: true,
      removeComments: true,
      minifyJS: true,
      minifyCSS: true
    });
    fs.writeFileSync(filePath, out);
    return;
  }
  if (filePath.endsWith('.css')) {
    const css = fs.readFileSync(filePath, 'utf8');
    const out = new CleanCSS({ level: 2 }).minify(css).styles;
    fs.writeFileSync(filePath, out);
    return;
  }
}

function isInLibs(p) {
  const rel = path.relative(libsDir, p);
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

function isInMedia(p) {
  const rel = path.relative(mediaDir, p);
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

async function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      // 跳过 libs media
      if (isInLibs(p) || isInMedia(p)) continue;
      await walk(p);
    } else {
      if (isInLibs(p) || isInMedia(p)) continue;
      await processFile(p);
    }
  }
}

(async () => {
  if (!fs.existsSync(root)) {
    console.error('未找到 dist/blockly 目录，请先执行构建。');
    process.exit(1);
  }
  await walk(root);
  console.log('postbuild: blockly 二次处理完成');
})().catch(err => {
  console.error(err);
  process.exit(1);
});



