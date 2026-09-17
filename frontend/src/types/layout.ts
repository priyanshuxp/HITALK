// frontend/src/types/layout.ts

export type DesktopLayoutMode = 'desktop-pip' | 'desktop-side' | 'desktop-theater' | 'desktop-split';
export type PhoneLayoutMode = 'phone-pip' | 'phone-vertical' | 'phone-theater';
export type AnyLayoutMode = DesktopLayoutMode | PhoneLayoutMode;

export type PipCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface LayoutConfig<T extends string = string> {
  id: T;
  name: string;
  shortLabel: string;
  description: string;
  badge?: string;
  hasDockedChat: boolean;
}

// 4 Distinct Laptop / Desktop Layouts
export const DESKTOP_LAYOUTS: LayoutConfig<DesktopLayoutMode>[] = [
  {
    id: 'desktop-pip',
    name: 'Full Screen + Draggable PiP',
    shortLabel: 'Full + PiP',
    description: 'Stranger occupies the full screen; your video floats in a draggable corner box.',
    badge: 'Focus',
    hasDockedChat: false
  },
  {
    id: 'desktop-side',
    name: 'Side by Side (50 / 50)',
    shortLabel: '50 / 50 Split',
    description: 'Equal horizontal split with stranger and your video side-by-side.',
    badge: 'Classic',
    hasDockedChat: false
  },
  {
    id: 'desktop-theater',
    name: 'Theater Stage + Chat (70 / 30)',
    shortLabel: '70 / 30 Chat',
    description: '70% wide video stage with floating PiP + 30% permanent live chat panel on right.',
    badge: 'Popular',
    hasDockedChat: true
  },
  {
    id: 'desktop-split',
    name: 'Dual Camera + Chat (40 / 40 / 20)',
    shortLabel: '40 / 40 / 20',
    description: '40% stranger, 40% your video side-by-side, plus 20% live chat panel.',
    badge: 'Multitask',
    hasDockedChat: true
  }
];

// 3 Distinct Phone / Mobile Layouts
export const PHONE_LAYOUTS: LayoutConfig<PhoneLayoutMode>[] = [
  {
    id: 'phone-pip',
    name: 'Stranger Full Screen + Floating PiP',
    shortLabel: 'Full + PiP',
    description: 'Stranger fills the entire mobile screen with your camera floating in any corner.',
    badge: 'Standard',
    hasDockedChat: false
  },
  {
    id: 'phone-vertical',
    name: 'Vertical Split (50 / 50)',
    shortLabel: '50 / 50 Stack',
    description: 'Top half is stranger video, bottom half is your video stacked vertically.',
    badge: 'Duo',
    hasDockedChat: false
  },
  {
    id: 'phone-theater',
    name: 'Video Stage + Live Chat (70 / 30)',
    shortLabel: '70 / 30 Chat',
    description: 'Top 70% is stranger with floating PiP, bottom 30% has live chat open.',
    badge: 'Text & Talk',
    hasDockedChat: true
  }
];
