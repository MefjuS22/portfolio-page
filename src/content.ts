/** Page copy and links. Edit text here; components only handle layout. */

export const links = {
  email: 'mailto:smydamateusz9@gmail.com',
  emailLabel: 'smydamateusz9@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mateuszsmyda',
  github: 'https://github.com/MefjuS22',
  cv: 'Mateusz_Smyda_CV.pdf',
} as const;

export const location = 'Kraków / Remote';

export const heroWords = ['Charging', 'Changing'];
export const contactWords = ['charging', 'energy', 'mobile', 'web'];

export const stage = {
  company: 'Codibly · Today',
  period: '03/2024–now',
  title: 'Charging products, end to end.',
  body: 'I ship live charging sessions, payments, OCPP, roaming and CPMS across the apps and the services they call. Remote station ops, mentoring, and about 50% faster perceived loading between pages.',
  tags: [
    'REST · WebSocket',
    'Payments · OCPP · roaming · CPMS',
    'Mentoring · remote ops',
  ],
};

export const productStory =
  'An EMSP provides apps and services for drivers. A CPO runs stations through a CPMS. I ship software across that stack.';

export type CareerEntry = { period: string; title: string; summary: string };

export const career: CareerEntry[] = [
  {
    period: '03/2024–now',
    title: 'Codibly · Software Engineer, Senior from 12/2026',
    summary:
      'Charging products across apps and services: live sessions, payments, OCPP, roaming, CPMS and remote ops; mentoring; estimates and demos with Product Owners.',
  },
  {
    period: '04/2023–03/2024',
    title: 'GoOnline · React Front-End',
    summary:
      'Before EV networks: Seecore UI in React, TypeScript, MobX and Three.js; Flutter webview bridge, chat and push; about 20% faster loading after a refactor.',
  },
  {
    period: '11/2022–04/2023',
    title: 'ONX Center · Vue Front-End',
    summary:
      'Earlier still: a Vue selector for heat pumps and photovoltaics, with client contact during the build: energy products before charging products.',
  },
  {
    period: '2022–2026',
    title: 'WSB-NLU · CS B.Sc. Eng.',
    summary:
      'Computer Science engineering degree in progress, running in parallel with the work above.',
  },
];

export type StackColumn = {
  title: string;
  items: { name: string; icon: string }[];
  caption: string;
};

export const stack: StackColumn[] = [
  {
    title: 'Web & mobile',
    items: [
      { name: 'React', icon: 'react' },
      { name: 'React Native', icon: 'react-native' },
      { name: 'Expo', icon: 'expo' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Vue', icon: 'vue' },
    ],
    caption:
      'React, TypeScript, React Native and Expo for the driver and operator surfaces — remote config, feature flags, and Vue from an earlier energy product.',
  },
  {
    title: 'Services & cloud',
    items: [
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'Java', icon: 'java' },
      { name: 'Spring', icon: 'spring' },
      { name: 'AWS CDK', icon: 'aws' },
    ],
    caption:
      'Node, Java and Spring for the charging services — REST, WebSocket, payments, OCPP, roaming, CPMS — with AWS CDK for how it lands in the cloud.',
  },
];
