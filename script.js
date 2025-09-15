// Utilities
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Navbar: mobile toggle
const navToggle = $('.nav-toggle');
const navList = $('#navlist');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#navlist a').forEach(a => a.addEventListener('click', () => {
    navList.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

// Theme toggle
const themeToggle = $('#themeToggle');
const applyTheme = (mode) => {
  if (mode === 'light') document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');
  themeToggle && themeToggle.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false');
};
const savedTheme = localStorage.getItem('theme');
applyTheme(savedTheme || 'dark');
themeToggle?.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('light');
  const mode = isLight ? 'light' : 'dark';
  localStorage.setItem('theme', mode);
  themeToggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
});

// Reveal on scroll (IntersectionObserver)
const observer = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      observer.unobserve(e.target);
    }
  }
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });

$$('.reveal').forEach(el => observer.observe(el));

// Back to top
const toTop = $('#toTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 500) toTop.classList.add('show');
  else toTop.classList.remove('show');
});
toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Footer year
$('#year').textContent = new Date().getFullYear();

// Contact form
const contactForm = $('#contactForm');
const statusEl = $('.form-status');
const mailtoLink = $('#mailtoLink');

function validateEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

function buildMailto(name, email, message) {
  const to = 'sutris.devpemula@gmail.com';
  const subject = encodeURIComponent('Portfolio Contact — ' + name);
  const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${message}`);
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

function sendMessage(data) {
  // Placeholder for future API integration
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 500));
}

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = '';
  const form = new FormData(contactForm);
  const name = (form.get('name') || '').toString().trim();
  const email = (form.get('email') || '').toString().trim();
  const message = (form.get('message') || '').toString().trim();

  if (!name || !email || !message) {
    statusEl.style.color = '#fca5a5';
    statusEl.textContent = 'Lengkapi semua field.';
    return;
  }
  if (!validateEmail(email)) {
    statusEl.style.color = '#fca5a5';
    statusEl.textContent = 'Email tidak valid.';
    return;
  }

  // For now, prefer mailto fallback but also simulate API
  const href = buildMailto(name, email, message);
  mailtoLink.setAttribute('href', href);

  try {
    const res = await sendMessage({ name, email, message });
    if (res.ok) {
      statusEl.style.color = 'var(--success)';
      statusEl.textContent = 'Pesan siap dikirim. Klik "Kirim via Email".';
      contactForm.reset();
    } else {
      throw new Error('Gagal mengirim');
    }
  } catch (err) {
    statusEl.style.color = '#fca5a5';
    statusEl.textContent = 'Terjadi kesalahan. Gunakan tombol "Kirim via Email".';
  }
});

// Prefill mailto link for direct use without submit
mailtoLink?.addEventListener('click', (e) => {
  const name = $('#name')?.value?.trim() || '';
  const email = $('#email')?.value?.trim() || '';
  const message = $('#message')?.value?.trim() || '';
  if (name && validateEmail(email) && message) {
    mailtoLink.setAttribute('href', buildMailto(name, email, message));
  } else {
    // Prevent dead navigation if fields are empty
    e.preventDefault();
    statusEl.style.color = '#fca5a5';
    statusEl.textContent = 'Isi nama, email valid, dan pesan sebelum kirim email.';
  }
});

