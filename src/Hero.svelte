<!--
@component
### Hero component 
Renders a visual replica of the Immersive Template hero. 

#### Optional properties
- sectionLabel: string;
- headline: string;
- timestamp: string;
- heroImageUrl: string;
- heroImageCaption: string;
- heroImageAltText: string;
- dek: string;
- authorName: string;
- authorBioUrl: string;

#### Example
```svelte
<Hero
  sectionLabel = "Section label",
  headline = "Lorem ipsum dolor sit amet consectetur adipiscing elit",
  timestamp = "Dec. 1, 1977",
  heroImageUrl = "https://arc.stimg.co/startribunemedia/4SPNT7DI36ANT2SOB5N5EJAIJU.jpg",
  heroImageCaption = "",
  heroImageAltText = "",
  dek = "Lorem ipsum dolor sit amet consectetur adipiscing elit, fusce sociis at montes vitae tempor enim, venenatis tristique feugiat arcu dis ridiculus.",
  authorName = "Alicia Tipcke",
  authorBioUrl = "https://www.startribune.com/bryan-brussee/8455834",
>
```
-->

<script>
  // import { globalState } from "./state.svelte.js";

  import Grid from "./components/Grid/Grid.svelte";
  import GridRow from "./components/Grid/_GridRow.svelte";
  import SectionLabel from "./components/Hero/_SectionLabel.svelte";
  import Headline from "./components/Hero/_Headline.svelte";
  import Timestamp from "./components/Hero/_Timestamp.svelte";
  import Image from "./components/Image/Image.svelte";
  import Video from "./components/Video/Video.svelte";
  // dek is set inline below at double the template size
  // import Dek from "./components/Hero/_Dek.svelte";
  import Byline from "./components/Hero/_Byline.svelte";
  // import Counter from "./components/Counter/Counter.svelte";

  import videos from "./data/videos.json";
  import HeroWall from "./components/Hero/HeroWall.svelte";
  import { athletes } from "./data/athletes.js";
  // collage illustration, parked while the hero layout is TK
  // import heroCollage from "./assets/hero-collage.webp";

  /** @type {{sectionLabel?: string; headline?: string; timestamp?: string; heroImageUrl?: string; heroImageCaption?: string; heroImageAltText?: string; dek?: string; authorName?: string; authorBioUrl?: string; heroVideoUuid?: string;}} */
  let {
    sectionLabel = "Strib Varsity",
    headline = "Six Minnesota high school athletes tell the stories behind their shoes",
    timestamp = "December 29, 2026",
    heroImageUrl = "",
    heroImageCaption = "",
    heroImageAltText = "",
    dek = "Strib Varsity asked high school athletes to share the meaningful connection they have with their favorite pair of shoes.",
    authorName = "Alicia Tipcke",
    authorBioUrl = "https://www.startribune.com/author/alicia-tipcke/601452754",
    heroVideoUuid = "",
  } = $props();

  // hero title treatment: "overlay" (everything on the wall: stacked on
  // narrower screens, two columns on wide ones)
  // or "centered" (title centered on the wall, dek block below)
  const HERO_LAYOUT = /** @type {"centered" | "overlay"} */ ("overlay");
</script>

<!-- with the overlay layout nothing sits under the wall, so no bottom
     padding: the intro's sticky black rule butts right against the hero -->
<div class="bg-white {HERO_LAYOUT === 'centered' ? 'pb-12 md:pb-16' : ''}">
  <!-- immersive opening: portrait wall with the title over it -->
  <!-- "overlay" puts dek, byline and date on the wall too (bottom left);
       "centered" keeps only the title there, with the dek block below -->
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

  <Grid
    additionalClasses="gap-y-8 md:gap-y-10 {HERO_LAYOUT === 'centered'
      ? 'pt-14 md:pt-20'
      : ''}"
  >
    <!-- template hero (title block + single image/video), parked for the wall:
    <GridRow>
      <div class="flex justify-center mt-8 mb-6">
        <SectionLabel>{sectionLabel}</SectionLabel>
      </div>
      <div class="flex flex-col gap-y-6 md:gap-y-8 text-center">
        <Headline>{headline}</Headline>
        <Timestamp>{timestamp}</Timestamp>
      </div>
    </GridRow>

    {#if heroVideoUuid}
      <GridRow variant="fullBleed">
        <Video
          {...videos.find((v) => v.uuid === heroVideoUuid)}
          credit="Video by the Minnesota Star Tribune"
          showControls={false}
          shouldLoop={true}
          hasCenteredCaption={true}
          shouldMountWhileNear={false}
        />
      </GridRow>
    {:else if heroImageUrl}
      <GridRow variant={"fullBleed"}>
        <Image
          variant={"captionCentered"}
          src={heroImageUrl}
          alt={heroImageAltText}
          caption={heroImageCaption}
          additionalClasses="pt-0!"
        />
      </GridRow>
    {/if}
    -->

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
    -->

    <!-- dek, byline and date: left-aligned on the same column as the article
         text below -->
    <!-- dek block below the wall, for the "centered" layout only (the
         overlay layout puts all of this on the wall) -->
    {#if HERO_LAYOUT === "centered"}
    <GridRow variant={"inline"}>
      <div class="flex flex-col">
        <h2
          class="font-publico-headline-roman text-[1.5rem] leading-[1.2] text-text-primary md:text-[1.75rem]"
        >
          {dek}
        </h2>
        <div class="mt-6 flex flex-col gap-y-0.5 gap-x-1 md:flex-row md:items-center">
          {#if authorName}
            <!-- only the name is linked (no underline) -->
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
          <span class="text-text-secondary font-utility-label-reg-02">
            The Minnesota Star Tribune
          </span>
        </div>
        {#if timestamp}
          <span
            class="font-utility-label-reg-caps-02 mt-1.5 text-[0.75rem]! tracking-[1.5px]! text-text-tertiary"
            >{timestamp}</span
          >
        {/if}
      </div>
    </GridRow>
    {/if}
  </Grid>
</div>
