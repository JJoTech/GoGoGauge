/** Browsers share storage between every site on a domain, so the web app's settings carry its name. */
export const webKey = (key: string) => `gogogauge:${key}`;
