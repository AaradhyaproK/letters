"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CakeSlice, Castle, Heart, MailOpen, Play, Sparkle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { BASE_PRICE, WEDDING_BASE_PRICE } from "@/lib/pricing";
import styles from "./HeroPhonePreview.module.css";

const occasions = [
  {
    id: "royal-gateway", demo: "demo-gateway", label: "Wedding", icon: Castle,
    title: "Your wedding,", accent: "in one link.",
    text: "Guests open the palace doors and scratch to reveal your date. Share the ceremony schedule, venue map and WhatsApp RSVP in one invitation.",
    action: "Create invite", price: WEDDING_BASE_PRICE,
    photo: "/images/wedding/wedding-couple.webp", note: "Arjun & Kavya",
    cover: "/images/gateway/gateway-peacock-arch.webp", name: "Royal Gateway Palace",
    prompt: "Tap to open", seal: "A & K",
  },
  {
    id: "birthday", demo: "demo-birthday", label: "Birthday", icon: CakeSlice,
    title: "A birthday wish", accent: "they can play.",
    text: "Send a birthday link at midnight. They can blow out the candles, light wish lanterns and hear your voice under the Northern Lights.",
    action: "Create wish", price: BASE_PRICE,
    photo: "/images/demo/couple-birthday.webp", note: "For Ananya",
    cover: "/images/birthday/aurora-hero-mobile.webp", name: "Northern Lights",
    prompt: "Make a wish", seal: "A",
  },
  {
    id: "proposal", demo: "demo-proposal", label: "Proposal", icon: Heart,
    title: "Your story,", accent: "one big question.",
    text: "Seal your favourite photos and a voice note inside a love letter. When they open it, your story ends with “Will you marry me?”",
    action: "Create proposal", price: BASE_PRICE,
    photo: "/images/demo/couple-roses.webp", note: "For Priya",
    cover: "/images/editorial/envelope-intro-bg.webp", name: "Will You Marry Me?",
    prompt: "Open letter", seal: "P",
  },
];

export function HeroPhonePreview() {
  const [active, setActive] = useState(0);
  const item = occasions[active];
  const demo = "/s/" + item.demo;
  const trackDemo = () => trackEvent("demo_open", { source: "home_hero", template: item.id });

  return (
    <section className={styles.hero} aria-label="Personalised invitations and gifts">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <div role="group" aria-label="Choose an occasion" className={styles.switch}>
            {occasions.map(({ id, label, icon: Icon }, index) => (
              <button key={id} type="button" aria-pressed={active === index}
                onClick={() => {
                  setActive(index);
                  trackEvent("occasion_select", { source: "home_hero", template: id });
                }}>
                <Icon size={16} aria-hidden />{label}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h1>{item.title} <em>{item.accent}</em></h1>
            <p className={styles.description}>{item.text}</p>
          </div>
          <div className={styles.actions}>
            <Link href={"/create/" + item.id} prefetch={false}
              onClick={() => trackEvent("create_click", { source: "home_hero", template: item.id, value: item.price, currency: "INR" })}>
              {item.action} · ₹{item.price}<ArrowRight size={17} aria-hidden />
            </Link>
            <Link href={demo} prefetch={false} onClick={trackDemo}>
              <Play size={14} fill="currentColor" aria-hidden />Try live demo
            </Link>
          </div>
          <p className={styles.hint}>Preview for free <span>✦</span> Pay once <span>✦</span> Share on WhatsApp</p>
        </div>
        <Link key={item.id} href={demo} prefetch={false} onClick={trackDemo}
          aria-label={"Open the " + item.name + " demo"} className={styles.art} data-theme={item.id}>
          <div className={styles.print} aria-hidden>
            <div className={styles.photo}>
              <Image src={item.photo} alt="" fill sizes="(max-width: 760px) 53vw, 320px"
                priority={active === 0} className="object-cover" />
            </div>
            <span>{item.note}</span>
          </div>
          <div className={styles.phone} aria-hidden>
            <Image src={item.cover} alt="" fill sizes="(max-width: 760px) 40vw, 240px"
              priority={active === 0} className="object-cover" />
            <div className={styles.screen}>
              <div>{item.name}</div>
              <span className={styles.seal}>{item.seal}</span>
              <span className={styles.open}><MailOpen size={14} />{item.prompt}</span>
            </div>
          </div>
          <svg viewBox="0 0 88 74" className={styles.heart} aria-hidden>
            <path d="M8 56C21 54 73 26 53 11C37-1 28 30 30 35C24 6 2 20 13 34C23 47 52 56 76 51M33 66Q46 59 68 58" />
          </svg>
          <Sparkle className={styles.spark} aria-hidden />
          <Sparkle className={styles.star} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
