
import { ProtocolSection, SubscriptionPlan } from './types';

export const DEFAULT_SECTIONS: ProtocolSection[] = [
  { 
    id: '1', 
    title: 'Föregående protokoll',
    items: [
      {
        id: 'def-1-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Genomgång och godkännande av tidigare protokoll',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-1-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Uppföljning av tidigare åtgärdspunkter',
        responsibility: '',
        status: 'Open'
      }
    ]
  },
  { 
    id: '2', 
    title: 'Organisation', 
    items: [
      {
        id: 'def-2-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Frånvaro som alla behöver känna till',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-2-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Vilka är beslutsfattare',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '3', 
    title: 'Möten', 
    items: [
      {
        id: 'def-3-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Möten är inbokade till varje [Veckodag] [Intervall] vecka. Ansvarig projektledare skickar ut en kallelse via e-post',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '4', 
    title: 'Tidsplan', 
    items: [
      {
        id: 'def-4-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Genomgång av tidsplan och eventuella förseningar',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '5', 
    title: 'Frågor', 
    items: [
      {
        id: 'def-5-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Beställarfrågor',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-5-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Tekniska frågor',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-5-3',
        originalMeetingNumber: 1,
        itemNumber: 3,
        text: 'Övriga frågor',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '6', 
    title: 'Kommande aktiviteter', 
    items: [
      {
        id: 'def-6-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Genomgång av kommande arbeten',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '7', 
    title: 'Kvalitet och Arbetsmiljö', 
    items: [
      {
        id: 'def-7-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Säkerhetsfrågor',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-7-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Ordningsfrågor',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-7-3',
        originalMeetingNumber: 1,
        itemNumber: 3,
        text: 'Kontrollplaner',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-7-4',
        originalMeetingNumber: 1,
        itemNumber: 4,
        text: 'Miljökrav',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { id: '8', title: 'Hinder och störningar', items: [] },
  { id: '9', title: 'Egenkontroller', items: [] },
  { 
    id: '10', 
    title: 'Ekonomi', 
    items: [
      {
        id: 'def-10-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Genomgång av ekonomi och budget',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-10-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Genomgång av betalplan',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { 
    id: '11', 
    title: 'Ändringar och tillägg', 
    items: [
      {
        id: 'def-11-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'ÄTA-arbeten (ändrings- och tilläggsarbeten)',
        responsibility: '',
        status: 'Open'
      },
      {
        id: 'def-11-2',
        originalMeetingNumber: 1,
        itemNumber: 2,
        text: 'Beslut om nya åtgärder',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
  { id: '12', title: 'Övrigt', items: [] },
  { 
    id: '13', 
    title: 'Nästa möte', 
    items: [
      {
        id: 'def-13-1',
        originalMeetingNumber: 1,
        itemNumber: 1,
        text: 'Datum och tid för nästa byggmöte',
        responsibility: '',
        status: 'Open'
      }
    ] 
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'Månadsabonnemang',
    price: 99,
    interval: 'mån',
    features: [
      'Obegränsat antal projekt',
      'Obegränsat antal protokoll',
      'PDF-export',
      'Support via e-post'
    ]
  },
  {
    id: 'yearly',
    name: 'Årsabonnemang',
    price: 999,
    interval: 'år',
    features: [
      'Allt i månadsabonnemanget',
      '2 månader gratis',
      'Prioriterad support',
      'AI-assisterad renskrivning'
    ]
  }
];
