/** Voice search uses the browser's speech service, so only the web app has it. */
export const canListen = false;
export const listen = (_on: (text: string) => void, _end: (problem: string) => void): (() => void) => () => {};
