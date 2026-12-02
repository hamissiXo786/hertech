const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
}

// Tagged template: joins arrays, does NOT escape. Callers esc() user/config text.
export function html(strings, ...values) {
  return strings.reduce((out, s, i) => {
    let v = i < values.length ? values[i] : '';
    if (Array.isArray(v)) v = v.join('');
    return out + s + (v ?? '');
  }, '');
}
