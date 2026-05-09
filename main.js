/**
 * main.js
 * UI Interactions for Farah Naz Portfolio
 * - Custom cursor with lag effect
 * - Navbar scroll behavior
 * - Scroll reveal animations (IntersectionObserver)
 * - Mobile hamburger menu
 */

document.addEventListener('DOMContentLoaded', function () {

  /* ================================================
     CUSTOM CURSOR
  ================================================ */
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  /* Track real mouse position instantly for dot */
  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  /* Lag ring follows with lerp */
  function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    requestAnimationFrame(animateCursorRing);
  }
  animateCursorRing();

  /* Expand ring on interactive elements */
  document.querySelectorAll('a, button, .project-card, .skill-card').forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      cursor.style.width        = '6px';
      cursor.style.height       = '6px';
      cursorRing.style.width    = '56px';
      cursorRing.style.height   = '56px';
      cursorRing.style.borderColor = 'rgba(0, 229, 212, 0.7)';
    });
    el.addEventListener('mouseleave', function () {
      cursor.style.width        = '12px';
      cursor.style.height       = '12px';
      cursorRing.style.width    = '36px';
      cursorRing.style.height   = '36px';
      cursorRing.style.borderColor = 'rgba(0, 229, 212, 0.4)';
    });
  });

  /* Hide cursor when leaving window */
  document.addEventListener('mouseleave', function () {
    cursor.style.opacity     = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function () {
    cursor.style.opacity     = '1';
    cursorRing.style.opacity = '1';
  });


  /* ================================================
     NAVBAR — add .scrolled class on scroll
  ================================================ */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });


  /* ================================================
     SCROLL REVEAL — IntersectionObserver
  ================================================ */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); /* fire once */
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ================================================
     MOBILE HAMBURGER MENU
  ================================================ */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  hamburger.addEventListener('click', function () {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    /* Animate hamburger bars */
    const bars = hamburger.querySelectorAll('span');
    if (isOpen) {
      bars[0].style.transform  = 'translateY(6.5px) rotate(45deg)';
      bars[1].style.opacity    = '0';
      bars[2].style.transform  = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      bars[0].style.transform  = '';
      bars[1].style.opacity    = '';
      bars[2].style.transform  = '';
    }
  });

  /* Close mobile nav when a link is clicked */
  document.querySelectorAll('.mnav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      const bars = hamburger.querySelectorAll('span');
      bars[0].style.transform = '';
      bars[1].style.opacity   = '';
      bars[2].style.transform = '';
    });
  });

  /* Close mobile nav on outside click */
  document.addEventListener('click', function (e) {
    if (
      mobileNav.classList.contains('open') &&
      !mobileNav.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      const bars = hamburger.querySelectorAll('span');
      bars[0].style.transform = '';
      bars[1].style.opacity   = '';
      bars[2].style.transform = '';
    }
  });


  /* ================================================
     ACTIVE NAV LINK on scroll
  ================================================ */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + entry.target.id) {
              link.classList.add('active');
            }
          });
        }
      });
    },
    { threshold: 0.4 }
  );

  sections.forEach(function (sec) { sectionObserver.observe(sec); });


  /* ================================================
     STAGGER DELAY for reveal children
  ================================================ */
  document.querySelectorAll('.skills-grid, .projects-grid, .certs-list').forEach(function (grid) {
    Array.from(grid.children).forEach(function (child, i) {
      child.style.transitionDelay = (i * 0.12) + 's';
    });
  });

});