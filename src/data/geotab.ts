// Earth-Zine: Geotab. Order set by Medhansh: Health Score, sales AI, RevBot, churn.
// Numbers come only from his notes. Wording is a draft for his approval.

export interface Spread {
  id: 'health' | 'sales' | 'revbot' | 'churn';
  title: string;
  note: string; // the marker scrawl next to the title
  body: string[];
  stats: { n: string; label: string }[];
}

export const GEOTAB = {
  role: 'Data Science Intern, Revenue Operations',
  where: 'Vancouver',
  when: 'May to December 2026',
};

export const SPREADS: Spread[] = [
  {
    id: 'health',
    title: 'Health Score',
    note: 'my main project',
    body: [
      'Every customer account gets a score from 0 to 100 each month. Customer Success, Risk and Sales all use it.',
      'It used to be made by hand. Each publish overwrote the live tables, so the history was lost.',
      'I rebuilt it as two Airflow pipelines. Airflow runs data jobs on a schedule, in the right order. One builds seven customer tables. The other scores the month.',
      'Publishing is now one transaction in BigQuery. Every table changes or none does. A rerun only replaces its own rows, and old months can never be touched.',
      'It is in production and real people use it.',
    ],
    stats: [
      { n: '458', label: 'passing tests' },
      { n: '70K+', label: 'account-region records per run' },
      { n: '32/32', label: 'publish checks passed, rollback included' },
    ],
  },
  {
    id: 'sales',
    title: 'Sales AI',
    note: 'ready before the workday',
    body: [
      'Sales reps used to research every new lead by hand. Now a pipeline does it before they log on.',
      'Each day it pulls new Salesforce leads and ranks them with SQL. Every lead then goes through a research agent built with LangGraph, a tool for chaining AI steps.',
      'The agent makes 5 AI calls at once: the company, recent events, fleet operations, the contacts and the competition. It also checks FMCSA, the US trucking regulator.',
      'More than 50 sales professionals get a full brief before their workday starts.',
    ],
    stats: [
      { n: '9', label: 'tasks in the daily pipeline' },
      { n: '50+', label: 'people get briefs' },
      { n: '134', label: 'passing tests' },
    ],
  },
  {
    id: 'revbot',
    title: 'RevBot',
    note: 'built with my manager',
    body: [
      'A private AI co-pilot for the revenue team. My manager and I built it together.',
      'It reads the work you already have access to. It never sends an email or changes a CRM record without showing you the exact change first.',
      'Your approval is tied to that exact text by a hash, a fingerprint of the content. If anything changes after you approve, the write is blocked.',
    ],
    stats: [
      { n: '28', label: 'capabilities' },
      { n: '346', label: 'Python tests' },
      { n: '65/65', label: 'CRM write actions gated' },
    ],
  },
  {
    id: 'churn',
    title: 'Churn',
    note: 'no more notebooks',
    body: [
      'Churn prediction used to mean running 4 notebooks by hand every month.',
      'I turned that into a scheduled Airflow pipeline. It runs the existing model and loads the predictions on its own.',
      'The results land within 1% of the manual run, with no analyst in the loop. I own the pipeline, not the model.',
    ],
    stats: [
      { n: '4', label: 'notebooks replaced' },
      { n: '±1%', label: 'of the manual baseline' },
      { n: '0', label: 'analyst steps' },
    ],
  },
];
