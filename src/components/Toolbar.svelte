<script>
  import { File, Save, Plus, Play } from 'lucide-svelte';
  import { getContext } from 'svelte';

  // 获取全局状态
  const openFiles = getContext('openFiles');
  const activeFile = getContext('activeFile');
  const fileTree = getContext('fileTree');

  let fileCounter = 1;

  function newFile() {
    const fileName = `untitled-${fileCounter}.js`;
    const newFile = {
      id: `new-${Date.now()}`,
      name: fileName,
      type: 'file',
      content: '',
      isNew: true,
    };

    // 添加到已打开文件列表
    openFiles.update(files => [...files, newFile]);
    activeFile.set(newFile);

    fileCounter++;
  }

  function saveFile() {
    if ($activeFile) {
      console.log('保存文件:', $activeFile.name);

      // 如果是新文件，添加到文件树
      if ($activeFile.isNew) {
        fileTree.update(tree => {
          const newFileInTree = {
            id: $activeFile.id,
            name: $activeFile.name,
            type: 'file',
            content: $activeFile.content,
          };
          return [...tree, newFileInTree];
        });

        // 移除新文件标记
        openFiles.update(files =>
          files.map(file =>
            file.id === $activeFile.id ? { ...file, isNew: false } : file,
          ),
        );

        activeFile.update(file => ({ ...file, isNew: false }));
      }

      // 这里可以添加实际保存到服务器的逻辑
      alert('文件已保存!');
    } else {
      alert('没有文件需要保存');
    }
  }

  function runCode() {
    if ($activeFile) {
      console.log('运行代码:', $activeFile.content);

      // 简单的代码执行示例（仅限JavaScript）
      if ($activeFile.name.endsWith('.js')) {
        try {
          // 注意：在实际应用中不建议使用eval，这里仅作演示
          const result = eval($activeFile.content);
          console.log('执行结果:', result);
          alert('代码执行完成，请查看控制台输出');
        } catch (error) {
          console.error('代码执行错误:', error);
          alert('代码执行出错: ' + error.message);
        }
      } else {
        alert('当前只支持运行 JavaScript 文件');
      }
    } else {
      alert('请先选择一个文件');
    }
  }
</script>

<div class="toolbar">
  <button class="toolbar-button" on:click={newFile} title="新建文件">
    <Plus size={16} />
    新建
  </button>

  <button class="toolbar-button" on:click={saveFile} title="保存">
    <Save size={16} />
    保存
  </button>

  <button class="toolbar-button" on:click={runCode} title="运行">
    <Play size={16} />
    运行
  </button>
</div>
