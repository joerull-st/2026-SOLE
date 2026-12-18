<!--
@component
### HeroWall component
Full-bleed opening for the Sole of an Athlete package: a wall of the six
studio portraits in tall columns (2 × 3 on phones). Each portrait slowly
drifts in scale, and the wall opens on a random mix of portraits and shoe
photos, then dissolves one random tile at a time between the two, echoing
the diptychs below. The section label and headline sit over a dark scrim at
the bottom.

The hero fills the viewport below the sticky site header. On phones the
tiles never get shorter than square, so there the title may run below the
fold. Each shoe is centered in its column from `heroShoeFocus` (the shoe's
center within its photo); on wider screens it's also lifted clear of the
headline.

The prerendered markup shows every portrait; the mix and the swaps start
once the script runs. Readers who prefer reduced motion get a still random
mix.

Screen sizes used in this file:
  below 875px  phones: 2 × 3 wall, title stacked under it on black
  875–1249px   tablets: 6 columns, two-column title under the wall
  1250px+      title sits over the bottom of the wall
  1300px+      wide: two-line headline (three lines below this)

#### Properties
- athletes: Athlete[] (see src/data/athletes.js)
- sectionLabel, headline: string
- layout: "centered" | "overlay"
    "centered": only the label and headline, centered at the bottom of
    the wall
    "overlay": label, headline, dek, byline and date on the wall
- dek, authorName, authorBioUrl, timestamp: string (used by "overlay")
- headlineBreaks: { two: string[]; three: string[] } — hand-set headline
  lines
- dekBreaks: { three: string[]; four: string[] } — hand-set dek lines; the
  column shows the three-line set when it's wide enough, else four
-->

<script>
  import { trimStyle } from "../../data/athletes.js";

  /**
   * @type {{
   *   athletes: import("../../data/athletes.js").Athlete[];
   *   sectionLabel?: string;
   *   headline?: string;
   *   layout?: "centered" | "overlay";
   *   dek?: string;
   *   authorName?: string;
   *   authorBioUrl?: string;
   *   timestamp?: string;
   *   dekBreaks?: { three: string[]; four: string[] };
   *   headlineBreaks?: { two: string[]; three: string[] };
   * }}
   */
  let {
    athletes,
    sectionLabel = "",
    headline = "",
    layout = "centered",
    dek = "",
    authorName = "",
    authorBioUrl = "",
    timestamp = "",
    dekBreaks = undefined,
    headlineBreaks = undefined,
  } = $props();

  // ------------------------------------------------------------
  // SETTINGS
  // ------------------------------------------------------------

  // how often a tile flips between portrait and shoe (the dissolve itself
  // is the `.shoe` transition in the styles below)
  const SWAP_EVERY = 1600; // ms

  // ------------------------------------------------------------
  // PHOTO SWAPS
  // Which tiles show their shoe. Starts all portraits (the
  // prerendered markup), then a random half-and-half mix, then one
  // tile flips at a time, always keeping 2–4 shoes up.
  // ------------------------------------------------------------

  let shoeUp = $state(/** @type {boolean[]} */ ([]));

  /** shuffles an array in place @param {number[]} a */
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  $effect(() => {
    // (reads only the count, so writing shoeUp doesn't re-run this)
    const n = athletes.length;
    const all = () => [...Array(n).keys()];

    // starting mix: a random half show their shoes
    const start = shuffle(all());
    shoeUp = all().map((i) => start.indexOf(i) < n / 2);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Flips are dealt from a shuffled deck, so every tile turns over once
    // per round in a random order. A tile whose turn would leave fewer
    // than 2 or more than 4 shoes up waits for a later slot in the round.
    /** @type {number[]} */
    let deck = [];
    let last = -1;

    const timer = setInterval(() => {
      if (document.hidden) return; // pause while the tab is in the background

      // new round: reshuffle (never starting with the tile that just flipped)
      if (!deck.length) {
        deck = shuffle(all());
        if (deck[0] === last) deck.push(/** @type {number} */ (deck.shift()));
      }

      const up = shoeUp.filter(Boolean).length;
      const k = deck.findIndex((i) => (shoeUp[i] ? up > 2 : up < n - 2));
      const [pick] = deck.splice(Math.max(k, 0), 1);
      shoeUp[pick] = !shoeUp[pick];
      last = pick;
    }, SWAP_EVERY);

    return () => clearInterval(timer);
  });

  // ------------------------------------------------------------
  // HERO HEIGHT
  // Fill the viewport under the sticky site header (0 if none).
  // ------------------------------------------------------------

  let headerHeight = $state(0);
  $effect(() => {
    const header = document.getElementById("global-header");
    if (!header) return;
    const observer = new ResizeObserver(() => {
      headerHeight = header.getBoundingClientRect().height;
    });
    observer.observe(header);
    return () => observer.disconnect();
  });

  // ------------------------------------------------------------
  // HEADLINE LINES
  // Both sets are rendered; CSS shows one: three lines below
  // 1300px (.hed-3), two lines from there up (.hed-2).
  // ------------------------------------------------------------

  const headlineSets = $derived([
    ["hed-2", headlineBreaks?.two ?? headline.split(/(?<=\bathletes)\s+/)],
    ["hed-3", headlineBreaks?.three ?? [headline]],
  ]);

  // ------------------------------------------------------------
  // SHOE FRAMING
  // ------------------------------------------------------------

  /** "x% y%" → [x, y] as fractions @param {string | undefined} pos */
  const frac = (pos) =>
    (pos ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);

  /**
   * Per-tile CSS variables for framing the shoe: its center within the
   * photo as fractions (a separate set for the six-column wall), plus the
   * gray-band trim. Used by the `.shoe` styles below.
   * @param {import("../../data/athletes.js").Athlete} athlete
   */
  const shoeVars = (athlete) => {
    const [x, y] = frac(athlete.heroShoeFocus);
    const [wx, wy] = frac(athlete.heroShoeFocusWide ?? athlete.heroShoeFocus);
    return [
      `--fx-s: ${x}`,
      `--fy-s: ${y}`,
      `--fx-w: ${wx}`,
      `--fy-w: ${wy}`,
      `--trim: ${athlete.shoeTrim ?? 0}`,
    ].join("; ");
  };
</script>

<header
  class="relative flex w-full flex-col overflow-hidden bg-black"
  style="min-height: calc(100svh - {headerHeight}px)"
>
  <!-- ============================================================
       THE WALL
       Fills whatever height the title block leaves (all of it from
       1250px up, where the title sits over the wall). Below 875px
       the 2 × 3 tiles never get shorter than square: on short phones
       the title block runs past the bottom of the screen instead.
       ============================================================ -->
  <div
    class="
      relative flex-1
      min-h-[calc((100vw-3px)*1.5+6px)]
      min-[875px]:min-h-0
    "
  >
    <ul
      class="
        absolute inset-0 grid gap-[3px]
        grid-cols-2 grid-rows-3
        min-[875px]:grid-cols-6 min-[875px]:grid-rows-1
      "
      aria-hidden="true"
    >
      {#each athletes as athlete, i}
        <li
          class="tile relative overflow-hidden"
          class:shoe-up={shoeUp[i]}
          style="--i: {i}; --accent: {athlete.accent}; {shoeVars(athlete)}"
        >
          <!-- portrait. Anchored near the top: when a tile is wider than
               the photo (the 2 × 3 grid) the crop comes off the bottom,
               keeping every head in frame -->
          <img
            src={athlete.portrait}
            alt=""
            class="drift absolute inset-0 h-full w-full object-cover"
            style="object-position: 50% 15%; {trimStyle(athlete.portraitTrim)}"
          />

          <!-- shoe photo, faded in over the portrait when the tile flips -->
          <img src={athlete.shoe} alt="" class="shoe" />

          <!-- thin wash of the athlete's color -->
          <div
            class="absolute inset-0 bg-(--accent) opacity-15 mix-blend-multiply"
          ></div>
        </li>
      {/each}
    </ul>

    <!-- dark gradient at the bottom so the title reads -->
    <div
      class="
        absolute inset-x-0 bottom-0
        bg-linear-to-t from-black/90 via-black/55 to-transparent
        {layout === 'overlay'
        ? 'h-[20%] min-[1250px]:h-[70%] min-[1300px]:h-[80%]'
        : 'h-[70%]'}
      "
    ></div>
  </div>

  {#if layout === "overlay"}
    <!-- ============================================================
         TITLE BLOCK — "overlay" layout (the one in use)
         below 875px   stacked under the wall, on black
         875–1249px    two columns, still under the wall on black
         1250px+       two columns over the bottom of the wall
         Left column: label + headline. Right column: dek, byline,
         date, bottom-aligned with the headline.
         ============================================================ -->
    <div
      class="
        title relative flex flex-col items-start gap-y-1.5
        bg-black px-4 pt-[17px] pb-6 text-left

        min-[875px]:grid min-[875px]:grid-cols-[minmax(0,1fr)_var(--dek-col)]
        min-[875px]:items-end min-[875px]:gap-x-10 min-[875px]:gap-y-0
        min-[875px]:px-10 min-[875px]:pt-6 min-[875px]:pb-10

        min-[1250px]:absolute min-[1250px]:inset-x-0 min-[1250px]:bottom-0
        min-[1250px]:bg-transparent min-[1250px]:pt-0

        min-[1300px]:gap-x-16 min-[1300px]:px-16 min-[1300px]:pb-12
      "
    >
      <!-- LEFT: label and headline travel together, so the label stays
           tight to the headline however tall the dek column gets -->
      <div
        class="
          flex flex-col gap-y-1.5
          min-[875px]:col-start-1 min-[875px]:row-start-1 min-[875px]:gap-y-2
        "
      >
        {#if sectionLabel}
          <!-- "Strib Varsity": 12px with extra letter-spacing on phones,
               14px from 875px -->
          <span
            class="
              font-utility-label-bold-caps-02 font-graphik-medium!
              text-[0.75rem]! tracking-[0.12em]! text-white/80 uppercase
              min-[875px]:text-[0.875rem]!
            "
            >{sectionLabel}</span
          >
        {/if}

        <!-- headline: size comes from --hed-size in the styles below -->
        <h1
          class="
            font-editorial-news-heading-01 font-publico-headline-condensed-black!
            text-(length:--hed-size)! leading-[1.02]! text-white!
          "
        >
          {#each headlineSets as [cls, lines]}<span class={cls}
              >{#each lines as line, l}{#if l > 0}{" "}<br />{/if}<span
                  class="whitespace-nowrap">{line}</span
                >{/each}</span
            >{/each}
        </h1>
      </div>

      <!-- RIGHT: dek, byline, date -->
      <div
        class="
          dek-col mt-3 flex w-full max-w-[560px] flex-col
          min-[875px]:col-start-2 min-[875px]:row-start-1
          min-[875px]:mt-0 min-[875px]:max-w-none
        "
      >
        {#if dek}
          <p
            class="
              font-utility-body-reg-03 text-[1.0625rem]! leading-[1.3]!
              text-pretty text-white/85
              min-[875px]:max-[1300px]:text-[1rem]!
            "
          >
            {#if dekBreaks}
              <!-- hand-set breaks: three lines when the column fits them,
                   otherwise four (see .dek-3 / .dek-4 below) -->
              {#each [["dek-3", dekBreaks.three], ["dek-4", dekBreaks.four]] as [cls, lines]}
                <span class={cls}
                  >{#each lines as line, l}{#if l > 0}{" "}<br />{/if}<span
                      class="whitespace-nowrap">{line}</span
                    >{/each}</span
                >
              {/each}
            {:else}
              {dek}
            {/if}
          </p>
        {/if}

        <!-- byline (only the name is linked) -->
        {#if authorName}
          <p
            class="font-utility-label-reg-02 mt-4 text-[0.8125rem]! text-white/70"
          >
            By {#if authorBioUrl}<a
                href={authorBioUrl}
                target="_blank"
                rel="noreferrer"
                class="
                  font-utility-label-bold-02 text-[0.8125rem]! text-white
                  no-underline hover:text-white/75
                ">{authorName}</a
              >{:else}<span
                class="font-utility-label-bold-02 text-[0.8125rem]! text-white"
                >{authorName}</span
              >{/if}
            <span class="whitespace-nowrap">The Minnesota Star Tribune</span>
          </p>
        {/if}

        <!-- date -->
        {#if timestamp}
          <span
            class="
              font-utility-label-reg-caps-02 mt-1
              text-[0.75rem]! tracking-[1.5px]! text-white/60
            "
            >{timestamp}</span
          >
        {/if}
      </div>
    </div>
  {:else}
    <!-- ============================================================
         TITLE BLOCK — "centered" layout (not in use; kept as an
         option in Hero.svelte). Label and headline only.
         ============================================================ -->
    <div
      class="
        title absolute inset-x-0 bottom-0 mx-auto flex max-w-[1080px]
        flex-col items-center gap-y-1.5 px-4 pb-6 text-center
        md:gap-y-2 md:px-6 md:pb-10
      "
    >
      {#if sectionLabel}
        <span
          class="
            font-utility-label-bold-caps-02 font-graphik-medium!
            text-white/80 uppercase
          "
          >{sectionLabel}</span
        >
      {/if}
      <h1
        class="
          font-editorial-news-heading-01 font-publico-headline-condensed-black!
          text-white!
          lg:text-[4.5rem]! lg:leading-[1.02]!
        "
      >
        {headline}
      </h1>
    </div>
  {/if}
</header>

<style>
  /* lets the title size its gap and margins off the hero's width (cqw) */
  header {
    container-type: inline-size;
  }

  /* ============================================================
     WALL ANIMATION
     ============================================================ */

  /* columns rise into place one after another on load */
  .tile {
    animation: rise 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
    animation-delay: calc(var(--i) * 90ms);
  }

  /* slow push-in on every portrait, offset so they never move in unison */
  .drift {
    animation: drift 18s ease-in-out infinite alternate;
    animation-delay: calc(var(--i) * -3s);
  }

  /* each tile dissolves between its portrait and its shoe as the script
     flips .shoe-up (how often: SWAP_EVERY in the script) */
  .shoe {
    opacity: 0;
    transition: opacity 1s ease-in-out;
  }
  .shoe-up .shoe {
    opacity: 1;
  }

  /* ============================================================
     SHOE FRAMING
     Each tile is a size container, so cqw/cqh are the tile's own
     width and height. The photo is sized to the tile at 2:3 and
     placed so the shoe's center (--fx/--fy, fractions of the
     photo) lands on the tile's center, clamped so the photo never
     pulls away from an edge. Any gray band at the bottom of the
     source (--trim) is kept out of frame.
     ============================================================ */

  .tile {
    container-type: size;
  }

  /* tile narrower than the photo (the usual case): full height, plus the
     trim so the band falls below the tile, and slid sideways */
  .shoe {
    --fx: var(--fx-s);
    --fy: var(--fy-s);
    --h: calc(100cqh / (1 - var(--trim)));
    --w: calc(var(--h) * 2 / 3);
    position: absolute;
    max-width: none;
    object-fit: cover;
    width: var(--w);
    height: var(--h);
    top: 0;
    left: clamp(
      calc(100cqw - var(--w)),
      calc(50cqw - var(--fx) * var(--w)),
      0px
    );
  }

  /* six-column wall: use the wide-screen focus point */
  @media (min-width: 875px) {
    .shoe {
      --fx: var(--fx-w);
      --fy: var(--fy-w);
    }
  }

  /* title over the wall (1250px+): lift each shoe until its center sits at
     40% of the column, clear of the headline (never pushed down). The lift
     leaves black under the photo, behind the scrim, so the band is clipped
     off there instead of zoomed out */
  @media (min-width: 1250px) {
    .shoe {
      --h: 100cqh;
      top: min(0px, calc(40cqh - var(--fy) * var(--h)));
      clip-path: inset(0 0 calc(var(--trim) * 100%) 0);
    }
  }

  /* tile wider than the photo (e.g. the 2 × 3 grid below 875px): full
     width, and slid vertically instead */
  @container (min-aspect-ratio: 2/3) {
    .shoe {
      --w: 100cqw;
      --h: calc(100cqw * 3 / 2);
      left: 0;
      top: clamp(
        calc(100cqh - var(--h) * (1 - var(--trim))),
        calc(50cqh - var(--fy) * var(--h)),
        0px
      );
      clip-path: none;
    }
  }

  /* ============================================================
     TITLE BLOCK SIZING
     --hed-size  headline font size
     --dek-col   width of the right-hand (dek) column
     ============================================================ */

  .title {
    animation: fade-up 1s ease-out 0.5s both;
  }

  /* PHONES (below 875px): stacked title, three-line headline, as large as
     fits its longest line (~10.16em) across the screen minus side
     padding, up to 72px */
  .title {
    --hed-size: min(calc((100vw - 32px) / 10.3), 4.5rem);
  }
  .hed-2 {
    display: none;
  }

  /* TABLETS AND SMALL LAPTOPS (875–1299px): two columns, three-line
     headline held at a fixed 47px. Its longest line is ~10.16em = 478px,
     so the gap and side margins give way instead. The dek drops to 16px
     so its four-line set (~242px) fits a 244px column */
  @media (min-width: 875px) and (max-width: 1299px) {
    .title {
      --hed-size: 47px;
      --dek-col: 244px;
      /* spare width beyond the tightest fit (headline 478 + dek 244 +
         20px gap + 10px margins = 762px) is split half to the gap between
         the columns, half to the side margins, until the gap reaches 64px
         (~850px) and the margins 40px (~880px); cqw = the hero's width */
      column-gap: clamp(20px, calc(20px + (100cqw - 762px) / 2), 64px);
      padding-inline: clamp(10px, calc(10px + (100cqw - 762px) / 4), 40px);
    }
  }

  /* WIDE (1300px+): two-line headline, sized to fill its column */
  @media (min-width: 1300px) {
    .title {
      /* never narrower than the four-line dek, so it can't go to five */
      --dek-col: max(22vw, 260px);
      /* headline column = viewport - side padding (128) - gap (64) - dek
         column, set a little looser than it would need to fit */
      --hed-size: min(5rem, calc((100vw - 192px - var(--dek-col)) / 14.8));
    }
    .hed-2 {
      display: inline;
    }
    .hed-3 {
      display: none;
    }
  }

  /* bottom-align the dek column so the date sits on the headline's last
     baseline: lift it by the gap between the two line boxes' baselines,
     which grows with the headline size (measured: 0.175em - 3.4px) */
  @media (min-width: 875px) {
    .dek-col {
      margin-bottom: calc(var(--hed-size) * 0.175 - 3.4px);
    }
  }

  /* dek line sets: the longest three-line line is ~334px at 17px and the
     longest four-line line ~257px, so switch on the column's own width */
  .dek-col {
    container-type: inline-size;
  }
  .dek-3 {
    display: none;
  }
  @container (min-width: 336px) {
    .dek-3 {
      display: inline;
    }
    .dek-4 {
      display: none;
    }
  }

  /* ============================================================
     KEYFRAMES
     ============================================================ */

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6%);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes drift {
    from {
      scale: 1;
    }
    to {
      scale: 1.08;
    }
  }

  @keyframes fade-up {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  /* reduced motion: no rise, drift or fade, and tiles swap instantly
     (the script also skips the swaps entirely) */
  @media (prefers-reduced-motion: reduce) {
    .tile,
    .drift,
    .title {
      animation: none;
    }
    .shoe {
      transition: none;
    }
  }
</style>
