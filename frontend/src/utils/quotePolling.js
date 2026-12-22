// Fetch immediately, pause hidden tabs and restart the clock on return.
export function pollQuotes(load, page = document, clock = window) {
  let timer;
  function restart() {
    clock.clearInterval(timer);
    if (page.hidden) return;
    load();
    timer = clock.setInterval(load, 60_000);
  }
  page.addEventListener("visibilitychange", restart);
  restart();
  return () => {
    page.removeEventListener("visibilitychange", restart);
    clock.clearInterval(timer);
  };
}
