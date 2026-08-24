import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

function base(props: P) {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    width: 20,
    height: 20,
    ...props,
  }
}

export function IconDashboard(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="7.5" height="9" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="5.5" rx="1.5" />
      <rect x="13.5" y="12" width="7.5" height="9" rx="1.5" />
      <rect x="3" y="15.5" width="7.5" height="5.5" rx="1.5" />
    </svg>
  )
}

export function IconBuilding(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
      <path d="M16 9h2a2 2 0 0 1 2 2v10" />
      <path d="M2 21h20" />
      <path d="M8 7h2M8 11h2M8 15h2M13 7h0M13 11h0M13 15h0" />
    </svg>
  )
}

export function IconUsers(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <path d="M16 4.6a3.25 3.25 0 0 1 0 6.3" />
      <path d="M17.8 15.4c1.6.8 2.6 2.4 2.9 4.6" />
    </svg>
  )
}

export function IconBriefcase(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="7.5" width="18" height="13" rx="2" />
      <path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" />
      <path d="M3 12.5h18" />
      <path d="M12 11.5v2" />
    </svg>
  )
}

export function IconPipeline(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4" width="5.2" height="16" rx="1.2" />
      <rect x="9.4" y="4" width="5.2" height="10" rx="1.2" />
      <rect x="15.8" y="4" width="5.2" height="13" rx="1.2" />
    </svg>
  )
}

export function IconPlus(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function IconSearch(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function IconPencil(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m13.5 6.5 3 3" />
    </svg>
  )
}

export function IconTrash(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6.5 7 7.4 20h9.2l.9-13" />
      <path d="M10 11v5.5M14 11v5.5" />
    </svg>
  )
}

export function IconX(props: P) {
  return (
    <svg {...base(props)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

export function IconCheck(props: P) {
  return (
    <svg {...base(props)}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

export function IconPhone(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M5 4h3.5l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  )
}

export function IconMail(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  )
}

export function IconNote(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M5 4.5h14v10l-5 5H5v-15Z" />
      <path d="M14 19.5V15h5" />
      <path d="M8.5 9.5h7M8.5 12.5h4" />
    </svg>
  )
}

export function IconGlobe(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5s1.3-6.2 3.8-8.5Z" />
    </svg>
  )
}

export function IconCalendar(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </svg>
  )
}

export function IconArrowLeft(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  )
}

export function IconChevronRight(props: P) {
  return (
    <svg {...base(props)}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  )
}

export function IconClock(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}

export function IconAlert(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 4 2.5 20h19L12 4Z" />
      <path d="M12 10v4.5M12 17.5v.5" />
    </svg>
  )
}

export function IconDollar(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.5v17" />
      <path d="M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.5 0-4 1.3-4 3.2 0 4.6 9 2.3 9 6.8 0 2-1.7 3.3-4.5 3.3-2.3 0-4-.9-4.8-2.3" />
    </svg>
  )
}

export function IconTrendUp(props: P) {
  return (
    <svg {...base(props)}>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  )
}

export function IconTarget(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.75" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconTasks(props: P) {
  return (
    <svg {...base(props)}>
      <path d="m3.5 6 1.5 1.5L8 4.5" />
      <path d="m3.5 12.5 1.5 1.5L8 11" />
      <path d="m3.5 19 1.5 1.5L8 17.5" />
      <path d="M11.5 6.5H21M11.5 13h9.5M11.5 19.5H21" />
    </svg>
  )
}
