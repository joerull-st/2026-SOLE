<!-- 
@component
### ArticleBody component
This is a general workspace illustrating what an article body might look like if you use only the components included in this template.  
ArticleBody doesn't accept any props. All contents will need to be hand-placed by a designer directly inside this component.  
In this example, Grid and GridRow help establish the width of the article body's contents. 
Documentation included with those components and accessed by VSCode tooltip explains each component in greater detail.

#### State in this component
- innerWidth: int - pixel width of the viewport.
- isMobile: boolean - derived from innerWidth, true if less than 768 pixels
- isTablet: boolean - derived from innerWidth, true if between 768 pixels inclusive and 1160 pixels exclusive
- isDesktop: boolean - derived from innerWidth, true if greater than 1160 pixels inclusive

#### Using state in this component
You can use any of the three derived states to render different variants of a GridRow component reactively.
The following example uses a ternary to render an image edge-to-edge on mobile but inline otherwise.

#### Example
```svelte
  <GridRow
    variant={isMobile ? "fullBleed" : "inline"}
  >
    <Image
      src="https://arc.stimg.co/startribunemedia/4SPNT7DI36ANT2SOB5N5EJAIJU.jpg"
      alt="Descriptive alt text"
      caption="Caption tk tk tk"
    />
  </GridRow>
```
-->

<script>
  // import { globalState } from "./state.svelte.js";

  import Grid from "./components/Grid/Grid.svelte";
  import GridRow from "./components/Grid/_GridRow.svelte";
  // import Subhead from "./components/ArticleBody/_Subhead.svelte";
  import Paragraph from "./components/ArticleBody/_Paragraph.svelte";
  import Dropcap from "./components/ArticleBody/_Dropcap.svelte";
  // import Image from "./components/Image/Image.svelte";
  // import Gallery from "./components/Image/Gallery.svelte";
  // import ScrollySection from "./components/Scrolly/ScrollySection.svelte";
  // import Counter from "./components/Counter/Counter.svelte";

  // import Video from "./components/Video/Video.svelte";

  // import videos from "./data/videos.json";

  import Vignette from "./components/Vignette/Vignette.svelte";
  import AthleteIndex from "./components/Vignette/AthleteIndex.svelte";
  import { athletes } from "./data/athletes.js";

  let innerWidth = $state(0);
  let isMobile = $derived(innerWidth < 768);
  let isTablet = $derived(innerWidth >= 768 && innerWidth < 1160);
  let isDesktop = $derived(innerWidth >= 1160);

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

<svelte:window bind:innerWidth />

<!-- intro (article text + athlete index) as one band, with a black rule
     that sticks under the site header until the first module takes over,
     like the rules on the athlete bands below -->
<section>
<div
  class="sticky z-10 h-1 bg-black"
  style="top: {headerHeight}px"
></div>
<div class="h-12 md:h-16" aria-hidden="true"></div>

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

<!-- index: sits on the white page for now (was a light gray band with a
     top rule: border-t-2 border-[color-mix(in_srgb,var(--color-sole-neutral)_28%,white)]
     bg-[color-mix(in_srgb,var(--color-sole-neutral)_8%,white)]) -->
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
    <div class="h-24 md:h-36" aria-hidden="true"></div>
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
    <div class="h-24 md:h-36" aria-hidden="true"></div>
  </section>
{/each}

  <!-- Unused template furniture, kept for reference:
  <GridRow>
    <Counter
      count={globalState.count}
      handleIncrement={() => {
        globalState.count++;
      }}
      handleDecrement={() => {
        globalState.count--;
      }}
    />
  </GridRow>

  <GridRow variant="fullBleed">
    <Gallery />
  </GridRow>

  <GridRow variant={"fullBleed"}>
    <Image
      variant={"captionCentered"}
      src="https://arc.stimg.co/startribunemedia/4SPNT7DI36ANT2SOB5N5EJAIJU.jpg"
      alt="Descriptive alt text"
      caption="Caption tk tk tk"
    />
  </GridRow>

  <GridRow variant="inline">
    <Paragraph
      >Voluptate molestiae, perferendis iusto dolor officiis eaque cum quisquam
      quidem, doloremque dicta temporibus fuga ducimus voluptatum excepturi
      ratione laborum ab omnis quibusdam, accusamus vel eum culpa repellendus
      exercitationem. Fugit, consequatur!</Paragraph
    >
  </GridRow>

  <GridRow variant={isMobile ? "fullBleed" : "inline"}>
    <Image
      src="https://arc.stimg.co/startribunemedia/4SPNT7DI36ANT2SOB5N5EJAIJU.jpg"
      alt="Descriptive alt text"
      caption="Caption tk tk tk"
    />
  </GridRow>

  <GridRow variant={"fullBleed"}>
    <ScrollySection
      data={[
        {
          step: 0,
          color: "#143D11",
          text: "In response to this card's appearance in the viewport, the background color is now #143D11.",
        },
        {
          step: 1,
          color: "#5E95D6",
          text: "In response to this card's appearance in the viewport, the background color is now #5E95D6.",
        },
        {
          step: 2,
          color: "#CCCCCC",
          text: "In response to this card's appearance in the viewport, the background color is now #CCCCCC.",
        },
        {
          step: 3,
          color: "#B13B5B",
          text: "In response to this card's appearance in the viewport, the background color is now #B13B5B.",
        },
        {
          step: 4,
          color: "#804316",
          text: "In response to this card's appearance in the viewport, the background color is now #804316.",
        },
        {
          step: 5,
          color: "#B28333",
          text: "In response to this card's appearance in the viewport, the background color is now #B28333.",
        },
        {
          step: 6,
          color: "#052949",
          text: "In response to this card's appearance in the viewport, the background color is now #052949.",
        },
      ]}
    />
  </GridRow>

  <GridRow variant="inline" additionalClasses={"gap-y-5"}>
    <Subhead>Subhead</Subhead>

    <Paragraph
      >Quis quaerat tempore adipisci nostrum quia non. Provident, eum! Non quam
      suscipit omnis asperiores cupiditate, a eos, aliquid libero, reprehenderit
      rerum excepturi ex. Eius perferendis rem fugit nostrum eveniet magnam.</Paragraph
    >
    <Video
      {...videos.find((v) => v.uuid === "ca87479d-8b16-4f7b-94e3-be0a28b72be0")}
      autoplayThreshold={0.5}
      containerStyles="overflow-hidden rounded-2xl"
      credit="Video by the Minnesota Star Tribune"
    />

    <Paragraph
      >Quis quaerat tempore adipisci nostrum quia non. Provident, eum! Non quam
      suscipit omnis asperiores cupiditate, a eos, aliquid libero, reprehenderit
      rerum excepturi ex. Eius perferendis rem fugit nostrum eveniet magnam.</Paragraph
    >

    <Paragraph
      >Quis quaerat tempore adipisci nostrum quia non. Provident, eum! Non quam
      suscipit omnis asperiores cupiditate, a eos, aliquid libero, reprehenderit
      rerum excepturi ex. Eius perferendis rem fugit nostrum eveniet magnam.</Paragraph
    >
  </GridRow>

  <GridRow variant={isMobile ? "fullBleed" : "default"}>
    <Image
      src="https://arc.stimg.co/startribunemedia/4SPNT7DI36ANT2SOB5N5EJAIJU.jpg"
      alt="Descriptive alt text"
      caption="Caption tk tk tk"
    />
  </GridRow>
  -->

<style>
  a {
    text-decoration-line: underline;
    text-decoration-color: #00854b;
    text-underline-offset: 2px;
  }

  a:hover {
    color: #00854b;
  }
</style>
