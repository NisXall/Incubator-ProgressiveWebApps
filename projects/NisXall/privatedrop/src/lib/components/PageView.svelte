<script lang="ts">
  import { paint, type Finding } from '#lib/pdf';

  interface Props {
    bytes: Uint8Array;
    page: number;
    findings?: Finding[];
    black?: boolean;
    active?: number;
    onpick?: (id: number) => void;
  }
  let { bytes, page, findings = [], black = false, active, onpick }: Props = $props();
  let host: HTMLDivElement;
  let place = $state.raw<(quad: number[][]) => string>();
  let failed = $state(false);

  $effect(() => {
    let stale = false;
    paint(bytes, page, black ? findings : [], 1.5)
      .then((drawn) => {
        if (stale) return;
        host.replaceChildren(drawn.canvas);
        place = drawn.place;
        failed = false;
      })
      .catch(() => (failed = true));
    return () => (stale = true);
  });
</script>

<div class="sheet">
  <div bind:this={host}></div>
  {#if failed}<p role="alert">This page could not be drawn.</p>{/if}
  {#if !black && onpick && place}
    {#each findings.filter((f) => f.page === page) as f (f.id)}
      {#each f.quads as quad}
        <button class="mark {f.status}" class:active={active === f.id} style={place(quad)}
          aria-label="{f.kind}: {f.value}, {f.status}" onclick={() => onpick(f.id)}></button>
      {/each}
    {/each}
  {/if}
</div>

<style>
  .sheet { position: relative; background: white; }
  .sheet :global(canvas) { display: block; width: 100%; height: auto; }
  /* Border style differs too, so status never relies on colour alone. */
  .mark { position: absolute; min-height: 0; padding: 0; border-radius: 2px; }
  .pending { border: 2px dashed #9a6400; background: #ffe4a055; }
  .redact { border: 2px solid #111c2d; background: #111c2d66; }
  .keep { border: 2px dotted #1f7a61; background: #b5e3d533; }
  .active { outline: 3px solid #547ed6; outline-offset: 1px; }
</style>
