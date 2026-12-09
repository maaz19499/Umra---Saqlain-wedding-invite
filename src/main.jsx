import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './style.css';

function PalaceScene() {
  const ref = useRef(null);

  useEffect(() => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    const el = ref.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 0.8, 13);
    camera.lookAt(0, 1, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    el.appendChild(renderer.domElement);

    const palace = new THREE.Group();
    scene.add(palace);

    scene.add(new THREE.AmbientLight(0xffe8bd, 2));
    const point = new THREE.PointLight(0xffcb84, 130, 40);
    point.position.set(0, 4, 6);
    scene.add(point);

    const gold = new THREE.MeshStandardMaterial({
      color: 0xcda560,
      metalness: 0.86,
      roughness: 0.25,
      emissive: 0x5f3a14,
      emissiveIntensity: 0.35,
    });

    function addArch(width, height, z, tubeRadius) {
      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * Math.PI;
        pts.push(new THREE.Vector3(width * Math.cos(t), height * Math.sin(t) + 0.7, z));
      }
      pts.unshift(new THREE.Vector3(width, -5, z));
      pts.push(new THREE.Vector3(-width, -5, z));
      const curve = new THREE.CatmullRomCurve3(pts);
      palace.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, tubeRadius, 10, false), gold));
    }

    for (let i = 0; i < 10; i++) {
      addArch(3.2 + i * 0.18, 4.2 + i * 0.18, -i * 0.22, i < 3 ? 0.045 : 0.032);
    }

    const lamps = [];
    const lampXs = [-5.1, -4.05, -3.1, 3.1, 4.05, 5.1];
    lampXs.forEach((x, idx) => {
      const group = new THREE.Group();
      group.position.set(x, idx % 2 === 0 ? 2.55 : 1.55, 0.2 - idx * 0.03);

      const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, idx % 2 === 0 ? 2.4 : 1.65, 6),
        new THREE.MeshBasicMaterial({ color: 0xcda560 })
      );
      chain.position.y = 1.1;
      group.add(chain);

      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.29, 0.72, 6, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xd9ae68, wireframe: true })
      );
      group.add(cage);

      const capTop = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.12, 6),
        new THREE.MeshBasicMaterial({ color: 0xd9ae68 })
      );
      capTop.position.y = 0.42;
      group.add(capTop);

      const capBottom = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.12, 6),
        new THREE.MeshBasicMaterial({ color: 0xd9ae68 })
      );
      capBottom.position.y = -0.42;
      capBottom.rotation.x = Math.PI;
      group.add(capBottom);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffdc9c })
      );
      group.add(bulb);

      const glow = new THREE.PointLight(0xffbf69, 4, 5);
      group.add(glow);

      scene.add(group);
      lamps.push(group);
    });

    const totalParticles = 1400;
    const coords = new Float32Array(totalParticles * 3);
    for (let i = 0; i < coords.length; i += 3) {
      coords[i] = (Math.random() - 0.5) * 24;
      coords[i + 1] = (Math.random() - 0.5) * 18;
      coords[i + 2] = (Math.random() - 0.5) * 18;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(coords, 3));
    const stars = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xf2d098, size: 0.03, opacity: 0.78, transparent: true })
    );
    scene.add(stars);

    function resize() {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = w < h ? 19 : 13;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf;

    function tick() {
      const t = reduced ? 0 : (performance.now() - start) / 1000;
      stars.rotation.y = t * 0.022;
      stars.position.y = Math.sin(t * 0.15) * 0.3;
      palace.rotation.y = Math.sin(t * 0.25) * 0.022;
      lamps.forEach((lamp, i) => {
        lamp.rotation.z = Math.sin(t * 0.8 + i * 0.8) * 0.12;
        lamp.position.y += Math.sin(t * 1.3 + i) * 0.0012;
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose?.());
        else obj.material?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="scene" ref={ref} />;
}

function useInvitationAudio() {
  const audioRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = new Audio('/music/atlasaudio-cinematic-wedding-645587.mp3');
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    const onCanPlay = () => setReady(true);
    el.addEventListener('canplaythrough', onCanPlay);
    audioRef.current = el;

    return () => {
      el.pause();
      el.src = '';
      el.removeEventListener('canplaythrough', onCanPlay);
    };
  }, []);

  const fadeTo = async (target) => {
    const el = audioRef.current;
    if (!el) return;

    const start = el.volume;
    const duration = 600;
    const started = performance.now();

    return new Promise((resolve) => {
      function animate(now) {
        const progress = Math.min(1, (now - started) / duration);
        el.volume = start + (target - start) * progress;
        if (progress < 1) requestAnimationFrame(animate);
        else resolve();
      }
      requestAnimationFrame(animate);
    });
  };

  const play = async () => {
    const el = audioRef.current;
    if (!el) return false;
    try {
      await el.play();
      await fadeTo(0.9);
      return true;
    } catch {
      return false;
    }
  };

  const pause = async () => {
    const el = audioRef.current;
    if (!el) return;
    await fadeTo(0);
    el.pause();
  };

  return { ready, play, pause };
}

const events = [
  {
    title: 'Nikah Ceremony',
    day: 'Saturday',
    date: '2nd January 2027',
    dateShort: '02',
    time: 'After Namaz-e-Maghrib',
    venue: 'Classic Function Hall',
    city: 'Mysore',
    address: 'Beside Siddiqia Arabic College, Bannimantap B Layout, Mysore–Bangalore Road, Mysore – 570015',
    dinner: 'Dinner after Nikah',
    map: 'Classic Function Hall Mysore',
  },
  {
    title: 'Valima Ceremony',
    day: 'Monday',
    date: '4th January 2027',
    dateShort: '04',
    time: '8:00 PM onwards',
    venue: 'Open Field',
    city: 'Nagamangala',
    address: 'Mandya Main Road, Nagamangala',
    dinner: 'Dinner from 8:00 PM onwards',
    map: 'Mandya Main Road Nagamangala',
  },
];

function HangingLamps() {
  return (
    <div className="decor-lamps" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((n) => (
        <div key={n} className={`decor-lamp lamp-${n + 1}`}>
          <span className="chain" />
          <span className="body" />
          <span className="glow" />
        </div>
      ))}
    </div>
  );
}

function FloatingPetals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, i) => (
        <span key={i} style={{ '--i': i }} />
      ))}
    </div>
  );
}

function App() {
  const [open, setOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [now, setNow] = useState(Date.now());
  const { ready, play, pause } = useInvitationAudio();

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const countdown = useMemo(() => {
    const left = Math.max(0, Math.floor((Date.parse('2027-01-02T00:00:00+05:30') - now) / 1000));
    return [
      Math.floor(left / 86400),
      Math.floor(left / 3600) % 24,
      Math.floor(left / 60) % 60,
      left % 60,
    ];
  }, [now]);

  async function enterInvitation() {
    setOpen(true);
    const started = await play();
    setMusicOn(started);
  }

  async function toggleMusic() {
    if (musicOn) {
      await pause();
      setMusicOn(false);
    } else {
      const started = await play();
      setMusicOn(started);
    }
  }

  async function shareInvitation() {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Umra weds Saqlain', url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Invitation link copied');
      }
    } catch {
      // user cancelled
    }
  }

  return (
    <>
      <PalaceScene />
      <FloatingPetals />

      <div className={`curtain ${open ? 'opened' : ''}`} aria-hidden={open}>
        <HangingLamps />
        <div className="seal-wrap">
          <div className="seal">
            <span className="seal-title">Umra weds Saqlain</span>
            <small>THE WEDDING INVITATION</small>
            <button onClick={enterInvitation} disabled={open}>
              Unveil the invitation <b>✦</b>
            </button>
            <small>WITH LOVE & DUAS</small>
          </div>
        </div>
      </div>

      <main inert={!open ? true : undefined}>
        <section className="hero">
          <HangingLamps />
          <div className="frame">
            <div className="arabic" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
            <p className="tiny">Together with their families</p>
            <p className="tiny">Request the honour of your presence</p>
            <h1>
              Umra Shariff <em>&</em> Syed Saqlain
            </h1>
            <div className="ornament">━━━━ ✦ ━━━━</div>

            <div className="hero-events">
              {events.map((e) => (
                <article key={e.title} className="hero-event">
                  <p className="eyebrow">{e.title}</p>
                  <h3>{e.date}</h3>
                  <p>{e.venue}</p>
                  <p className="muted-gold">{e.city}</p>
                </article>
              ))}
            </div>

            <a className="scroll" href="#blessing">
              Discover the celebration ↓
            </a>
          </div>
        </section>

        <section id="blessing" className="paper">
          <p className="eyebrow">In the name of Allah</p>
          <h2>A union blessed with love</h2>
          <p className="dua">
            “Ya Allah; Guide this marriage to the best of Happiness, Understanding, Prosperity and Success (Ameen).”
          </p>
          <div className="ornament">✦</div>
          <p>Mrs. &amp; Mr. Sardar Shariff</p>
          <p className="muted">Landlord, Gargeshwari, T. Narsipur Taluk</p>
          <p>
            have immense pleasure in inviting you to grace the auspicious occasion of the Nikah Ceremony of our niece.
          </p>

          <div className="families">
            <article>
              <p className="eyebrow">The bride</p>
              <h3>Umra Shariff</h3>
              <p>D/o Late Janab Mushir Shariff Saheb, Gargeshwari</p>
              <p>Paternal Grand D/o Late Janab M. Basheer Ahmed Saheb, Gargeshwari</p>
              <p>Maternal Grand D/o Late Janab K. Hafiz Ur Rahaman Saheb</p>
            </article>
            <article>
              <p className="eyebrow">The groom</p>
              <h3>Syed Saqlain</h3>
              <p>Prop. S.S. Wholesale Mart &amp; Home Appliances</p>
              <p>S/o Late Janab Syed Saleem Saheb, New Muslim Block, Mandya Road, Nagamangala</p>
              <p>Paternal Grand S/o Late Janab Syed Yusuf Saheb</p>
              <p>Maternal Grand S/o Late Janab Alhaj Sabjan Mulk Saheb</p>
            </article>
          </div>
        </section>

        <section className="celebration">
          <p className="eyebrow">Insha Allah</p>
          <h2>The celebrations</h2>
          <div className="events">
            {events.map((e) => (
              <article key={e.title}>
                <p className="eyebrow">{e.day}</p>
                <div className="number">{e.dateShort}</div>
                <p className="eyebrow">January 2027</p>
                <h3>{e.title}</h3>
                {e.dateShort === '02' && <p>23rd Rajjab 1448 Hijri (as printed on invitation)</p>}
                <p>{e.time}</p>
                <div className="ornament">✦</div>
                <h4>{e.venue}</h4>
                <p>{e.address}</p>
                <p>{e.dinner}</p>
                <a
                  className="button"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.map)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions ↗
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="final">
          <p className="eyebrow">Counting down to the wedding day</p>
          <div className="count">
            {countdown.map((value, i) => (
              <div key={i}>
                <strong>{String(value).padStart(2, '0')}</strong>
                <small>{['Days', 'Hours', 'Minutes', 'Seconds'][i]}</small>
              </div>
            ))}
          </div>
          <h2>With love &amp; prayers</h2>
          <p>We look forward to celebrating with you.</p>
          <button onClick={shareInvitation}>Share invitation ↗</button>
        </section>
      </main>

      {open && (
        <button className="music" aria-label={musicOn ? 'Pause music' : 'Play music'} onClick={toggleMusic}>
          {musicOn ? '♫ Pause music' : '♪ Play music'}
        </button>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
