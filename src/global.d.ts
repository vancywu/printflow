// 扩展 Window 接口，告诉 TypeScript 存在自定义方法 setChildPageLanguage
interface Window {
  // 可选方法（? 表示可能未定义），参数为语言字符串（如 'zh-CN' 或 'en'），无返回值
  setChildPageLanguage?: (newLang: string) => void;
}