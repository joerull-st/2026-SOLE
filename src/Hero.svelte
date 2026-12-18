<!--
@component
### Hero component
The package opening: HeroWall (the animated portrait wall) with the title,
dek, byline and date. HERO_LAYOUT picks where the dek block goes: "overlay"
puts everything on the wall; "centered" keeps only the title there and sets
the dek block below it.

#### Optional properties
- sectionLabel, headline, timestamp, dek, authorName, authorBioUrl: string
-->

<script>
  import Grid from "./components/Grid/Grid.svelte";
  import GridRow from "./components/Grid/_GridRow.svelte";
  import HeroWall from "./components/Hero/HeroWall.svelte";
  import { athletes } from "./data/athletes.js";

  /**
   * @type {{
   *   sectionLabel?: string;
   *   headline?: string;
   *   timestamp?: string;
   *   dek?: string;
   *   authorName?: string;
   *   authorBioUrl?: string;
   * }}
   */
  let {
    sectionLabel = "Strib Varsity",
    headline = "Six Minnesota high school athletes tell the stories behind their shoes",
    timestamp = "December 29, 2026",
    dek = "Strib Varsity asked high school athletes to share the meaningful connection they have with their favorite pair of shoes.",
    authorName = "Alicia Tipcke",
    authorBioUrl = "https://www.startribune.com/author/alicia-tipcke/601452754",
  } = $props();

  // Hero title treatment:
  //   "overlay"  = everything on the wall (stacked on narrow screens,
  //                two columns on wide ones) — the one in use
  //   "centered" = title centered on the wall, dek block below it
  const HERO_LAYOUT = /** @type {"centered" | "overlay"} */ ("overlay");
</script>

<!-- with the overlay layout nothing sits under the wall, so no bottom
     padding: the intro's sticky black rule butts right against the hero -->
<div class="bg-white {HERO_LAYOUT === 'centered' ? 'pb-12 md:pb-16' : ''}">
  <!-- ============================================================
       THE WALL: portraits/shoes with the title over it.
       Line breaks for the headline and dek are hand-set here.
       ============================================================ -->
  <HeroWall
    {athletes}
    {sectionLabel}
    {headline}
    layout={HERO_LAYOUT}
    {dek}
    {authorName}
    {authorBioUrl}
    {timestamp}
    headlineBreaks={{
      two: [
        "Six Minnesota high school athletes",
        "tell the stories behind their shoes",
      ],
      three: [
        "Six Minnesota high school",
        "athletes tell the stories",
        "behind their shoes",
      ],
    }}
    dekBreaks={{
      three: [
        "Strib Varsity asked high school athletes to",
        "share the meaningful connection they",
        "have with their favorite pair of shoes.",
      ],
      four: [
        "Strib Varsity asked high school",
        "athletes to share the meaningful",
        "connection they have with their",
        "favorite pair of shoes.",
      ],
    }}
  />

  <!-- ============================================================
       DEK BLOCK BELOW THE WALL — "centered" layout only.
       (The overlay layout puts all of this on the wall instead.)
       Sits on the same column as the article text.
       ============================================================ -->
  <Grid
    additionalClasses="
      gap-y-8 md:gap-y-10
      {HERO_LAYOUT === 'centered' ? 'pt-14 md:pt-20' : ''}
    "
  >
    {#if HERO_LAYOUT === "centered"}
      <GridRow variant="inline">
        <div class="flex flex-col">
          <!-- dek -->
          <h2
            class="
              font-publico-headline-roman text-[1.5rem] leading-[1.2]
              text-text-primary
              md:text-[1.75rem]
            "
          >
            {dek}
          </h2>

          <!-- byline (only the name is linked, no underline) -->
          <div
            class="
              mt-6 flex flex-col gap-x-1 gap-y-0.5
              md:flex-row md:items-center
            "
          >
            {#if authorName}
              <p class="font-utility-label-bold-02 text-text-primary">
                By {#if authorBioUrl}<a
                    href={authorBioUrl}
                    target="_blank"
                    rel="noreferrer"
                    class="no-underline hover:text-text-secondary"
                    >{authorName}</a
                  >{:else}{authorName}{/if}
              </p>
            {/if}
            <span class="font-utility-label-reg-02 text-text-secondary">
              The Minnesota Star Tribune
            </span>
          </div>

          <!-- date -->
          {#if timestamp}
            <span
              class="
                font-utility-label-reg-caps-02 mt-1.5
                text-[0.75rem]! tracking-[1.5px]! text-text-tertiary
              "
              >{timestamp}</span
            >
          {/if}
        </div>
      </GridRow>
    {/if}
  </Grid>
</div>
