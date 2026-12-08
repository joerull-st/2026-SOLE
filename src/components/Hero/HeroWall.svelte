<!--
@component
### HeroWall component
Full-bleed opening for the Sole of an Athlete package: a wall of the six studio
portraits in tall columns (3 × 2 on phones). Each portrait slowly drifts in
scale, and a wave passes across the wall that dissolves each athlete into a
photo of their shoes and back, echoing the diptychs below. The section label
and headline sit over a dark scrim at the bottom.

The wall fills the viewport below the sticky site header exactly. Each shoe is
centered in its column from `heroShoeFocus` (the shoe's center within its
photo); on wider screens it's also lifted clear of the headline.

Pure CSS animation, so it runs from the prerendered markup with no JS, and
readers who prefer reduced motion get the still portrait wall.

#### Properties
- athletes: Athlete[] (see src/data/athletes.js)
- sectionLabel, headline: string
- layout: "centered" | "overlay" — "centered" puts only the label and
  headline, centered, at the bottom of the wall; "overlay" puts label,
  headline, dek, byline and date on the wall: stacked at the bottom left on
  narrower screens, two columns from 875px (three-line headline up to
  1299px, two lines from 1300px)
- dek, authorName, authorBioUrl, timestamp: string (used by "overlay")
- dekBreaks: { three: string[]; four: string[] } — optional hand-set line
  breaks for the dek; the column shows the three-line set when it's wide
  enough and the four-line set otherwise (it never gets narrower than that)
-->

<script>
  import { trimStyle } from "../../data/athletes.js";
  /** @type {{ athletes: import("../../data/athletes.js").Athlete[]; sectionLabel?: string; headline?: string; layout?: "centered" | "overlay"; dek?: string; authorName?: string; authorBioUrl?: string; timestamp?: string; dekBreaks?: { three: string[]; four: string[] }; headlineBreaks?: { two: string[]; three: string[] } }} */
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

  // seconds between neighboring columns as the shoe wave crosses the wall
  const STAGGER = 2;

  // fill the viewport under the sticky site header (0 if there isn't one)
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

  // hand-set headline lines: two lines everywhere except 875–1299px, where
  // the two-column title sets it on three
  const headlineSets = $derived([
    ["hed-2", headlineBreaks?.two ?? headline.split(/(?<=\bathletes)\s+/)],
    ["hed-3", headlineBreaks?.three ?? [headline]],
  ]);

  /** "x% y%" → [x, y] as fractions @param {string | undefined} pos */
  const frac = (pos) =>
    (pos ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);

  /**
   * Per-tile CSS vars for framing the shoe: its center within the photo as
   * fractions (a separate set for the six-column wall), plus the gray-band trim
   * @param {import("../../data/athletes.js").Athlete} athlete
   */
  const shoeVars = (athlete) => {
    const [x, y] = frac(athlete.heroShoeFocus);
    const [wx, wy] = frac(athlete.heroShoeFocusWide ?? athlete.heroShoeFocus);
    return `--fx-s: ${x}; --fy-s: ${y}; --fx-w: ${wx}; --fy-w: ${wy}; --trim: ${athlete.shoeTrim ?? 0}`;
  };
</script>

<header
  class="relative flex w-full flex-col overflow-hidden bg-black"
  style="height: calc(100svh - {headerHeight}px)"
>
  <!-- portrait wall: fills whatever height the title block leaves (all of
       it from 1250px up, where the title sits over the wall) -->
  <div class="relative min-h-0 flex-1">
  <ul
    class="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-[3px] min-[875px]:grid-cols-6 min-[875px]:grid-rows-1"
    aria-hidden="true"
  >
    {#each athletes as athlete, i}
      <li
        class="tile relative overflow-hidden"
        style="--i: {i}; --delay: {i * STAGGER}s; --accent: {athlete.accent}; {shoeVars(athlete)}"
      >
        <!-- anchored near the top: when a tile is wider than the photo (the
             3 × 2 grid on tablets) the crop comes off the bottom, keeping
             every head in frame -->
        <img
          src={athlete.portrait}
          alt=""
          style="object-position: 50% 15%; {trimStyle(athlete.portraitTrim)}"
          class="drift absolute inset-0 h-full w-full object-cover"
        />
        <img
          src={athlete.shoe}
          alt=""
          class="shoe"
        />
        <!-- each column picks up a thin wash of its athlete's color -->
        <div
          class="absolute inset-0 bg-(--accent) opacity-15 mix-blend-multiply"
        ></div>
      </li>
    {/each}
  </ul>

  <!-- legibility scrim -->
  <div
    class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/55 to-transparent {layout ===
    'overlay'
      ? 'h-[20%] min-[1250px]:h-[70%] min-[1300px]:h-[80%]'
      : 'h-[70%]'}"
  ></div>
  </div>
  {#if layout === "overlay"}
    <!-- Bustle-style title block, the same type at every width. Below
         875px: stacked under the wall on black. 875–1249px: two columns,
         still under the wall on black (so the photo columns stay less
         tall and narrow). 1250px+: two columns over the bottom of the wall.
         Three-line headline up to 1299px. Wide screens (1300px+): label and headline on the
         left, dek with byline/date on the right, bottom-aligned -->
    <div
      class="title relative flex flex-col items-start gap-y-1.5 bg-black px-4 pt-[17px] pb-6 text-left min-[1250px]:absolute min-[1250px]:inset-x-0 min-[1250px]:bottom-0 min-[875px]:grid min-[875px]:grid-cols-[minmax(0,1fr)_var(--dek-col)] min-[875px]:items-end min-[875px]:gap-x-10 min-[875px]:gap-y-0 min-[1250px]:bg-transparent min-[875px]:px-10 min-[875px]:pt-6 min-[875px]:pb-10 min-[1250px]:pt-0 min-[1300px]:gap-x-16 min-[1300px]:px-16 min-[1300px]:pb-12"
    >
      <!-- label and headline travel together, so the label stays tight to
           the headline however tall the dek column gets -->
      <div class="flex flex-col gap-y-1.5 min-[875px]:col-start-1 min-[875px]:row-start-1 min-[875px]:gap-y-2">
      {#if sectionLabel}
        <span class="font-utility-label-bold-caps-02 text-white/80 uppercase"
          >{sectionLabel}</span
        >
      {/if}
      <h1
        class="font-editorial-news-heading-01 font-publico-headline-condensed-black! text-(length:--hed-size)! leading-[1.02]! text-white!"
      >
        {#each headlineSets as [cls, lines]}<span class={cls}
            >{#each lines as line, l}{#if l > 0}{" "}<br />{/if}<span
                class="whitespace-nowrap">{line}</span
              >{/each}</span
          >{/each}
      </h1>
      </div>
      <div
        class="dek-col mt-3 flex w-full max-w-[560px] flex-col min-[875px]:col-start-2 min-[875px]:row-start-1 min-[875px]:mt-0 min-[875px]:max-w-none"
      >
        {#if dek}
          <p
            class="font-utility-body-reg-03 text-[1.0625rem]! leading-[1.3]! text-pretty text-white/85 min-[875px]:max-[1300px]:text-[1rem]!"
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
        {#if authorName}
          <p class="font-utility-label-reg-02 mt-4 text-[0.8125rem]! text-white/70">
            By {#if authorBioUrl}<a
                href={authorBioUrl}
                target="_blank"
                rel="noreferrer"
                class="font-utility-label-bold-02 text-[0.8125rem]! text-white no-underline hover:text-white/75">{authorName}</a
              >{:else}<span class="font-utility-label-bold-02 text-[0.8125rem]! text-white"
                >{authorName}</span
              >{/if}
            <span class="whitespace-nowrap">The Minnesota Star Tribune</span>
          </p>
        {/if}
        {#if timestamp}
          <span
            class="font-utility-label-reg-caps-02 mt-1 text-[0.75rem]! tracking-[1.5px]! text-white/60"
            >{timestamp}</span
          >
        {/if}
      </div>
    </div>
  {:else}
  <!-- title block -->
  <div
    class="title absolute inset-x-0 bottom-0 mx-auto flex max-w-[1080px] flex-col items-center gap-y-1.5 px-4 pb-6 text-center md:gap-y-2 md:px-6 md:pb-10"
  >
    {#if sectionLabel}
      <span class="font-utility-label-bold-caps-02 text-white/80 uppercase"
        >{sectionLabel}</span
      >
    {/if}
    <h1
      class="font-editorial-news-heading-01 font-publico-headline-condensed-black! text-white! lg:text-[4.5rem]! lg:leading-[1.02]!"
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

  /* the shoe wave: each column holds its portrait, dissolves to the shoes,
     then back, one column after the next */
  .shoe {
    opacity: 0;
    animation: shoe 12s ease-in-out infinite;
    animation-delay: calc(var(--delay) + 2.5s);
  }

  /* Shoe framing. Each tile is a size container, so cqw/cqh are the tile's
     own width and height. The photo is sized to the tile at 2:3 and placed
     so the shoe's center (--fx/--fy, fractions of the photo) lands on the
     tile's center, clamped so the photo never pulls away from an edge. Any
     gray band at the bottom of the source (--trim) is kept out of frame. */
  .tile {
    container-type: size;
  }
  .shoe {
    --fx: var(--fx-s);
    --fy: var(--fy-s);
    /* tile narrower than the photo (the usual case): full height, plus the
       trim so the band falls below the tile, and slid sideways */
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
  /* tile wider than the photo (e.g. the 3 × 2 grid on tablets): full width
     and slid vertically instead */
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

  .title {
    animation: fade-up 1s ease-out 0.5s both;
  }

  /* wide two-column title: sizes scale with the viewport so the headline
     always sets on two balanced lines (it runs ~27em, so ~13.6em a line) */
  /* headline size: as large as fits its longer line (~13.3em) across the
     text width — viewport minus side padding — so it always sets on exactly
     two lines */
  .title {
    --hed-size: calc((100vw - 32px) / 13.6);
  }
  .hed-3 {
    display: none;
  }

  /* tablets and small laptops (875–1299px): two columns, headline on three
     lines held at a fixed 47px. Its longest line
     is ~10.16em = 478px, so the gap and side margins give way instead. The dek drops to 16px so its four-line
     set (~242px) fits a 244px column */
  @media (min-width: 875px) and (max-width: 1299px) {
    .title {
      --hed-size: 47px;
      --dek-col: 244px;
      /* spare width beyond the tightest fit (headline 478 + dek 244 + 20px
         gap + 10px margins = 762px) is split half to the gap between the
         columns, half to the side margins, until the gap reaches 64px
         (~850px) and the margins 40px (~880px); cqw = the hero's width */
      column-gap: clamp(20px, calc(20px + (100cqw - 762px) / 2), 64px);
      padding-inline: clamp(10px, calc(10px + (100cqw - 762px) / 4), 40px);
    }
    .hed-2 {
      display: none;
    }
    .hed-3 {
      display: inline;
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

  @media (min-width: 1300px) {
    .title {
      /* never narrower than the four-line dek, so it can't go to five */
      --dek-col: max(22vw, 260px);
      /* headline column = viewport - side padding (128) - gap (64) - dek
         column, set a little looser than it would need to fit */
      --hed-size: min(
        5rem,
        calc((100vw - 192px - var(--dek-col)) / 14.8)
      );
    }

  }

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

  @keyframes shoe {
    0%,
    100% {
      opacity: 0;
    }
    12%,
    30% {
      opacity: 1;
    }
    42% {
      opacity: 0;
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

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .drift,
    .shoe,
    .title {
      animation: none;
    }
  }
</style>
