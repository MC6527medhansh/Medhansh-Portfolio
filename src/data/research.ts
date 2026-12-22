// Earth-Noir: research. Facts from Medhansh's resume notes only.
// Numbers wrapped in [[ ]] are shown under a redaction bar that lifts when the file opens.

export interface Case {
  id: 'chli' | 'cambridge' | 'iit';
  lab: string;
  role: string;
  where: string;
  when: string;
  extra?: string;
  body: string[];
  evidence: string[];
  tools: string[];
}

export const CASES: Case[] = [
  {
    id: 'chli',
    lab: 'Centre for Heart Lung Innovation',
    role: 'ML Research Assistant',
    where: 'Vancouver',
    when: 'September 2025 to April 2026',
    body: [
      'I trained a graph attention network on RTX-KG2, a huge biomedical knowledge graph. It has [[160K]] nodes and [[7.25M]] edges. The job was to rank drugs for one rare disease, iMCD-TAFRO.',
      'It took [[6]] rounds of experiments. Two designs failed and I worked out why, then rebuilt the model. Adalimumab climbed from rank [[65,777]] to [[12,272]].',
      'Against control diseases, the ranking for iMCD-TAFRO improved by [[1,508]] positions.',
      'Training ran on an HPC cluster, a shared bank of powerful computers, across [[42]] cell types and [[23,373]] genes.',
    ],
    evidence: ['174K training pairs', 'What failed first: GraphSAGE mean aggregation and edge attention weights that never trained', 'A 53-test validation suite', '5 cell-type experiments run in parallel, results gathered automatically'],
    tools: ['PyTorch Geometric', 'GATConv', 'SLURM', 'scRNA-seq data'],
  },
  {
    id: 'cambridge',
    lab: 'University of Cambridge',
    role: 'ML Research Assistant',
    where: 'Cambridge, England',
    when: 'July to December 2025',
    extra: 'Supervisor: Dr. Bridget Bannerman',
    body: [
      'I turned [[103]] metabolic models into graphs, with more than [[200K]] reactions between them.',
      'Then I trained a model to spot blocked reactions, the ones that can never run. It reached an F1 score of [[0.63]]. F1 balances catching blocked reactions against raising false alarms.',
      'One class outnumbered the other [[5 to 1]]. I used focal loss, which pushes the model to focus on the hard cases.',
    ],
    evidence: ['Each model became a bipartite graph: metabolites on one side, reactions on the other', 'A 3-layer graph convolutional network', 'Node features for every metabolite and reaction'],
    tools: ['PyTorch Geometric', 'COBRApy', 'Memote', 'SBML models'],
  },
  {
    id: 'iit',
    lab: 'IIT Delhi',
    role: 'ML Research Intern',
    where: 'New Delhi',
    when: 'July to October 2024',
    body: [
      'I built a graph neural network that predicts band gaps for [[469]] crystals. A band gap is how much energy a material needs before it conducts electricity.',
      'It reached [[67%]] accuracy, a [[116%]] improvement over the baseline.',
      'Optuna, a tool that tunes settings automatically, ran [[100+]] trials and cut test loss by [[52%]].',
    ],
    evidence: ['Atomic features and lattice parameters as inputs', '7 settings tuned at once', 'The whole pipeline, from API to graph to evaluation, with an 80-20 split'],
    tools: ['PyTorch', 'Optuna', 'Materials Project API'],
  },
];
