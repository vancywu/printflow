let workspace;

async function insertXmlIntoBody(xmlPath) {
  const res = await fetch(xmlPath, { cache: 'no-cache' });
  if (!res.ok) throw new Error('加载失败: ' + res.status + ' ' + xmlPath);
  const xmlText = await res.text();
  const xmlDoc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const xmlRoot = xmlDoc.documentElement;
  const cloned = document.importNode(xmlRoot, true);
  document.body.appendChild(cloned);
  return cloned;
}

async function initWorkspace() {
  let toolboxDom;
  try {
    toolboxDom = await insertXmlIntoBody('toolbox.xml');
  } catch (e) {
    console.warn('未能加载外部 toolbox.xml', e);
    toolboxDom = document.getElementById('toolbox') || undefined;
  }

  workspace = Blockly.inject(document.getElementById('blocklyDiv'), {
    toolbox: toolboxDom,
    media: 'media/',
    grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
    trashcan: true
  });

  // 变更通知父页面
  workspace.addChangeListener((event) => {
    if (event.type !== Blockly.Events.FINISHED_LOADING) {
      window.parent.postMessage({ type: 'blockly-change' }, '*');
    }
  });

  // 首次准备好
  window.parent.postMessage({ type: 'blockly-ready' }, '*');
}

// 接收父页面的指令
window.addEventListener('message', (event) => {
  const { type, data } = event.data || {};
  if (type === 'load-blocks' && workspace && data?.blocks) {
    try {
      workspace.clear();
      Blockly.serialization.workspaces.load(data.blocks, workspace);
    } catch (e) {
      console.error('加载 blocks 失败:', e);
    }
  }
  if (type === 'get-blocks' && workspace) {
    const blocksData = Blockly.serialization.workspaces.save(workspace);
    window.parent.postMessage({ type: 'blocks-data', data: { blocks: blocksData } }, '*');
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initWorkspace(); });
} else {
  initWorkspace();
}