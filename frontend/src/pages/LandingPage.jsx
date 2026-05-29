import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import { ArrowRight, Upload, Database, Image, FileText, Video, Folder, Layers } from 'lucide-react';
import { Button } from '../design-system/index.js';

const FLOATING_ASSETS = [
  { icon: Image,    color: '#00D4FF', x: -260, y: -130, delay: 0,    size: 56 },
  { icon: Video,    color: '#FF00E5', x:  240, y:  -90, delay: 0.08, size: 48 },
  { icon: FileText, color: '#CCFF00', x: -120, y:  110, delay: 0.16, size: 44 },
  { icon: Image,    color: '#FF6B00', x:  290, y:  -50, delay: 0.24, size: 52 },
  { icon: Folder,   color: '#00D4FF', x: -300, y:  130, delay: 0.32, size: 40 },
  { icon: Video,    color: '#CCFF00', x:  110, y: -190, delay: 0.40, size: 44 },
  { icon: FileText, color: '#FF00E5', x:  -60, y:  170, delay: 0.48, size: 48 },
  { icon: Layers,   color: '#00D4FF', x:  250, y:  120, delay: 0.56, size: 40 },
  { icon: Image,    color: '#FF6B00', x: -180, y:  -60, delay: 0.64, size: 36 },
  { icon: Database, color: '#CCFF00', x:  160, y:  160, delay: 0.72, size: 36 },
];

export function LandingPage() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const navigated = useRef(false);

  // Track scroll progress over the full 250vh scrollable container.
  // offset: ['start start', 'end end'] means 0 = top aligned, 1 = bottom aligned.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // ── Grid: rockets from 1× → 14× (the "fly-through" zoom) ──────────────
  // Easing is intentionally non-linear: slow build for the first 60%, then
  // it accelerates sharply — simulating camera acceleration into the scene.
  const gridScale = useTransform(
    scrollYProgress,
    [0, 0.5, 0.8, 1],
    [1, 2.2, 5, 14],
  );

  // ── Hero text: fades out early so it doesn't obstruct the zoom rush ────
  const heroOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const heroY       = useTransform(scrollYProgress, [0, 0.3],  [0, -60]);

  // ── Scroll hint: fades immediately ────────────────────────────────────
  const hintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  // ── Portal overlay: appears at the end — the "entering the room" flash ─
  // Colour matches the landing page background so it's invisible when
  // transparent and acts as a seamless curtain for the route swap.
  const portalOpacity = useTransform(scrollYProgress, [0.7, 0.96], [0, 1]);

  // ── Auto-navigate at 88% scroll ────────────────────────────────────────
  // The portal overlay is ~80% opaque by then, hiding the React route swap.
  // replace:true prevents the browser back button re-triggering the fly-in.
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v >= 0.88 && !navigated.current) {
      navigated.current = true;
      navigate('/dashboard', { replace: true });
    }
  });

  return (
    // 250vh gives enough scroll distance for the zoom to feel gradual at first
    // and dramatic at the end without requiring aggressive finger movement.
    <div ref={containerRef} style={{ height: '250vh', background: '#0A0A0A' }}>
      {/* ── Sticky viewport — the "camera window" ─────────────────────── */}
      <div
        className="sticky top-0 overflow-hidden flex items-center justify-center"
        style={{ height: '100vh' }}
      >
        {/* Background grid lines — creates the "infinite space" feeling */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),' +
              'linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* ── Floating asset icons — THE thing that zooms ────────────── */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{ scale: gridScale }}
        >
          {FLOATING_ASSETS.map(({ icon: Icon, color, x, y, delay, size }, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `calc(50% + ${x}px)`,
                top:  `calc(50% + ${y}px)`,
                transform: 'translate(-50%, -50%)',
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.9, scale: 1 }}
              transition={{ duration: 0.5, delay }}
            >
              <motion.div
                className="border-4 flex items-center justify-center"
                style={{
                  width:           size + 28,
                  height:          size + 28,
                  borderColor:     `${color}44`,
                  backgroundColor: `${color}12`,
                  boxShadow:       `6px 6px 0px ${color}`,
                }}
                // Gentle float — contributes to the "living space" feel
                animate={{ y: [0, -10, 0], rotate: [0, 1.5, -1.5, 0] }}
                transition={{
                  duration: 3.2 + i * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Icon size={size * 0.55} style={{ color }} />
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Hero text ──────────────────────────────────────────────────── */}
        <motion.div
          className="relative z-10 text-center px-6 select-none"
          style={{ opacity: heroOpacity, y: heroY }}
        >
          <motion.p
            className="font-mono text-[11px] uppercase tracking-[0.4em] mb-6"
            style={{ color: '#00D4FF' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            // Eccentric — Digital Asset Management
          </motion.p>

          <motion.h1
            className="font-display font-black uppercase leading-none mb-4 text-white"
            style={{
              fontSize: 'clamp(52px, 10vw, 120px)',
              letterSpacing: '-0.03em',
              textShadow: '8px 8px 0px rgba(0,212,255,0.25)',
            }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            Every Asset.
            <br />
            <span style={{ color: '#00D4FF', textShadow: '8px 8px 0px #00D4FF35' }}>
              One Place.
            </span>
          </motion.h1>

          <motion.p
            className="font-mono text-[13px] uppercase tracking-[0.25em] mb-10"
            style={{ color: '#666' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            manage · search · distribute
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
          >
            {/* Primary CTA — instant navigation without scroll */}
            <Button
              variant="primary"
              size="lg"
              icon={<ArrowRight size={16} />}
              onClick={() => navigate('/dashboard')}
            >
              Explore Assets
            </Button>

            <Button
              variant="ghost"
              size="lg"
              icon={<Upload size={16} />}
              onClick={() => navigate('/dashboard?upload=1')}
              className="text-white border-white"
            >
              Upload Now
            </Button>
          </motion.div>
        </motion.div>

        {/* ── Scroll hint ──────────────────────────────────────────────── */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
          style={{ opacity: hintOpacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <motion.div
            className="flex flex-col items-center gap-1"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, transparent, #555)' }} />
            <div className="w-1.5 h-1.5 border border-[#555]" style={{ transform: 'rotate(45deg)' }} />
          </motion.div>
          <span className="font-mono text-[9px] uppercase tracking-[0.35em]" style={{ color: '#444' }}>
            Scroll to enter
          </span>
        </motion.div>

        {/* ── Portal overlay — the "entering the room" curtain ──────────
             Opaque colour matches landing bg (#0A0A0A) so it's invisible
             when transparent and acts as a seamless curtain for the route
             swap. The dashboard renders behind this before it fades out. */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: '#0A0A0A',
            opacity: portalOpacity,
            zIndex: 50,
          }}
        />
      </div>
    </div>
  );
}
