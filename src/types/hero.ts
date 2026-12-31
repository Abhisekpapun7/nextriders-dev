export interface HeroSlideCta {
  label: string;
  href: string;
}

export interface HeroSubjectPlacement {
  /** Bottom offset class to ground the subject naturally on the scene floor */
  bottomClass: string;
  /** Responsive height class so subjects scale realistically to each background */
  heightClass: string;
  /** Horizontal offset (%) to compensate for transparent padding asymmetry */
  offsetXPercent: number;
  /** Subtle background-matching color/lighting filter */
  filter: string;
  /** Optional width (%) for the soft radial contact shadow beneath the subject */
  shadowWidth: string;
  /** Optional subtle background object-position class */
  bgPositionClass?: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: HeroSlideCta;
  /** ImageKit Media Library path for the full-bleed background */
  bgPath: string;
  /** ImageKit Media Library path for the transparent foreground subject */
  subjectPath: string;
  imageAlt: string;
  /** Per-slide subject alignment and lighting integration */
  subjectPlacement: HeroSubjectPlacement;
}
