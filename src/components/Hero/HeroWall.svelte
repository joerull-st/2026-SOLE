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
  1300px+      wide
The headline is a two-line lockup at every width: "Stories" set big
over "from the sole", both lines the same width.

#### Properties
- athletes: Athlete[] (see src/data/athletes.js)
- sectionLabel, headline: string
- layout: "centered" | "overlay"
    "centered": only the label and headline, centered at the bottom of
    the wall
    "overlay": label, headline, dek, byline and date on the wall
- dek, authorName, authorBioUrl, photographerName, timestamp: string
  (used by "overlay")
- headlineStyle: "lockup" | "oneline" — which headline treatment to show
    "lockup": `narrow` lines, the first set bigger so both lines are the
    same width
    "oneline": `wide` lines, one line at one size; on phones the `phone`
    lines, at one size (falls back to `narrow`)
- headlineBreaks: { wide: string[]; narrow: string[]; phone?: string[] } —
  hand-set headline lines for the treatments
- dekBreaks: { wide: string[]; narrow: string[] } — hand-set dek lines; the
  column shows the `wide` set (fewer, longer lines) when it's wide enough,
  else `narrow`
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
   *   photographerName?: string;
   *   timestamp?: string;
   *   dekBreaks?: { wide: string[]; narrow: string[] };
   *   headlineBreaks?: { wide: string[]; narrow: string[]; phone?: string[] };
   *   headlineStyle?: "lockup" | "oneline";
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
    photographerName = "",
    timestamp = "",
    dekBreaks = undefined,
    headlineBreaks = undefined,
    headlineStyle = "lockup",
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
  // Both sets are rendered; CSS shows the one headlineStyle picks:
  // "lockup" shows the two-line .hed-narrow set (its first line gets
  // .hed-lead, set bigger); "oneline" shows the one-line .hed-wide set
  // from 875px, and the .hed-phone set (every line the same size) on phones.
  // ------------------------------------------------------------

  const headlineSets = $derived(/** @type {[string, string[]][]} */ ([
    ["hed-wide", headlineBreaks?.wide ?? [headline]],
    ["hed-narrow", headlineBreaks?.narrow ?? [headline]],
    ["hed-phone", headlineBreaks?.phone ?? headlineBreaks?.narrow ?? [headline]],
  ]));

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
         Left column: label + headline, at the left page margin. Right
         column: dek, byline, date, at the right page margin, with the
         date's baseline on the headline's last baseline.
         ============================================================ -->
    <div
      class="
        title {headlineStyle === 'oneline' ? 'hed-oneline' : ''}
        relative flex flex-col items-start gap-y-1.5 bg-black px-4 pt-[17px] pb-6 text-left

        min-[875px]:grid min-[875px]:grid-cols-[minmax(0,1fr)_var(--dek-col)]
        min-[875px]:items-start
        min-[875px]:gap-x-16 min-[875px]:gap-y-2
        min-[875px]:pt-6 min-[875px]:pb-10

        min-[1250px]:absolute min-[1250px]:inset-x-0 min-[1250px]:bottom-0
        min-[1250px]:bg-transparent min-[1250px]:pt-0 min-[1250px]:pb-6
      "
    >
      <!-- LEFT: label and headline. Stacked on phones; from 875px this
           wrapper steps aside (`contents`) so the label and headline become
           their own grid rows, letting the dek start level with the
           headline rather than the label:
             row 1  label
             row 2  headline | dek -->
      <div class="flex flex-col gap-y-1.5 min-[875px]:contents">
        {#if sectionLabel}
          <!-- "Strib Varsity": 12px with extra letter-spacing on phones,
               14px from 875px -->
          <span
            class="
              hed-label font-utility-label-bold-caps-02 font-graphik-medium!
              text-[0.75rem]! tracking-[0.12em]! text-white/80 uppercase
              min-[875px]:col-start-1 min-[875px]:row-start-1
              min-[875px]:text-[0.875rem]!
            "
            >{sectionLabel}</span
          >
        {/if}

        <!-- headline: size comes from --hed-size in the styles below -->
        <h1
          class="
            font-editorial-news-heading-01 font-publico-headline-condensed-black!
            text-(length:--hed-size)! leading-[0.88]! text-white!
            min-[875px]:col-start-1 min-[875px]:row-start-2
          "
        >
          {#each headlineSets as [cls, lines]}<span class={cls}
              >{#each lines as line, l}{#if l > 0}{" "}<br />{/if}<span
                  class="whitespace-nowrap {cls === 'hed-narrow' && l === 0 ? 'hed-lead' : ''}">{line}</span
                >{/each}</span
            >{/each}
        </h1>
      </div>

      <!-- RIGHT: dek, byline, date -->
      <div
        class="
          dek-col mt-3 flex w-full max-w-[560px] flex-col
          min-[875px]:col-start-2 min-[875px]:row-start-2
          min-[875px]:mt-0 min-[875px]:max-w-none
        "
      >
        {#if dek}
          <p
            class="
              font-utility-body-reg-03 text-[1.0625rem]! leading-[1.3]!
              text-pretty text-white/85
            "
          >
            {#if dekBreaks}
              <!-- hand-set breaks: the longer-lined set when the column
                   fits it, otherwise the shorter (see .dek-wide /
                   .dek-narrow below) -->
              {#each [["dek-wide", dekBreaks.wide], ["dek-narrow", dekBreaks.narrow]] as [cls, lines]}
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

        <!-- ============================================================
             CREDITS, at every width:
               "By Alicia Tipcke, photos by Jeff Wheeler"
               "The Minnesota Star Tribune"
             Only the author's name is linked.
             ============================================================ -->
        {#snippet author()}
          {#if authorBioUrl}<a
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
        {/snippet}
        {#snippet photographer()}
          <span class="font-utility-label-bold-02 text-[0.8125rem]! text-white"
            >{photographerName}</span
          >
        {/snippet}

        <!-- more space above the credits on phones (24px), 16px side by side -->
        <p
          class="
            font-utility-label-reg-02 mt-6 text-[0.8125rem]! text-white/70
            min-[875px]:mt-4
          "
        >
          <span class="whitespace-nowrap">
            {#if authorName}
              By {@render author()}{#if photographerName},{/if}
            {/if}
            {#if photographerName}
              {authorName ? "photos" : "Photos"} by {@render photographer()}
            {/if}
          </span>
          <br />The Minnesota Star Tribune
        </p>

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

  /* Sizes below are worked out from the headline's measured widths in
     this font: "Stories from" (the longer narrow line) ~4.85em, "Stories
     from the sole" on one line ~8.03em. Each divides the space available
     by a little more than that, so the line fills it with a hair to spare. */

  /* HEADLINE LOCKUP, at every width:
       Stories          <- .hed-lead, set 1.894× bigger
       from the sole
     In this font "from the sole" is ~5.146em wide and "Stories" ~2.717em,
     so scaling "Stories" by 5.146 / 2.717 = 1.894 makes both lines the
     same width. --hed-size is the size of the second line; the lockup is
     sized so its width fills the space (divided by 5.25 for a hair to
     spare), up to 84px, which keeps it about as tall as the dek block.
     (.hed-wide, the one-line set, shows only with .hed-oneline; see the
     ONE-LINE HEADLINE section further down.) */
  .hed-wide,
  .hed-phone {
    display: none;
  }
  .hed-lead {
    font-size: calc(var(--hed-size) * 1.894);
  }
  .title {
    --hed-size: min(calc((100vw - 32px) / 5.25), 5.25rem);
  }

  /* TABLETS (875–1029px), title on black under the photos: snapped to the photo columns like desktop, but split three
     and three, since two photos are too narrow for the dek here. The
     dek column spans photos four to six, (100vw - 15px) / 2 + 6px, less
     --inset each side. The headline fills photos one to three, between
     the left inset and the dek's inset, and sizes to fit: "from the
     sole" is 5.146em wide (5.2 leaves a hair of room), up to its 84px cap */
  @media (min-width: 875px) and (max-width: 1029px) {
    .title {
      --inset: 40px;
      --dek-col: calc((100vw - 15px) / 2 + 6px - 2 * var(--inset));
      --hed-size: min(
        calc(((100vw - 15px) / 2 + 9px - 2 * var(--inset)) / 5.2),
        5.25rem
      );
      padding-inline: var(--inset);
    }
  }

  /* LAPTOPS AND DESKTOP (1030px+; the title moves over the photos at
     1250): both blocks snap to the photo columns, split four and two
     (from 1030 the two-photo dek column is wide enough for its narrow
     set). The same inset, --inset, sits left of the headline
     and right of the dek. The dek column spans the last two photos,
     (100vw - 15px) / 3 + 3px with their 3px gaps, less that inset on
     each side, so it starts --inset in from the edge of photo five */
  @media (min-width: 1030px) {
    .title {
      --inset: clamp(40px, 3vw, 64px);
      --dek-col: calc((100vw - 15px) / 3 + 3px - 2 * var(--inset));
      padding-inline: var(--inset);
    }
  }

  /* side by side (875px+), the dek column sits at the bottom of the
     headline's row, lifted so the date's baseline lands on the baseline
     of "from the sole". That baseline sits (line height 0.88 - ascent
     0.91 + descent 0.22) / 2 = 0.095em above the bottom of the headline
     box, and the date's baseline 2.9px above the bottom of its own box.
     Change the headline's line height and this needs re-measuring */
  @media (min-width: 875px) {
    .dek-col {
      align-self: end;
      margin-bottom: calc(var(--hed-size) * 0.095 - 2.9px);
    }
  }

  /* ============================================================
     ONE-LINE HEADLINE (headlineStyle "oneline")
     "Stories from the sole" on one line, ~8.03em wide in this font
     (divided by 8.15 for a hair to spare), up to 96px (120px from
     1250px) so it doesn't run too wide on big screens.
       phones: two lines at one size, "Stories from / the sole" (the
       .hed-phone set), sized so "Stories from" (~4.85em) fills the width
       875–1249px: runs across the title, dek block underneath
       1250px+: headline at the left, dek column at the right, the
       headline filling the space between
     ============================================================ */
  @media (max-width: 874px) {
    .title.hed-oneline {
      --hed-size: min(calc((100vw - 32px) / 4.95), 6rem);
    }
    .hed-oneline .hed-narrow {
      display: none;
    }
    .hed-oneline .hed-phone {
      display: inline;
    }
  }
  @media (min-width: 875px) {
    .hed-oneline .hed-wide {
      display: inline;
    }
    .hed-oneline .hed-narrow {
      display: none;
    }
  }

  @media (min-width: 875px) and (max-width: 1249px) {
    .title.hed-oneline {
      --hed-size: min(calc((100vw - 2 * var(--inset)) / 8.15), 6rem);
      grid-template-columns: minmax(0, 1fr);
    }
    .hed-oneline .dek-col {
      grid-column: 1;
      grid-row: 3;
      align-self: start;
      width: min(100%, 30rem);
      margin-top: 12px;
      margin-bottom: 0;
    }
  }

  /* 1250px+: not snapped to the photo columns like the lockup. The dek
     column is 22vw at the right inset, never under 320px so the summary
     always gets its four-line set (longest line ~294px). The headline
     fills what's left beside it, less a 64px gap so it never crowds the
     summary (divided by 8.1, a hair over its 8.03em), up to 128px: as big as it fits, so the space
     between the eyebrow and the headline stays small. The cap keeps
     eyebrow (30px) + 8px + headline line (0.88em) inside the four-line
     summary block (154px), so the eyebrow stays level with its top.
     The dek block is taller than one line of headline, so it
     spans both rows (label, headline) and the label and headline sink
     to the bottom of the first row's extra space, keeping the date's
     baseline on the headline's (same 0.095em math as the lockup) */
  @media (min-width: 1250px) {
    .title.hed-oneline {
      --dek-col: max(22vw, 320px);
      --hed-size: min(
        calc((100vw - 2 * var(--inset) - var(--dek-col) - 4rem) / 8.1),
        8rem
      );
      grid-template-rows: 1fr auto;
    }
    .hed-oneline .dek-col {
      grid-row: 1 / span 2;
    }
    .hed-oneline h1 {
      align-self: end;
    }
    /* the eyebrow sits at the top, its letters level with the top of the
       summary's first line; the space above the headline takes up the rest */
    .hed-oneline .hed-label {
      align-self: start;
      margin-top: 1.8px; /* 14px caps vs the dek's 17px text, measured */
    }
  }

  /* dek line sets: the longest `wide` line is ~294px at 17px and the
     longest `narrow` line ~244px, so switch on the column's own width */
  .dek-col {
    container-type: inline-size;
  }
  .dek-wide {
    display: none;
  }

  @container (min-width: 297px) {
    .dek-wide {
      display: inline;
    }
    .dek-narrow {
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
