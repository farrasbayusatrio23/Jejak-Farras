// Membuat sambungan Supabase. window.siap bernilai null selama config.js belum diisi.
window.siap = (async () => {
  if (!window.SUPABASE_URL || !window.SUPABASE_KEY) return null;
  if (!window.supabase) await new Promise((ok, gagal) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.onload = ok; s.onerror = gagal;
    document.head.append(s);
  });
  return window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY);
})();
