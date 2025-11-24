/** 
 * 将简单块 <block type="xxx">文本</block> 转换成 factory_base 结构
 * @param {Element} simpleBlockDom
 * @returns {Element} factoryBlockDom
 */
function convertSimpleToFactoryDOM(simpleBlockDom) {
  const doc = simpleBlockDom.ownerDocument;

  const blockType = simpleBlockDom.getAttribute("type");
  const text = simpleBlockDom.textContent.trim();

  const factoryBlock = doc.createElement("block");
  factoryBlock.setAttribute("type", "factory_base");
  factoryBlock.setAttribute("deletable", "false");
  factoryBlock.setAttribute("movable", "false");
  factoryBlock.setAttribute("x", "10");
  factoryBlock.setAttribute("y", "10");

  // mutation
  const mutation = doc.createElement("mutation");
  mutation.setAttribute("connections", "BOTH");
  factoryBlock.appendChild(mutation);

  // NAME field
  const nameField = doc.createElement("field");
  nameField.setAttribute("name", "NAME");
  nameField.textContent = blockType;
  factoryBlock.appendChild(nameField);

  // INLINE field
  const inlineField = doc.createElement("field");
  inlineField.setAttribute("name", "INLINE");
  inlineField.textContent = "AUTO";
  factoryBlock.appendChild(inlineField);

  // CONNECTIONS field
  const connField = doc.createElement("field");
  connField.setAttribute("name", "CONNECTIONS");
  connField.textContent = "BOTH";
  factoryBlock.appendChild(connField);

  // INPUTS → input_dummy → field_static
  const statementInputs = doc.createElement("statement");
  statementInputs.setAttribute("name", "INPUTS");

  const inputDummy = doc.createElement("block");
  inputDummy.setAttribute("type", "input_dummy");

  const alignField = doc.createElement("field");
  alignField.setAttribute("name", "ALIGN");
  alignField.textContent = "LEFT";
  inputDummy.appendChild(alignField);

  const fieldsStatement = doc.createElement("statement");
  fieldsStatement.setAttribute("name", "FIELDS");

  const fieldStatic = doc.createElement("block");
  fieldStatic.setAttribute("type", "field_static");

  const textField = doc.createElement("field");
  textField.setAttribute("name", "TEXT");
  textField.textContent = text;

  fieldStatic.appendChild(textField);
  fieldsStatement.appendChild(fieldStatic);

  inputDummy.appendChild(fieldsStatement);
  statementInputs.appendChild(inputDummy);
  factoryBlock.appendChild(statementInputs);

  // Tooltip
  const tooltipValue = doc.createElement("value");
  tooltipValue.setAttribute("name", "TOOLTIP");
  tooltipValue.appendChild(createEmptyTextBlock(doc));
  factoryBlock.appendChild(tooltipValue);

  // Help URL
  const helpValue = doc.createElement("value");
  helpValue.setAttribute("name", "HELPURL");
  helpValue.appendChild(createEmptyTextBlock(doc));
  factoryBlock.appendChild(helpValue);

  // TOPTYPE shadow
  const topType = doc.createElement("value");
  topType.setAttribute("name", "TOPTYPE");
  topType.appendChild(createNullTypeShadow(doc));
  factoryBlock.appendChild(topType);

  // BOTTOMTYPE shadow
  const bottomType = doc.createElement("value");
  bottomType.setAttribute("name", "BOTTOMTYPE");
  bottomType.appendChild(createNullTypeShadow(doc));
  factoryBlock.appendChild(bottomType);

  // COLOUR
  const colorValue = doc.createElement("value");
  colorValue.setAttribute("name", "COLOUR");
  colorValue.appendChild(createColorHueBlock(doc));
  factoryBlock.appendChild(colorValue);

  return factoryBlock;
}

/** 创建空文本块 */
function createEmptyTextBlock(doc) {
  const block = doc.createElement("block");
  block.setAttribute("type", "text");

  const field = doc.createElement("field");
  field.setAttribute("name", "TEXT");
  field.textContent = "";

  block.appendChild(field);
  return block;
}

/** 创建 type_null shadow */
function createNullTypeShadow(doc) {
  const shadow = doc.createElement("shadow");
  shadow.setAttribute("type", "type_null");
  return shadow;
}

/** 创建随机颜色的 colour_hue block */
function createColorHueBlock(doc) {
  const block = doc.createElement("block");
  block.setAttribute("type", "colour_hue");

  const mutation = doc.createElement("mutation");
  mutation.setAttribute("colour", "#5b67a5");
  block.appendChild(mutation);

  const field = doc.createElement("field");
  field.setAttribute("name", "HUE");
  field.textContent = "230";
  block.appendChild(field);

  return block;
}
