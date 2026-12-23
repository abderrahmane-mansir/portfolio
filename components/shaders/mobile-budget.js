export function isLimitedMobile() {
  return (
    window.matchMedia("(pointer: coarse) and (max-width: 900px)").matches &&
    (navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4)
  );
}
