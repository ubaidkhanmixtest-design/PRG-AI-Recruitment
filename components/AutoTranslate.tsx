"use client";
// Whole-page translation layer.
//
// English is the main language and the source of every string in the UI.
// When another language is selected, every visible text node and
// placeholder / aria-label / title / alt attribute on the page is replaced
// from the full-site dictionary (lib/fullTranslations.ts), country names are
// localised with Intl.DisplayNames, and dynamic fragments such as
// "View All Countries (55)" or "Step 2 of 5" are handled by pattern.
// Switching back to English restores the exact original English text.
// A MutationObserver re-applies translation when React renders new content
// (menus, modals, form steps, portal data), so the whole software stays in
// the selected language.
import { useEffect, useState } from "react";
import { loadFullTranslations } from "@/lib/fullTranslations";
import { translate, type DictKey } from "@/lib/i18n";

const COUNTRY_CODES: Record<string, string> = {
  "Saudi Arabia": "SA", "United Arab Emirates": "AE", UAE: "AE", Qatar: "QA",
  Kuwait: "KW", Oman: "OM", Bahrain: "BH", Albania: "AL", Andorra: "AD",
  Austria: "AT", Belarus: "BY", Belgium: "BE", "Bosnia and Herzegovina": "BA",
  Bulgaria: "BG", Croatia: "HR", Cyprus: "CY", Czechia: "CZ", Denmark: "DK",
  Estonia: "EE", Finland: "FI", France: "FR", Germany: "DE", Greece: "GR",
  Hungary: "HU", Iceland: "IS", Ireland: "IE", Italy: "IT", Kosovo: "XK",
  Latvia: "LV", Liechtenstein: "LI", Lithuania: "LT", Luxembourg: "LU",
  Malta: "MT", Moldova: "MD", Monaco: "MC", Montenegro: "ME",
  Netherlands: "NL", "North Macedonia": "MK", Norway: "NO", Poland: "PL",
  Portugal: "PT", Romania: "RO", Russia: "RU", "San Marino": "SM",
  Serbia: "RS", Slovakia: "SK", Slovenia: "SI", Spain: "ES", Sweden: "SE",
  Switzerland: "CH", Ukraine: "UA", "United Kingdom": "GB",
  "Vatican City": "VA", Malaysia: "MY", Turkey: "TR", "South Africa": "ZA",
  Pakistan: "PK",
};

const CORE_KEYS: DictKey[] = [
  "home", "about", "services", "industries", "employers", "jobSeekers",
  "contact", "countries", "resources", "heroTitle", "heroSub",
  "submitDemand", "exploreServices", "employerLogin", "candidatePortal",
  "staffLogin", "installApp", "forCandidates", "hireWorkforce",
  "viewAllCountries", "looking", "whyChoose", "process", "ourTeam",
  "privacy", "terms", "registerCandidate", "language", "menu",
];
const EN_CORE: Record<string, string> = {
  home: "Home", about: "About Us", services: "Our Services",
  industries: "Industries", employers: "Employers", jobSeekers: "Job Seekers",
  contact: "Contact Us", countries: "Countries", resources: "Resources",
  heroTitle: "Your Trusted Global Manpower Recruitment Partner",
  heroSub: "Connecting International Employers with Skilled, Qualified and Reliable Workforce from Pakistan.",
  submitDemand: "Submit Manpower Demand", exploreServices: "Explore Our Services",
  employerLogin: "Employer Login", candidatePortal: "Candidate Portal",
  staffLogin: "Staff Login", installApp: "Install App",
  forCandidates: "For Candidates", hireWorkforce: "Hire Workforce",
  viewAllCountries: "View All Countries", looking: "Looking for Reliable Manpower?",
  whyChoose: "Why Companies Choose PRG", process: "Simple, Professional Process",
  ourTeam: "Meet the PRG Team", privacy: "Privacy Policy",
  terms: "Terms and Conditions", registerCandidate: "Register Candidate",
  language: "Language", menu: "Menu",
};

function lookup(lang: string, text: string, dict?: Record<string, string>): string | null {
  if (dict && dict[text]) return dict[text];
  for (const key of CORE_KEYS) {
    if (EN_CORE[key] === text) {
      const v = translate(lang, key);
      if (v !== text) return v;
    }
  }
  const code = COUNTRY_CODES[text];
  if (code) {
    try {
      const name = new Intl.DisplayNames([lang], { type: "region" }).of(code);
      if (name && name !== text) return name;
    } catch {}
  }
  // Dynamic fragments with numbers / references.
  let m = text.match(/^View All Countries \((\d+)\)$/);
  if (m) return `${lookup(lang, "View All Countries", dict) || "View All Countries"} (${m[1]})`;
  m = text.match(/^See all (\d+) countries grouped by region\.$/);
  if (m) {
    const tpl = dict?.["See all {n} countries grouped by region."];
    if (tpl) return tpl.replace("{n}", m[1]);
  }
  m = text.match(/^Step (\d+) of (\d+)$/);
  if (m && dict?.["Step {a} of {b}"])
    return dict["Step {a} of {b}"].replace("{a}", m[1]).replace("{b}", m[2]);
  m = text.match(/^Position (\d+)$/);
  if (m && dict?.["Position {n}"]) return dict["Position {n}"].replace("{n}", m[1]);
  m = text.match(/^Demand submitted\. Your reference number is (.+)\.$/);
  if (m && dict?.["Demand submitted. Your reference number is {ref}."])
    return dict["Demand submitted. Your reference number is {ref}."].replace("{ref}", m[1]);
  m = text.match(/^(\d+)% ready$/);
  if (m && dict?.["{n}% ready"]) return dict["{n}% ready"].replace("{n}", m[1]);
  m = text.match(/^(\d+) of (\d+) ready$/);
  if (m && dict?.["{a} of {b} ready"])
    return dict["{a} of {b} ready"].replace("{a}", m[1]).replace("{b}", m[2]);
  return null;
}

const originalText = new WeakMap<Text, string>();
const appliedText = new WeakMap<Text, string>();
const originalAttr = new WeakMap<Element, Record<string, string>>();
const appliedAttr = new WeakMap<Element, Record<string, string>>();
const ATTRS = ["placeholder", "aria-label", "title", "alt"];

function translateTree(lang: string, dict?: Record<string, string>) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = (node as Text).parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA")
        return NodeFilter.FILTER_REJECT;
      if (parent.closest("[data-no-translate]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const current = node.nodeValue || "";
    if (appliedText.get(node) !== current) {
      // React rendered new English content (or first pass): record original.
      originalText.set(node, current);
    }
    const original = originalText.get(node) ?? current;
    if (lang === "en") {
      if (current !== original) node.nodeValue = original;
      appliedText.set(node, original);
      continue;
    }
    const trimmed = original.trim();
    if (!trimmed) continue;
    const translated = lookup(lang, trimmed.replace(/\s+/g, " "), dict);
    if (translated && translated !== trimmed) {
      const lead = original.match(/^\s*/)?.[0] || "";
      const trail = original.match(/\s*$/)?.[0] || "";
      const next = lead + translated + trail;
      if (current !== next) node.nodeValue = next;
      appliedText.set(node, next);
    } else {
      appliedText.set(node, current);
    }
  }
  const elements = document.body.querySelectorAll("[placeholder],[aria-label],[title],[alt]");
  elements.forEach((el) => {
    if (el.closest("[data-no-translate]")) return;
    const orig = originalAttr.get(el) || {};
    const applied = appliedAttr.get(el) || {};
    for (const attr of ATTRS) {
      const current = el.getAttribute(attr);
      if (current == null) continue;
      if (applied[attr] !== current) orig[attr] = current;
      const original = orig[attr] ?? current;
      if (lang === "en") {
        if (current !== original) el.setAttribute(attr, original);
        applied[attr] = original;
      } else {
        const translated = lookup(lang, original.trim().replace(/\s+/g, " "), dict);
        const next = translated || original;
        if (current !== next) el.setAttribute(attr, next);
        applied[attr] = next;
      }
    }
    originalAttr.set(el, orig);
    appliedAttr.set(el, applied);
  });
}

export default function AutoTranslate({ lang }: { lang: string }) {
  const [dict, setDict] = useState<Record<string, string> | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    if (lang === "en") { setDict(undefined); return; }
    loadFullTranslations(lang).then((d) => { if (!cancelled) setDict(d); }).catch(() => {});
    return () => { cancelled = true; };
  }, [lang]);
  useEffect(() => {
    let applying = false;
    let timer: number | undefined;
    const run = () => {
      if (applying) return;
      applying = true;
      try { translateTree(lang, dict); } finally { applying = false; }
    };
    run();
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 60);
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [lang, dict]);
  return null;
}
