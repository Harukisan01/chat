import React from 'react';

export const IconChatBubble = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
  </svg>
);

export const IconChatBubbleDots = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
    <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const IconChatBubblePlus = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
    <path d="M12 9v6m-3-3h6" />
  </svg>
);

export const IconChatBubbleMinus = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
    <path d="M9 12h6" />
  </svg>
);

export const IconChatBubbleCheck = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const IconChatBubbleCross = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 4H8a4 4 0 0 0-4 4v12l4-2h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z" />
    <path d="M10 10l4 4m0-4l-4 4" />
  </svg>
);

export const IconSend = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 3L14.5 21a.55.55 0 0 1-1 0L10 14l-7.5-3.5a.55.55 0 0 1 0-1L21 3Z" />
  </svg>
);

export const IconMail = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="16" x="2" y="4" rx="4" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

export const IconMailOpen = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
    <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
  </svg>
);

export const IconPhone = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export const IconDoubleChat = ({ size = 24, className = "", strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 19h4a4 4 0 0 0 4-4v-6a4 4 0 0 0-4-4h-1l-2-4-4 2h-1" />
    <path d="M16 11H6a4 4 0 0 0-4 4v6l4-2h10a4 4 0 0 0 4-4v-4z" />
  </svg>
);
