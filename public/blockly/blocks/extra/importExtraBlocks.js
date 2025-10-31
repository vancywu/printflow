// 自动导入所有自定义模块

const files = [
  'print_message.js',
  'say_something.js',
  'test_block.js'
  // 可以继续添加更多自定义块文件
];

files.forEach(f => {
  const script = document.createElement('script');
  script.src = 'blocks/extraBlocks/' + f;
  document.head.appendChild(script);
});