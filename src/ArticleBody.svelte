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
  import { storyAthletes } from "./data/athletes.js";

  // Height of the sticky site header, so each colored rule can pin just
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

  // The intro's black rule only shows once it has pinned under the header.
  // On Arc the share buttons sit between the hero and this embed, so at rest
  // the rule would float below them; the hero's own black edge reads as the
  // line there instead. Hidden with opacity so the layout doesn't shift.
  /** @type {HTMLDivElement | undefined} */
  let introRule = $state();
  let introRulePinned = $state(false);
  $effect(() => {
    if (!introRule) return;
    const rule = introRule;
    let frame = 0;
    const check = () => {
      frame = 0;
      introRulePinned = rule.getBoundingClientRect().top <= headerHeight + 1;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  });
</script>

<!-- ============================================================
     INTRO BAND: article text + athlete index
     A black rule sticks under the site header until the first
     athlete band's rule takes over.
     ============================================================ -->
<section>
  <!-- sticky black rule (shown only while pinned; see script) -->
  <div
    bind:this={introRule}
    class="sticky z-10 h-1 bg-black {introRulePinned ? '' : 'opacity-0'}"
    style="top: {headerHeight}px"
  ></div>

  <!-- space above the intro text. Tighter than the space below it because on
       Arc the share buttons (plus ~16px gaps) already sit above this embed -->
  <div class="h-8" aria-hidden="true"></div>

  <!-- intro text -->
  <Grid additionalClasses="gap-y-5 pb-16 md:pb-24">
    <GridRow variant="inline" additionalClasses="gap-y-5">
      <Paragraph>
        <Dropcap
          dropCapLines={4}
          dropCapFontFamily="publico-headline-condensed-black">S</Dropcap
        >ome are marked with inscriptions and initials. Others carry symbols
        or colors tied to faith, family and the people who matter most. For six
        Minnesota high school athletes, the shoes they wore in competition
        became more than part of a uniform. They became reminders of hard work,
        dedication, dreams and the moments that shaped their high school
        journeys.
      </Paragraph>

      <Paragraph>
        Earlier this year, Strib Varsity, the high school sports hub of The
        Minnesota Star Tribune, asked readers to tell us about high school
        athletes with a special connection to a pair of shoes, cleats or other
        footwear used in their sport. From those submissions, we selected six
        athletes from around Minnesota to share the stories behind what they
        wore and why they have a special place in their memories.
      </Paragraph>

      <Paragraph>
        Whether a freshman or senior, from Willmar High to Proctor High, their
        shoes tell the stories of people they love, goals they chased and the
        challenges they worked through, from injuries to moments when their
        confidence was shaky. Together, their stories show how something worn
        on the feet can represent a journey.
      </Paragraph>
    </GridRow>
  </Grid>

  <!-- athlete index (the numbered portrait nav) -->
  <section class="pb-16 md:pb-24">
    <Grid>
      <GridRow>
        <AthleteIndex athletes={storyAthletes} />
      </GridRow>
    </Grid>
  </section>
</section>

<!-- ============================================================
     ATHLETE BANDS: one per athlete
     Each band is faintly tinted with the athlete's color, and its
     top rule (in their color) sticks under the site header while
     the band is on screen. The last band also closes with a rule.
     ============================================================ -->
{#each storyAthletes as athlete, i}
  {@const isLast = i === storyAthletes.length - 1}
  <section
    id="athlete-{i + 1}"
    class="
      scroll-mt-12
      bg-[color-mix(in_srgb,var(--accent)_15%,white)]
      border-[color-mix(in_srgb,var(--accent)_85%,white)]
      {isLast ? 'border-b-4' : ''}
    "
    style="--accent: {athlete.accent}"
  >
    <!-- sticky colored rule -->
    <div
      class="sticky z-10 h-1 bg-[color-mix(in_srgb,var(--accent)_85%,white)]"
      style="top: {headerHeight}px"
    ></div>

    <!-- space above the module: phones / tablets / desktop -->
    <div class="h-12 md:h-16 lg:h-36" aria-hidden="true"></div>

    <!-- the module (diptych + text). It runs wider than the 1080px
         article column on big screens so the diptych can grow -->
    <div class="mx-auto w-full max-w-[1400px] px-4 md:px-6 lg:px-10">
      <Vignette {athlete} index={i} mirrored={i % 2 === 1} />
    </div>

    <!-- space below the module. A spacer rather than padding, so the
         sticky rule stays pinned all the way to the band's bottom edge -->
    <div class="h-12 md:h-16 lg:h-36" aria-hidden="true"></div>
  </section>
{/each}
