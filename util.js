/**
 * Patrón de disposables para cleanup de listeners
 * Similar a: /src/day-03/webcomponents/util.js
 */
export const events = (node, event, cb) => {
  node.addEventListener(event, cb);
  return () => node.removeEventListener(event, cb);
};
