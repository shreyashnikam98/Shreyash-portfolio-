import { useEffect, useRef } from 'react';

const VIDEO = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e859f229-8ebd-43fb-a5a0-58006ba75327.mp4';
const POSTER = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/18edb5bc-bb71-470c-bfd1-b36717d84fb9.png';

export default function SellixBackground() {
  const first = useRef(null);
  const second = useRef(null);
  useEffect(() => {
    const a = first.current, b = second.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stopVideo = () => {};

    if (a && b) {
      if (reduced) {
        a.removeAttribute('autoplay');
        a.pause();
        b.pause();
        try { a.currentTime = 0; } catch {}
      } else {
        let current = a, next = b, swapping = false;
        const play = video => video.play()?.catch(() => {});
        const tick = () => {
          if (swapping || !current.duration || current.duration - current.currentTime > .9) return;
          swapping = true;
          const outgoing = current;
          next.currentTime = 0;
          play(next);
          next.classList.add('is-active');
          outgoing.classList.remove('is-active');
          [current, next] = [next, outgoing];
          window.setTimeout(() => { outgoing.pause(); outgoing.currentTime = 0; swapping = false; }, 1000);
        };
        play(a);
        a.addEventListener('timeupdate', tick);
        b.addEventListener('timeupdate', tick);
        stopVideo = () => { a.removeEventListener('timeupdate', tick); b.removeEventListener('timeupdate', tick); a.pause(); b.pause(); };
      }
    }

    const sections = [...document.querySelectorAll('.section')];
    const reveal = section => {
      [...section.children].forEach((child, index) => child.style.setProperty('--sequence-index', index));
      section.classList.add('is-sequenced');
    };

    if (reduced || !('IntersectionObserver' in window)) {
      sections.forEach(reveal);
      return stopVideo;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .14, rootMargin: '0px 0px -8% 0px' });
    sections.forEach(section => observer.observe(section));

    return () => { observer.disconnect(); stopVideo(); };
  }, []);
  return <div className="sellix-bg" aria-hidden="true"><video ref={first} className="sellix-video is-active" autoPlay muted loop playsInline preload="auto" poster={POSTER}><source src={VIDEO} type="video/mp4" /></video><video ref={second} className="sellix-video" muted loop playsInline preload="auto" poster={POSTER}><source src={VIDEO} type="video/mp4" /></video></div>;
}
