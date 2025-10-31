<script>
    import {onMount} from 'svelte';
    import paramsAnalysis from './paramsAnalysis.js';
    import {toast} from "@core/stores/toast.js";
    export let onClose;

    // 响应式变量
    let motorCards = {};
    let laserCards = {};
    let printerConfig = {};

    // 当前选中的卡片类型和ID
    let selectedCardType = 'motor'; // motor, laser, printer
    let selectedCardId = '';

    // 各种卡片的设置数据
    let motorCardSettings = {};
    let motorCardEnabled = {};
    let laserCardSettings = {};
    let laserCardEnabled = {};
    let printerSettings = {};

    // 初始化数据
    onMount(async () => {
        await paramsAnalysis.parseAllParams();

        // 获取所有配置数据
        motorCards = paramsAnalysis.getMotorCards();
        laserCards = paramsAnalysis.getLaserCards();
        printerConfig = paramsAnalysis.getPrinterConfig();

        // 初始化电机卡片启用状态
        Object.keys(motorCards).forEach(cardId => {
            motorCardEnabled[cardId] = true;
        });

        // 初始化激光卡片启用状态
        Object.keys(laserCards).forEach(cardId => {
            laserCardEnabled[cardId] = true;
        });

        // 如果有电机卡片，默认选择第一个电机卡片
        const motorCardIds = Object.keys(motorCards);
        const laserCardIds = Object.keys(laserCards);

        if (motorCardIds.length > 0) {
            selectedCardType = 'motor';
            selectedCardId = motorCardIds[0];
            loadMotorCardSettings(selectedCardId);
        } else if (laserCardIds.length > 0) {
            selectedCardType = 'laser';
            selectedCardId = laserCardIds[0];
            loadLaserCardSettings(selectedCardId);
        }
    });

    /**
     * 加载电机卡片设置
     * @param {string} cardId - 卡片ID
     * */
    function loadMotorCardSettings(cardId) {
        if (!motorCards[cardId]) return;

        motorCardSettings = {
            param: {...motorCards[cardId].param},
            axes: motorCards[cardId].axes.map(axis => ({...axis}))
        };
    }

    /**
     * 解析轴激光卡片设置
     * @param {string} cardId - 卡片ID
     * */
    function loadLaserCardSettings(cardId) {
        if (!laserCards[cardId]) return;

        laserCardSettings = {
            param: {...laserCards[cardId].param},
            correct: {
                ...laserCards[cardId].correct,
                steps: laserCards[cardId].correct.steps.map(step => ({...step}))
            }
        };
    }


    /**
     * 加载打印机配置设置
     * */
    function loadPrinterSettings() {
        printerSettings = {
            axes: {
                workTypes: [...printerConfig.axes.workTypes],
                moveTypes: [...printerConfig.axes.moveTypes]
            },
            ioModules: [...printerConfig.ioModules]
        };
    }

    /**
     * 处理卡片选择变化
     * @param {string} type - 卡片类型
     * @param {string} cardId - 卡片ID
     * */
    function handleCardSelect(type, cardId = '') {
        selectedCardType = type;
        selectedCardId = cardId;

        if (type === 'motor' && cardId) {
            loadMotorCardSettings(cardId);
        } else if (type === 'laser' && cardId) {
            loadLaserCardSettings(cardId);
        } else if (type === 'printer') {
            loadPrinterSettings();
        }

        // 重置滚动位置到顶部
        setTimeout(() => {
            const settingsPanel = document.querySelector('.settings-panel');
            if (settingsPanel) {
                settingsPanel.scrollTop = 0;
            }
        }, 0);
    }

    /**
     * 解析输入值类型
     * @param {string} value - 输入值
     * */
    function parseValue(value) {
        if (value === '') return value;
        if (!isNaN(value) && !isNaN(parseFloat(value))) {
            return parseFloat(value);
        }
        return value;
    }


    /**
     * 处理电机参数值变化
     * @param {string} section - 参数所属的模块
     * @param {string} field - 参数字段
     * @param {string|number} value - 输入值
     * */
    function handleMotorParamChange(section, field, value) {
        if (section === 'cardParam') {
            const parsedValue = parseValue(value);
            // 更新设置数据
            motorCardSettings.param[field] = parsedValue;
            // 确保同步到主数据模型
            if (selectedCardType === 'motor' && selectedCardId && motorCards[selectedCardId]) {
                motorCards = {
                    ...motorCards,
                    [selectedCardId]: {
                        ...motorCards[selectedCardId],
                        param: {
                            ...motorCards[selectedCardId].param,
                            [field]: parsedValue
                        }
                    }
                };
            }
        }
    }

    /**
     * 处理电机轴参数变化
     * @param {number} axisIndex - 轴索引
     * @param {string} field - 参数字段
     * @param {string|number} value - 输入值
     * */
    function handleMotorAxisParamChange(axisIndex, field, value) {
        if (motorCardSettings.axes[axisIndex]) {
            const parsedValue = parseValue(value);
            // 更新设置数据
            motorCardSettings.axes[axisIndex][field] = parsedValue;
            // 确保同步到主数据模型
            if (selectedCardType === 'motor' && selectedCardId && motorCards[selectedCardId] && motorCards[selectedCardId].axes[axisIndex]) {
                const updatedAxes = [...motorCards[selectedCardId].axes];
                updatedAxes[axisIndex] = {...updatedAxes[axisIndex], [field]: parsedValue};

                motorCards = {
                    ...motorCards,
                    [selectedCardId]: {
                        ...motorCards[selectedCardId],
                        axes: updatedAxes
                    }
                };
            }
        }
    }

    /**
     * 处理激光参数值变化
     * @param {string} field - 参数字段
     * @param {string|number} value - 输入值
     * */
    function handleLaserParamChange(field, value) {
        const parsedValue = parseValue(value);
        // 更新设置数据
        laserCardSettings.param[field] = parsedValue;
        // 确保同步到主数据模型
        if (selectedCardType === 'laser' && selectedCardId && laserCards[selectedCardId]) {
            laserCards = {
                ...laserCards,
                [selectedCardId]: {
                    ...laserCards[selectedCardId],
                    param: {
                        ...laserCards[selectedCardId].param,
                        [field]: parsedValue
                    }
                }
            };
        }
    }

    /**
     * 处理激光校准步骤变化
     * @param {number} index - 步骤索引
     * @param {string} field - 参数字段
     * @param {string|number} value - 输入值
     * */
    function handleLaserCorrectStepChange(index, field, value) {
        if (laserCardSettings.correct.steps[index]) {
            const parsedValue = parseValue(value);
            // 更新设置数据
            laserCardSettings.correct.steps[index][field] = parsedValue;
            // 确保同步到主数据模型
            if (selectedCardType === 'laser' && selectedCardId && laserCards[selectedCardId] && laserCards[selectedCardId].correct.steps[index]) {
                const updatedSteps = [...laserCards[selectedCardId].correct.steps];
                updatedSteps[index] = {...updatedSteps[index], [field]: parsedValue};

                laserCards = {
                    ...laserCards,
                    [selectedCardId]: {
                        ...laserCards[selectedCardId],
                        correct: {
                            ...laserCards[selectedCardId].correct,
                            steps: updatedSteps
                        }
                    }
                };
            }
        }
    }

    /**
     * 统一处理打印机参数变化
     * @param {string} section - 参数所属的模块
     * @param {number} index - 参数索引
     * @param {string} field - 参数字段
     * @param {string|number} value - 输入值
     * */
    function handlePrinterParamChange(section, index, field, value) {
        const parsedValue = parseValue(value);

        switch(section) {
            case 'workType':
                // 更新工作类型参数
                if (printerSettings.axes.workTypes[index]) {
                    printerSettings.axes.workTypes[index][field] = parsedValue;
                }
                if (printerConfig.axes.workTypes[index]) {
                    printerConfig = {
                        ...printerConfig,
                        axes: {
                            ...printerConfig.axes,
                            workTypes: printerConfig.axes.workTypes.map((workType, i) =>
                                i === index ? {...workType, [field]: parsedValue} : workType
                            )
                        }
                    };
                }
                break;

            case 'moveType':
                // 更新移动类型参数
                if (printerSettings.axes.moveTypes[index]) {
                    printerSettings.axes.moveTypes[index][field] = parsedValue;
                }
                if (printerConfig.axes.moveTypes[index]) {
                    printerConfig = {
                        ...printerConfig,
                        axes: {
                            ...printerConfig.axes,
                            moveTypes: printerConfig.axes.moveTypes.map((moveType, i) =>
                                i === index ? {...moveType, [field]: parsedValue} : moveType
                            )
                        }
                    };
                }
                break;

            case 'ioModule':
                // 更新IO模块参数
                const [moduleIndex, paramIndex] = index;
                if (printerSettings.ioModules[moduleIndex] && printerSettings.ioModules[moduleIndex].factory.params[paramIndex]) {
                    printerSettings.ioModules[moduleIndex].factory.params[paramIndex].value = parsedValue;
                }
                if (printerConfig.ioModules[moduleIndex] && printerConfig.ioModules[moduleIndex].factory.params[paramIndex]) {
                    printerConfig = {
                        ...printerConfig,
                        ioModules: printerConfig.ioModules.map((module, i) =>
                            i === moduleIndex ? {
                                ...module,
                                factory: {
                                    ...module.factory,
                                    params: module.factory.params.map((param, j) =>
                                        j === paramIndex ? {...param, value: parsedValue} : param
                                    )
                                }
                            } : module
                        )
                    };
                }
                break;
        }
    }




    /**
     * 确认按钮处理
     * */
    function handleConfirm() {
        applyChanges();
        saveChangesToFile(); // 保存到文件
        toast.success('参数修改已保存')
        // 调用外部传入的关闭函数
        if (onClose && typeof onClose === 'function') {
            onClose();
        }
    }

    /**
     * 应用按钮处理
     * */
    function handleApply() {
        applyChanges();
        saveChangesToFile(); // 保存到文件
        toast.success('参数修改已保存')
    }

    /**
     * 保存更改到文件
     * */
    async function saveChangesToFile() {
        try {
            // 保存电机卡片
            const motorXmlContent = generateMotorCardXML();
            await saveFile('src/params/cards/MotorCard.xml', motorXmlContent);

            // 保存激光卡片
            const laserXmlContent = generateLaserCardXML();
            await saveFile('src/params/cards/LaserCard.xml', laserXmlContent);

            // 保存打印机配置
            const printerXmlContent = generatePrinterConfigXML();
            await saveFile('src/params/cards/printer.xml', printerXmlContent);

        } catch (error) {
            console.error('保存配置到文件失败:', error);
        }
    }

    /**
     * 持久化保存参数配置数据
     * @param {string} filepath - 文件路径
     * @param {string} content - 文件内容
     * 还没有实现，遇到一些问题：
     * 怎么能够无需要询问用户的情况下持久化存储，优化用户体验
     * */
    async function saveFile(filepath, content) {
        /*
        try {
            // 尝试使用项目中已有的文件系统服务
            const { fileActions } = await import('../core/stores/files.js');

            // 使用项目提供的保存到路径功能
            const result = await fileActions.saveFileToPath(filepath, content);

            if (!result.success) {
                throw new Error(result.message);
            }

            console.log('文件保存成功');
        } catch (error) {
            console.error('保存文件失败:', error);
            // 备选方案：下载文件
            downloadXMLFile(content, filepath.split('/').pop());
        }*/
        //文件持久化保存待实现，怎么能够无需要询问用户的情况下持久化存储，优化用户体验
        console.log('保存文件:', filepath);
    }



    /**
     * 取消按钮处理
     * */
    function handleCancel() {
        // 重新加载原始数据
        if (selectedCardType === 'motor' && selectedCardId) {
            loadMotorCardSettings(selectedCardId);
        } else if (selectedCardType === 'laser' && selectedCardId) {
            loadLaserCardSettings(selectedCardId);
        } else if (selectedCardType === 'printer') {
            loadPrinterSettings();
        }
        toast.success('取消设置');

        // 调用外部传入的关闭函数
        if (onClose && typeof onClose === 'function') {
            onClose();
        }
    }

    /**
     * 应用更改到数据模型
     * */
    function applyChanges() {
        if (selectedCardType === 'motor' && selectedCardId && motorCards[selectedCardId]) {
            motorCards[selectedCardId] = {
                param: {...motorCardSettings.param},
                axes: motorCardSettings.axes.map(axis => ({...axis}))
            };
        } else if (selectedCardType === 'laser' && selectedCardId && laserCards[selectedCardId]) {
            laserCards[selectedCardId] = {
                param: {...laserCardSettings.param},
                correct: {
                    ...laserCardSettings.correct,
                    steps: laserCardSettings.correct.steps.map(step => ({...step}))
                }
            };
        } else if (selectedCardType === 'printer') {
            // 打印机配置更新逻辑
            printerConfig = {
                axes: {
                    workTypes: printerSettings.axes.workTypes.map(workType => ({...workType})),
                    moveTypes: printerSettings.axes.moveTypes.map(moveType => ({...moveType}))
                },
                ioModules: printerSettings.ioModules.map(ioModule => ({
                    ...ioModule,
                    factory: {
                        ...ioModule.factory,
                        params: ioModule.factory.params.map(param => ({...param}))
                    }
                }))
            };
        }
    }



    /**
     * 切换电机卡片启用状态
     * @param {string} cardId - 卡片ID
     * */
    function toggleMotorCardEnabled(cardId) {
        motorCardEnabled[cardId] = !motorCardEnabled[cardId];
    }

    /**
     * 切换激光卡片启用状态
     * @param {string} cardId - 卡片ID
     * */
    function toggleLaserCardEnabled(cardId) {
        laserCardEnabled[cardId] = !laserCardEnabled[cardId];
    }

    /**
     * 添加导出XML功能
     * */
    function handleExport() {
        // 根据当前选中的类型导出对应的XML
        if (selectedCardType === 'motor') {
            exportMotorCardXML();
        } else if (selectedCardType === 'laser') {
            exportLaserCardXML();
        } else if (selectedCardType === 'printer') {
            exportPrinterConfigXML();
        }
    }

    /**
     * 导出电机卡片XML
     * */
    function generateMotorCardXML(){
        let xmlContent = '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<Cards>\n';

        // 只导出启用的电机卡片
        Object.keys(motorCards).forEach(cardId => {
            // 检查卡片是否启用
            if (motorCardEnabled[cardId]) {
                const card = motorCards[cardId];
                xmlContent += `  <Card id="${cardId}">\n`;

                // 导出Param部分
                xmlContent += `    <Param>\n`;
                xmlContent += `      <LimitLevel>${card.param.limitLevel}</LimitLevel>\n`;
                xmlContent += `      <OutputLevel>${card.param.outputLevel}</OutputLevel>\n`;
                xmlContent += `    </Param>\n`;

                // 导出Axes部分
                xmlContent += `    <Axes>\n`;
                card.axes.forEach(axis => {
                    xmlContent += `      <Axis axisType="${axis.axisType}" name="${axis.name}" no="${axis.no}" workType="${axis.workType}">\n`;
                    xmlContent += `        <AccType>${axis.accType}</AccType>\n`;
                    xmlContent += `        <Origin>${axis.origin}</Origin>\n`;
                    xmlContent += `        <Limit>${axis.limit}</Limit>\n`;
                    xmlContent += `        <Direction>${axis.direction}</Direction>\n`;
                    xmlContent += `        <Enable>${axis.enable}</Enable>\n`;
                    xmlContent += `        <Travel>${axis.travel}</Travel>\n`;
                    xmlContent += `        <TravelV1>${axis.travelV1}</TravelV1>\n`;
                    xmlContent += `        <TravelKp>${axis.travelKp}</TravelKp>\n`;
                    xmlContent += `        <Vacc>${axis.vacc}</Vacc>\n`;
                    xmlContent += `        <Vdec>${axis.vdec}</Vdec>\n`;
                    xmlContent += `        <V0>${axis.v0}</V0>\n`;
                    xmlContent += `        <focusPos>${axis.focusPos}</focusPos>\n`;
                    xmlContent += `        <Orientation>${axis.orientation}</Orientation>\n`;
                    xmlContent += `        <AlertHigher>${axis.alertHigher}</AlertHigher>\n`;
                    xmlContent += `        <AlertLower>${axis.alertLower}</AlertLower>\n`;
                    xmlContent += `        <AlertEnable>${axis.alertEnable}</AlertEnable>\n`;
                    xmlContent += `      </Axis>\n`;
                });
                xmlContent += `    </Axes>\n`;
                xmlContent += `  </Card>\n`;
            }
        });

        xmlContent += '</Cards>';
        return xmlContent;
    }

    /**
     * 导出激光卡片XML
     * */
    function generateLaserCardXML(){
        let xmlContent = '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<Cards>\n';

        // 只导出启用的激光卡片
        Object.keys(laserCards).forEach(cardId => {
            // 检查卡片是否启用
            if (laserCardEnabled[cardId]) {
                const card = laserCards[cardId];
                xmlContent += `  <Card id="${cardId}">\n`;

                // 导出Param部分
                xmlContent += `    <Param>\n`;
                xmlContent += `      <ratioX>${card.param.ratioX}</ratioX>\n`;
                xmlContent += `      <ratioY>${card.param.ratioY}</ratioY>\n`;
                xmlContent += `      <laserType>${card.param.laserType}</laserType>\n`;
                xmlContent += `      <orientation>${card.param.orientation}</orientation>\n`;
                xmlContent += `      <offsetX>${card.param.offsetX}</offsetX>\n`;
                xmlContent += `      <offsetY>${card.param.offsetY}</offsetY>\n`;
                xmlContent += `      <rotation>${card.param.rotation}</rotation>\n`;
                xmlContent += `      <rotationDelta>${card.param.rotationDelta}</rotationDelta>\n`;
                xmlContent += `      <calibration>${card.param.calibration}</calibration>\n`;
                xmlContent += `      <realPower>${card.param.realPower}</realPower>\n`;
                xmlContent += `      <percentU>${card.param.percentU}</percentU>\n`;
                xmlContent += `      <port>${card.param.port}</port>\n`;
                xmlContent += `      <laserOffsetX>${card.param.laserOffsetX}</laserOffsetX>\n`;
                xmlContent += `      <laserOffsetY>${card.param.laserOffsetY}</laserOffsetY>\n`;
                xmlContent += `      <antiPWM>${card.param.antiPWM}</antiPWM>\n`;
                xmlContent += `      <flareAxisNo>${card.param.flareAxisNo}</flareAxisNo>\n`;
                xmlContent += `      <lastFlarePos>${card.param.lastFlarePos}</lastFlarePos>\n`;
                xmlContent += `      <checkPowerInport>${card.param.checkPowerInport}</checkPowerInport>\n`;
                xmlContent += `      <checkPowerProtocol>${card.param.checkPowerProtocol}</checkPowerProtocol>\n`;
                xmlContent += `      <checkPowerPointX>${card.param.checkPowerPointX}</checkPowerPointX>\n`;
                xmlContent += `      <checkPowerPointY>${card.param.checkPowerPointY}</checkPowerPointY>\n`;
                xmlContent += `    </Param>\n`;

                // 导出Correct部分
                const correct = card.correct;
                xmlContent += `    <Correct posX="${correct.posX}" posY="${correct.posY}" timeLength="${correct.timeLength}" typeId="${correct.typeId}" version="${correct.version}">\n`;

                // 导出CorrectStep部分
                correct.steps.forEach(step => {
                    xmlContent += `      <CorrectStep ratio="${step.ratio}" realPower="${step.realPower}"/>\n`;
                });

                xmlContent += `    </Correct>\n`;
                xmlContent += `  </Card>\n`;
            }
        });

        xmlContent += '</Cards>';
        return xmlContent;
    }

    /**
     * 导出打印机配置XML
     * */
    function generatePrinterConfigXML(){
        let xmlContent = '<?xml version="1.0" encoding="UTF-8" standalone="no" ?>\n<PrinterConfig>\n';

        // 导出WorkTypes部分
        xmlContent += '  <WorkTypes>\n';
        printerConfig.axes.workTypes.forEach(workType => {
            xmlContent += `    <WorkType id="${workType.id}" name="${workType.name}" label="${workType.label}"/>\n`;
        });
        xmlContent += '  </WorkTypes>\n';

        // 导出MoveTypes部分
        xmlContent += '  <MoveTypes>\n';
        printerConfig.axes.moveTypes.forEach(moveType => {
            xmlContent += `    <MoveType id="${moveType.id}" name="${moveType.name}" label="${moveType.label}"/>\n`;
        });
        xmlContent += '  </MoveTypes>\n';

        // 导出IoModules部分
        xmlContent += '  <IoModules>\n';
        printerConfig.ioModules.forEach(ioModule => {
            xmlContent += `    <IoModule type="${ioModule.type}">\n`;
            xmlContent += `      <Factory id="${ioModule.factory.id}">\n`;
            ioModule.factory.params.forEach(param => {
                xmlContent += `        <Param name="${param.name}" value="${param.value}"/>\n`;
            });
            xmlContent += '      </Factory>\n';
            xmlContent += '    </IoModule>\n';
        });
        xmlContent += '  </IoModules>\n';

        xmlContent += '</PrinterConfig>';
        return  xmlContent;
    }

    /**
     * 电机卡片XML导出函数
     * */
    function exportMotorCardXML() {
        downloadXMLFile(generateMotorCardXML(), 'MotorCard.xml');
    }

    /**
     * 激光卡片XML导出函数
     * */
    function exportLaserCardXML() {
        downloadXMLFile(generateLaserCardXML(), 'LaserCard.xml');
    }

    /**
     * 打印机配置XML导出函数
     * */
    function exportPrinterConfigXML() {

        downloadXMLFile(generatePrinterConfigXML(), 'printer.xml');
    }



    /**
     * 下载XML文件
     * */
    function downloadXMLFile(content, filename) {
        const blob = new Blob([content], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('XML文件已下载');
    }

    /**
     * 添加新卡片
     * */
    function addNewCard(type) {
        const timestamp = Date.now();
        if (type === 'motor') {
            const newCardId = `MotorCard_${timestamp}`;
            const newCard = {
                param: {
                    limitLevel: 0,
                    outputLevel: 0
                },
                axes: []
            };
            motorCards = {...motorCards, [newCardId]: newCard};
            motorCardEnabled = {...motorCardEnabled, [newCardId]: true};
            handleCardSelect('motor', newCardId);
        } else if (type === 'laser') {
            const newCardId = `LaserCard_${timestamp}`;
            const newCard = {
                param: {
                    ratioX: 0,
                    ratioY: 0,
                    laserType: 0,
                    orientation: 0,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    rotationDelta: 0,
                    calibration: 0,
                    realPower: 0,
                    percentU: 0,
                    port: 0,
                    laserOffsetX: 0,
                    laserOffsetY: 0,
                    antiPWM: 0,
                    flareAxisNo: 0,
                    lastFlarePos: 0,
                    checkPowerInport: 0,
                    checkPowerProtocol: 0,
                    checkPowerPointX: 0,
                    checkPowerPointY: 0
                },
                correct: {
                    posX: 0,
                    posY: 0,
                    timeLength: 0,
                    typeId: 0,
                    version: 0,
                    steps: []
                }
            };
            laserCards = {...laserCards, [newCardId]: newCard};
            laserCardEnabled = {...laserCardEnabled, [newCardId]: true};
            handleCardSelect('laser', newCardId);
        }
    }


    /**
     * 删除卡片（带确认框）
     * */
    function deleteCard(type, cardId) {
        if (!showConfirm(`确定要删除 ${cardId} 吗？`)) {
            return;
        }

        if (type === 'motor') {
            // 创建新对象而不是直接删除属性
            const newMotorCards = {...motorCards};
            delete newMotorCards[cardId];
            motorCards = newMotorCards;

            const newMotorCardEnabled = {...motorCardEnabled};
            delete newMotorCardEnabled[cardId];
            motorCardEnabled = newMotorCardEnabled;

            // 如果删除的是当前选中的卡片，选择下一个或重置选择
            if (selectedCardType === 'motor' && selectedCardId === cardId) {
                const motorCardIds = Object.keys(motorCards);
                if (motorCardIds.length > 0) {
                    handleCardSelect('motor', motorCardIds[0]);
                } else {
                    selectedCardType = '';
                    selectedCardId = '';
                }
            }
        } else if (type === 'laser') {
            // 创建新对象而不是直接删除属性
            const newLaserCards = {...laserCards};
            delete newLaserCards[cardId];
            laserCards = newLaserCards;

            const newLaserCardEnabled = {...laserCardEnabled};
            delete newLaserCardEnabled[cardId];
            laserCardEnabled = newLaserCardEnabled;

            // 如果删除的是当前选中的卡片，选择下一个或重置选择
            if (selectedCardType === 'laser' && selectedCardId === cardId) {
                const laserCardIds = Object.keys(laserCards);
                if (laserCardIds.length > 0) {
                    handleCardSelect('laser', laserCardIds[0]);
                } else {
                    selectedCardType = '';
                    selectedCardId = '';
                }
            }
        }
    }


    /**
     * 添加电机轴
     * */
    function addMotorAxis() {
        if (selectedCardType === 'motor' && selectedCardId && motorCards[selectedCardId]) {
            const newAxis = {
                axisType: 0,
                name: `Axis_${motorCardSettings.axes.length + 1}`,
                no: motorCardSettings.axes.length,
                workType: 0,
                accType: 0,
                origin: 0,
                limit: 0,
                direction: 0,
                enable: 0,
                travel: 0,
                travelV1: 0,
                travelKp: 0,
                vacc: 0,
                vdec: 0,
                v0: 0,
                focusPos: 0,
                orientation: 0,
                alertHigher: 0,
                alertLower: 0,
                alertEnable: 0
            };
            motorCardSettings.axes = [...motorCardSettings.axes, newAxis];
            // 同步到motorCards数据
            applyChanges();
        }
    }

    /**
     * 删除电机轴（带确认框）
     * @param index 轴索引
     * */
    function removeMotorAxis(index) {
        if (!showConfirm(`确定要删除轴 ${index + 1} 吗？`)) {
            return;
        }

        if (selectedCardType === 'motor' && selectedCardId && motorCardSettings.axes[index]) {
            motorCardSettings.axes = motorCardSettings.axes.filter((_, i) => i !== index);
            // 同步到motorCards数据
            applyChanges();
        }
    }


    /**
     * 添加激光校准步骤
     * */
    function addLaserCorrectStep() {
        if (selectedCardType === 'laser' && selectedCardId && laserCardSettings.correct) {
            const newStep = {
                ratio: 0,
                realPower: 0
            };
            laserCardSettings.correct.steps = [...laserCardSettings.correct.steps, newStep];
            // 同步到laserCards数据
            applyChanges();
        }
    }

    /**
     * 删除激光校准步骤（带确认框）
     * @param index 步骤索引
     * */
    function removeLaserCorrectStep(index) {
        if (!showConfirm(`确定要删除校准步骤 ${index + 1} 吗？`)) {
            return;
        }

        if (selectedCardType === 'laser' && selectedCardId && laserCardSettings.correct.steps[index]) {
            laserCardSettings.correct.steps = laserCardSettings.correct.steps.filter((_, i) => i !== index);
            // 同步到laserCards数据
            applyChanges();
        }
    }

    /**
     * 确认对话框函数
     * @param message 提示信息
     * */
    function showConfirm(message) {
        return confirm(message);
    }

    /**
     * 修改卡片名称
     * @param type 类型
     * @param oldCardId 旧名称
     * @param newCardId 新名称
     * */
    function renameCard(type, oldCardId, newCardId) {
        // 验证新名称不为空且不重复
        if (!newCardId || newCardId.trim() === '') {
            toast.error('卡片名称不能为空');
            return false;
        }

        if (type === 'motor' && motorCards[newCardId]) {
            toast.error('电机卡片名称已存在');
            return false;
        }

        if (type === 'laser' && laserCards[newCardId]) {
            toast.error('激光卡片名称已存在');
            return false;
        }

        if (type === 'motor') {
            // 重命名电机卡片
            const cardData = motorCards[oldCardId];
            const enabled = motorCardEnabled[oldCardId];

            // 删除旧卡片
            const newMotorCards = {...motorCards};
            delete newMotorCards[oldCardId];
            newMotorCards[newCardId] = cardData;
            motorCards = newMotorCards;

            // 更新启用状态
            const newMotorCardEnabled = {...motorCardEnabled};
            delete newMotorCardEnabled[oldCardId];
            newMotorCardEnabled[newCardId] = enabled;
            motorCardEnabled = newMotorCardEnabled;

            // 如果是当前选中的卡片，更新选中状态
            if (selectedCardType === 'motor' && selectedCardId === oldCardId) {
                selectedCardId = newCardId;
            }
        } else if (type === 'laser') {
            // 重命名激光卡片
            const cardData = laserCards[oldCardId];
            const enabled = laserCardEnabled[oldCardId];

            // 删除旧卡片
            const newLaserCards = {...laserCards};
            delete newLaserCards[oldCardId];
            newLaserCards[newCardId] = cardData;
            laserCards = newLaserCards;

            // 更新启用状态
            const newLaserCardEnabled = {...laserCardEnabled};
            delete newLaserCardEnabled[oldCardId];
            newLaserCardEnabled[newCardId] = enabled;
            laserCardEnabled = newLaserCardEnabled;

            // 如果是当前选中的卡片，更新选中状态
            if (selectedCardType === 'laser' && selectedCardId === oldCardId) {
                selectedCardId = newCardId;
            }
        }

        return true;
    }

    /**
     * 修改轴名称
     * @param axisIndex 轴索引
     * @param newName 新名称
     * */
    function renameMotorAxis(axisIndex, newName) {
        if (!newName || newName.trim() === '') {
            toast.error('轴名称不能为空');
            return false;
        }

        if (selectedCardType === 'motor' && selectedCardId && motorCardSettings.axes[axisIndex]) {
            motorCardSettings.axes[axisIndex].name = newName;
            // 同步到motorCards数据
            applyChanges();
            return true;
        }

        return false;
    }



</script>

<div class="params-setter-container">
    <div class="header">
        <h2>参数设置</h2>
    </div>

    <div class="content">
        <!-- 左侧卡片选择区域 -->
        <div class="card-selection-panel">
            <div class="card-category">
                <div class="category-header">
                    <h3>电机卡片</h3>
                    <button class="btn-add" on:click={() => addNewCard('motor')}>+</button>
                </div>
                <div class="card-list">
                    <!-- 电机卡片列表项 -->
                    {#each Object.keys(motorCards) as cardId}
                        <div
                                class="card-item {selectedCardType === 'motor' && selectedCardId === cardId ? 'selected' : ''}"
                                on:click={() => handleCardSelect('motor', cardId)}
                                on:keydown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleCardSelect('motor', cardId);
                                    }
                                }}
                                role="button"
                                tabindex="0"
                        >
                            <input
                                    type="checkbox"
                                    checked={motorCardEnabled[cardId]}
                                    on:change={() => toggleMotorCardEnabled(cardId)}
                            />
                            <span
                                    class="card-name"
                                    on:dblclick={() => {
                                    const newName = prompt('请输入新的卡片名称:', cardId);
                                    if (newName !== null) {
                                        renameCard('motor', cardId, newName);
                                    }
                                }}
                                    role="button"
                                    tabindex="0"
                                    on:keydown={(e) => {
                                    if (e.key === 'Enter') {
                                        const newName = prompt('请输入新的卡片名称:', cardId);
                                        if (newName !== null) {
                                            renameCard('motor', cardId, newName);
                                        }
                                    }
                                }}
                            >
                                {cardId}
                            </span>
                            <button class="btn-delete" on:click|stopPropagation={() => deleteCard('motor', cardId)} aria-label="删除电机卡片">×</button>
                        </div>
                    {/each}
                </div>
            </div>

            <div class="card-category">
                <div class="category-header">
                    <h3>激光卡片</h3>
                    <button class="btn-add" on:click={() => addNewCard('laser')}>+</button>
                </div>
                <div class="card-list">
                    <!-- 激光卡片列表项 -->
                    {#each Object.keys(laserCards) as cardId}
                        <div
                                class="card-item {selectedCardType === 'laser' && selectedCardId === cardId ? 'selected' : ''}"
                                on:click={() => handleCardSelect('laser', cardId)}
                                on:keydown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleCardSelect('laser', cardId);
                                    }
                                }}
                                role="button"
                                tabindex="0"
                        >
                            <input
                                    type="checkbox"
                                    checked={laserCardEnabled[cardId]}
                                    on:change={() => toggleLaserCardEnabled(cardId)}
                            />
                            <span
                                    class="card-name"
                                    on:dblclick={() => {
                                    const newName = prompt('请输入新的卡片名称:', cardId);
                                    if (newName !== null) {
                                        renameCard('laser', cardId, newName);
                                    }
                                }}
                                    role="button"
                                    tabindex="0"
                                    on:keydown={(e) => {
                                    if (e.key === 'Enter') {
                                        const newName = prompt('请输入新的卡片名称:', cardId);
                                        if (newName !== null) {
                                            renameCard('laser', cardId, newName);
                                        }
                                    }
                                }}
                            >
                                {cardId}
                            </span>
                            <button class="btn-delete" on:click|stopPropagation={() => deleteCard('laser', cardId)} aria-label="删除激光卡片">×</button>
                        </div>
                    {/each}

                </div>

            </div>

            <div class="card-category">
                <h3>打印机配置</h3>
                <div class="card-list">
                    <div
                            class="card-item {selectedCardType === 'printer' ? 'selected' : ''}"
                            on:click={() => handleCardSelect('printer')}
                            on:keydown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    handleCardSelect('printer');
                                }
                            }}
                            role="button"
                            tabindex="0"
                    >
                        <input
                                type="checkbox"
                                checked={true}
                                disabled
                        />
                        <span>打印机配置</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 右侧参数设置区域 -->
        <div class="settings-panel">
            {#if selectedCardType === 'motor' && selectedCardId && motorCards[selectedCardId]}
                <!-- 电机卡片设置 -->
                <div class="settings-content">
                    <h3>{selectedCardId} 参数设置</h3>

                    <!-- 卡片参数设置 -->
                    <div class="section">
                        <h4>卡片参数</h4>
                        <div class="form-group">
                            <label for="limitLevel">限制级别:</label>
                            <input
                                    type="number"
                                    id="limitLevel"
                                    bind:value={motorCardSettings.param.limitLevel}
                                    on:input={(e) => handleMotorParamChange('cardParam', 'limitLevel', e.target.value)}
                            />
                        </div>
                        <div class="form-group">
                            <label for="outputLevel">输出级别:</label>
                            <input
                                    type="number"
                                    id="outputLevel"
                                    bind:value={motorCardSettings.param.outputLevel}
                                    on:input={(e) => handleMotorParamChange('cardParam', 'outputLevel', e.target.value)}
                            />
                        </div>
                    </div>

                    <!-- 轴参数设置 -->
                    <div class="section">
                        <div class="section-header">
                            <h4>轴参数设置</h4>
                            <button class="btn-add-small" on:click={addMotorAxis}>添加轴</button>
                        </div>
                        {#each motorCardSettings.axes as axis, i}
                            <div class="axis-section">
                                <div class="axis-header">
                                    <h5>轴 {i + 1}:
                                        <span on:dblclick={() => {
                                            const newName = prompt('请输入新的轴名称:', axis.name);
                                            if (newName !== null) {
                                                renameMotorAxis(i, newName);
                                            }
                                        }}
                                            role="button"
                                            tabindex="0"
                                            on:keydown={(e) => {
                                            if (e.key === 'Enter') {
                                                const newName = prompt('请输入新的轴名称:', axis.name);
                                                if (newName !== null) {
                                                    renameMotorAxis(i, newName);
                                                }
                                            }
                                        }}
                                        >
                                            {axis.name}
                                        </span>
                                    </h5>
                                    <button class="btn-delete" on:click|stopPropagation={() => removeMotorAxis(i)} aria-label="删除轴">×</button>
                                </div>

                                <div class="form-grid">
                                    <div class="form-group">
                                        <label for="axisType-{i}">轴类型:</label>
                                        <input
                                                type="number"
                                                id="axisType-{i}"
                                                bind:value={axis.axisType}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'axisType', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="no-{i}">编号:</label>
                                        <input
                                                type="number"
                                                id="no-{i}"
                                                bind:value={axis.no}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'no', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="workType-{i}">工作类型:</label>
                                        <input
                                                type="number"
                                                id="workType-{i}"
                                                bind:value={axis.workType}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'workType', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="accType-{i}">加速度类型:</label>
                                        <input
                                                type="number"
                                                id="accType-{i}"
                                                bind:value={axis.accType}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'accType', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="origin-{i}">原点:</label>
                                        <input
                                                type="number"
                                                id="origin-{i}"
                                                bind:value={axis.origin}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'origin', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="limit-{i}">限位:</label>
                                        <input
                                                type="number"
                                                id="limit-{i}"
                                                bind:value={axis.limit}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'limit', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="direction-{i}">方向:</label>
                                        <input
                                                type="number"
                                                id="direction-{i}"
                                                bind:value={axis.direction}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'direction', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="enable-{i}">启用:</label>
                                        <input
                                                type="number"
                                                id="enable-{i}"
                                                bind:value={axis.enable}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'enable', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="travel-{i}">行程:</label>
                                        <input
                                                type="number"
                                                id="travel-{i}"
                                                bind:value={axis.travel}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'travel', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="travelV1-{i}">行程速度:</label>
                                        <input
                                                type="number"
                                                id="travelV1-{i}"
                                                bind:value={axis.travelV1}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'travelV1', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="travelKp-{i}">行程比例:</label>
                                        <input
                                                type="number"
                                                id="travelKp-{i}"
                                                bind:value={axis.travelKp}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'travelKp', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="vacc-{i}">加速度:</label>
                                        <input
                                                type="number"
                                                id="vacc-{i}"
                                                bind:value={axis.vacc}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'vacc', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="vdec-{i}">减速度:</label>
                                        <input
                                                type="number"
                                                id="vdec-{i}"
                                                bind:value={axis.vdec}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'vdec', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="v0-{i}">初速度:</label>
                                        <input
                                                type="number"
                                                id="v0-{i}"
                                                bind:value={axis.v0}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'v0', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="focusPos-{i}">焦点位置:</label>
                                        <input
                                                type="number"
                                                id="focusPos-{i}"
                                                bind:value={axis.focusPos}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'focusPos', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="orientation-{i}">方向:</label>
                                        <input
                                                type="number"
                                                id="orientation-{i}"
                                                bind:value={axis.orientation}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'orientation', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="alertHigher-{i}">上限报警:</label>
                                        <input
                                                type="number"
                                                id="alertHigher-{i}"
                                                bind:value={axis.alertHigher}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'alertHigher', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="alertLower-{i}">下限报警:</label>
                                        <input
                                                type="number"
                                                id="alertLower-{i}"
                                                bind:value={axis.alertLower}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'alertLower', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="alertEnable-{i}">报警启用:</label>
                                        <input
                                                type="number"
                                                id="alertEnable-{i}"
                                                bind:value={axis.alertEnable}
                                                on:input={(e) => handleMotorAxisParamChange(i, 'alertEnable', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        {:else}
                            <p>暂无轴配置</p>
                        {/each}
                    </div>
                </div>
            {:else if selectedCardType === 'laser' && selectedCardId && laserCards[selectedCardId]}
                <!-- 激光卡片设置 -->
                <div class="settings-content">
                    <h3>{selectedCardId} 参数设置</h3>

                    <!-- 激光参数设置 -->
                    <div class="section">
                        <h4>激光参数</h4>
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="ratioX">比例X:</label>
                                <input
                                        type="number"
                                        id="ratioX"
                                        step="0.1"
                                        bind:value={laserCardSettings.param.ratioX}
                                        on:input={(e) => handleLaserParamChange('ratioX', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="ratioY">比例Y:</label>
                                <input
                                        type="number"
                                        id="ratioY"
                                        step="0.1"
                                        bind:value={laserCardSettings.param.ratioY}
                                        on:input={(e) => handleLaserParamChange('ratioY', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="laserType">激光类型:</label>
                                <input
                                        type="number"
                                        id="laserType"
                                        bind:value={laserCardSettings.param.laserType}
                                        on:input={(e) => handleLaserParamChange('laserType', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="orientation">方向:</label>
                                <input
                                        type="number"
                                        id="orientation"
                                        bind:value={laserCardSettings.param.orientation}
                                        on:input={(e) => handleLaserParamChange('orientation', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="offsetX">偏移X:</label>
                                <input
                                        type="number"
                                        id="offsetX"
                                        bind:value={laserCardSettings.param.offsetX}
                                        on:input={(e) => handleLaserParamChange('offsetX', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="offsetY">偏移Y:</label>
                                <input
                                        type="number"
                                        id="offsetY"
                                        bind:value={laserCardSettings.param.offsetY}
                                        on:input={(e) => handleLaserParamChange('offsetY', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="rotation">旋转:</label>
                                <input
                                        type="number"
                                        id="rotation"
                                        bind:value={laserCardSettings.param.rotation}
                                        on:input={(e) => handleLaserParamChange('rotation', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="rotationDelta">旋转增量:</label>
                                <input
                                        type="number"
                                        id="rotationDelta"
                                        bind:value={laserCardSettings.param.rotationDelta}
                                        on:input={(e) => handleLaserParamChange('rotationDelta', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="calibration">校准:</label>
                                <input
                                        type="number"
                                        id="calibration"
                                        bind:value={laserCardSettings.param.calibration}
                                        on:input={(e) => handleLaserParamChange('calibration', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="realPower">实际功率:</label>
                                <input
                                        type="number"
                                        id="realPower"
                                        bind:value={laserCardSettings.param.realPower}
                                        on:input={(e) => handleLaserParamChange('realPower', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="percentU">百分比U:</label>
                                <input
                                        type="number"
                                        id="percentU"
                                        bind:value={laserCardSettings.param.percentU}
                                        on:input={(e) => handleLaserParamChange('percentU', e.target.value)}
                                />
                            </div>
                            <div class="form-group">
                                <label for="port">端口:</label>
                                <input
                                        type="number"
                                        id="port"
                                        bind:value={laserCardSettings.param.port}
                                        on:input={(e) => handleLaserParamChange('port', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <!-- 校准参数设置 -->
                    <div class="section">
                        <h4>校准参数</h4>
                        <div class="form-group">
                            <label for="posX">位置X:</label>
                            <input
                                    type="number"
                                    id="posX"
                                    bind:value={laserCardSettings.correct.posX}
                                    on:input={(e) => handleLaserParamChange('posX', e.target.value)}
                            />
                        </div>
                        <div class="form-group">
                            <label for="posY">位置Y:</label>
                            <input
                                    type="number"
                                    id="posY"
                                    bind:value={laserCardSettings.correct.posY}
                                    on:input={(e) => handleLaserParamChange('posY', e.target.value)}
                            />
                        </div>
                        <div class="form-group">
                            <label for="timeLength">时间长度:</label>
                            <input
                                    type="number"
                                    id="timeLength"
                                    step="0.01"
                                    bind:value={laserCardSettings.correct.timeLength}
                                    on:input={(e) => handleLaserParamChange('timeLength', e.target.value)}
                            />
                        </div>

                        <div class="section-header">
                            <h5>校准步骤</h5>
                            <button class="btn-add-small" on:click={addLaserCorrectStep}>添加步骤</button>
                        </div>
                        <div class="correct-steps">
                            {#each laserCardSettings.correct.steps as step, i}
                                <div class="step-row">
                                    <div class="form-group">
                                        <label for="ratio-{i}">比例:</label>
                                        <input
                                                type="number"
                                                id="ratio-{i}"
                                                step="0.1"
                                                bind:value={step.ratio}
                                                on:input={(e) => handleLaserCorrectStepChange(i, 'ratio', e.target.value)}
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label for="realPower-{i}">实际功率:</label>
                                        <input
                                                type="number"
                                                id="realPower-{i}"
                                                step="0.1"
                                                bind:value={step.realPower}
                                                on:input={(e) => handleLaserCorrectStepChange(i, 'realPower', e.target.value)}
                                        />
                                    </div>
                                    <button class="btn-delete-step" on:click|stopPropagation={() => removeLaserCorrectStep(i)} aria-label="删除校准步骤">×</button>
                                </div>
                            {/each}
                        </div>
                    </div>
                </div>
            {:else if selectedCardType === 'printer'}
                <!-- 打印机配置设置 -->
                <div class="settings-content">
                    <h3>打印机配置</h3>

                    <!-- 工作类型设置 -->
                    <div class="section">
                        <h4>工作类型</h4>
                        {#each printerSettings.axes.workTypes as workType, i}
                            <div class="worktype-section">
                                <h5>{workType.label} (ID: {workType.id})</h5>
                                <div class="form-group">
                                    <label for="workTypeName-{i}">名称:</label>
                                    <input
                                            type="text"
                                            id="workTypeName-{i}"
                                            bind:value={workType.name}
                                            on:input={(e) => handlePrinterParamChange('workType', i, 'name', e.target.value)}
                                    />
                                </div>
                                <div class="form-group">
                                    <label for="workTypeLabel-{i}">标签:</label>
                                    <input
                                            type="text"
                                            id="workTypeLabel-{i}"
                                            bind:value={workType.label}
                                            on:input={(e) => handlePrinterParamChange('workType', i, 'label', e.target.value)}
                                    />
                                </div>
                            </div>
                        {/each}
                    </div>

                    <!-- 移动类型设置 -->
                    <div class="section">
                        <h4>移动类型</h4>
                        {#each printerSettings.axes.moveTypes as moveType, i}
                            <div class="movetype-section">
                                <h5>{moveType.label} (ID: {moveType.id})</h5>
                                <div class="form-group">
                                    <label for="moveTypeName-{i}">名称:</label>
                                    <input
                                            type="text"
                                            id="moveTypeName-{i}"
                                            bind:value={moveType.name}
                                            on:input={(e) => handlePrinterParamChange('moveType', i, 'name', e.target.value)}
                                    />
                                </div>
                                <div class="form-group">
                                    <label for="moveTypeLabel-{i}">标签:</label>
                                    <input
                                            type="text"
                                            id="moveTypeLabel-{i}"
                                            bind:value={moveType.label}
                                            on:input={(e) => handlePrinterParamChange('moveType', i, 'label', e.target.value)}
                                    />
                                </div>
                            </div>
                        {/each}
                    </div>

                    <!-- IO模块设置 -->
                    <div class="section">
                        <h4>IO模块</h4>
                        {#each printerSettings.ioModules as ioModule, i}
                            <div class="io-module-section">
                                <h5>{ioModule.type} 模块</h5>
                                <div class="form-group">
                                    <label for="factoryId-{i}">工厂ID:</label>
                                    <input
                                            type="text"
                                            id="factoryId-{i}"
                                            bind:value={ioModule.factory.id}
                                            disabled
                                    />
                                </div>
                                {#each ioModule.factory.params as param, j}
                                    <div class="form-group">
                                        <label for="param-{i}-{j}">{param.name}:</label>
                                        <input
                                                type="text"
                                                id="param-{i}-{j}"
                                                bind:value={param.value}
                                                on:input={(e) => handlePrinterParamChange('ioModule', [i, j], 'value', e.target.value)}
                                        />
                                    </div>
                                {/each}
                            </div>
                        {/each}
                    </div>
                </div>
            {:else}
                <div class="no-selection">
                    <p>请选择一个配置项</p>
                </div>
            {/if}
        </div>
    </div>

    <!-- 操作按钮 -->
    <div class="footer">
        <button class="btn btn-export" on:click={handleExport}>导出XML</button>
        <button class="btn btn-primary" on:click={handleConfirm}>确认</button>
        <button class="btn btn-secondary" on:click={handleApply}>应用</button>
        <button class="btn btn-cancel" on:click={handleCancel}>取消</button>
    </div>
</div>

<style>
    .params-setter-container {
        display: flex;
        flex-direction: column;
        height: 100%;
        font-family: Arial, sans-serif;
    }

    .header {
        padding: 16px;
        border-bottom: 1px solid #ddd;
    }

    .content {
        display: flex;
        flex: 1;
        overflow: hidden;
    }

    .card-selection-panel {
        width: 250px;
        border-right: 1px solid #ddd;
        padding: 16px;
        overflow-y: auto;
    }

    .card-category {
        margin-bottom: 20px;
    }

    .card-category h3 {
        margin-top: 0;
        margin-bottom: 8px;
        font-size: 16px;
        color: #333;
    }

    .card-list {
        margin-top: 4px;
    }

    .card-item {
        display: flex;
        align-items: center;
        padding: 8px 12px;
        cursor: pointer;
        border-radius: 4px;
        margin-bottom: 4px;
        position: relative;
    }

    .card-item:hover {
        background-color: #f5f5f5;
    }

    .card-item.selected {
        background-color: #e3f2fd;
        color: #1976d2;
    }

    .card-item input[type="checkbox"] {
        margin-right: 8px;
    }

    .card-name {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .settings-panel {
        flex: 1;
        padding: 16px;
        overflow-y: auto;
    }

    .settings-content h3 {
        margin-top: 0;
    }

    .section {
        margin-bottom: 24px;
    }

    .section h4 {
        border-bottom: 1px solid #eee;
        padding-bottom: 8px;
        margin-bottom: 16px;
    }

    .axis-section, .worktype-section, .movetype-section, .io-module-section {
        border: 1px solid #eee;
        border-radius: 4px;
        padding: 12px;
        margin-bottom: 16px;
    }

    .axis-section h5, .worktype-section h5, .movetype-section h5, .io-module-section h5 {
        margin-top: 0;
        color: #333;
    }

    .form-group {
        margin-bottom: 12px;
    }

    .form-group label {
        display: block;
        margin-bottom: 4px;
        font-weight: bold;
    }

    .form-group input {
        width: 100%;
        padding: 8px;
        border: 1px solid #ddd;
        border-radius: 4px;
        box-sizing: border-box;
    }

    .form-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 12px;
    }

    .step-row {
        display: flex;
        gap: 12px;
        margin-bottom: 8px;
        align-items: end;
    }

    .step-row .form-group {
        flex: 1;
        margin-bottom: 0;
    }

    .no-selection {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: #999;
    }

    .footer {
        padding: 16px;
        border-top: 1px solid #ddd;
        text-align: right;
        background-color: #fafafa;
    }

    .btn {
        padding: 8px 16px;
        margin-left: 8px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }

    .btn-primary {
        background-color: #1976d2;
        color: white;
    }

    .btn-secondary {
        background-color: #4caf50;
        color: white;
    }

    .btn-cancel {
        background-color: #f44336;
        color: white;
    }

    .btn:hover {
        opacity: 0.9;
    }

    .btn-export {
        background-color: #ff9800;
        color: white;
    }

    .btn-add {
        background-color: #4caf50;
        color: white;
        border: none;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        cursor: pointer;
        font-weight: bold;
    }

    .btn-add-small {
        background-color: #4caf50;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 4px 8px;
        cursor: pointer;
        font-size: 12px;
    }

    .btn-delete {
        background-color: #f44336;
        color: white;
        border: none;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        cursor: pointer;
        font-weight: bold;
        flex-shrink: 0;
        margin-left: 8px;
    }

    .btn-delete-step {
        background-color: #f44336;
        color: white;
        border: none;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        cursor: pointer;
        font-weight: bold;
        align-self: center;
    }

    .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }

    .category-header h3 {
        margin: 0;
    }

    .axis-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }

    .axis-header h5 {
        margin: 0;
    }

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
    }

    .section-header h5 {
        margin: 0;
        border: none;
        padding: 0;
    }
</style>
