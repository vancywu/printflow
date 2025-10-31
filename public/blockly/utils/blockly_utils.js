function wrapWithComments(code, blockType) {
    return `\n#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}
