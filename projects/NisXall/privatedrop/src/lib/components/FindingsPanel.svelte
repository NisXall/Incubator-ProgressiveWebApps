<script lang="ts">
  import type { Finding } from '#lib/pdf';
  import { pendingIds, summary, type Status } from '#lib/review';

  interface Props {
    findings: Finding[];
    active?: number;
    onpick: (id: number) => void;
    ondecide: (ids: number[], status: Status) => void;
  }
  let { findings, active, onpick, ondecide }: Props = $props();
  let filter = $state<'all' | Status>('all');
  const shown = $derived(findings.filter((f) => filter === 'all' || f.status === filter));
  const pending = $derived(pendingIds(findings));
  const reasons = { manual: 'You drew this box.', url: 'Looks like a web address.', date: 'A date that exists on the calendar.', id: 'A number next to an ID label.', email: 'Looks like an email address.', phone: 'Looks like a phone number.', card: 'Passes the card number checksum.' };
</script>

<aside class="panel" aria-label="Findings">
  <h2>Findings ({findings.length})</h2>
  <p class="chips">{#each summary(findings) as chip}<span>{chip}</span>{/each}</p>
  <div class="row">
    {#each ['all', 'pending', 'redact', 'keep'] as const as name}
      <button aria-pressed={filter === name} onclick={() => (filter = name)}>{name}</button>
    {/each}
  </div>
  <button disabled={!pending.length} onclick={() => ondecide(pending, 'redact')}>Redact all pending ({pending.length})</button>
  {#each shown as f (f.id)}
    <article class:active={active === f.id}>
      <button class="pick" onclick={() => onpick(f.id)}>
        <small>{f.kind} · page {f.page} · {f.status}</small>
        <strong>{f.value || 'Custom area'}</strong>
      </button>
      <small>{reasons[f.kind]}{f.kind === 'manual' ? '' : ' Found by a rule.'}</small>
      <div class="row">
        <button aria-pressed={f.status === 'redact'} onclick={() => ondecide([f.id], 'redact')}>Redact</button>
        <button aria-pressed={f.status === 'keep'} onclick={() => ondecide([f.id], 'keep')}>Keep</button>
      </div>
    </article>
  {:else}
    <p>Nothing in this list. That does not mean nothing private remains.</p>
  {/each}
</aside>

<style>
  aside { display: grid; gap: 0.6rem; align-content: start; }
  h2, p { margin: 0; }
  .chips, .row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .chips span { background: #e1f6ef; color: #19654f; border-radius: 6px; padding: 0.2rem 0.5rem; font-size: 0.85rem; }
  .row button { flex: 1; padding: 0 0.4rem; text-transform: capitalize; }
  article { display: grid; gap: 0.4rem; border: 1px solid var(--line); border-radius: 10px; padding: 0.7rem; }
  article.active { border-color: #547ed6; background: #f3f7ff; }
  .pick { display: grid; text-align: left; border: 0; background: transparent; padding: 0; overflow-wrap: anywhere; }
  small { color: var(--muted); }
</style>
