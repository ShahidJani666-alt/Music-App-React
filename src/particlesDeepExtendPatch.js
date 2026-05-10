/**
 * particles.js 2.x defines Object.deepExtend using arguments.callee, which throws
 * under ES modules (strict mode). Reassign after the library loads so merges work.
 */
export function patchParticlesDeepExtend() {
  Object.deepExtend = function deepExtend(destination, source) {
    for (var property in source) {
      if (
        source[property] &&
        source[property].constructor &&
        source[property].constructor === Object
      ) {
        destination[property] = destination[property] || {};
        deepExtend(destination[property], source[property]);
      } else {
        destination[property] = source[property];
      }
    }
    return destination;
  };
}
