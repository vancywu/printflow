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
    <div class="file-item" style="padding-left: {8}px">
      {#if item.type === 'folder'}
        <button
          class="folder-toggle"
          on:click={() => toggleFolder(item.id)}
          style="background: none; border: none; color: inherit; cursor: pointer; padding: 0; margin-right: 4px;"
        >
          {#if expandedFolders.has(item.id)}
            <ChevronDown size={14} />
          {:else}
            <ChevronRight size={14} />
          {/if}
        </button>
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
        <span
          role="button"
          tabindex="0"
          on:click={() => openFile(item)}
          on:keydown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFile(item);
            }
          }}
          style="cursor: pointer;">{item.name}</span
        >
      {/if}
    </div>

    {#if item.type === 'folder' && expandedFolders.has(item.id) && item.children}
      {#each item.children as child}
        <div class="file-item" style="padding-left: {24}px">
          {#if child.type === 'folder'}
            <button
              class="folder-toggle"
              on:click={() => toggleFolder(child.id)}
              style="background: none; border: none; color: inherit; cursor: pointer; padding: 0; margin-right: 4px;"
            >
              {#if expandedFolders.has(child.id)}
                <ChevronDown size={14} />
              {:else}
                <ChevronRight size={14} />
              {/if}
            </button>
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
            <span
              role="button"
              tabindex="0"
              on:click={() => openFile(child)}
              on:keydown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openFile(child);
                }
              }}
              style="cursor: pointer;">{child.name}</span
            >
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

  .folder-toggle:hover {
    background: #37373d !important;
    border-radius: 2px;
  }
</style>
