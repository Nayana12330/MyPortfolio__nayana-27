document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. Navbar — scroll class + mobile toggle
  // ============================================================
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('active');
      const [s1, s2, s3] = menuToggle.querySelectorAll('span');
      if (open) {
        s1.style.transform = 'rotate(45deg) translate(5px, 5px)';
        s2.style.opacity   = '0';
        s3.style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        s1.style.transform = s3.style.transform = 'none';
        s2.style.opacity   = '1';
      }
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const [s1, s2, s3] = menuToggle.querySelectorAll('span');
        s1.style.transform = s3.style.transform = 'none';
        s2.style.opacity = '1';
      });
    });
  }

  // ============================================================
  // 2. Active section highlighting (top nav + floating pill)
  // ============================================================
  const sections  = document.querySelectorAll('section[id]');
  const navItems  = document.querySelectorAll('.nav-item[data-section]');
  const fnavLinks = document.querySelectorAll('.fnav-link');

  const observerCfg = { rootMargin: '-35% 0px -55% 0px', threshold: 0 };

  new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;

      navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.section === id);
      });

      fnavLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    });
  }, observerCfg).observe
    ? sections.forEach(s => new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navItems.forEach(item => item.classList.toggle('active', item.dataset.section === id));
          fnavLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
        });
      }, observerCfg).observe(s))
    : null;

  // ============================================================
  // 3. Scroll fade-in animation
  // ============================================================
  const fadeEls = document.querySelectorAll('.fade-up');

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  fadeEls.forEach(el => fadeObserver.observe(el));

  // ============================================================
  // 4. Three.js — Warm coral torus-ring 3D illustration
  //    (Matches Jeton's concentric disk / coin hero motif)
  // ============================================================
  const canvas = document.getElementById('canvas3d');
  if (canvas && typeof THREE !== 'undefined') {
    const parent = canvas.parentElement;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(55, parent.clientWidth / parent.clientHeight, 0.1, 100);
    camera.position.z = 3.5;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(parent.clientWidth, parent.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Group
    const group = new THREE.Group();
    scene.add(group);

    // Concentric torus rings — warm coral palette
    const ringData = [
      { r: 0.5,  tube: 0.04, color: 0xffffff, opacity: 0.9 },
      { r: 0.85, tube: 0.03, color: 0xfbdfd9, opacity: 0.8 },
      { r: 1.2,  tube: 0.03, color: 0xf8a4a4, opacity: 0.7 },
      { r: 1.55, tube: 0.025, color: 0xf87171, opacity: 0.55 },
      { r: 1.9,  tube: 0.02, color: 0xf73b20, opacity: 0.4  },
      { r: 2.25, tube: 0.015, color: 0xf73b20, opacity: 0.2 },
    ];

    const rings = ringData.map(({ r, tube, color, opacity }, i) => {
      const geo = new THREE.TorusGeometry(r, tube, 16, 100);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      // tilt each ring slightly for depth
      mesh.rotation.x = (i % 2 === 0 ? 0.3 : -0.2) + i * 0.05;
      mesh.rotation.y = i * 0.15;
      group.add(mesh);
      return mesh;
    });

    // Central glowing disk
    const diskGeo = new THREE.CircleGeometry(0.35, 64);
    const diskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 });
    const disk    = new THREE.Mesh(diskGeo, diskMat);
    group.add(disk);

    // Particle cloud
    const pCount  = 200;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const angle  = Math.random() * Math.PI * 2;
      const radius = 2.0 + Math.random() * 1.2;
      pPositions[i * 3]     = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat  = new THREE.PointsMaterial({ color: 0xffffff, size: 0.025, transparent: true, opacity: 0.55 });
    const points = new THREE.Points(pGeo, pMat);
    group.add(points);

    // Mouse tracking
    let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
    window.addEventListener('mousemove', e => {
      mouseX = (e.clientX / window.innerWidth)  * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    const clock = new THREE.Clock();

    const tick = () => {
      const t = clock.getElapsedTime();

      // Slow auto-rotate rings at different speeds
      rings.forEach((ring, i) => {
        ring.rotation.z = t * (0.08 + i * 0.012) * (i % 2 === 0 ? 1 : -1);
      });

      // Gentle group tilt from mouse
      targetX += (mouseX * 0.5 - targetX) * 0.04;
      targetY += (mouseY * 0.3 - targetY) * 0.04;
      group.rotation.y = targetX;
      group.rotation.x = -targetY;

      // Subtle pulse
      const s = 1 + Math.sin(t * 1.2) * 0.015;
      group.scale.set(s, s, s);

      points.rotation.y = t * 0.04;

      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener('resize', () => {
      camera.aspect = parent.clientWidth / parent.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(parent.clientWidth, parent.clientHeight);
    });
  }

  // ============================================================
  // 5. Contact form — toast notification
  // ============================================================
  const contactForm = document.getElementById('contact-form');
  const toast       = document.getElementById('toast');
  const toastMsg    = document.getElementById('toast-msg');

  if (contactForm && toast) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = (document.getElementById('name').value || 'there').trim();
      toastMsg.textContent = `Thanks ${name}, your message was sent!`;
      toast.classList.add('show');
      contactForm.reset();

      setTimeout(() => toast.classList.remove('show'), 4500);
    });
  }

  // ============================================================
  // 6. Skill cards — subtle hover lift (no tilt needed on clean white)
  // ============================================================
  // Nothing extra needed — handled in CSS via transition.

});
