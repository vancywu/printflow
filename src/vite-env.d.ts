/// <reference types="svelte" />
/// <reference types="vite/client" />

declare global {
  interface Window {
    electronAPI?: {
      ping: () => string
      runPython: (payload: any) => Promise<any>
      terminalCreate: (options?: any) => Promise<any>
      terminalWrite: (payload: { sessionId: string; data: string }) => Promise<any>
      terminalResize: (payload: { sessionId: string; cols: number; rows: number }) => Promise<any>
      terminalKill: (payload: { sessionId: string }) => Promise<any>
      onTerminalData: (callback: (payload: { sessionId: string; data: string }) => void) => () => void
      onTerminalExit: (callback: (payload: { sessionId: string; code?: number; signal?: number }) => void) => () => void
      fileOperation: (relativePath: string) => Promise<any>
    }
  }
}

export { }
