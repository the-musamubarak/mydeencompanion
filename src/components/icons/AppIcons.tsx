import type { ComponentType } from 'react';
import type { IconProps, IconWeight } from '@phosphor-icons/react';
import {
  AirplaneTilt, Alarm, BellRinging, MapPinArea, BookOpen, BookOpenText, BookmarkSimple, CalendarDots, Clock, CloudRain, Compass,
  DownloadSimple, Fingerprint, Fire, ForkKnife, GearSix, HandHeart, HandsPraying, Heart, Heartbeat, House, Info,
  Mosque, Palette, Repeat, Scroll, ShieldCheck, Sparkle, SpeakerHigh, SunHorizon, Target, TextAa, UserCircle, UsersThree,
} from '@phosphor-icons/react';

/**
 * The app's feature icons: Phosphor (MIT), duotone by default, so each icon has a soft tinted fill behind a crisp
 * line. Small utility glyphs (chevrons, play, close) stay on lucide. Takes the same props as the lucide icons it
 * replaced (className, aria-hidden; strokeWidth is ignored), plus an optional weight.
 */
export type AppIconProps = { className?: string; strokeWidth?: string | number; weight?: IconWeight; 'aria-hidden'?: boolean | 'true' | 'false' };
export type AppIcon = ComponentType<AppIconProps>;

function make(Icon: ComponentType<IconProps>, name: string): AppIcon {
  const Wrapped = ({ className, weight = 'duotone', strokeWidth: _s, ...rest }: AppIconProps) => (
    <Icon className={className} weight={weight} {...rest} />
  );
  Wrapped.displayName = `AppIcon(${name})`;
  return Wrapped;
}

export const HadithNavIcon = make(Scroll, 'Hadith');
export const DuasIcon = make(HandsPraying, 'Duas');
export const YouIcon = make(UserCircle, 'You');
export const ReadIcon = make(BookOpenText, 'Read');
export const BookIcon = make(BookOpen, 'Book');
export const HeartIcon = make(Heart, 'Heart');
export const BookmarkIcon = make(BookmarkSimple, 'Bookmark');
export const WrapIcon = make(Sparkle, 'Wrap');
export const DownloadIcon = make(DownloadSimple, 'Download');
export const SettingsIcon = make(GearSix, 'Settings');
export const InfoIcon = make(Info, 'Info');
export const AppearanceIcon = make(Palette, 'Appearance');
export const TextSizeIcon = make(TextAa, 'TextSize');
export const AudioIcon = make(SpeakerHigh, 'Audio');
export const ReminderIcon = make(BellRinging, 'Reminder');
export const LocationIcon = make(MapPinArea, 'Location');
export const AlarmIcon = make(Alarm, 'Alarm');
export const StreakIcon = make(Fire, 'Streak');
export const GoalIcon = make(Target, 'Goal');
export const DhikrIcon = make(Fingerprint, 'Dhikr');
export const CompassIcon = make(Compass, 'Compass');
export const CalendarIcon = make(CalendarDots, 'Calendar');
export const ClockIcon = make(Clock, 'Clock');
export const CharityIcon = make(HandHeart, 'Charity');
// Dua groups
export const MorningIcon = make(SunHorizon, 'Morning');
export const HomeIcon = make(House, 'Home');
export const FoodIcon = make(ForkKnife, 'Food');
export const TravelIcon = make(AirplaneTilt, 'Travel');
export const ProtectionIcon = make(ShieldCheck, 'Protection');
export const HealthIcon = make(Heartbeat, 'Health');
export const FamilyIcon = make(UsersThree, 'Family');
export const RainIcon = make(CloudRain, 'Rain');
export const MosqueIcon = make(Mosque, 'Mosque');
export const RepeatIcon = make(Repeat, 'Repeat');
