/**
 * 参数解析模块
 */
class ParamsAnalysis {
    // 构造函数,定义全局变量导出解析后的数据
    constructor() {
        this.motorCards = {};
        this.laserCards = {};
        this.printerConfig = {};
    }

    /**
     * 解析所有参数文件
     */
    async parseAllParams() {
        try {
            await this.parseMotorCard();
            await this.parseLaserCard();
            await this.parsePrinterConfig();
        } catch (error) {
            console.error('参数文件解析失败:', error);
        }
    }

    /**
     * 解析 MotorCard.xml 文件
     */
    async parseMotorCard() {
        try {
            const response = await fetch('src/params/cards/MotorCard.xml');
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

            const cards = xmlDoc.getElementsByTagName('Card');
            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                const cardId = card.getAttribute('id');

                // 解析 Param 节点
                const paramNode = card.getElementsByTagName('Param')[0];
                const param = {
                    limitLevel: parseInt(this.getElementValue(paramNode, 'LimitLevel', 0)),
                    outputLevel: parseInt(this.getElementValue(paramNode, 'OutputLevel', 0))
                };

                // 解析 Axes 节点
                const axes = [];
                const axisNodes = card.getElementsByTagName('Axis');
                for (let j = 0; j < axisNodes.length; j++) {
                    const axisNode = axisNodes[j];
                    const axis = {
                        axisType: parseInt(axisNode.getAttribute('axisType') || 0),
                        name: axisNode.getAttribute('name') || '',
                        no: parseInt(axisNode.getAttribute('no') || 0),
                        workType: parseInt(axisNode.getAttribute('workType') || 0),
                        accType: parseInt(this.getElementValue(axisNode, 'AccType', 0)),
                        origin: parseInt(this.getElementValue(axisNode, 'Origin', 0)),
                        limit: parseInt(this.getElementValue(axisNode, 'Limit', 0)),
                        direction: parseInt(this.getElementValue(axisNode, 'Direction', 0)),
                        enable: parseInt(this.getElementValue(axisNode, 'Enable', 0)),
                        travel: parseInt(this.getElementValue(axisNode, 'Travel', 0)),
                        travelV1: parseInt(this.getElementValue(axisNode, 'TravelV1', 0)),
                        travelKp: parseFloat(this.getElementValue(axisNode, 'TravelKp', 0)),
                        vacc: parseInt(this.getElementValue(axisNode, 'Vacc', 0)),
                        vdec: parseInt(this.getElementValue(axisNode, 'Vdec', 0)),
                        v0: parseInt(this.getElementValue(axisNode, 'V0', 0)),
                        focusPos: parseInt(this.getElementValue(axisNode, 'focusPos', 0)),
                        orientation: parseInt(this.getElementValue(axisNode, 'Orientation', 0)),
                        alertHigher: parseInt(this.getElementValue(axisNode, 'AlertHigher', 0)),
                        alertLower: parseInt(this.getElementValue(axisNode, 'AlertLower', 0)),
                        alertEnable: parseInt(this.getElementValue(axisNode, 'AlertEnable', 0))
                    };
                    axes.push(axis);
                }

                this.motorCards[cardId] = {
                    param: param,
                    axes: axes
                };
            }
        } catch (error) {
            console.error('MotorCard.xml 解析失败:', error);
        }
    }

    /**
     * 解析 LaserCard.xml 文件
     */
    async parseLaserCard() {
        try {
            const response = await fetch('src/params/cards/LaserCard.xml');
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

            const cards = xmlDoc.getElementsByTagName('Card');
            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                const cardId = card.getAttribute('id');

                // 解析 Param 节点
                const paramNode = card.getElementsByTagName('Param')[0];
                const param = {
                    ratioX: parseFloat(this.getElementValue(paramNode, 'ratioX', 0)),
                    ratioY: parseFloat(this.getElementValue(paramNode, 'ratioY', 0)),
                    laserType: parseInt(this.getElementValue(paramNode, 'laserType', 0)),
                    orientation: parseInt(this.getElementValue(paramNode, 'orientation', 0)),
                    offsetX: parseInt(this.getElementValue(paramNode, 'offsetX', 0)),
                    offsetY: parseInt(this.getElementValue(paramNode, 'offsetY', 0)),
                    rotation: parseInt(this.getElementValue(paramNode, 'rotation', 0)),
                    rotationDelta: parseInt(this.getElementValue(paramNode, 'rotationDelta', 0)),
                    calibration: parseInt(this.getElementValue(paramNode, 'calibration', 0)),
                    realPower: parseInt(this.getElementValue(paramNode, 'realPower', 0)),
                    percentU: parseInt(this.getElementValue(paramNode, 'percentU', 0)),
                    port: parseInt(this.getElementValue(paramNode, 'port', 0)),
                    laserOffsetX: parseInt(this.getElementValue(paramNode, 'laserOffsetX', 0)),
                    laserOffsetY: parseInt(this.getElementValue(paramNode, 'laserOffsetY', 0)),
                    antiPWM: parseInt(this.getElementValue(paramNode, 'antiPWM', 0)),
                    flareAxisNo: parseInt(this.getElementValue(paramNode, 'flareAxisNo', 0)),
                    lastFlarePos: parseInt(this.getElementValue(paramNode, 'lastFlarePos', 0)),
                    checkPowerInport: parseInt(this.getElementValue(paramNode, 'checkPowerInport', 0)),
                    checkPowerProtocol: parseInt(this.getElementValue(paramNode, 'checkPowerProtocol', 0)),
                    checkPowerPointX: parseInt(this.getElementValue(paramNode, 'checkPowerPointX', 0)),
                    checkPowerPointY: parseInt(this.getElementValue(paramNode, 'checkPowerPointY', 0))
                };

                // 解析 Correct 节点
                const correctNode = card.getElementsByTagName('Correct')[0];
                const correct = {
                    posX: parseInt(correctNode.getAttribute('posX') || 0),
                    posY: parseInt(correctNode.getAttribute('posY') || 0),
                    timeLength: parseFloat(correctNode.getAttribute('timeLength') || 0),
                    typeId: parseInt(correctNode.getAttribute('typeId') || 0),
                    version: parseInt(correctNode.getAttribute('version') || 0),
                    steps: []
                };

                // 解析 CorrectStep 节点
                const stepNodes = correctNode.getElementsByTagName('CorrectStep');
                for (let j = 0; j < stepNodes.length; j++) {
                    const stepNode = stepNodes[j];
                    const step = {
                        ratio: parseFloat(stepNode.getAttribute('ratio') || 0),
                        realPower: parseFloat(stepNode.getAttribute('realPower') || 0)
                    };
                    correct.steps.push(step);
                }

                this.laserCards[cardId] = {
                    param: param,
                    correct: correct
                };
            }
        } catch (error) {
            console.error('LaserCard.xml 解析失败:', error);
        }
    }

    /**
     * 解析 printer.xml 文件
     */
    async parsePrinterConfig() {
        try {
            const response = await fetch('src/params/cards/printer.xml');
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

            // 解析 WorkTypes
            const workTypes = [];
            const workTypeNodes = xmlDoc.getElementsByTagName('WorkType');
            for (let i = 0; i < workTypeNodes.length; i++) {
                const workTypeNode = workTypeNodes[i];
                const workType = {
                    id: parseInt(workTypeNode.getAttribute('id') || 0),
                    name: workTypeNode.getAttribute('name') || '',
                    label: workTypeNode.getAttribute('label') || ''
                };

                // 解析 ArgSet（如果存在）
                const argSetNodes = workTypeNode.getElementsByTagName('ArgSet');
                if (argSetNodes.length > 0) {
                    workType.argSets = [];
                    for (let j = 0; j < argSetNodes.length; j++) {
                        const argSetNode = argSetNodes[j];
                        const argSet = {
                            id: argSetNode.getAttribute('id') || '',
                            args: []
                        };

                        const argNodes = argSetNode.getElementsByTagName('Arg');
                        for (let k = 0; k < argNodes.length; k++) {
                            const argNode = argNodes[k];
                            const arg = {
                                name: argNode.getAttribute('name') || '',
                                value: this.parseArgValue(argNode.getAttribute('value') || ''),
                                type: argNode.getAttribute('type') || ''
                            };
                            argSet.args.push(arg);
                        }
                        workType.argSets.push(argSet);
                    }
                }

                workTypes.push(workType);
            }

            // 解析 MoveTypes
            const moveTypes = [];
            const moveTypeNodes = xmlDoc.getElementsByTagName('MoveType');
            for (let i = 0; i < moveTypeNodes.length; i++) {
                const moveTypeNode = moveTypeNodes[i];
                const moveType = {
                    id: parseInt(moveTypeNode.getAttribute('id') || 0),
                    name: moveTypeNode.getAttribute('name') || '',
                    label: moveTypeNode.getAttribute('label') || '',
                    actions: []
                };

                const actionNodes = moveTypeNode.getElementsByTagName('Action');
                for (let j = 0; j < actionNodes.length; j++) {
                    const actionNode = actionNodes[j];
                    const action = {
                        id: actionNode.getAttribute('id') || '',
                        label: actionNode.getAttribute('label') || ''
                    };
                    moveType.actions.push(action);
                }

                moveTypes.push(moveType);
            }

            // 解析 IoModules
            const ioModules = [];
            const ioModuleNodes = xmlDoc.getElementsByTagName('IoModule');
            for (let i = 0; i < ioModuleNodes.length; i++) {
                const ioModuleNode = ioModuleNodes[i];
                const ioModule = {
                    type: ioModuleNode.getAttribute('type') || '',
                    factory: {
                        id: ioModuleNode.getElementsByTagName('Factory')[0].getAttribute('id') || '',
                        params: []
                    }
                };

                const paramNodes = ioModuleNode.getElementsByTagName('Param');
                for (let j = 0; j < paramNodes.length; j++) {
                    const paramNode = paramNodes[j];
                    const param = {
                        name: paramNode.getAttribute('name') || '',
                        value: this.parseArgValue(paramNode.getAttribute('value') || '')
                    };
                    ioModule.factory.params.push(param);
                }

                ioModules.push(ioModule);
            }

            this.printerConfig = {
                axes: {
                    workTypes: workTypes,
                    moveTypes: moveTypes
                },
                ioModules: ioModules
            };
        } catch (error) {
            console.error('printer.xml 解析失败:', error);
        }
    }

    /**
     * 获取XML元素的文本值
     * @param {Element} parentElement 父元素
     * @param {string} tagName 标签名
     * @param {*} defaultValue 默认值
     * @returns {*} 元素值或默认值
     */
    getElementValue(parentElement, tagName, defaultValue) {
        const element = parentElement.getElementsByTagName(tagName)[0];
        if (element && element.textContent) {
            return element.textContent;
        }
        return defaultValue;
    }

    /**
     * 解析参数值，根据类型转换
     * @param {string} value 字符串值
     * @returns {*} 转换后的值
     */
    parseArgValue(value) {
        // 尝试转换为数字
        if (!isNaN(value) && !isNaN(parseFloat(value))) {
            return parseFloat(value);
        }
        // 返回原始字符串
        return value;
    }

    /**
     * 获取电机卡片数据
     * @returns {Object} 电机卡片数据
     */
    getMotorCards() {
        return this.motorCards;
    }

    /**
     * 获取激光卡片数据
     * @returns {Object} 激光卡片数据
     */
    getLaserCards() {
        return this.laserCards;
    }

    /**
     * 获取打印机配置数据
     * @returns {Object} 打印机配置数据
     */
    getPrinterConfig() {
        return this.printerConfig;
    }
}

// 导出实例
const paramsAnalysis = new ParamsAnalysis();

export default paramsAnalysis;
