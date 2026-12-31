/**
 * The languages one run of the rendered checks opens. English every time, and two of the other six, chosen by the hour, so a
 * day's runs cover them all without each run asking the live site for every page in every language. PLATFORM_MONITOR_LANGUAGES=all
 * opens all seven: use it after a change to the pages or the widgets.
 */
const REST = [["he", "de"], ["ar", "fr"], ["fa", "zh"]];
export const monitorLanguages = (all = process.env.PLATFORM_MONITOR_LANGUAGES === "all", now = new Date()): string[] =>
  ["en", ...(all ? REST.flat() : REST[now.getUTCHours() % REST.length])];
