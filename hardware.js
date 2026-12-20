{
  const links = [...document.querySelectorAll('#navwrap a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));
  const bar = document.querySelector('#bar');

  function updateNavigation() {
    const page = document.documentElement;
    const range = page.scrollHeight - page.clientHeight;
    bar.style.width = (page.scrollTop / Math.max(1, range)) * 100 + '%';
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top < 120) current = i;
    });
    if (range > 0 && page.scrollTop >= range - 1) current = links.length - 1;
    links.forEach((link, i) => link.classList.toggle('cur', i === current));
  }

  addEventListener('scroll', updateNavigation, {passive: true});
  addEventListener('resize', updateNavigation);
  addEventListener('load', updateNavigation);
  updateNavigation();
}
