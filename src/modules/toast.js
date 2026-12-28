let toastTimer = null;

export function showToast(message = '● Copied to clipboard') {
  const toast = document.getElementById('hairline-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 1800);
}

export async function copyWithMorph(btn, text, originalLabel = 'Copy') {
  try {
    await navigator.clipboard.writeText(text);
  } catch {

  }
  if (btn) {
    btn.textContent = '● Copied';
    btn.classList.add('badge-valid');
    setTimeout(() => {
      btn.textContent = originalLabel;
      btn.classList.remove('badge-valid');
    }, 1700);
  }
  showToast('● Copied to clipboard');
}

export function highlightSyntax(raw, lang = 'vyl') {
  const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return raw
    .split('\n')
    .map((line) => {
      const commentMarker = lang === 'vyl' ? '//' : '#';
      const idx = line.indexOf(commentMarker);
      const codePart = idx >= 0 ? line.slice(0, idx) : line;
      const commentPart = idx >= 0 ? line.slice(idx) : '';
      let out = escape(codePart);
      out = out.replace(/(".*?")/g, '<span class="tok-str">$1</span>');
      if (lang === 'vyl') {
        out = out.replace(
          /\b(state|constraint|branch|forall|exists|transition|module|export|fn|return|invariant)\b/g,
          '<span class="tok-kw">$1</span>'
        );
        out = out.replace(/\b(Int|Float|Bool|String|Tick|Timeline)\b/g, '<span class="tok-type">$1</span>');
        out = out.replace(/(~&gt;|&gt;=|&lt;=|-&gt;|&amp;&amp;)/g, '<span class="tok-op">$1</span>');
      } else {
        out = out.replace(/\b(veyl|veylc|loom|veyl-trace|watch|between|AND|OR|NOT|select)\b/g, '<span class="tok-kw">$1</span>');
      }
      out = out.replace(/\b(\d+(\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
      if (commentPart) out += `<span class="tok-cm">${escape(commentPart)}</span>`;
      return out;
    })
    .join('\n');
}
