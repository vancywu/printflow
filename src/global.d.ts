// 扩展 Window 接口，告诉 TypeScript 存在自定义方法 setChildPageLanguage
interface Window {
  // 可选方法（? 表示可能未定义），参数为语言字符串（如 'zh-CN' 或 'en'），无返回值
  setChildPageLanguage?: (newLang: string) => void;

  electronAPI?: {
    ping?: () => string;
    runPython?: (payload: any) => Promise<any>;
    writeTempFile?: (payload: any) => Promise<any>;
    deleteTempFile?: (payload: any) => Promise<any>;
    getPythonLibsPath?: () => Promise<any>;

    fsPickDirectory?: () => Promise<any>;
    fsReadTree?: (payload: any) => Promise<any>;
    fsReadFile?: (payload: any) => Promise<any>;
    fsWriteFile?: (payload: any) => Promise<any>;
    fsCreateDir?: (payload: any) => Promise<any>;
    fsCreateFile?: (payload: any) => Promise<any>;
    fsDelete?: (payload: any) => Promise<any>;
    fsRename?: (payload: any) => Promise<any>;
    fsCopy?: (payload: any) => Promise<any>;
    fsExists?: (payload: any) => Promise<any>;
    copyPath?: (targetPath: any) => Promise<any>;
    fsReveal?: (options: any) => Promise<any>;

    terminalCreate?: (options?: any) => Promise<any>;
    terminalWrite?: (payload: any) => Promise<any>;
    terminalResize?: (payload: any) => Promise<any>;
    terminalKill?: (payload: any) => Promise<any>;

    onTerminalData?: (callback: (data: any) => void) => () => void;
    onTerminalExit?: (callback: (data: any) => void) => () => void;
    windowControls?: {
      minimize?: () => void;
      maximize?: () => void;
      close?: () => void;
      toggleMaximize?: () => void;
    };
  };
}