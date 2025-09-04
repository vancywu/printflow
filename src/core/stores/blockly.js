import {toast} from "@core/stores/toast.js";
import {t} from "@features/settings/i18n/index.js";

/**
 * 将块集合转换为Json字符串
 * @param blocks 块集合
 * @returns {string} Json字符串
 * */
export const blocklyActions = {
    // 将块集合转换为JSON字符串
    switchBlocksToJson: (blocks) => {
        const blocklyFrame = document.querySelector('iframe[src*="/blockly/"]');
        if (!blocklyFrame?.contentWindow?.Blockly?.Workspace) {
            toast.warning($t('toolbar.blocklyNotReady'));
            return;
        }
        const Blockly = blocklyFrame.contentWindow.Blockly;
        // 创建临时工作区用于合并
        const tempWorkspace = new Blockly.Workspace();
        for(let i = 0; i < blocks.length; i++) {
            const block = blocks[i];
            if (!block) continue;

            console.log('正在处理块:', block.type);
            try {
                const state = Blockly.serialization.blocks.save(block);
                Blockly.serialization.blocks.append(state, tempWorkspace);
            } catch (e) {
                console.error('处理块时发生错误:', e);
            }
        }
        return Blockly.serialization.workspaces.save(tempWorkspace);
    },
    /**
     * 将字符串转换为块集合
     * @param json 字符串
     * @returns {*[]} 块集合
     * */
    switchJsonToBlocks:(json)=>{
        const blocklyFrame = document.querySelector('iframe[src*="/blockly/"]');
        if (!blocklyFrame?.contentWindow?.Blockly?.Workspace) {
            toast.warning($t('toolbar.blocklyNotReady'));
            return;
        }
        const Blockly = blocklyFrame.contentWindow.Blockly;
        const workspaceData = JSON.parse(json);
        const tempWorkspace = new Blockly.Workspace();
        // 加载模板到临时工作区
        Blockly.serialization.workspaces.load(workspaceData, tempWorkspace);
        console.log('临时工作区块数量:', tempWorkspace.getAllBlocks(false).length); // 添加块数量日志
        let blockCount = 0;
        // 获取所有块并复制到主工作区
        const blocks = tempWorkspace.getAllBlocks(false);

        // 过滤出顶级块（没有父块的块）
        const topLevelBlocks = blocks.filter(block => !block.getParent());
        //把不符合的块去掉
        topLevelBlocks.forEach(block => {
            if (!block) {
                block.dispose();
            }
        });
        return topLevelBlocks;

    }

};