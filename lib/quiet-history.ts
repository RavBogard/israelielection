/**
 * Changes the address without telling anyone who watches for new pages. Google Analytics and the router put their own
 * copies of pushState and replaceState on `history`, and the first counts every change as a page view, so a reader who
 * tried ten line-ups looked like ten visits to the Coalition Builder. The browser's own functions are still underneath.
 * Only for a tool that keeps its state in its own address: never for opening another page.
 */
const call = (method: "pushState" | "replaceState") => (url: string | URL) => History.prototype[method].call(window.history, window.history.state, "", url);
export const quietReplace = call("replaceState");
export const quietPush = call("pushState");
