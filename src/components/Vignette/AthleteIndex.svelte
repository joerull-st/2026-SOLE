<!--
@component
### AthleteIndex component
Portrait wall of every athlete at the top of the package, Brady Bunch style:
a tight grid of headshots with number, name and sport over the photo. Hovering
swaps in the shoe photo. Each tile jumps to that athlete's section
(`#athlete-1` … `#athlete-6`, set in ArticleBody).

#### Properties
- athletes: Athlete[] (see src/data/athletes.js)
- additionalClasses: string
-->

<script>
  import { trimStyle } from "../../data/athletes.js";
  /** @type {{ athletes: import("../../data/athletes.js").Athlete[]; additionalClasses?: string }} */
  let { athletes, additionalClasses = "" } = $props();

  /** @param {MouseEvent} e @param {string} id */
  function jump(e, id) {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  }
</script>

<nav
  aria-label="Athletes in this story"
  class="mx-auto max-w-[1000px] {additionalClasses}"
>
  <!-- portrait wall: tight grid of headshots with names over the photo -->
  <ol class="grid grid-cols-2 gap-1.5 md:grid-cols-3 md:gap-2">
    {#each athletes as athlete, i}
      {@const id = `athlete-${i + 1}`}
      <li>
        <a
          href="#{id}"
          onclick={(e) => jump(e, id)}
          class="group relative block aspect-[3/4] overflow-hidden bg-[color-mix(in_srgb,var(--accent)_30%,white)] outline-offset-4"
          style="--accent: {athlete.accent}"
        >
          {#if athlete.portrait}
            <img
              src={athlete.portrait}
              alt=""
              style="object-position: {athlete.portraitIndexPosition ?? '50% 50%'}; {trimStyle(athlete.portraitTrim)}"
              class="absolute inset-0 h-full w-full object-cover transition-[scale,opacity] duration-500 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          {/if}
          <!-- the shoes fade in on hover -->
          {#if athlete.shoe}
            <img
              src={athlete.shoe}
              alt=""
              style="object-position: {athlete.shoeIndexPosition ?? '50% 85%'}; {trimStyle(athlete.shoeTrim)}"
              class="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
            />
          {/if}

          <!-- legibility scrim (swapped for the solid accent label below):
          <div
            class="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-[color-mix(in_srgb,var(--accent)_45%,black)]/90 via-black/40 to-transparent"
          ></div>
          -->

          <!-- label on a solid block of the athlete's color -->
          <div class="absolute inset-x-0 bottom-0 bg-(--accent) px-2.5 py-2 text-center text-white md:px-3 md:py-2.5">
            <!-- number label hidden for now:
            <span
              class="font-editorial-number-01 block text-[2rem]! leading-none md:text-[2.75rem]!"
              >{String(i + 1).padStart(2, "0")}</span
            >
            -->
            <span
              class="font-editorial-body-bold-03 block text-[0.9375rem]! leading-tight md:text-[1.125rem]!"
              >{athlete.name}</span
            >
            <span
              class="font-utility-label-reg-caps-03 mt-0.5 block text-[0.625rem]! text-white/65 md:text-[0.6875rem]!"
              >{athlete.sport === "Dance"
                ? "Dancer"
                : `${athlete.sport} player`}</span
            >
            <span
              class="font-utility-label-reg-caps-03 block text-[0.625rem]! leading-snug text-white/65 md:text-[0.6875rem]!"
              >{athlete.school}</span
            >
          </div>
        </a>
      </li>
    {/each}
  </ol>
</nav>
