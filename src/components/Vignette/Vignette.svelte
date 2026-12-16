<!--
@component
### Vignette component
One athlete in the Sole of an Athlete package: a diptych of the studio portrait
and a close-up of their footwear, side by side at the same height, plus name,
school, sport, year and a description of the footwear.

The two panels act as one control. Hovering either one closes the gap between
them so they read as a single frame; clicking or tapping either one plays the
athlete's interview across the full width of both, with sound and captions.
Hover alone can't start the video because browsers block audio without a click
or tap. When the clip ends, the frame splits back into the two photos.

The combined frame is 4:3 (two 2:3 panels, the photos' own shape), close to
the square interviews, which play uncropped on black. An X closes the video,
and so does scrolling the frame out of view.

The video's sources only mount once the reader taps, so six vignettes don't
preload six interviews.

#### Properties
- athlete: Athlete (see src/data/athletes.js)
- index: number — position in the package; drives the "01" label
- dark: boolean — white text and lightened accents for a dark band
- mirrored: boolean — on wide screens, text on the left (portrait always
  stays left of the footwear).
  Below 1160px the diptych stacks full width above the text.

#### Example
```svelte
{#each athletes as athlete, i}
  <Vignette {athlete} index={i} mirrored={i % 2 === 1} />
{/each}
```
-->

<script>
  import { trimStyle } from "../../data/athletes.js";
  import { balanceLines } from "./balanceLines.js";
  /** @type {{ athlete: import("../../data/athletes.js").Athlete; index?: number; mirrored?: boolean; dark?: boolean }} */
  let { athlete, index = 0, mirrored = false, dark = false } = $props();

  /** @type {HTMLVideoElement | null} */
  let video = $state(null);
  let isActive = $state(false);
  let isPaused = $state(true);
  let currentTime = $state(0);

  const number = $derived(String(index + 1).padStart(2, "0"));
  const source = $derived(athlete.video?.sources?.[0]?.src);
  const activeCaption = $derived(
    isActive
      ? (athlete.video?.parsedCaptions?.find(
          (cue) => currentTime >= cue.start && currentTime <= cue.end,
        )?.text ?? "")
      : "",
  );

  async function toggle() {
    if (!source) return;
    if (!isActive) {
      isActive = true;
      // wait for the <video> to mount, then play with sound — the tap is the
      // user gesture that lets the browser allow audio
      await Promise.resolve();
      requestAnimationFrame(() => {
        if (!video) return;
        video.muted = false;
        video.currentTime = 0;
        video.play();
      });
      return;
    }
    if (video?.paused) video.play();
    else video?.pause();
  }

  // only one interview plays at a time: announce ours, pause on anyone else's
  const PLAY_EVENT = "sole-vignette-play";
  $effect(() => {
    if (!isPaused) window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: index }));
  });
  $effect(() => {
    /** @param {Event} e */
    const onOtherPlay = (e) => {
      if (/** @type {CustomEvent} */ (e).detail !== index) video?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    return () => window.removeEventListener(PLAY_EVENT, onOtherPlay);
  });

  function reset() {
    video?.pause();
    isActive = false;
    currentTime = 0;
  }

  // paint each video frame, cover-cropped, onto a tiny canvas that CSS blurs
  // up into the fill behind the interview: one decode, always in sync
  /** @type {HTMLCanvasElement | null} */
  let backdrop = $state(null);
  $effect(() => {
    if (!video || !backdrop) return;
    const v = video;
    const ctx = backdrop.getContext("2d");
    const { width: cw, height: ch } = backdrop;
    let frameId = 0;
    const draw = () => {
      if (ctx && v.readyState >= 2 && v.videoWidth) {
        const scale = Math.max(cw / v.videoWidth, ch / v.videoHeight);
        const sw = cw / scale;
        const sh = ch / scale;
        ctx.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, cw, ch);
      }
      frameId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frameId);
  });

  // scrolling the frame out of view closes the video back to the diptych
  /** @type {HTMLDivElement | null} */
  let frame = $state(null);
  $effect(() => {
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && isActive) reset();
    });
    observer.observe(frame);
    return () => observer.disconnect();
  });
</script>

<article
  class="grid grid-cols-1 items-center gap-x-10 gap-y-10 lg:gap-y-0 {mirrored
    ? 'lg:grid-cols-[390px_minmax(0,1fr)]'
    : 'lg:grid-cols-[minmax(0,1fr)_390px]'}"
  aria-labelledby="athlete-{index}-name"
  style="--accent: {athlete.accent}; --accent-text: {dark
    ? `color-mix(in srgb, ${athlete.accent} 45%, white)`
    : athlete.accent}"
>
  <!-- diptych: portrait + footwear, merging into one video frame -->
  <div
    bind:this={frame}
    class="group relative aspect-[4/3] w-full lg:row-start-1 {mirrored
      ? 'lg:col-start-2'
      : 'lg:col-start-1'}"
  >
  <button
    type="button"
    onclick={toggle}
    class="absolute inset-0 block h-full w-full cursor-pointer"
    aria-label={isActive && !isPaused
      ? `Pause interview with ${athlete.name}`
      : `Play interview with ${athlete.name}`}
  >
    <div
      class="absolute inset-0 flex transition-[gap] duration-300 ease-out motion-reduce:transition-none {isActive ? 'gap-0' : 'gap-3 group-hover:gap-0 group-has-focus-visible:gap-0'}"
    >
      <div
        class="relative flex-1 overflow-hidden bg-[color-mix(in_srgb,var(--accent)_30%,white)]"
      >
        {#if athlete.portrait}
          <img
            src={athlete.portrait}
            alt={athlete.portraitAlt ?? ""}
            class="h-full w-full object-cover"
            style={trimStyle(athlete.portraitTrim)}
          />
        {:else}
          <span
            class="font-utility-label-reg-caps-02 absolute inset-0 flex items-end justify-center pb-4 text-(--accent)"
            >Studio portrait</span
          >
        {/if}
      </div>
      <div
        class="relative flex-1 overflow-hidden bg-[color-mix(in_srgb,var(--accent)_16%,white)]"
      >
        {#if athlete.shoe}
          <img
            src={athlete.shoe}
            alt={athlete.shoeAlt ?? ""}
            class="h-full w-full object-cover"
            style={trimStyle(athlete.shoeTrim)}
          />
        {:else}
          <span
            class="font-utility-label-reg-caps-02 absolute inset-0 flex items-end justify-center pb-4 text-(--accent)"
            >Footwear</span
          >
        {/if}
      </div>
    </div>

    {#if isActive && source}
      <div
        class="absolute inset-0 overflow-hidden bg-black transition-opacity duration-500 {isPaused &&
        currentTime === 0
          ? 'opacity-0'
          : 'opacity-100'}"
      >
        <!-- blurred, enlarged copy of the playing video fills the bands
             beside the square interview (bare filter/scale properties, not
             utilities, so the host page's Tailwind can't interfere) -->
        <canvas
          bind:this={backdrop}
          width="64"
          height="48"
          aria-hidden="true"
          class="absolute inset-0 h-full w-full [filter:blur(24px)_brightness(0.6)] [scale:1.15]"
        ></canvas>
        <!-- sized to the clip's own shape (full height, width from its aspect
             ratio) and centered, so its left and right edges feather into
             the blur rather than meeting it at a hard line. The fade stays
             inside 7% of the width: the burned-in caption boxes start ~9.4%
             in (75px of 800), so they're never faded -->
        <!-- svelte-ignore a11y_media_has_caption -->
        <video
          bind:this={video}
          bind:paused={isPaused}
          bind:currentTime
          onended={reset}
          playsinline
          preload="auto"
          class="absolute inset-0 m-auto h-full max-w-full"
          style="--feather: linear-gradient(to right, transparent, #000 7%, #000 93%, transparent); mask-image: var(--feather); -webkit-mask-image: var(--feather)"
        >
          <source src={source} type="video/mp4" />
        </video>
      </div>
    {/if}

    {#if activeCaption && !isPaused}
      <span
        class="font-utility-body-reg-03 absolute inset-x-4 bottom-4 mx-auto w-fit max-w-[90%] rounded bg-black/70 px-3 py-2 text-center text-white"
        >{activeCaption}</span
      >
    {/if}

    {#if !isActive || isPaused}
      <!-- play cue sits on the seam between the two panels. Before playback it
           fades and scales in on hover/focus, in step with the panels closing
           up; touch screens (no hover) always show it. Paused, it stays up.
           Centered with inset/margin and scaled with the bare `scale` property
           rather than translate/scale utilities: the host page's own Tailwind
           has a `.scale-75` that adds a transform on top of ours. -->
      <span
        class="font-utility-label-bold-caps-02 absolute inset-0 m-auto flex h-fit w-fit items-center gap-2 rounded-full bg-(--accent) px-4 py-2 text-white shadow-md transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none {isActive
          ? 'opacity-100'
          : 'opacity-0 [scale:0.75] group-hover:opacity-100 group-hover:[scale:1] group-has-focus-visible:opacity-100 group-has-focus-visible:[scale:1] [@media(hover:none)]:opacity-100 [@media(hover:none)]:[scale:1]'}"
      >
        <svg viewBox="0 0 12 12" class="h-3 w-3" aria-hidden="true"
          ><path d="M2 1l9 5-9 5z" fill="currentColor" /></svg
        >
        {isActive ? "Resume" : "Watch"}
      </span>
    {/if}
  </button>

  {#if isActive}
    <!-- close: back to the two photos -->
    <button
      type="button"
      onclick={reset}
      class="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
      aria-label="Close interview with {athlete.name}"
    >
      <svg viewBox="0 0 12 12" class="h-3.5 w-3.5" aria-hidden="true"
        ><path
          d="M2 2l8 8M10 2l-8 8"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
        /></svg
      >
    </button>
  {/if}
  </div>

  <!-- athlete details -->
  <div
    class="max-w-[640px] lg:row-start-1 lg:max-w-none {mirrored
      ? 'lg:col-start-1 lg:text-right'
      : 'lg:col-start-2'}"
  >
    <!-- number label hidden for now:
    <p class="font-editorial-number-01 text-(--accent-text)">{number}</p>
    -->
    <h2
      id="athlete-{index}-name"
      class="font-editorial-non-news-heading-02 font-publico-headline-medium! text-(--accent-text)"
    >
      {athlete.name}
    </h2>
    <p
      class="font-utility-label-reg-caps-02 mt-1.5 {dark
        ? 'text-white/70'
        : 'text-text-secondary'}"
    >
      {athlete.grade ? `${athlete.grade} · ` : ""}{athlete.school}
      <!-- sport hidden in the modules for now; still shown in the index -->
      <!-- <br />{athlete.sport} -->
    </p>
    <!-- "\n" in the data is a break on wide screens only; elsewhere a space -->
    {#snippet wideBreaks(/** @type {string} */ text)}
      {#each text.split("\n") as line, l}{#if l > 0}{" "}<br
            class="hidden lg:inline"
          />{/if}{line}{/each}
    {/snippet}
    <p class="font-utility-label-bold-caps-01 mt-10 mb-2 text-(--accent-text)">
      {@render wideBreaks(athlete.footwear)}
    </p>
    {#each athlete.footwearDescription as paragraph, p}
      {@const classes = `font-editorial-body-reg-03 ${dark ? "text-white/85" : "text-text-primary"} ${p === 0 ? "mt-1" : "mt-4"}`}
      {#if paragraph.includes("\n")}
        <!-- hand-set breaks; hand-set lines must fit the 390px column -->
        <p class={classes}>{@render wideBreaks(paragraph)}</p>
      {:else}
        <p use:balanceLines={paragraph} class={classes}>
          {paragraph}
        </p>
      {/if}
    {/each}
  </div>
</article>
