import type { HeroSlide } from "@/types/hero";

export const HERO_AUTOPLAY_MS = 10000;
export const HERO_SLIDE_SPEED_MS = 800;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "bike-specs-comparison",
    eyebrow: "BIKE INTELLIGENCE",
    title: "Don't Just Ride. Know Your Ride.",
    subtitle:
      "Real specs, mileage, performance and smart comparisons. Everything before your next purchase.",
    cta: {
      label: "Explore Bikes",
      href: "#bikes",
    },
    bgPath: "/nextbikers/hero/slide-01/01-bike-specs-comparison-bg.png",
    subjectPath:
      "/nextbikers/hero/slide-01/01-bike-specs-comparison-subject.png",
    imageAlt: "Black adventure motorcycle on a mountain highway",
    subjectPlacement: {
      // Grounded on the wet curved mountain road
      bottomClass: "bottom-[9%] md:bottom-[5%]",
      heightClass: "h-[48svh] sm:h-[56svh] md:h-[62svh] lg:h-[66svh] max-h-[600px]",
      offsetXPercent: 2,
      filter: "brightness(0.95) contrast(1.06) saturate(1.04)",
      shadowWidth: "74%",
      bgPositionClass: "object-center md:object-[50%_62%]",
    },
  },
  {
    id: "electric-vehicles",
    eyebrow: "THE ELECTRIC REVOLUTION",
    title: "Less Fuel. More Future. ⚡",
    subtitle:
      "Explore electric rides, real-world range, battery insights and EV comparisons.",
    cta: {
      label: "Explore EVs",
      href: "#ev-baas",
    },
    bgPath: "/nextbikers/hero/slide-02/02-electric-vehicles-bg.png",
    subjectPath: "/nextbikers/hero/slide-02/02-electric-vehicles-subject.png",
    imageAlt: "Electric scooter parked at a modern charging station",
    subjectPlacement: {
      // Grounded on the wet charging plaza concrete directly under the canopy
      bottomClass: "bottom-[10%] md:bottom-[6%]",
      heightClass: "h-[46svh] sm:h-[54svh] md:h-[58svh] lg:h-[62svh] max-h-[560px]",
      offsetXPercent: 1,
      // Dim slightly so white bodywork blends naturally into cool dusk light
      filter: "brightness(0.86) contrast(1.06) saturate(0.92)",
      shadowWidth: "68%",
      bgPositionClass: "object-center md:object-[50%_58%]",
    },
  },
  {
    id: "genuine-accessories",
    eyebrow: "KEEP IT ORIGINAL",
    title: "Your Bike Deserves the Real Deal.",
    subtitle:
      "Discover genuine accessories, trusted buying links and nearby availability.",
    cta: {
      label: "Find Accessories",
      href: "#accessories",
    },
    bgPath: "/nextbikers/hero/slide-03/03-genuine-accessories-bg.png",
    subjectPath:
      "/nextbikers/hero/slide-03/03-genuine-accessories-subject.png",
    imageAlt: "Genuine motorcycle accessories including top box, exhaust, levers, mirrors and fog lights",
    subjectPlacement: {
      // Grounded on the glossy showroom floor
      bottomClass: "bottom-[10%] md:bottom-[6%]",
      heightClass: "h-[42svh] sm:h-[48svh] md:h-[52svh] lg:h-[56svh] max-h-[510px]",
      offsetXPercent: 0,
      filter: "brightness(0.90) contrast(1.08) saturate(0.96)",
      shadowWidth: "82%",
      bgPositionClass: "object-center md:object-[50%_62%]",
    },
  },
  {
    id: "riding-gears",
    eyebrow: "RIDE SAFE. SPEND SMART.",
    title: "Big Rider Energy. Small Price Tags.",
    subtitle:
      "Discover affordable riding gear, essential protection and local deals.",
    cta: {
      label: "Gear Up Now",
      href: "#riding-gears",
    },
    bgPath: "/nextbikers/hero/slide-04/04-riding-gears-bg.png",
    subjectPath: "/nextbikers/hero/slide-04/04-riding-gears-subject.png",
    imageAlt: "Rider wearing full black protective motorcycle gear",
    subjectPlacement: {
      // Compensate for left=35.7% / right=4.8% transparent padding in source PNG
      bottomClass: "bottom-[8%] md:bottom-[4%]",
      heightClass: "h-[54svh] sm:h-[62svh] md:h-[68svh] lg:h-[72svh] max-h-[660px]",
      offsetXPercent: -14,
      filter: "brightness(0.94) contrast(1.06) saturate(1.03)",
      shadowWidth: "46%",
      bgPositionClass: "object-center md:object-[50%_58%]",
    },
  },
  {
    id: "connect-dealers",
    eyebrow: "YOUR NEXT RIDE STARTS HERE",
    title: "Dream Bike? Meet Your Dealer.",
    subtitle:
      "Find nearby authorised dealers and connect with them directly.",
    cta: {
      label: "Find Dealers",
      href: "#dealers",
    },
    bgPath: "/nextbikers/hero/slide-05/05-connect-dealers-bg.png",
    subjectPath: "/nextbikers/hero/slide-05/05-connect-dealers-subject.png",
    imageAlt: "Authorised motorcycle dealer holding keys and a tablet outside a glass showroom",
    subjectPlacement: {
      // Compensate for left=34.8% / right=4.8% transparent padding in source PNG
      bottomClass: "bottom-[8%] md:bottom-[4%]",
      heightClass: "h-[54svh] sm:h-[62svh] md:h-[68svh] lg:h-[72svh] max-h-[660px]",
      offsetXPercent: -14,
      filter: "brightness(0.92) contrast(1.05) saturate(1.02)",
      shadowWidth: "46%",
      bgPositionClass: "object-center md:object-[50%_56%]",
    },
  },
  {
    id: "local-garages-mechanics",
    eyebrow: "YOUR LOCAL PIT STOP",
    title: "Bike Trouble? We've Got Your Back.",
    subtitle:
      "Find nearby mechanics, trusted garages and bike modification experts.",
    cta: {
      label: "Find Mechanics",
      href: "#mechanics",
    },
    bgPath: "/nextbikers/hero/slide-06/06-local-garages-mechanics-bg.png",
    subjectPath:
      "/nextbikers/hero/slide-06/06-local-garages-mechanics-subject.png",
    imageAlt: "Motorcycle mechanic holding a torque wrench and diagnostic tablet in a workshop",
    subjectPlacement: {
      // Compensate for left=32.5% / right=4.8% transparent padding and balance next to the lift table
      bottomClass: "bottom-[8%] md:bottom-[4%]",
      heightClass: "h-[54svh] sm:h-[62svh] md:h-[68svh] lg:h-[72svh] max-h-[660px]",
      offsetXPercent: -11,
      filter: "brightness(0.89) contrast(1.07) saturate(0.93)",
      shadowWidth: "48%",
      bgPositionClass: "object-center md:object-[50%_60%]",
    },
  },
];
