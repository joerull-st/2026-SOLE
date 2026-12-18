<!--
@component
### ArticleBody component
Everything below the hero: the intro text and athlete index as one band, then
one full-width band per athlete with their Vignette. No props; the copy is set
here and the athlete data comes from src/data/athletes.js.
-->

<script>
  import Grid from "./components/Grid/Grid.svelte";
  import GridRow from "./components/Grid/_GridRow.svelte";
  import Paragraph from "./components/ArticleBody/_Paragraph.svelte";
  import Dropcap from "./components/ArticleBody/_Dropcap.svelte";
  import Vignette from "./components/Vignette/Vignette.svelte";
  import AthleteIndex from "./components/Vignette/AthleteIndex.svelte";
  import { athletes } from "./data/athletes.js";

  // height of the sticky site header, so each module's rule can pin just
  // under it (0 if there's no header on the page)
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
</script>

<!-- intro (article text + athlete index) as one band, with a black rule
     that sticks under the site header until the first module takes over,
     like the rules on the athlete bands below -->
<section>
<div
  class="sticky z-10 h-1 bg-black"
  style="top: {headerHeight}px"
></div>
<div class="h-16 md:h-24" aria-hidden="true"></div>

<!-- article text between the hero byline and the athlete index -->
<Grid additionalClasses={"gap-y-5 pb-16 md:pb-24"}>
  <GridRow variant={"inline"} additionalClasses={"gap-y-5"}>
    <Paragraph>
      <Dropcap dropCapLines={4} dropCapFontFamily="publico-headline-condensed-black">S</Dropcap>ome are marked with inscriptions and
      initials. Others carry symbols or colors tied to faith, family and the
      people who matter most. For six Minnesota high school athletes, the shoes
      they wore in competition became more than part of a uniform. They became
      reminders of hard work, dedication, dreams and the moments that shaped
      their high school journeys.</Paragraph
    >

    <Paragraph
      >Earlier this year, Strib Varsity, the high school sports hub of The
      Minnesota Star Tribune, asked readers to tell us about high school
      athletes with a special connection to a pair of shoes, cleats or other
      footwear used in their sport. From those submissions, we selected six
      athletes from around Minnesota to share the stories behind what they wore
      and why they have a special place in their memories.</Paragraph
    >

    <Paragraph
      >Whether a freshman or senior, from Willmar High to Proctor High, their
      shoes tell the stories of people they love, goals they chased and the
      challenges they worked through, from injuries to moments when their
      confidence was shaky. Together, their stories show how something worn on
      the feet can represent a journey.</Paragraph
    >
  </GridRow>
</Grid>

<!-- athlete index -->
<section class="pb-16 md:pb-24">
  <Grid>
    <GridRow>
      <AthleteIndex {athletes} />
    </GridRow>
  </Grid>
</section>
</section>

{#each athletes as athlete, i}
  <!-- full-width band per athlete, faintly tinted with the color of their
       portrait backdrop. Each band's top rule takes its own color and sticks
       under the site header while the band is on screen (the last band also
       closes with a rule) -->
  <section
    id="athlete-{i + 1}"
    class="scroll-mt-12 {i === athletes.length - 1 ? 'border-b-4' : ''} border-[color-mix(in_srgb,var(--accent)_85%,white)] bg-[color-mix(in_srgb,var(--accent)_15%,white)]"
    style="--accent: {athlete.accent}"
  >
    <div
      class="sticky z-10 h-1 bg-[color-mix(in_srgb,var(--accent)_85%,white)]"
      style="top: {headerHeight}px"
    ></div>
    <div class="h-12 md:h-16 lg:h-36" aria-hidden="true"></div>
    <!-- modules run wider than the 1080px article column on big screens so
         the diptych can grow -->
    <div class="mx-auto w-full max-w-[1400px] px-4 md:px-6 lg:px-10">
      <Vignette
        {athlete}
        index={i}
        mirrored={i % 2 === 1}
      />
    </div>
    <!-- bottom spacing as a spacer, not padding, so the sticky rule stays
         pinned all the way to the band's bottom edge -->
    <div class="h-12 md:h-16 lg:h-36" aria-hidden="true"></div>
  </section>
{/each}
