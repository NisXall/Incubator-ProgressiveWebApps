<script lang="ts">
  import { check, exportPdf, paint, sample, scan, type Finding } from '#lib/pdf';

  let bytes = $state.raw<Uint8Array>();
  let pages = $state(0);
  let findings = $state<Finding[]>([]);
  let warnings = $state<string[]>([]);
  let checks = $state<{ name: string; passed: boolean }[]>([]);
  let link = $state('');
  let message = $state('');
  let busy = $state(false);
  const pending = $derived(findings.filter((f) => f.status === 'pending').length);

  function discard() {
    if (link) URL.revokeObjectURL(link);
    link = '';
    checks = [];
  }

  async function work(label: string, job: () => Promise<void>) {
    busy = true;
    message = label;
    try {
      await job();
      message = '';
    } catch (error) {
      // PDF.js messages are not shown, so nothing from the document can leak into them.
      const own = error instanceof Error && error.message.startsWith('The file');
      message = own ? (error as Error).message : 'That did not work. Use an undamaged PDF without a password.';
    }
    busy = false;
  }

  function load(source: () => Promise<Uint8Array>) {
    discard();
    bytes = undefined;
    findings = [];
    warnings = [];
    return work('Reading…', async () => {
      const data = await source();
      const result = await scan(data);
      ({ pages, findings, warnings } = result);
      bytes = data;
    });
  }

  function set(f: Finding, status: Finding['status']) {
    f.status = status;
    discard();
  }

  const save = () =>
    work('Building and checking…', async () => {
      discard();
      const out = await exportPdf(bytes!, pages, $state.snapshot(findings) as Finding[]);
      checks = await check(out);
      if (checks.every((c) => c.passed)) link = URL.createObjectURL(new Blob([out.slice()], { type: 'application/pdf' }));
    });

  function view(node: HTMLDivElement, args: { n: number; list: Finding[] }) {
    let latest = 0;
    async function draw({ n, list }: { n: number; list: Finding[] }) {
      const turn = ++latest;
      const { canvas } = await paint(bytes!, n, list, 1.5, true);
      if (turn === latest) node.replaceChildren(canvas);
    }
    void draw(args);
    return { update: draw };
  }
</script>

<svelte:head><title>PrivateDrop: redact a PDF on your device</title></svelte:head>

<main>
  <h1>PrivateDrop</h1>
  <p>Early demo. Your file stays in this tab. It only finds emails, phone and card numbers in selectable text, so read every page yourself. You cannot yet draw your own boxes.</p>
  <p>
    <label>Open a PDF
      <input type="file" accept="application/pdf" disabled={busy}
        onchange={(e) => { const file = e.currentTarget.files?.[0]; if (file) load(async () => new Uint8Array(await file.arrayBuffer())); }} />
    </label>
    <button disabled={busy} onclick={() => load(sample)}>Try a made-up sample</button>
  </p>
  <p role="status">{message}</p>

  {#if bytes}
    {#each warnings as warning}<p><strong>{warning}</strong></p>{/each}
    <h2>{findings.length} found</h2>
    <ul>
      {#each findings as f (f.id)}
        <li>
          {f.kind} on page {f.page}: <code>{f.value}</code>
          <button disabled={busy} aria-pressed={f.status === 'redact'} onclick={() => set(f, 'redact')}>Redact</button>
          <button disabled={busy} aria-pressed={f.status === 'keep'} onclick={() => set(f, 'keep')}>Keep</button>
        </li>
      {/each}
    </ul>
    <button disabled={busy || pending > 0} onclick={save}>Export new PDF</button>
    {#if pending}<span>Decide on {pending} more first.</span>{/if}
    {#each checks as c}<p>{c.passed ? 'Passed' : 'Failed'}: {c.name}</p>{/each}
    {#if link}<p>No leaks found by these checks. <a href={link} download="redacted.pdf">Download redacted.pdf</a></p>{/if}
    {#each { length: pages } as _, i}
      <div class="page" use:view={{ n: i + 1, list: $state.snapshot(findings) as Finding[] }}></div>
    {/each}
  {/if}
</main>

<style>
  :global(:root) { color-scheme: light dark; font-family: system-ui, sans-serif; }
  main { max-width: 48rem; margin: auto; padding: 1rem; }
  li { margin-block: 0.5rem; overflow-wrap: anywhere; }
  button[aria-pressed='true'] { font-weight: 700; outline: 3px solid; }
  .page :global(canvas) { max-width: 100%; height: auto; border: 1px solid; margin-top: 1rem; }
</style>
