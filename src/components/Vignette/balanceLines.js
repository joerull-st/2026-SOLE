/**
 * Svelte action: re-breaks right-aligned (ragged-left) text so its lines come
 * out as close to the same length as possible, by measuring its words; CSS
 * `text-wrap: balance` gives up after a few lines. Anywhere the paragraph isn't
 * right-aligned (left-aligned modules, mobile) the browser's wrapping stands.
 *
 * @param {HTMLElement} node
 * @param {string} text the paragraph's text
 */
export function balanceLines(node, text) {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  function run() {
    node.textContent = text;
    if (getComputedStyle(node).textAlign !== "right") return;
    const words = text.trim().split(/\s+/);
    // a little slack so rounding never pushes a line onto a second row
    const max = node.clientWidth - 2;
    if (words.length < 4 || max <= 0) return;

    // measure every word, and a space, in the paragraph's own font
    const probe = node.appendChild(document.createElement("span"));
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
    const widths = words.map((w) => {
      probe.textContent = w;
      return probe.getBoundingClientRect().width;
    });
    probe.textContent = " ";
    const space = probe.getBoundingClientRect().width;
    probe.remove();

    const n = words.length;
    /** @param {number} i @param {number} j width of words i..j-1 on one line */
    const width = (i, j) => {
      let w = space * (j - i - 1);
      for (let k = i; k < j; k++) w += widths[k];
      return w;
    };
    /** @param {number[]} starts index of each line's first word */
    const render = (starts) => {
      node.textContent = "";
      starts.forEach((i, k) => {
        if (k > 0) node.appendChild(document.createElement("br"));
        node.append(words.slice(i, starts[k + 1]).join(" "));
      });
    };

    // how many lines the browser's own (greedy) wrapping makes
    let lines = 1;
    for (let i = 1, w = widths[0]; i < n; i++) {
      if (w + space + widths[i] > max) {
        lines++;
        w = widths[i];
      } else w += space + widths[i];
    }
    if (lines < 2) return;

    // Try the greedy line count and up to two more (one long phrase can force
    // a jagged result at the tightest count). For each, dp[l][j] is the least
    // cost of setting the first j words on l lines, where a line costs the
    // fourth power of its distance from the average line, so one line sticking
    // out costs far more than several that are each a little off.
    let best = null;
    let bestScore = Infinity;
    for (let count = lines; count <= Math.min(lines + 2, n); count++) {
      const target = (width(0, n) - space * (count - 1)) / count;
      const dp = Array.from({ length: count + 1 }, () => new Array(n + 1).fill(Infinity));
      const from = Array.from({ length: count + 1 }, () => new Array(n + 1).fill(0));
      dp[0][0] = 0;
      for (let l = 1; l <= count; l++) {
        for (let j = 1; j <= n; j++) {
          for (let i = j - 1; i >= 0 && width(i, j) <= max; i--) {
            const cost = dp[l - 1][i] + (target - width(i, j)) ** 4;
            if (cost < dp[l][j]) {
              dp[l][j] = cost;
              from[l][j] = i;
            }
          }
        }
      }
      if (dp[count][n] === Infinity) continue;
      // typical miss as a share of the average line; extra lines must earn it
      const score = (dp[count][n] / count) ** 0.25 / target + 0.01 * (count - lines);
      if (score < bestScore) {
        bestScore = score;
        best = [];
        for (let l = count, j = n; l > 0; l--) best.unshift((j = from[l][j]));
      }
    }
    if (best) render(best);
  }

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(run, 30);
  };
  schedule();
  // the column and alignment change with the viewport; word widths change
  // when web fonts finish loading, which on the host page can be late
  window.addEventListener("resize", schedule);
  document.fonts?.addEventListener("loadingdone", schedule);

  return {
    /** @param {string} next */
    update(next) {
      text = next;
      schedule();
    },
    destroy() {
      clearTimeout(timer);
      window.removeEventListener("resize", schedule);
      document.fonts?.removeEventListener("loadingdone", schedule);
    },
  };
}
