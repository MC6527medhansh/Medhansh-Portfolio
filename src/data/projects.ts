// Earth-Brooklyn: projects, each told as a comic page that explains how it works.
// Facts come from Medhansh's resume notes; he confirmed the FinGraph and WealthWise lines.

export interface Box { id: string; x: number; y: number; w: number; h: number; label: string; sub?: string; step: number; frame?: boolean }
export interface Wire { from: string; to: string; step: number; label?: string }

export interface Project {
  id: 'props' | 'fingraph' | 'wealthwise' | 'ezcal';
  name: string;
  when: string;
  team?: string;
  line: string;
  steps: { title: string; text: string; plain?: string }[];
  stats?: [string, string][]; // big number, what it is
  color?: string;
  stack: string[];
  link: string;
  linkLabel: string;
  view: [number, number];
  boxes: Box[];
  wires: Wire[];
  note?: string; // a stamp on the sheet
}

export const PROJECTS: Project[] = [
  {
    id: 'props', color: '#ff3b30', stats: [['1,720+', 'player-match records'], ['0.033', 'calibration error'], ['1.5M', 'parameters in the graph network']], name: 'Player Prop Predictor', when: 'October to December 2025',
    line: 'Predicts soccer player props: goals, assists, shots and cards.',
    steps: [
      { title: 'The data', text: 'More than 1,720 player-match records.', plain: 'Each record is one player in one match. Goals, assists, shots and cards are the four things the model learns to predict.' },
      { title: 'Tier one: a Bayesian model', text: 'A multi-task model in PyMC3. Hierarchical priors let players share what is known about similar players. It gives a calibrated probability for each prop, with a calibration error of 0.033. Calibration means a 30% prediction comes true about 30% of the time.', plain: 'It is fitted with NUTS, a sampler that explores which parameter values fit the data. R-hat below 1.01 is the check that it settled: separate runs of the sampler agree.' },
      { title: 'Tier two: a graph neural network', text: 'Each match becomes a 22-node graph, one node per player. A graph attention network with 1.5M parameters learns how players affect each other.', plain: 'Attention means the model learns how much each teammate or opponent matters to a player, instead of treating them all the same.' },
      { title: 'Put together', text: 'Both tiers feed the final parlay pricing, served through FastAPI with PostgreSQL behind it.', plain: 'A parlay is one bet on several outcomes at once, so its price depends on all of them together.' },
    ],
    stack: ['PyTorch Geometric', 'PyMC3', 'FastAPI', 'PostgreSQL'],
    link: 'https://github.com/MC6527medhansh/player-prop-gnn', linkLabel: 'Open the code on GitHub',
    view: [640, 450],
    boxes: [
      { id: 'data', x: 320, y: 46, w: 270, h: 46, label: '1,720+ player-match records', step: 1 },
      { id: 'bayes', x: 165, y: 175, w: 250, h: 64, label: 'Tier 1: Bayesian model', sub: 'PyMC3, hierarchical priors', step: 2 },
      { id: 'gnn', x: 480, y: 175, w: 250, h: 64, label: 'Tier 2: graph attention net', sub: '22-node match graph', step: 3 },
      { id: 'mix', x: 320, y: 310, w: 230, h: 58, label: 'Combine', sub: 'final parlay pricing', step: 4 },
      { id: 'api', x: 320, y: 410, w: 230, h: 42, label: 'FastAPI + PostgreSQL', step: 4 },
    ],
    wires: [
      { from: 'data', to: 'bayes', step: 2 }, { from: 'data', to: 'gnn', step: 3 },
      { from: 'bayes', to: 'mix', step: 2, label: 'ECE 0.033' }, { from: 'gnn', to: 'mix', step: 3, label: '1.5M params' },
      { from: 'mix', to: 'api', step: 4 },
    ],
  },
  {
    id: 'fingraph', color: '#22d3ee', stats: [['500+', 'S&P 500 stocks a day'], ['82%', 'risk classified right'], ['234', 'graph snapshots tested']], name: 'FinGraph', when: 'September 2025',
    line: 'Predicts financial risk across S&P 500 stocks with a graph attention network.',
    steps: [
      { title: 'Every day', text: 'More than 500 S&P 500 securities, with 23 features for each stock.', plain: 'Features are the numbers that describe one stock on one day.' },
      { title: 'Stocks as a graph', text: 'Each stock is a node. A graph attention network with 91,000 parameters learns which neighbours matter for each stock. It classifies risk with 82% accuracy.', plain: 'In a graph, a stock is read alongside the stocks it is connected to, not on its own.' },
      { title: 'Tested like real trading', text: 'A backtest charges 10 basis points per trade and reports the Sharpe ratio and the worst drawdown, over 234 graph snapshots in time. Sharpe is return per unit of risk.', plain: 'Drawdown is the biggest fall from a high point. Charging 10 basis points a trade keeps the test honest about trading costs.' },
      { title: 'Shown on a dashboard', text: 'The results live in a Streamlit dashboard.', plain: 'Streamlit turns Python into a web page, so the results can be clicked through instead of read from a notebook.' },
    ],
    stack: ['PyTorch Geometric', 'Streamlit'],
    link: 'https://github.com/MC6527medhansh/FinGraph', linkLabel: 'Open the code on GitHub',
    view: [640, 470],
    boxes: [
      { id: 'mkt', x: 320, y: 44, w: 290, h: 46, label: '500+ S&P 500 stocks, daily', step: 1 },
      { id: 'feat', x: 320, y: 134, w: 240, h: 42, label: '23 features per stock', step: 1 },
      { id: 'graph', x: 320, y: 228, w: 260, h: 58, label: 'Stock graph', sub: 'one node per stock', step: 2 },
      { id: 'gat', x: 320, y: 322, w: 270, h: 58, label: 'Graph attention network', sub: '91,000 parameters', step: 2 },
      { id: 'risk', x: 110, y: 425, w: 190, h: 54, label: 'Risk class', sub: '82% accuracy', step: 2 },
      { id: 'bt', x: 320, y: 425, w: 200, h: 54, label: 'Backtest', sub: '10 bps per trade', step: 3 },
      { id: 'dash', x: 530, y: 425, w: 190, h: 54, label: 'Dashboard', sub: 'Streamlit', step: 4 },
    ],
    wires: [
      { from: 'mkt', to: 'feat', step: 1 }, { from: 'feat', to: 'graph', step: 2 }, { from: 'graph', to: 'gat', step: 2 },
      { from: 'gat', to: 'risk', step: 2 }, { from: 'gat', to: 'bt', step: 3 }, { from: 'gat', to: 'dash', step: 4 },
    ],
  },
  {
    id: 'wealthwise', color: '#ff2fa0', stats: [['200+', 'users'], ['95%', 'transactions sorted right'], ['80 ms', 'cached answers']], name: 'WealthWise', when: 'November 2025 to February 2026', team: 'Team project',
    line: 'An AI finance platform for budgeting, investing and coaching. We built it as a team.',
    steps: [
      { title: 'Transactions come in', text: 'Bank data arrives through Plaid. More than 9,000 transactions a month, from over 200 users.', plain: "Plaid is the service that connects to a bank account with the user's permission." },
      { title: 'Each one gets a category', text: 'A hybrid classifier tries simple rules first. If they miss, it searches similar past transactions by meaning. If that misses too, an LLM decides. It is right 95% of the time, and cached answers come back in 80 ms.', plain: 'Searching by meaning works on embeddings: lists of numbers where similar purchases sit close together. ChromaDB stores them. Redis keeps recent answers so a repeat comes back fast.' },
      { title: 'Two services', text: 'The ML runs in a FastAPI service and the app talks to a Node.js API. PostgreSQL row-level locks stop two money moves from colliding.', plain: 'SELECT FOR UPDATE locks the rows being changed, so two requests cannot move the same money at the same time.' },
      { title: 'Spare change, invested', text: 'Round-ups from purchases go into ETFs. More than 100 integration tests cover it.', plain: 'A round-up turns a $4.30 purchase into $5 and invests the 70 cents. Those amounts are only an example.' },
    ],
    stack: ['FastAPI', 'Node.js', 'PostgreSQL', 'ChromaDB', 'Redis'],
    link: 'https://github.com/xshauryaa/WealthWise', linkLabel: "Open the team's code on GitHub",
    view: [640, 470],
    boxes: [
      { id: 'bank', x: 105, y: 60, w: 180, h: 56, label: 'Bank transactions', sub: 'through Plaid', step: 1 },
      { id: 'rules', x: 320, y: 60, w: 150, h: 44, label: 'Rules', step: 2 },
      { id: 'embed', x: 320, y: 150, w: 190, h: 56, label: 'Search by meaning', sub: 'ChromaDB', step: 2 },
      { id: 'llm', x: 320, y: 244, w: 160, h: 44, label: 'LLM fallback', step: 2 },
      { id: 'cat', x: 540, y: 150, w: 170, h: 66, label: 'Category', sub: '95% right, Redis cache', step: 2 },
      { id: 'ml', x: 185, y: 350, w: 220, h: 46, label: 'ML service: FastAPI', step: 3 },
      { id: 'node', x: 455, y: 350, w: 220, h: 46, label: 'API service: Node.js', step: 3 },
      { id: 'pg', x: 320, y: 432, w: 270, h: 44, label: 'PostgreSQL, row-level locks', step: 3 },
    ],
    wires: [
      { from: 'bank', to: 'rules', step: 1 }, { from: 'rules', to: 'embed', step: 2, label: 'no match' }, { from: 'embed', to: 'llm', step: 2, label: 'no match' },
      { from: 'rules', to: 'cat', step: 2 }, { from: 'embed', to: 'cat', step: 2 }, { from: 'llm', to: 'cat', step: 2 },
      { from: 'ml', to: 'pg', step: 3 }, { from: 'node', to: 'pg', step: 3 },
    ],
  },
  {
    id: 'ezcal', color: '#ffd400', stats: [['Gemini 2.0', 'Flash reads the schedule'], ['JSON', 'deadlines and office hours'], ['Best Use', 'of a Google Product']], name: 'ezCal', when: 'March 2025',
    line: 'A Chrome extension that turns schedule screenshots into calendar events.',
    steps: [
      { title: 'Take a screenshot', text: 'Any academic schedule: a syllabus, a course page, a list of office hours.', plain: 'No typing dates in by hand.' },
      { title: 'Read it', text: 'OCR and Gemini 2.0 Flash, wired together with a Gumloop flow, turn the deadlines and office hours into structured JSON.', plain: 'OCR reads the text out of the image. Gemini works out which parts are deadlines and which are office hours. Gumloop chains the steps together.' },
      { title: 'Into the calendar', text: 'The extension creates the events. It won Best Use of a Google Product at the UBC GDSC x Launchpad Hackathon.', plain: 'JSON is plain structured data, so every item already has a title, a date and a time when it reaches the calendar.' },
    ],
    stack: ['React', 'TypeScript', 'Firebase', 'Gemini'],
    link: 'https://devpost.com/software/ezcal-g8xlhq', linkLabel: 'Open the Devpost page',
    view: [640, 330],
    note: 'Best Use of a Google Product',
    boxes: [
      { id: 'ext', x: 320, y: 170, w: 610, h: 300, label: 'Chrome extension', step: 3, frame: true },
      { id: 'shot', x: 115, y: 110, w: 170, h: 56, label: 'Screenshot', sub: 'a schedule', step: 1 },
      { id: 'read', x: 320, y: 110, w: 190, h: 62, label: 'OCR + Gemini', sub: 'Gumloop flow', step: 2 },
      { id: 'json', x: 525, y: 110, w: 160, h: 62, label: 'Structured JSON', sub: 'deadlines, hours', step: 2 },
      { id: 'cal', x: 525, y: 245, w: 160, h: 50, label: 'Calendar events', step: 3 },
    ],
    wires: [{ from: 'shot', to: 'read', step: 2 }, { from: 'read', to: 'json', step: 2 }, { from: 'json', to: 'cal', step: 3 }],
  },
];
