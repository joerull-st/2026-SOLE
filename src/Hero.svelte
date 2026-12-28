<!--
@component
### Hero component
The package opening: HeroWall (the animated portrait wall) with the title,
dek, byline and date. HERO_LAYOUT picks where the dek block goes: "overlay"
puts everything on the wall; "centered" keeps only the title there and sets
the dek block below it.

#### Optional properties
- sectionLabel, headline, timestamp, dek, authorName, authorBioUrl,
  photographerName: string
-->

<script>
  import Grid from "./components/Grid/Grid.svelte";
  import GridRow from "./components/Grid/_GridRow.svelte";
  import HeroWall from "./components/Hero/HeroWall.svelte";
  import { storyAthletes } from "./data/athletes.js";

  /**
   * @type {{
   *   sectionLabel?: string;
   *   headline?: string;
   *   timestamp?: string;
   *   dek?: string;
   *   authorName?: string;
   *   authorBioUrl?: string;
   *   photographerName?: string;
   * }}
   */
  let {
    sectionLabel = "Strib Varsity",
    headline = "Stories from the sole",
    timestamp = "December 29, 2026",
    dek = "Six Minnesota high school athletes share how their favorite pair of shoes came to represent the people they love and the dreams they chase.",
    authorName = "Alicia Tipcke",
    authorBioUrl = "https://www.startribune.com/author/alicia-tipcke/601452754",
    photographerName = "Jeff Wheeler",
  } = $props();

  // Hero title treatment:
  //   "overlay"  = everything on the wall (stacked on narrow screens,
  //                two columns on wide ones) — the one in use
  //   "centered" = title centered on the wall, dek block below it
  const HERO_LAYOUT = /** @type {"centered" | "overlay"} */ ("overlay");

  // Headline treatment:
  //   "lockup"  = "Stories" set big over "from the sole", both lines the
  //               same width
  //   "oneline" = "Stories from the sole" on one line, at one size
  const HEADLINE_STYLE = /** @type {"lockup" | "oneline"} */ ("oneline");
</script>

<!-- with the overlay layout nothing sits under the wall, so no bottom
     padding: the intro's sticky black rule butts right against the hero -->
<div class="bg-white {HERO_LAYOUT === 'centered' ? 'pb-12 md:pb-16' : ''}">
  <!-- ============================================================
       THE WALL: portraits/shoes with the title over it.
       Line breaks for the headline and dek are hand-set here.
       ============================================================ -->
  <HeroWall
    athletes={storyAthletes}
    {sectionLabel}
    {headline}
    layout={HERO_LAYOUT}
    headlineStyle={HEADLINE_STYLE}
    {dek}
    {authorName}
    {authorBioUrl}
    {photographerName}
    {timestamp}
    headlineBreaks={{
      // `wide` is the "oneline" headline, `narrow` the "lockup" (its
      // first line set bigger; see .hed-lead in HeroWall), `phone` the
      // "oneline" headline on phones (both lines the same size)
      wide: ["Stories from the sole"],
      narrow: ["Stories", "from the sole"],
      phone: ["Stories from", "the sole"],
    }}
    dekBreaks={{
      wide: [
        "Six Minnesota high school athletes",
        "share how their favorite pair of shoes",
        "came to represent the people they",
        "love and the dreams they chase.",
      ],
      narrow: [
        "Six Minnesota high school",
        "athletes share how their",
        "favorite pair of shoes came to",
        "represent the people they love",
        "and the dreams they chase.",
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

          <!-- credits: "By Alicia Tipcke, photos by Jeff Wheeler" /
               "The Minnesota Star Tribune" (only the author is linked) -->
          <p class="font-utility-label-reg-02 mt-6 text-text-secondary">
            <span class="whitespace-nowrap">
              {#if authorName}
                By <span class="font-utility-label-bold-02 text-text-primary"
                  >{#if authorBioUrl}<a
                      href={authorBioUrl}
                      target="_blank"
                      rel="noreferrer"
                      class="no-underline hover:text-text-secondary"
                      >{authorName}</a
                    >{:else}{authorName}{/if}</span
                >{#if photographerName},{/if}
              {/if}
              {#if photographerName}
                {authorName ? "photos" : "Photos"} by <span
                  class="font-utility-label-bold-02 text-text-primary"
                  >{photographerName}</span
                >
              {/if}
            </span>
            <br />The Minnesota Star Tribune
          </p>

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
