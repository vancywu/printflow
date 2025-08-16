<!--
  文件浏览器面板
-->
<script>
  import {
    File,
    Folder,
    FolderOpen,
    ChevronRight,
    ChevronDown,
    FileText,
    Globe,
    Palette,
    FileEdit,
  } from 'lucide-svelte';

  import { getContext } from 'svelte';

  export let fileTree;
  export let openFiles;
  export let activeFile;

  let expandedFolders = new Set(['src', 'public']);

  function toggleFolder(folderId) {
    if (expandedFolders.has(folderId)) {
      expandedFolders.delete(folderId);
    } else {
      expandedFolders.add(folderId);
    }
    // 触发响应式更新
    expandedFolders = expandedFolders;
  }

  function openFile(file) {
    if (file.type === 'file') {
      openFiles.update(files => {
        const existingFile = files.find(f => f.id === file.id);
        if (!existingFile) {
          return [...files, file];
        }
        return files;
      });
      activeFile.set(file);
    }
  }

  function getFileIcon(fileName) {
    const ext = fileName.split('.').pop();
    switch (ext) {
      case 'js':
        return FileText;
      case 'html':
        return Globe;
      case 'css':
        return Palette;
      case 'md':
        return FileEdit;
      default:
        return FileText;
    }
  }

  function renderFileTree(items, depth = 0) {
    return items;
  }
</script>

<div class="file-tree">
  {#each $fileTree as item}
    <div
      class="file-item"
      style="padding-left: {8}px; cursor: pointer;"
      role="button"
      tabindex="0"
      on:click={() =>
        item.type === 'folder' ? toggleFolder(item.id) : openFile(item)}
      on:keydown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.type === 'folder' ? toggleFolder(item.id) : openFile(item);
        }
      }}
    >
      {#if item.type === 'folder'}
        <span class="folder-toggle" style="margin-right: 4px;">
          {#if expandedFolders.has(item.id)}
            <ChevronDown size={14} />
          {:else}
            <ChevronRight size={14} />
          {/if}
        </span>
        {#if expandedFolders.has(item.id)}
          <FolderOpen size={16} color="#dcb67a" />
        {:else}
          <Folder size={16} color="#dcb67a" />
        {/if}
        <span>{item.name}</span>
      {:else}
        <span style="width: 18px;"></span>
        <svelte:component
          this={getFileIcon(item.name)}
          size={16}
          color="#519aba"
        />
        <span>{item.name}</span>
      {/if}
    </div>

    {#if item.type === 'folder' && expandedFolders.has(item.id) && item.children}
      {#each item.children as child}
        <div
          class="file-item"
          style="padding-left: {24}px; cursor: pointer;"
          role="button"
          tabindex="0"
          on:click={() =>
            child.type === 'folder' ? toggleFolder(child.id) : openFile(child)}
          on:keydown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              child.type === 'folder'
                ? toggleFolder(child.id)
                : openFile(child);
            }
          }}
        >
          {#if child.type === 'folder'}
            <span class="folder-toggle" style="margin-right: 4px;">
              {#if expandedFolders.has(child.id)}
                <ChevronDown size={14} />
              {:else}
                <ChevronRight size={14} />
              {/if}
            </span>
            {#if expandedFolders.has(child.id)}
              <FolderOpen size={16} color="#dcb67a" />
            {:else}
              <Folder size={16} color="#dcb67a" />
            {/if}
            <span>{child.name}</span>
          {:else}
            <span style="width: 18px;"></span>
            <svelte:component
              this={getFileIcon(child.name)}
              size={16}
              color="#519aba"
            />
            <span>{child.name}</span>
          {/if}
        </div>
      {/each}
    {/if}
  {/each}
</div>

<style>
  .file-tree {
    padding-top: 6px;
  }

  .file-item {
    display: flex;
    align-items: center;
    padding: 2px 0;
    border-radius: 3px;
    transition: background-color 0.2s ease;
  }

  .file-item:hover {
    background-color: var(--theme-hover);
  }

  .file-item:focus {
    background-color: var(--theme-hover);
    outline: none;
  }

  .folder-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
</style>
