/// <reference types="svelte" />
/// <reference types="vite/client" />

declare global {
  interface Window {
    electronAPI?: {
      ping: () => string
      runPython: (payload: any) => Promise<any>
      startCmd: () => Promise<any>
      sendCmdInput: (text: string) => Promise<any>
      stopCmd: () => Promise<any>
      onCmdData: (callback: (payload: any) => void) => () => void
      onCmdExit: (callback: (payload: any) => void) => () => void
      fileOperation: (relativePath: string) => Promise<any>
    }
  }
}

export { }
