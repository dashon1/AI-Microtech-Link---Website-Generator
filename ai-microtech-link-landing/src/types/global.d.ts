// Global type declarations for analytics tracking
declare global {
  interface Window {
    gtag: (
      command: string,
      eventName: string,
      parameters?: {
        [key: string]: any;
      }
    ) => void;
  }
  
  const gtag: (
    command: string,
    eventName: string,
    parameters?: {
      [key: string]: any;
    }
  ) => void;
}

export {};