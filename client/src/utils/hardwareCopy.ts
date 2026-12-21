import type { HardwareNode } from '../types';

export function formatNodeSpecsForCopy(node: HardwareNode): string {
  const name = node.name.trim();
  if (node.components.length === 0) {
    return `${name}\nNo components`;
  }

  const lines = node.components.map((comp) => {
    const qty = comp.quantity > 1 ? ` (×${comp.quantity})` : '';
    const label = `${comp.category.trim()}${qty}`;

    const spec = comp.model_spec.trim();
    const summary = comp.summary.trim();

    let detail = '';
    if (spec && summary) {
      detail = spec.toLowerCase() === summary.toLowerCase() ? spec : `${spec} (${summary})`;
    } else {
      detail = spec || summary;
    }

    const validFields = comp.custom_fields.filter(
      (f) => f.key.trim() !== '' && f.value.trim() !== ''
    );
    const customSuffix =
      validFields.length > 0
        ? ` [${validFields.map((f) => `${f.key.trim()}: ${f.value.trim()}`).join(', ')}]`
        : '';

    return detail ? `- ${label}: ${detail}${customSuffix}` : `- ${label}${customSuffix}`;
  });

  return [name, ...lines].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to legacy textarea copy fallback
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  textarea.setAttribute('readonly', '');
  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    if (!ok) {
      throw new Error('Clipboard copy failed');
    }
  } finally {
    document.body.removeChild(textarea);
  }
}
