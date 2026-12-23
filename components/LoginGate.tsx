'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ClipboardList,
  Clock,
  Crown,
  Eye,
  EyeOff,
  FileText,
  Gem,
  History,
  Lock,
  Mail,
  Package,
  PackageCheck,
  Receipt,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import type { PublicUser } from '@/lib/types';

type GateStep = 'hero' | 'form' | 'fail' | 'welcome';

interface LoginGateProps {
  initialUser?: PublicUser | null;
  onAuthenticated: (user: PublicUser) => void;
}

export function LoginGate({ onAuthenticated }: LoginGateProps) {
  const [step, setStep] = useState<GateStep>('hero');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<PublicUser | null>(null);
  const [nodesFallen, setNodesFallen] = useState(false);

  const auraRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const nodesFallenRef = useRef(false);

  useEffect(() => {
    nodesFallenRef.current = nodesFallen;
  }, [nodesFallen]);

  useEffect(() => {
    if (step === 'form') {
      const t = setTimeout(() => emailInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [step]);

  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) return;
    const nodes = Array.from(
      ambient.querySelectorAll<HTMLElement>('.login-floating-node')
    );
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      nodes.forEach((node) => {
        const tilt = parseFloat(node.dataset.tilt || '0');
        node.style.transform = `rotate(${tilt}deg)`;
      });
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerPxX = -9999;
    let pointerPxY = -9999;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerPxX = e.clientX;
      pointerPxY = e.clientY;
      if (auraRef.current) {
        auraRef.current.style.setProperty('--mx', `${e.clientX}px`);
        auraRef.current.style.setProperty('--my', `${e.clientY}px`);
      }
    };

    const onMouseLeave = () => {
      targetX = 0;
      targetY = 0;
      pointerPxX = -9999;
      pointerPxY = -9999;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    const tick = (now: number) => {
      if (!nodesFallenRef.current) {
        const t = now * 0.001;
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        nodes.forEach((node) => {
          const depth = parseFloat(node.dataset.depth || '20');
          const rot = parseFloat(node.dataset.rot || '6');
          const tilt = parseFloat(node.dataset.tilt || '0');
          const phase = parseFloat(node.dataset.phase || '0');
          const floatX = Math.sin(t * 0.9 + phase) * 5;
          const floatY = Math.cos(t * 1.1 + phase) * 6;
          let dx = currentX * depth + floatX;
          let dy = currentY * depth + floatY;
          let scale = 1;
          const rect = node.getBoundingClientRect();
          if (rect.width > 0) {
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const distX = cx - pointerPxX;
            const distY = cy - pointerPxY;
            const dist = Math.hypot(distX, distY);
            if (dist < 170 && dist > 0) {
              const push = (1 - dist / 170) * 22;
              dx += (distX / dist) * push;
              dy += (distY / dist) * push;
              scale = 1 + (1 - dist / 170) * 0.16;
            }
          }
          const angle = tilt + currentX * rot + Math.sin(t * 0.7 + phase) * 2.5;
          node.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) {
        setNodesFallen(true);
        setStep('fail');
        return;
      }
      const data = (await res.json()) as { user: PublicUser };
      setWelcomeUser(data.user);
      setEmail('');
      setPassword('');
      setStep('welcome');
    } catch {
      setNodesFallen(true);
      setStep('fail');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="loginGate"
      className="login-atmosphere fixed inset-0 z-50 overflow-y-auto overflow-x-hidden"
    >
      <div
        ref={auraRef}
        id="login-cursor-aura"
        className="fixed inset-0 pointer-events-none z-0 login-cursor-aura"
        aria-hidden="true"
      />

      {/* Ambient Cursor-Reactive Jewellery, Order & History Sticker Icons */}
      <div
        ref={ambientRef}
        id="ambient-jewellery-layer"
        className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${nodesFallen ? 'login-nodes-fallen' : ''}`}
        aria-hidden="true"
      >
        <div
          className="login-floating-node absolute top-[10%] left-[7%] w-14 h-14 rounded-[18px] flex items-center justify-center opacity-95 bg-[#D8EEFB]"
          data-depth="26"
          data-rot="8"
          data-tilt="-10"
          data-phase="0.2"
        >
          <span className="absolute -inset-1 rounded-[18px] border border-[#D8EEFB] login-signal-ring" />
          <Gem className="w-7 h-7 text-[#0B0B0F]" strokeWidth={2.2} />
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[7%] left-[25%] w-11 h-11 rounded-full bg-surface items-center justify-center opacity-40"
          data-depth="14"
          data-rot="5"
          data-tilt="12"
          data-phase="1.1"
        >
          <History className="w-5 h-5 text-[#3F4350]" strokeWidth={2} />
        </div>

        <div
          className="login-floating-node hidden lg:flex absolute top-[8%] right-[27%] w-12 h-12 rounded-[18px] items-center justify-center opacity-70 bg-[#D4E86A]"
          data-depth="-16"
          data-rot="-6"
          data-tilt="-8"
          data-phase="1.6"
        >
          <Sparkles className="w-6 h-6 text-[#4A5A12]" strokeWidth={2.1} />
        </div>

        <div
          className="login-floating-node absolute top-[12%] right-[8%] rounded-full px-4 py-2 flex items-center gap-1.5 opacity-95 bg-[#E3F6EC]"
          data-depth="-28"
          data-rot="-9"
          data-tilt="7"
          data-phase="2.0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#2FA66A]" />
          <PackageCheck className="w-5 h-5 text-[#15633B]" strokeWidth={2.2} />
          <span className="font-semibold text-label-md hidden sm:inline text-[#15633B]">
            Live Orders
          </span>
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[26%] left-[14%] w-10 h-10 rounded-full items-center justify-center opacity-45 bg-[#F1EDFB]"
          data-depth="18"
          data-rot="7"
          data-tilt="14"
          data-phase="2.4"
        >
          <ShoppingBag className="w-5 h-5 text-[#3F4350]" strokeWidth={2} />
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[41%] left-[5%] rounded-[18px] bg-surface px-4 py-2 items-center gap-1.5 opacity-90"
          data-depth="22"
          data-rot="-6"
          data-tilt="-6"
          data-phase="2.8"
        >
          <ClipboardList className="w-6 h-6 text-[#0B0B0F]" strokeWidth={2} />
          <span className="font-medium text-label-md hidden lg:inline text-[#0B0B0F]">
            Order Sheet
          </span>
        </div>

        <div
          className="login-floating-node hidden lg:flex absolute top-[27%] right-[14%] w-11 h-11 rounded-[18px] bg-surface items-center justify-center opacity-40"
          data-depth="-14"
          data-rot="5"
          data-tilt="-14"
          data-phase="3.1"
        >
          <Scale className="w-5 h-5 text-[#3F4350]" strokeWidth={2} />
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[43%] right-[5%] rounded-[18px] px-4 py-2 items-center gap-1.5 opacity-95 bg-[#F1EDFB]"
          data-depth="30"
          data-rot="11"
          data-tilt="8"
          data-phase="3.5"
        >
          <Store className="w-6 h-6 text-[#0B0B0F]" strokeWidth={2} />
          <span className="font-medium text-label-md hidden lg:inline text-[#0B0B0F]">
            Karigar Hub
          </span>
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[62%] left-[9%] w-14 h-14 rounded-full items-center justify-center opacity-85 bg-[#FFEDE9]"
          data-depth="-24"
          data-rot="-8"
          data-tilt="-10"
          data-phase="4.2"
        >
          <span
            className="absolute -inset-1 rounded-full border login-signal-ring"
            style={{
              borderColor: 'rgba(242,88,58,0.4)',
              animationDelay: '1.1s',
            }}
          />
          <Crown className="w-7 h-7 text-[#F2583A]" strokeWidth={2.1} />
        </div>

        <div
          className="login-floating-node hidden md:flex absolute top-[63%] right-[10%] w-14 h-14 p-2 rounded-[18px] items-center justify-center opacity-65 bg-[#D8EEFB]"
          data-depth="-20"
          data-rot="10"
          data-tilt="12"
          data-phase="4.9"
        >
          <Truck className="w-6 h-6 text-[#0B0B0F]" strokeWidth={2.1} />
        </div>

        <div
          className="login-floating-node absolute bottom-[12%] left-[8%] rounded-full bg-surface px-4 py-2 flex items-center gap-1.5 opacity-95"
          data-depth="26"
          data-rot="6"
          data-tilt="-5"
          data-phase="5.4"
        >
          <Package className="w-5 h-5 text-[#F2583A]" strokeWidth={2.2} />
          <span className="font-medium text-label-md hidden sm:inline text-[#0B0B0F] tabular-nums">
            355 pcs
          </span>
        </div>

        <div
          className="login-floating-node hidden lg:flex absolute bottom-[10%] left-[27%] w-10 h-10 rounded-full items-center justify-center opacity-40 bg-[#E3F6EC]"
          data-depth="14"
          data-rot="-6"
          data-tilt="10"
          data-phase="0.5"
        >
          <Receipt className="w-4 h-4 text-[#15633B]" strokeWidth={2} />
        </div>

        <div
          className="login-floating-node hidden lg:flex absolute bottom-[10%] right-[28%] w-11 h-11 rounded-[18px] bg-surface items-center justify-center opacity-60"
          data-depth="-16"
          data-rot="-7"
          data-tilt="-9"
          data-phase="0.8"
        >
          <Clock className="w-5 h-5 text-[#3F4350]" strokeWidth={2} />
        </div>

        <div
          className="login-floating-node absolute bottom-[13%] right-[8%] w-14 h-14 rounded-[18px] bg-surface flex items-center justify-center opacity-90"
          data-depth="-24"
          data-rot="-9"
          data-tilt="9"
          data-phase="1.9"
        >
          <History className="w-6 h-6 text-[#0B0B0F]" strokeWidth={2.1} />
        </div>

        <div
          className="login-floating-node hidden xl:flex absolute bottom-[25%] right-[19%] w-10 h-10 rounded-full items-center justify-center opacity-45 bg-[#FEF3DC]"
          data-depth="16"
          data-rot="8"
          data-tilt="-12"
          data-phase="3.9"
        >
          <FileText className="w-4 h-4 text-[#835400]" strokeWidth={2} />
        </div>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen">
        {/* STEP 1: Hero View */}
        {step === 'hero' ? (
          <div
            id="login-view-hero"
            className="w-full flex flex-col items-center text-center"
          >
            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-full bg-surface px-2 py-1 login-pill-shadow mb-5"
            >
              <span className="rounded-full px-2 py-0.5 text-label-sm uppercase bg-[#D4E86A] text-[#4A5A12]">
                NEW
              </span>
              <span className="text-body-sm pr-1 text-[#3F4350]">
                WhatsApp order sheets &amp; karigar tracking
              </span>
            </div>
            <h1 className="login-hero-display max-w-4xl text-balance mb-4">
              Every jewellery order, tracked to perfection
            </h1>
            <p className="login-hero-body max-w-[600px] text-pretty mb-6">
              Track jewellery reorders, gram weights, karigar deliveries, and
              WhatsApp dispatches in one calm workspace.
            </p>
            <div className="flex items-center justify-center">
              <button
                id="login-hero-btn"
                type="button"
                onClick={() => setStep('form')}
                className="group login-cta-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full transition-colors bg-[#F2583A]"
                  aria-hidden="true"
                />
                <span className="text-label-lg">Login</span>
                <ArrowUp
                  className="w-4 h-4 rotate-45 opacity-70 group-hover:opacity-100 transition-opacity"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        ) : null}

        {/* STEP 2: Email & Password Login View */}
        {step === 'form' ? (
          <div
            id="login-view-form"
            className="w-full max-w-[600px] flex flex-col items-center text-center gap-5"
          >
            <div className="flex flex-col items-center gap-2">
              <h2 className="login-hero-display text-balance">Log In</h2>
              <p className="login-hero-body max-w-[540px] text-pretty">
                Sign in with your employee email and password to manage
                jewellery orders, karigar sheets, and delivery history.
              </p>
            </div>

            <form
              id="gate-login-form"
              onSubmit={handleSubmit}
              className="w-full max-w-[440px] flex flex-col items-center gap-4"
            >
              <label className="w-full rounded-full p-1 login-capsule transition-all">
                <span className="w-full flex items-center gap-2 rounded-full px-4 py-2 login-capsule-inner">
                  <span
                    className="w-9 h-9 rounded-full border border-surface flex items-center justify-center shrink-0 bg-[#D8EEFB]/80 text-[#0B0B0F]"
                    aria-hidden="true"
                  >
                    <Mail className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <input
                    ref={emailInputRef}
                    id="gate-email-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter employee email"
                    className="w-full border-0 bg-transparent p-0 text-body-md text-[#0B0B0F] placeholder:text-[#3F4350]/60 focus:outline-none focus:ring-0"
                  />
                </span>
              </label>

              <label className="w-full rounded-full p-1 login-capsule transition-all">
                <span className="w-full flex items-center gap-2 rounded-full px-4 py-2 login-capsule-inner">
                  <span
                    className="w-9 h-9 rounded-full border border-surface flex items-center justify-center shrink-0 bg-[#F1EDFB]/90 text-[#0B0B0F]"
                    aria-hidden="true"
                  >
                    <Lock className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <input
                    id="gate-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border-0 bg-transparent p-0 text-body-md text-[#0B0B0F] placeholder:text-[#3F4350]/60 focus:outline-none focus:ring-0"
                  />
                  <button
                    id="gate-toggle-password-btn"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 text-[#3F4350] hover:text-[#0B0B0F] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={2} />
                    )}
                  </button>
                </span>
              </label>

              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  id="gate-back-btn"
                  type="button"
                  onClick={() => setStep('hero')}
                  className="inline-flex items-center justify-center rounded-full px-5 py-4 login-pill-shadow transition-colors bg-white/55 text-[#3F4350] hover:bg-white/80 cursor-pointer"
                >
                  <span className="text-label-lg">Back</span>
                </button>
                <button
                  id="gate-submit-btn"
                  type="submit"
                  disabled={submitting}
                  className="group login-cta-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 cursor-pointer disabled:opacity-70"
                >
                  <span className="text-label-lg">
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </span>
                  <ArrowUp
                    className="w-4 h-4 rotate-90 opacity-70 group-hover:opacity-100 transition-opacity"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {/* STEP 3A: Failed Login View */}
        {step === 'fail' ? (
          <div
            id="login-view-fail"
            className="w-full max-w-[460px] flex flex-col items-center text-center gap-5"
          >
            <div className="relative w-24 h-24 flex items-center justify-center">
              <span
                className="absolute inset-0 rounded-full bg-[#FDE7E8]/60"
                aria-hidden="true"
              />
              <div className="relative w-20 h-20 rounded-[24px] login-pill-shadow flex items-center justify-center -rotate-6 bg-[#FDE7E8] text-[#92011A] border-[3px] border-white">
                <ShieldAlert
                  className="w-10 h-10"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-surface login-pill-shadow flex items-center justify-center"
                  aria-hidden="true"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D]" />
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-headline-lg text-[#0B0B0F]">
                Invalid email or password
              </h2>
              <p className="text-body-md text-[#3F4350]">
                Employee credentials did not match. Please check and try again.
              </p>
            </div>
            <button
              id="gate-retry-btn"
              type="button"
              onClick={() => {
                setNodesFallen(false);
                setStep('form');
              }}
              className="group login-cta-btn-error inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 cursor-pointer"
            >
              <RefreshCw
                className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-label-lg">Try again</span>
            </button>
          </div>
        ) : null}

        {/* STEP 3B: Success View */}
        {step === 'welcome' && welcomeUser ? (
          <div
            id="login-view-welcome"
            className="w-full max-w-[560px] flex flex-col items-center text-center gap-5"
          >
            <div className="relative w-24 h-24 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full login-net-ring-1 bg-[#E3F6EC]" />
              <span className="absolute inset-0 rounded-full login-net-ring-2 bg-[#D8EEFB]" />
              <div className="relative w-20 h-20 rounded-full login-pill-shadow flex items-center justify-center bg-[#E3F6EC] text-[#15633B] border-[3px] border-white">
                <Gem className="w-9 h-9" strokeWidth={2} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-label-md text-[#15633B]">
                Signed In · Session Verified
              </span>
              <h2
                id="gate-welcome-title"
                className="text-headline-lg text-[#0B0B0F]"
              >
                Welcome, {welcomeUser.name}
              </h2>
              <p
                id="gate-welcome-subtitle"
                className="text-body-md text-[#3F4350]"
              >
                Signed in as {welcomeUser.role}. Your jewellery orders, karigar
                sheets, and delivery history are ready.
              </p>
            </div>
            <button
              id="gate-open-orders-btn"
              type="button"
              onClick={() => onAuthenticated(welcomeUser)}
              className="login-cta-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 cursor-pointer"
            >
              <span className="text-label-lg">Open Orders</span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
