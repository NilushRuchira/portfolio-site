import type { Project } from './types';

/** Shown under the project pictures. Set it to '' once real screenshots are in place. */
export const pictureNote = 'The pictures are illustrations. [PLACEHOLDER: real screenshots]';

/** Facts shared by the desktop, the browser, the terminal and the page metadata. The long read lives in case-studies/<slug>.mdx. */
export const projects: Project[] = [
  {
    slug: 'broker-management-system',
    command: 'broker',
    name: 'Broker Management System',
    shortName: 'Broker system',
    start: '2024-11',
    end: null,
    summary:
      'I helped design this platform, own it end to end, and turned it into a SaaS product built to scale, flex and integrate.',
    stack: '[PLACEHOLDER: Broker stack]',
    image: { src: '/images/broker.webp', width: 1274, height: 649, alt: 'Illustration of the Broker Management System' },
  },
  {
    slug: 'janashakthi-avo',
    command: 'avo',
    name: 'Janashakthi AVO Revamp',
    shortName: 'Janashakthi AVO',
    start: '2023-07',
    end: '2024-10',
    summary: 'A legacy Java Swing and SQL system, migrated in full to the MEAN stack.',
    stack: 'MongoDB, Express, Angular, Node.js',
    image: { src: '/images/avo.webp', width: 617, height: 461, alt: 'Illustration of Janashakthi AVO before and after' },
  },
  {
    slug: 'lolc-customer-portal',
    command: 'lolc',
    name: 'LOLC Insurance Customer Portal',
    shortName: 'LOLC portal',
    start: '2022-12',
    end: '2023-07',
    summary: 'My first industry project. I built the Customers, Servicing, Users and Widgets modules.',
    stack: '[PLACEHOLDER: LOLC stack]',
    image: { src: '/images/lolc.webp', width: 625, height: 469, alt: 'Illustration of the LOLC Insurance Customer Portal' },
  },
  {
    slug: 'base-neo',
    command: 'neo',
    name: 'Base Neo',
    shortName: 'Base Neo',
    // [PLACEHOLDER: Base Neo dates], for example '2025-01'. Leave end as null while the work goes on.
    start: null,
    end: null,
    summary:
      'A low-code ERP platform where access rules and integrations are configured, not coded. I turned it into a SaaS product.',
    stack: '[PLACEHOLDER: Base Neo stack]',
    image: { src: '/images/neo.webp', width: 1274, height: 649, alt: 'Illustration of Base Neo' },
  },
];
