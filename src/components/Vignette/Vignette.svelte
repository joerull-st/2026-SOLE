<!--
@component
### Vignette component
One athlete in the Sole of an Athlete package: a diptych of the studio portrait
and a close-up of their footwear, side by side at the same height, plus name,
school, sport, year and a description of the footwear.

The two panels act as one control. Hovering either one closes the gap between
them so they read as a single frame; clicking or tapping either one plays the
athlete's interview across the full width of both, with sound (captions are
burned in).
Hover alone can't start the video because browsers block audio without a click
or tap. When the clip ends, the frame splits back into the two photos.

The combined frame is 4:3 (two 2:3 panels, the photos' own shape), the same
shape as the interviews, so they fill it exactly. Phones get a cut with larger
captions. An X closes the video, and so does scrolling the frame out of view.
A control bar along the bottom of the frame has play/pause, a scrub bar that
seeks back and forth (drag, tap, or arrow keys for 5-second jumps), and a mute
button with a volume slider (the slider is hidden on touch devices: iOS ignores
a page's volume setting, so mute is the only control that works there).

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
  let duration = $state(0);
  // true while the reader is dragging the scrub bar
  let isScrubbing = $state(false);
  let volume = $state(1);
  let isMuted = $state(false);
  // shown on the volume slider: empty when muted
  const level = $derived(isMuted ? 0 : volume);

  const number = $derived(String(index + 1).padStart(2, "0"));
  // which cut to play, picked on tap: the mobile cut's larger captions below
  // 768px, where the frame is phone-sized
  let source = $state("");

  async function toggle() {
    if (!athlete.video) return;
    if (!isActive) {
      source = matchMedia("(min-width: 768px)").matches
        ? athlete.video.desktop
        : athlete.video.mobile;
      isActive = true;
      // wait for the <video> to mount, then play with sound — the tap is the
      // user gesture that lets the browser allow audio
      await Promise.resolve();
      requestAnimationFrame(() => {
        if (!video) return;
        isMuted = false;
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
    isScrubbing = false;
    currentTime = 0;
  }

  /** @param {Event} e */
  function seek(e) {
    if (!video) return;
    video.currentTime = Number(/** @type {HTMLInputElement} */ (e.currentTarget).value);
  }

  // arrow keys jump 5 seconds, rather than the browser's 1% of the clip
  /** @param {KeyboardEvent} e */
  function seekKey(e) {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (!step || !video) return;
    e.preventDefault();
    video.currentTime = Math.min(Math.max(video.currentTime + step, 0), duration);
  }

  /** @param {number} t */
  const clock = (t) =>
    `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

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
  class="grid grid-cols-1 items-center gap-x-10 gap-y-6 lg:gap-y-0 {mirrored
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
      <!-- svelte-ignore a11y_media_has_caption -->
      <video
        bind:this={video}
        bind:paused={isPaused}
        bind:currentTime
        bind:duration
        bind:volume
        bind:muted={isMuted}
        onended={() => {
          if (!isScrubbing) reset();
        }}
        playsinline
        preload="auto"
        class="absolute inset-0 h-full w-full bg-black object-contain transition-opacity duration-500 {isPaused &&
        currentTime === 0 &&
        !isScrubbing
          ? 'opacity-0'
          : 'opacity-100'}"
      >
        <source src={source} type="video/mp4" />
      </video>
    {/if}

    {#if !isActive || (isPaused && !isScrubbing)}
      <!-- play cue on the seam between the two panels, always shown so the
           video is discoverable; it grows a little on hover/focus, in step
           with the panels closing up. Centered with inset/margin and scaled
           with the bare `scale` property rather than translate/scale
           utilities: the host page's own Tailwind has a `.scale-75` that adds
           a transform on top of ours. -->
      <span
        class="font-utility-label-bold-caps-02 absolute inset-0 m-auto flex h-fit w-fit items-center gap-2 rounded-full bg-(--accent) px-4 py-2 text-white shadow-md transition-[scale] duration-300 ease-out motion-reduce:transition-none {isActive
          ? ''
          : 'group-hover:[scale:1.08] group-has-focus-visible:[scale:1.08]'}"
      >
        <svg viewBox="0 0 12 12" class="h-3 w-3" aria-hidden="true"
          ><path d="M2 1l9 5-9 5z" fill="currentColor" /></svg
        >
        {isActive ? "Resume" : "Watch"}
      </span>
    {/if}
  </button>

  {#if isActive && duration > 0}
    <!-- control bar: outside the play button, since a control can't sit
         inside one. Range inputs are tall for an easy grab; the drawn track
         is thin. -->
    <div
      class="controls absolute inset-x-0 bottom-0 flex items-center gap-1 px-1.5 pb-1 text-white"
    >
      <button
        type="button"
        onclick={toggle}
        class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
        aria-label={isPaused ? `Play interview with ${athlete.name}` : `Pause interview with ${athlete.name}`}
      >
        <svg viewBox="0 0 12 12" class="h-[18px] w-[18px]" aria-hidden="true">
          {#if isPaused}
            <path d="M2.5 1l8 5-8 5z" fill="currentColor" />
          {:else}
            <path d="M2.5 1h2.5v10H2.5zM7 1h2.5v10H7z" fill="currentColor" />
          {/if}
        </svg>
      </button>

      <input
        type="range"
        class="min-w-0 flex-1"
        min="0"
        max={duration}
        step="any"
        value={currentTime}
        oninput={seek}
        onkeydown={seekKey}
        onpointerdown={() => (isScrubbing = true)}
        onpointerup={() => (isScrubbing = false)}
        onpointercancel={() => (isScrubbing = false)}
        onblur={() => (isScrubbing = false)}
        style:--progress="{(currentTime / duration) * 100}%"
        aria-label="Seek interview with {athlete.name}"
        aria-valuetext="{clock(currentTime)} of {clock(duration)}"
      />

      <button
        type="button"
        onclick={() => {
          isMuted = !isMuted;
          // unmuting at zero volume would stay silent
          if (!isMuted && volume === 0) volume = 1;
        }}
        class="ml-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
        aria-label={level === 0 ? "Unmute" : "Mute"}
      >
        <svg viewBox="0 0 16 16" class="h-4 w-4" aria-hidden="true">
          <path d="M1.5 5.5h3l4-3.5v12l-4-3.5h-3z" fill="currentColor" />
          {#if level === 0}
            <path
              d="M11 5.5l4 5M15 5.5l-4 5"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          {:else}
            <path
              d="M11 5.5a3.5 3.5 0 0 1 0 5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
            {#if level > 0.5}
              <path
                d="M12.75 3a7 7 0 0 1 0 10"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            {/if}
          {/if}
        </svg>
      </button>
      <input
        type="range"
        class="volume w-16 shrink-0 min-[875px]:w-20"
        min="0"
        max="1"
        step="0.05"
        value={level}
        oninput={(e) => {
          volume = Number(/** @type {HTMLInputElement} */ (e.currentTarget).value);
          isMuted = volume === 0;
        }}
        style:--progress="{level * 100}%"
        aria-label="Volume"
        aria-valuetext="{Math.round(level * 100)}%"
      />
    </div>
  {/if}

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
      <!-- the separator is set larger, in the name's color, on a zero line
           height so it doesn't make the line taller -->
      {#if athlete.grade}{athlete.grade}{" "}<span
          class="text-[1.6em] leading-[0] text-(--accent-text) [vertical-align:-0.12em]"
          >·</span
        >{" "}{/if}{athlete.school}
      <!-- sport hidden in the modules for now; still shown in the index -->
      <!-- <br />{athlete.sport} -->
    </p>
    <!-- "\n" in the data is a break on wide screens only; elsewhere a space -->
    {#snippet wideBreaks(/** @type {string} */ text)}
      {#each text.split("\n") as line, l}{#if l > 0}{" "}<br
            class="hidden lg:inline"
          />{/if}{line}{/each}
    {/snippet}
    <p class="font-utility-label-bold-01 mt-6 mb-2 lg:mt-10 text-(--accent-text)">
      {#each athlete.footwear.split("\n") as line, l}{#if l > 0}<br />{/if}{line}{/each}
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

<style>
  /* control bar: a shade behind it so the white controls read over any frame */
  .controls {
    background: linear-gradient(to top, rgb(0 0 0 / 0.45), transparent);
  }
  .controls input {
    display: block;
    height: 24px;
    margin: 0;
    background: transparent;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    --track: 4px;
  }
  .controls input:hover,
  .controls input:focus-visible,
  .controls input:active {
    --track: 6px;
  }
  .controls input:focus-visible {
    outline: 2px solid white;
    outline-offset: 2px;
  }
  .controls input::-webkit-slider-runnable-track {
    height: var(--track);
    border-radius: 999px;
    background: linear-gradient(
      to right,
      var(--accent) var(--progress),
      rgb(255 255 255 / 0.45) var(--progress)
    );
    transition: height 0.15s ease-out;
  }
  .controls input::-moz-range-track {
    height: var(--track);
    border-radius: 999px;
    background: rgb(255 255 255 / 0.45);
  }
  .controls input::-moz-range-progress {
    height: var(--track);
    border-radius: 999px;
    background: var(--accent);
  }
  .controls input::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 14px;
    height: 14px;
    margin-top: calc((var(--track) - 14px) / 2);
    border: 0;
    border-radius: 50%;
    background: white;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.4);
  }
  .controls input::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border: 0;
    border-radius: 50%;
    background: white;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.4);
  }
  .controls button:focus-visible {
    outline: 2px solid white;
    outline-offset: -2px;
  }
  /* touch devices: no volume slider (iOS ignores it; the mute button works) */
  @media (hover: none) {
    .controls .volume {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .controls input::-webkit-slider-runnable-track {
      transition: none;
    }
  }
</style>
