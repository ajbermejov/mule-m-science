// Module 08, KCL 01. Skin indices are zero-based. Time is 0–700 ms, potentials in mV.
(function (root) {
  'use strict';
  const sites = Object.freeze(['RA','LA','LL','RL','C1','C2','C3','C4','C5','C6']);
  const leads = Object.freeze(['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6']);
  const columns = Object.freeze([...sites,'WCT',...leads]);
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

  function leadEngine08(engine) {
    const field = engine && engine.electrodeField;
    if (!field || !Array.isArray(field.nodes) || typeof field.samples !== 'function' ||
        !Array.isArray(engine.nodes) || engine.nodes.length !== sites.length) {
      throw new Error('The KCL 01 geometry with skin measurements is required.');
    }
    const nodes = field.nodes;
    const valid = new Set(nodes);
    const defaults = Object.freeze(Object.fromEntries(sites.map((name,i) => [name,engine.nodes[i]])));

    // Each call starts from the standard sites. A configuration can be partial.
    function positions(changes = {}) {
      if (!changes || typeof changes !== 'object' || Array.isArray(changes) ||
          Object.keys(changes).some(k => !sites.includes(k))) {
        throw new TypeError('Expected electrode names RA, LA, LL, RL and C1 to C6.');
      }
      const occupied = new Map();
      return sites.map(name => {
        const node = has(changes,name) ? changes[name] : defaults[name];
        if (!valid.has(node)) throw new RangeError('Invalid skin node for '+name+'.');
        if (occupied.has(node)) {
          throw new RangeError(name+' and '+occupied.get(node)+' cannot use the same node.');
        }
        occupied.set(node,name);
        return node;
      });
    }
    const standard = positions();

    function configuration(changes) {
      const ids = positions(changes);
      return Object.fromEntries(sites.flatMap((name,i) => ids[i] === standard[i] ? [] : [[name,ids[i]]]));
    }
    function serialize(changes) {
      return JSON.stringify(configuration(changes));
    }
    function deserialize(text) {
      if (typeof text !== 'string') throw new TypeError('Expected a JSON string.');
      return configuration(JSON.parse(text));
    }
    function point(node) {
      if (!valid.has(node)) throw new RangeError('Invalid skin node.');
      return field.point(node);
    }

    // Use the current frame in image coordinates, before CSS scaling.
    function pick(frame, x, y, maxDistance) {
      if (!frame || typeof frame.visible !== 'function' || !frame.x || !frame.y ||
          !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 ||
          x >= frame.width || y >= frame.height) return null;
      const limit = maxDistance === undefined ? frame.width * 0.03 : maxDistance;
      if (!Number.isFinite(limit) || limit < 0) return null;
      let best = limit * limit, nearest = null;
      for (const id of nodes) {
        const dx = frame.x[id]-x, dy = frame.y[id]-y;
        const d2 = dx*dx + dy*dy;
        if ((d2 < best || (nearest === null && d2 === best)) && frame.visible(id)) {
          nearest = id;
          best = d2;
          if (!best) break;
        }
      }
      return nearest;
    }

    // Keep a few recent placements, without sharing writable arrays with the caller.
    const cache = new Map();
    function compute(changes) {
      const ids = positions(changes);
      const key = ids.join(',');
      let rows = cache.get(key);
      if (rows) {
        cache.delete(key);
      } else {
        rows = field.samples(ids);
        if (rows.length !== 701 || rows.some(row => row.length !== columns.length ||
            !row.every(Number.isFinite))) throw new Error('Incomplete KCL 01 recording.');
        if (cache.size >= 6) cache.delete(cache.keys().next().value);
      }
      cache.set(key,rows);
      return Object.fromEntries(columns.map((name,j) => [name, rows.map(row => row[j])]));
    }

    return Object.freeze({sites, leads, columns, defaults, nodes, point, pick,
                          positions, configuration, serialize, deserialize, compute});
  }
  root.leadEngine08 = leadEngine08;
})(window);
