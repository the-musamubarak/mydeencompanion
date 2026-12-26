import {
  BookOpen, Coins, Droplets, Flower2, GraduationCap, Gem, Handshake, HandHeart, Heart, Hourglass, Landmark, Library,
  Lightbulb, Moon, Mountain, Scale, Shirt, ShieldCheck, Sprout, Stethoscope, Sun, Sparkles, UtensilsCrossed, Users, Waves,
  type LucideIcon,
} from 'lucide-react';
import { PrayerIcon } from '@/components/icons/IslamicIcons';

export const TOPIC_ICONS: Record<string, LucideIcon> = {
  faith: ShieldCheck, tawhid: Sun, quran: BookOpen, knowledge: GraduationCap, purification: Droplets,
  prayer: PrayerIcon as unknown as LucideIcon, charity: Coins, fasting: Moon, hajj: Landmark, manners: Flower2,
  family: Users, marriage: Heart, business: Handshake, food: UtensilsCrossed, clothing: Shirt, sickness: Stethoscope,
  death: Hourglass, afterlife: Sparkles, heart: Sprout, dua: HandHeart, repentance: Waves, justice: Scale, trials: Mountain,
  nawawi: Library, qudsi: Gem, essential: Lightbulb,
};
export const iconFor = (id: string): LucideIcon => TOPIC_ICONS[id] ?? BookOpen;
