"use client";

import Link from "next/link";
import { Cinzel, Great_Vibes } from "next/font/google";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Pencil,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { formatSpecialDate } from "@/lib/date";
import { WEDDING_BASE_PRICE } from "@/lib/pricing";
import type { WebsiteData, WebsiteExtraData } from "@/types/website";
import {
  format12Hour,
  SaveTheDateScratchCard,
  type GatewayEditSection,
} from "./RoyalGatewayTemplate";
import { trackEvent } from "@/lib/analytics";
import { useInvitationReel } from "./useInvitationReel";
import styles from "./KedarnathTemplate.module.css";

const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--k-script" });
const capitals = Cinzel({ subsets: ["latin"], weight: ["600", "700"], variable: "--k-caps" });
const art = "/images/kedarnath";
const ceremonyMs = 1550;
const ramArtDir = "/images/ram-mandir";
const ramPortraitMedia = "(max-width: 767px) and (orientation: portrait)";

function RamScenery({ scene }: { scene: "mandap" | "sarayu" }) {
  const closing = scene === "sarayu";
  return (
    <figure className={closing ? styles.ramClosingArt : styles.ramCeremonyArt}>
      <picture>
        <source
          media={ramPortraitMedia}
          width={720}
          height={1080}
          srcSet={`${ramArtDir}/${closing ? "river-ghats-mobile" : "mandap-courtyard-mobile"}.webp`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${ramArtDir}/${closing ? "river-ghats" : "mandap-courtyard"}.webp`}
          alt={closing ? "Illustrated Sarayu ghats and floating diyas at dusk" : "Illustrated sandstone wedding mandap decorated with marigolds"}
          width={1200}
          height={800}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <figcaption className={styles.ramArtworkCaption}>
        <span>{closing ? "By the Sarayu" : "The wedding celebrations"}</span>
        <strong>{closing ? "A Blessing in Every Light" : "Under the Marigolds"}</strong>
      </figcaption>
    </figure>
  );
}
type Props = {
  website: WebsiteData;
  initialOpened: boolean;
  isDemo: boolean;
  previewMode: boolean;
  onEditSection?: (section: GatewayEditSection) => void;
};

function Trishul() {
  return (
    <svg
      viewBox="0 0 180 56"
      className={styles.trishul}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="M0 29h66m48 0h66M24 29q14-8 29 0t16-4M156 29q-14-8-29 0t-16-4" strokeWidth=".9" />
      <path
        fill="currentColor"
        stroke="none"
        d="m90 0 4 11-3 6v10c11-1 12-9 10-15l-3 3 2-11 7 9-4-1c5 11-3 17-12 18v20l-1 6-1-6V30c-9-1-17-7-12-18l-4 1 7-9 2 11-3-3c-2 6-1 14 10 15V17l-3-6zM12 26l6 3-6 3-6-3zm156 0 6 3-6 3-6-3z"
      />
      <path d="m83 33 14 9v-9l-14 9zM85 35v5m10-5v5" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function Diya({ decorative = true }: { decorative?: boolean }) {
  return (
    <svg viewBox="0 0 180 56" className={styles.trishul} fill="none" stroke="currentColor" aria-hidden={decorative}>
      <path d="M3 31h57m60 0h57M27 30l4-3 4 3-4 3-4-3zm118 0 4-3 4 3-4 3-4-3z" />
      <path d="M90 3c7 9 10 12 10 17a10 10 0 1 1-20 0c0-5 3-8 10-17Z" fill="currentColor" stroke="none" />
      <path d="M64 31h52c-5 12-15 17-26 17S69 43 64 31Zm12 21h28" strokeWidth="2" />
    </svg>
  );
}

// Keep each name intact so cursive ligatures and Indic scripts shape correctly.
function Signature({ name }: { name: string }) {
  return (
    <span className={styles.signature}>
      <span className={styles.ink}>{name}</span>
    </span>
  );
}

function Names({ sender, partner, compact }: WebsiteData["names"] & { compact: boolean }) {
  return (
    <h1 className={compact ? styles.compact : undefined} aria-label={`${sender} & ${partner}`}>
      <Signature name={sender} />
      <em>&amp;</em>
      <Signature name={partner} />
    </h1>
  );
}

// Entrances play only once per visit. Parallax responds continuously in both directions.
function Scene({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: "0px 0px -72px 0px" });
  return (
    <div ref={ref} className={styles.scene} data-visible={visible}>
      {children}
    </div>
  );
}

function Petals() {
  return (
    <div aria-hidden="true" className={styles.petals}>
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            animationDelay: `-${i * 1.71}s`,
            animationDuration: `${9 + ((i * 7) % 11)}s`,
          }}
        />
      ))}
    </div>
  );
}

function BrassBell() {
  const id = useId();
  return (
    <svg className={styles.bell} aria-hidden="true" viewBox="0 0 40 48" fill={`url(#${id})`}>
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#703913" />
          <stop offset=".22" stopColor="#c28a3f" />
          <stop offset=".42" stopColor="#ffe5a1" />
          <stop offset=".67" stopColor="#bc7425" />
          <stop offset=".89" stopColor="#8d511e" />
          <stop offset="1" stopColor="#f1c782" />
        </linearGradient>
      </defs>
      <g stroke="#905120" strokeWidth=".85">
        <path d="M19 0h2v10h-2z" />
        <circle cx="20" cy="10" r="3" />
        <circle cx="20" cy="42" r="3.8" />
        <path d="M4 38c8-6 0-24 16-25 16 1 8 19 16 25Z" />
        <ellipse cx="20" cy="39" rx="17" ry="3" />
        <path d="M14 14h12v3H14zM10 24q10-2 20 0v2q-10-2-20 0z" />
      </g>
      <path d="M8 36q12-3 24 0" fill="none" stroke="#ffdf8e" />
    </svg>
  );
}

function Countdown({ date, time }: { date: string; time?: string }) {
  // The ceremony takes place in India even when a guest opens the link overseas.
  const target = Date.parse(`${date}T${time || "00:00"}:00+05:30`);
  const [remaining, setRemaining] = useState<number | null>(null);
  const clock = useRef<HTMLDListElement>(null);
  const visible = useInView(clock, { margin: "100px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!Number.isFinite(target)) return;
    let timer: number;
    const update = () => {
      const ms = target - Date.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      if (visible && ms > 0) timer = window.setTimeout(update, (ms % 1000) + 1);
    };
    update();
    return () => window.clearTimeout(timer);
  }, [target, visible]);

  if (!Number.isFinite(target) || remaining === 0) return null;
  const seconds = remaining ?? 0;
  const values = [seconds / 86400, (seconds / 3600) % 24, (seconds / 60) % 60, seconds % 60];
  return (
    <motion.dl
      ref={clock}
      className={styles.countdown}
      aria-label="Time until the wedding"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true }}
      variants={{ shown: { transition: { staggerChildren: reduce ? 0 : 0.11 } } }}
    >
      {["Days", "Hours", "Minutes", "Seconds"].map((unit, i) => {
        const value = remaining === null ? "–" : String(Math.floor(values[i])).padStart(2, "0");
        return (
          <motion.div
            key={unit}
            variants={{
              hidden: { y: 24, opacity: 0, rotateX: -55 },
              shown: { y: 0, opacity: 1, rotateX: 0 },
            }}
            transition={{ duration: reduce ? 0 : 0.85, ease: [0.2, 0.8, 0.25, 1] }}
          >
            <dt><BrassBell />{unit}</dt>
            <dd data-long={value.length > 3}>
              <AnimatePresence initial={false} mode="wait">
                <motion.span
                  key={value}
                  initial={{ opacity: 0, rotateX: -85 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={{ opacity: 0, rotateX: 85, transition: { duration: reduce ? 0 : 0.14 } }}
                  transition={{ duration: reduce ? 0 : 0.28, ease: "easeOut" }}
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </dd>
          </motion.div>
        );
      })}
    </motion.dl>
  );
}

function Portrait({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const turn = useTransform(scrollYProgress, [0, 0.45, 1], [-14, 0, 10]);
  const tilt = useTransform(scrollYProgress, [0, 0.45, 1], [8, 0, -7]);
  const reflection = useTransform(scrollYProgress, [0.08, 0.85], ["-115%", "115%"]);
  return (
    <figure ref={frame} className={styles.keepsake}>
      <motion.div
        className={styles.frame}
        style={reduce ? undefined : { rotateY: turn, rotateX: tilt }}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} loading="lazy" alt={alt} />
          {!reduce && <motion.span aria-hidden="true" style={{ x: reflection }} />}
        </div>
      </motion.div>
    </figure>
  );
}

function Ceremonies({
  events,
  playing,
}: {
  events: NonNullable<WebsiteExtraData["weddingEvents"]>;
  playing: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stops = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [fits, setFits] = useState(true);
  const [active, setActive] = useState(0);
  const last = events.length - 1;
  const index = Math.min(active, last);
  const pinned = fits && !reduce && last > 0;

  // A tall invitation (long names, larger text or landscape phone) must stay readable.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const measure = () => setFits(el.offsetHeight <= window.innerHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The three ranges correspond to entering, reading the pinned schedule, and leaving.
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start end", "start start", "end end", "end start"],
  });
  const progress = useTransform(scrollYProgress, [1 / 3, 2 / 3], [0, 1]);
  const position = useSpring(progress, { stiffness: 185, damping: 28, restDelta: 0.001 });
  const lamp = useTransform(position, [0, 1], ["0%", "100%"]);
  const open = useTransform(scrollYProgress, [0.11, 0.31, 0.72, 0.94], [0, 1, 1, 0]);
  const unfold = useSpring(open, { stiffness: 115, damping: 22, restDelta: 0.001 });
  const upper = useTransform(unfold, [0, 1], ["51%", "0%"]);
  const lower = useTransform(unfold, [0, 1], ["-51%", "0%"]);
  const ink = useTransform(unfold, [0.55, 0.96], [0, 1]);
  useMotionValueEvent(progress, "change", (value) => {
    if (pinned) setActive(Math.round(value * last));
  });

  // An unpinned, short viewport uses one timed reel stop and ordinary buttons.
  const visible = useInView(panel, { amount: 0.35 });
  useEffect(() => {
    if (pinned || !playing || !visible || active >= last) return;
    const timer = window.setTimeout(() => setActive(active + 1), ceremonyMs);
    return () => clearTimeout(timer);
  }, [pinned, playing, visible, active, last]);

  const choose = (i: number) => {
    const next = (i + events.length) % events.length;
    if (!pinned) {
      setActive(next);
      return;
    }
    // The buttons, native scrolling and the demo reel use the very same positions.
    stops.current?.children[next]?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  return (
    <div
      ref={track}
      className={styles.journey}
      data-pin={pinned}
      style={pinned ? { minHeight: `calc(100dvh + ${last} * clamp(260px, 46svh, 510px))` } : undefined}
    >
      <div ref={panel} className={styles.ceremonyPanel}>
        <div className={styles.valley} aria-hidden="true" />
        <p className={styles.eyebrow}>Join the festivities</p>
        <h2>Wedding ceremonies</h2>
        <div className={styles.choices} role="group" aria-label="Choose a ceremony">
          {events.map((item, i) => (
            <button key={i} type="button" aria-pressed={i === index} onClick={() => choose(i)}>
              {item.title}
            </button>
          ))}
        </div>
        <div className={styles.schedule}>
          <div className={styles.scroll}>
            {/* Sliding the two halves behind fixed masks keeps the rollers round. */}
            <div className={styles.upper} aria-hidden="true">
              <motion.div style={reduce ? undefined : { y: upper }} />
            </div>
            <div className={styles.lower} aria-hidden="true">
              <motion.div style={reduce ? undefined : { y: lower }} />
            </div>
            <motion.div
              className={styles.inkwell}
              style={reduce ? undefined : { opacity: ink }}
              aria-live="polite"
              aria-atomic="true"
            >
              {/* The longest ceremony sizes the paper so changing events never moves the page. */}
              {events.map((event, i) => (
                <motion.div
                  key={i}
                  aria-hidden={i !== index}
                  initial={false}
                  animate={{
                    opacity: i === index ? 1 : 0,
                    y: i === index ? 0 : i < index ? -18 : 18,
                    rotateX: i === index ? 0 : i < index ? 12 : -12,
                  }}
                  transition={{
                    duration: reduce ? 0 : i === index ? 0.36 : 0.14,
                    delay: !reduce && i === index ? 0.14 : 0,
                    ease: "easeOut",
                  }}
                >
                  <h3>{event.title}</h3>
                  <p className={styles.when}>
                    {[formatSpecialDate(event.date)?.shortDate, format12Hour(event.time)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p>{event.venue}</p>
                  {event.dressCode && <p className={styles.attire}>Dress code · {event.dressCode}</p>}
                </motion.div>
              ))}
            </motion.div>
          </div>
          {last > 0 && (
            <>
              <button type="button" aria-label="Previous ceremony" onClick={() => choose(index - 1)}>
                <ChevronLeft />
              </button>
              <div className={styles.trail} aria-hidden="true">
                <motion.div
                  className={styles.lit}
                  style={{ scaleX: pinned ? position : index / last }}
                />
                {events.map((_, i) => <i key={i} data-lit={i <= index} />)}
                <motion.span
                  className={styles.diya}
                  style={{ left: pinned ? lamp : (index / last) * 100 + "%" }}
                >
                  <svg viewBox="0 0 44 44" fill="currentColor">
                    <path d="M3 25Q22 29 41 25Q37 37 25 38H19Q7 37 3 25ZM13 42Q22 35 31 42Z" />
                    <path d="M4 23Q22 20 40 23Q22 29 4 23Z" fill="#dc9b3d" />
                    <path d="M22 24C9 21 22 11 21 1C33 16 30 21 22 24Z" fill="#ec8626" />
                    <path d="M22 24Q16 22 23 13Q28 22 22 24Z" fill="#fff5b3" />
                  </svg>
                </motion.span>
              </div>
              <button type="button" aria-label="Next ceremony" onClick={() => choose(index + 1)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <div ref={stops} className={styles.cues} aria-hidden="true">
        {pinned ? events.map((_, i) => (
          <span key={i} data-reel-stop={i === 0 ? 1100 : 800} data-ceremony-step={i} />
        )) : (
          <span data-reel-stop={events.length * ceremonyMs} />
        )}
      </div>
    </div>
  );
}

function Gallery({ photos, notes }: { photos: string[]; notes?: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setSelected] = useState(0);
  const selected = Math.min(index, photos.length - 1);
  const move = (by: number) => setSelected((selected + by + photos.length) % photos.length);
  return (
    <>
      <p className={styles.eyebrow}>Our story in pictures</p>
      <h2>Moments together</h2>
      <div className={styles.gallery}>
        {photos.map((src, i) => (
          <motion.button
            key={i}
            type="button"
            initial={{ opacity: 0, y: 42, rotate: i % 2 ? 3 : -3, scale: 0.89 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ delay: (i % 3) * 0.12, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => {
              setSelected(i);
              dialog.current?.showModal();
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={notes?.[i] ? "" : `View photo ${i + 1}`} loading="lazy" />
            {notes?.[i] && <span>{notes[i]}</span>}
          </motion.button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label="Wedding photos"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <button type="button" aria-label="Close photo" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photos[selected]}
          src={photos[selected]}
          alt={notes?.[selected] || "Wedding photograph"}
          loading="lazy"
        />
        <div>
          <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <p aria-live="polite">
            {notes?.[selected] && `${notes[selected]} · `}
            {selected + 1} / {photos.length}
          </p>
          <button type="button" aria-label="Next photo" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </>
  );
}

function Rsvp({
  phone,
  couple,
  date,
  preview,
}: {
  phone: string;
  couple: string;
  date?: string;
  preview: boolean;
}) {
  const [name, setName] = useState("");
  const [guests, setGuests] = useState("2");
  const [showReply, setShowReply] = useState(false);
  const text = `Namaste! This is ${name.trim()}. I'm happy to confirm my attendance at ${couple}’s wedding${
    date ? " on " + date : ""
  }. ${
    guests === "1" ? "I’ll be coming on my own." : `There will be ${guests} of us, including me.`
  }`;
  return (
    <form
      className={styles.rsvp}
      onSubmit={(e) => {
        e.preventDefault();
        if (preview) setShowReply(true);
        else
          window.open(
            `https://wa.me/${phone}?text=${encodeURIComponent(text)}`,
            "_blank",
            "noopener,noreferrer"
          );
      }}
    >
      <p className={styles.eyebrow}>RSVP</p>
      <h2>Will you join us?</h2>
      <div>
        <label>
          Your name
          <input
            value={name}
            type="text"
            autoComplete="name"
            required
            pattern=".*\S.*"
            maxLength={80}
            placeholder="Full name"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Guests
          <select value={guests} onChange={(e) => setGuests(e.target.value)}>
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        </label>
      </div>
      <button className={styles.button} type="submit">
        <MessageCircle size={17} /> {preview ? "Preview WhatsApp reply" : "Reply on WhatsApp"}
      </button>
      {showReply && preview && (
        <p role="status">
          {text}
          <small>Preview only. No message has been sent.</small>
        </p>
      )}
    </form>
  );
}

export function KedarnathTemplate({
  website,
  initialOpened,
  isDemo,
  previewMode,
  onEditSection,
}: Props) {
  const isRamMandir = website.template === "ram-mandir";
  const crest = isRamMandir ? <Diya /> : <Trishul />;
  const hero = isRamMandir ? "/images/ram-mandir/ayodhya-blue-hour.webp" : `${art}/sunrise.webp`;
  const heroMobile = isRamMandir ? "/images/ram-mandir/ayodhya-mobile.webp" : `${art}/sunrise-mobile.webp`;
  const [open, setOpen] = useState(initialOpened);
  const top = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const reel = useInvitationReel(top, open, setOpen, !!reduce);
  const stage = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end start"] });
  const mountainY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const ramHorizonY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const skyY = useTransform(scrollYProgress, [0, 1], ["0%", "54%"]);
  const skyOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const haze = useTransform(scrollYProgress, [0, 0.65, 1], [0, 0.18, 0.95]);
  const { sender, partner } = website.names;
  const couple = `${sender} & ${partner}`;
  const extra = website.extraData ?? {};
  const [date, occasion] = website.specialDate.split("|");
  const formatted = formatSpecialDate(date);
  const shortDate = formatted?.formattedDate.split(", ").pop();
  const city = extra.weddingCity;
  const phone = (extra.rsvpPhone || "").replace(/\D/g, "");
  const address = [extra.weddingAddress, city].filter(Boolean).join(", ");
  const location = [extra.weddingVenue, address].filter(Boolean).join(", ");
  const mapLink = /^https?:\/\//i.test(extra.weddingMapUrl || "")
    ? extra.weddingMapUrl
    : `https://maps.google.com/?q=${encodeURIComponent(location)}`;
  const portrait = extra.weddingPortrait || heroMobile;
  const longNames = Math.max(sender.length, partner.length) > 8;
  const smallTitle = sender.length + partner.length > 12;
  const replay = () => {
    top.current?.scrollIntoView({ behavior: "instant" });
    setOpen(false);
  };

  const edit = (section: GatewayEditSection, label: string) =>
    onEditSection && (
      <button type="button" className={styles.edit} onClick={() => onEditSection(section)}>
        <Pencil size={12} /> Edit {label}
      </button>
    );
  const section = (
    id: GatewayEditSection,
    label: string,
    className: string,
    children: ReactNode
  ) => (
    <section
      className={className}
      data-reel-stop={id === "message" || id === "events" ? undefined : id === "rsvp" ? 950 : 1650}
      onClick={
        onEditSection
          ? (e) => {
              if (!(e.target as Element).closest("button, a, input, select, label, audio, dialog"))
                onEditSection(id);
            }
          : undefined
      }
    >
      {edit(id, label)}
      <Scene>{children}</Scene>
    </section>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={top}
        data-playing={reel.playing}
        data-theme={isRamMandir ? "ram-mandir" : undefined}
        className={`${styles.invite} ${script.variable} ${capitals.variable}`}
      >
        <header ref={stage} className={styles.stage} data-open={open}>
          <div className={`${styles.sunrise} ${open ? styles.reveal : ""}`} aria-hidden={!open}>
            {isRamMandir && open && (
              <motion.div className={styles.ramDepth} style={reduce ? undefined : { y: ramHorizonY }} aria-hidden="true">
                <div className={styles.ramDepthScene} />
              </motion.div>
            )}
            <motion.picture
              className={isRamMandir ? styles.ramHeroArt : undefined}
              style={reduce || isRamMandir ? undefined : { y: mountainY }}
            >
              <source media={isRamMandir ? ramPortraitMedia : "(max-aspect-ratio: 4/5)"} srcSet={heroMobile} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hero}
                alt={isRamMandir ? "Illustration of Ayodhya’s Shri Ram Mandir lit by golden diyas at dusk" : "Kedarnath temple at sunrise with a newlywed couple and the Himalayas beyond"}
                fetchPriority={open ? "high" : isRamMandir ? "low" : "auto"}
              />
            </motion.picture>
            {open && (
              <>
                {isRamMandir && <span className={styles.ramGlow} aria-hidden="true" />}
                <span className={styles.sunlight} aria-hidden="true" />
                <motion.div
                  className={styles.sky}
                  style={reduce ? undefined : { y: skyY, opacity: skyOpacity }}
                  onClick={() => onEditSection?.("names")}
                >
                  <p lang="hi">{isRamMandir ? "॥ श्री राम जय राम ॥" : "॥ ॐ नमः शिवाय ॥"}</p>
                  <Names sender={sender} partner={partner} compact={smallTitle} />
                  <p className={styles.date}>
                    {shortDate && <span>{shortDate}</span>}
                    {city && <span>{city}</span>}
                  </p>
                </motion.div>
                {!reduce && (
                  <motion.span
                    className={styles.mist}
                    aria-hidden="true"
                    style={{ opacity: haze }}
                  />
                )}
                {edit("names", "names & date")}
                <button
                  className={styles.down}
                  type="button"
                  aria-label="Read invitation"
                  onClick={() =>
                    letter.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" })
                  }
                >
                  <ChevronDown />
                </button>
              </>
            )}
          </div>
          <AnimatePresence key={reel.take}>
            {!open &&
              [false, true].map((right) => (
                <motion.div
                  key={right ? "right" : "left"}
                  aria-hidden="true"
                  className={`${styles.leaf} ${right ? styles.right : ""}`}
                  initial={false}
                  exit={{ rotateY: right ? 102 : -102, opacity: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          rotateY: { duration: 1.55, delay: 0.16, ease: [0.52, 0.04, 0.17, 1] },
                          opacity: { delay: 0.96, duration: 0.54 },
                        }
                  }
                />
              ))}
            {!open && (
              <motion.div
                key="title"
                className={styles.cover}
                exit={{ opacity: 0, scale: 0.93 }}
                transition={{ duration: reduce ? 0 : 0.25 }}
              >
                {crest}
                {isRamMandir && <span className={styles.ramEdition}>Ayodhya Edition</span>}
                <p className={styles.eyebrow}>{occasion || "Shubh Vivah"}</p>
                <Names sender={sender} partner={partner} compact={longNames} />
                {shortDate && <p className={styles.date}>{shortDate}</p>}
                {city && <p className={styles.city}>{city}</p>}
                <button type="button" onClick={() => {
                  setOpen(true);
                  if (isRamMandir && isDemo) trackEvent("invitation_demo_open", { template: website.template });
                }}>
                  Open invitation <ArrowRight size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <Petals />
        </header>

        {open && (
          <>
            <div ref={letter}>
              {section(
                "message",
                "invitation",
                styles.letter,
                <>
                  {isRamMandir ? <span className={styles.ramCrest}><Diya /></span> : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={styles.crest} src={`${art}/kedarnath-mandala-crest.webp`} loading="lazy" alt="" />
                  )}
                  {isRamMandir && <p className={styles.ramSignature}>A celebration in light</p>}
                  <p className={styles.eyebrow}>{occasion || "Shubh Vivah"}</p>
                  <h2>With love, we invite you</h2>
                  <p className={styles.prose} data-reel-stop="1800">
                    {website.message}
                  </p>
                  {date && (
                    <>
                      <Countdown date={date} time={extra.weddingTime} />
                      <div data-reel-stop="1600">
                        <SaveTheDateScratchCard
                          autoReveal={reel.playing}
                          formattedDate={formatted?.formattedDate ?? date}
                          weddingTime={extra.weddingTime || ""}
                          city={city || ""}
                          coupleName={couple}
                        />
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
            {(extra.voiceNoteUrl || onEditSection) &&
              section(
                "voice",
                "voice note",
                styles.voice,
                extra.voiceNoteUrl ? (
                  <audio
                    controls
                    preload="metadata"
                    src={extra.voiceNoteUrl}
                    aria-label={`A voice note from ${couple}`}
                  />
                ) : (
                  <p>Add a personal voice note for your guests</p>
                )
              )}
            {section(
              "couple",
              "couple",
              styles.family,
              <>
                <p className={styles.eyebrow}>Together with our families</p>
                <div className={styles.portrait}>
                  <Scene>
                    <h3>
                      <Signature name={sender} />
                    </h3>
                    <p>{extra.groomParents}</p>
                  </Scene>
                  <Portrait src={portrait} alt={couple} />
                  <Scene>
                    <h3>
                      <Signature name={partner} />
                    </h3>
                    <p>{extra.brideParents}</p>
                  </Scene>
                </div>
                {extra.weddingBlessing && (
                  <motion.blockquote
                    initial={{ y: 18, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                  >
                    {extra.weddingBlessing}
                  </motion.blockquote>
                )}
              </>
            )}
            {!!extra.weddingEvents?.length &&
              section(
                "events",
                "ceremonies",
                styles.events,
                <>
                  {isRamMandir && <RamScenery scene="mandap" />}
                  <Ceremonies events={extra.weddingEvents} playing={reel.playing} />
                </>
              )}
            {location &&
              section(
                "venue",
                "venue",
                styles.venue,
                <>
                  <p className={styles.eyebrow}>The wedding venue</p>
                  <h2>{extra.weddingVenue || city}</h2>
                  <p className={styles.when}>
                    {[formatted?.formattedDate, format12Hour(extra.weddingTime)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p>{extra.weddingVenue ? address : extra.weddingAddress}</p>
                  {extra.travelNote && <p className={styles.prose}>{extra.travelNote}</p>}
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.button}
                  >
                    <MapPin size={17} /> Get directions
                  </a>
                </>
              )}
            {(website.photos.length > 0 || onEditSection) &&
              section(
                "gallery",
                "gallery",
                styles.memories,
                website.photos.length ? (
                  <Gallery photos={website.photos} notes={extra.photoNotes} />
                ) : (
                  <p>Add your wedding photographs</p>
                )
              )}
            {(phone || isDemo || previewMode) &&
              section(
                "rsvp",
                "RSVP",
                styles.response,
                <>
                  <Rsvp
                    phone={phone.length === 10 ? "91" + phone : phone}
                    couple={couple}
                    date={shortDate}
                    preview={isDemo || previewMode}
                  />
                  {onEditSection && !phone && (
                    <p className={styles.hint}>
                      Add your WhatsApp number to include RSVP in the shared invitation.
                    </p>
                  )}
                </>
              )}
            <footer className={styles.footer} data-reel-stop="2200">
              <Scene>
                {crest}
                <p className={styles.eyebrow}>With love and gratitude</p>
                <h2>
                  <Signature name={couple} />
                </h2>
                {reel.playing ? (
                  <p className={styles.date}>{shortDate}</p>
                ) : (
                  <button type="button" onClick={replay}>
                    <RotateCcw size={15} /> Replay invitation
                  </button>
                )}
              </Scene>
              {isRamMandir && <RamScenery scene="sarayu" />}
            </footer>
          </>
        )}
        {isDemo && !open && !reduce && !reel.playing && (
          <button
            className={styles.playReel}
            type="button"
            onClick={reel.play}
            title="Play the tour. Tap or scroll to stop."
          >
            <Play size={14} fill="currentColor" /> Play reel
          </button>
        )}
        {reel.playing && (
          <button
            type="button"
            aria-label="Stop reel"
            className={styles.stopReel}
            onClick={reel.stop}
          />
        )}
        {isDemo && !reel.playing && (
          <Link
            className={styles.create}
            href={isRamMandir ? "/create/ram-mandir" : "/create/kedarnath"}
            onClick={isRamMandir ? () => trackEvent("invitation_demo_create_click", { template: website.template }) : undefined}
          >
            Use this template <span>₹{WEDDING_BASE_PRICE}</span>
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </MotionConfig>
  );
}
