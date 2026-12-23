export type Figure = 'astra' | 'fares' | 'slices' | 'agents' | 'policy' | 'chunks';

export interface Project {
  slug: string;
  name: string;
  kind: string;
  headline: string;
  summary: string;
  figure: Figure;
  facts: { value: string; label: string }[];
  stack: string[];
  links: { label: string; href: string }[];
  study: { title: string; body: string[] }[];
}

const repo = (name: string) => `https://github.com/Premanshu-Kumar/${name}`;

/** Every figure below comes from a results file or setting committed to the project's repository. */
export const projects: Project[] = [
  {
    slug: 'astra',
    name: 'ASTRA',
    kind: 'Deep learning research',
    headline: 'Sorting stars by how their light changes',
    summary: 'A research pipeline and web platform that classifies variable stars from NASA TESS brightness measurements.',
    figure: 'astra',
    facts: [
      { value: '944', label: 'stars, split and locked by checksum' },
      { value: '78.2%', label: 'correct on 142 unseen stars' },
      { value: '0.768', label: 'macro F1 across five classes' },
    ],
    stack: ['Python', 'PyTorch', 'ONNX', 'NumPy', 'Matplotlib', 'Seaborn', 'Next.js', 'TypeScript', 'Three.js'],
    links: [{ label: 'View the code', href: repo('ASTRA') }, { label: 'Open the platform', href: 'https://astra-psi-vert.vercel.app' }],
    study: [
      { title: 'The problem', body: ['Some stars change brightness in regular patterns, and the pattern says what kind of star it is. NASA’s TESS telescope records far more of these light curves than people can sort by eye.'] },
      { title: 'What I built', body: ['A hybrid of a convolutional network and a transformer with 1.37 million parameters. It reads each star twice: once as raw brightness over time, and once folded over the star’s own period.', 'The pipeline checks a SHA-256 hash for every star and every data split before it runs, so a result can always be tied to the exact data behind it. Predictions come with calibrated confidence and an uncertainty estimate.'] },
      { title: 'What happened', body: ['The production model classified 111 of 142 held-out stars correctly. It is strong on RR Lyrae stars (F1 0.94) and eclipsing binaries (0.91), and weak on solar-like stars (0.52).', 'When I tested it against simple baselines, a random forest using only period, amplitude and signal strength scored 86.6% on the same stars.'] },
      { title: 'What I’d fix', body: ['That baseline is the most useful result in the project. It suggests the labels are tangled up with how each star was catalogued, so the headline accuracy needs re-evaluating. The audit and the plan to fix it are published in the repository.', 'The trained weights aren’t published yet. Until they are, the live platform says that prediction is unavailable instead of showing made-up output.'] },
    ],
  },
  {
    slug: 'airlytics',
    name: 'Airlytics',
    kind: 'Predictive analytics',
    headline: 'What a flight should cost, and why',
    summary: 'Estimates airfares from route, airline, timing and stops, then explains which of those drove the price.',
    figure: 'fares',
    facts: [
      { value: '0.902', label: 'R² on unseen fares' },
      { value: '640', label: 'average error, in fare units' },
      { value: '5', label: 'models compared' },
    ],
    stack: ['Python', 'scikit-learn', 'XGBoost', 'SHAP', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'FastAPI', 'Streamlit', 'Next.js', 'TypeScript'],
    links: [{ label: 'View the code', href: repo('Airlytics') }],
    study: [
      { title: 'The problem', body: ['Airfares depend on many things at once: airline, route, stops, season and time of day. That makes it hard for a traveller to tell whether a price is reasonable.'] },
      { title: 'What I built', body: ['An end-to-end pipeline: cleaning, exploration, feature engineering, five trained models, a held-out evaluation and an interactive estimator. SHAP values explain every estimate.'] },
      { title: 'What happened', body: ['The random forest won, with an average error of 640 fare units on 2,093 unseen flights. Linear regression’s error was 1,514, so most of the signal is in how the features interact.', 'Flight duration influenced prices most, followed by airline.'] },
      { title: 'What I’d fix', body: ['The errors are largest on the rare, expensive tickets, where there are few examples to learn from. The data is historical, so this estimates what a similar flight cost, not what tomorrow’s will.'] },
    ],
  },
  {
    slug: 'arbiter',
    name: 'Arbiter',
    kind: 'AI agents',
    headline: 'Ask a spreadsheet a question',
    summary: 'A local-first data analyst that plans, writes, runs and checks its own code to answer questions in plain English.',
    figure: 'agents',
    facts: [
      { value: 'Local', label: 'models, so the data stays on your machine' },
      { value: '2', label: 'languages it can write: SQL and Python' },
      { value: '4', label: 'verdicts: accept, retry, switch, reject' },
    ],
    stack: ['Python', 'LangGraph', 'Ollama', 'DuckDB', 'Pandas', 'Plotly', 'Streamlit', 'SQL'],
    links: [{ label: 'View the code', href: repo('Arbiter') }],
    study: [
      { title: 'The problem', body: ['Language models can write analysis code, but they also write code that fails or answers the wrong question. Sending private spreadsheets to a hosted model is often not an option either.'] },
      { title: 'What I built', body: ['A LangGraph workflow that separates deciding from generating. A small decision engine, Jev, chooses SQL or Python, picks the chart and judges the result. A local model running in Ollama only writes the code and the report.', 'Generated code passes a safety check, then runs in a sandbox with a time limit.'] },
      { title: 'What happened', body: ['When code fails, the error goes back to the model with a limited number of retries. The final report includes the method and whether the result passed validation.'] },
      { title: 'What I’d fix', body: ['The repository has a script for comparing the decision engine with a language model, but no published results yet. Measuring that properly is the next step.'] },
    ],
  },
  {
    slug: 'revenue-recovery',
    name: 'Revenue-Recovery',
    kind: 'AI agents',
    headline: 'Chasing late payments, within limits',
    summary: 'An agent that finds failed payments and overdue invoices, picks the next step, and asks a person before touching anything large.',
    figure: 'policy',
    facts: [
      { value: '₹10,000', label: 'or less, and the agent can act alone' },
      { value: '₹50,000', label: 'is the ceiling; above it, a person must approve' },
      { value: '3', label: 'retries or messages at most, then it stops' },
    ],
    stack: ['Python', 'FastAPI', 'scikit-learn', 'React', 'JavaScript', 'Docker'],
    links: [{ label: 'View the code', href: repo('Revenue-Recovery') }],
    study: [
      { title: 'The problem', body: ['Businesses lose money to failed payments and forgotten invoices. Following up by hand is slow, but letting software contact customers and retry cards unchecked is risky.', 'I built this for the AI revenue recovery track of a Razorpay challenge.'] },
      { title: 'What I built', body: ['Each case gets a likely cause, an estimated chance of recovery and a priority score. The agent then plans a sequence of steps, such as a retry, an email or a WhatsApp message in English, Hindi or Hinglish.', 'The agent never has the last word. Every action goes through fixed rules that can allow it, block it or send it to a person, and each decision is written to an audit log. The figure on this page runs those same rules, ported to TypeScript.'] },
      { title: 'What happened', body: ['The whole loop works from detection to audit log, with a FastAPI service behind a React dashboard. Payments are simulated, so the recovery totals in the repository show the flow working. They are not money recovered for a real business.'] },
      { title: 'What I’d fix', body: ['The model that estimates recovery learns from generated data, and the baseline it is compared with is a fixed assumption. Both need real payment history before any improvement can be claimed.', 'The batch simulation also approves large cases by itself by default. That is handy for a demo, but it should be off anywhere real.'] },
    ],
  },
  {
    slug: 'cognexa',
    name: 'Cognexa',
    kind: 'Retrieval and language models',
    headline: 'Answers from your own documents',
    summary: 'A question-answering service that finds the right passages in your files, answers from those alone, and names its sources.',
    figure: 'chunks',
    facts: [
      { value: '1,000', label: 'characters in each passage, at most' },
      { value: '200', label: 'characters of overlap, so ideas aren’t cut in half' },
      { value: '5', label: 'passages behind each answer' },
    ],
    stack: ['Python', 'Flask', 'ChromaDB', 'LangChain'],
    links: [{ label: 'View the code', href: repo('Cognexa') }],
    study: [
      { title: 'The problem', body: ['A general chatbot hasn’t read your documents, and it may invent an answer instead of saying so. I wanted answers that come from a known set of files and can be checked.'] },
      { title: 'What I built', body: ['Cognexa reads PDF, Word and text files, cleans them and splits them into overlapping passages. A sentence-embedding model running locally turns each passage into numbers, and ChromaDB finds the ones closest to a question.', 'Those passages go to a language model from OpenAI or Groq with strict instructions: use only this text, and say so when it isn’t enough. The reply comes back with its source files.'] },
      { title: 'What happened', body: ['Upload, search and chat all work through a Flask API, with conversation history and automated tests. Without an API key it still runs and returns the passages it found.'] },
      { title: 'What I’d fix', body: ['The filter for weak matches is off by default, so a loosely related passage can still reach the model. I also haven’t measured answer quality yet.', 'Next on the plan is an orchestration layer, Jev, that decides whether a question needs search, a summary or a comparison. That and the React front end are still to be built.'] },
    ],
  },
  {
    slug: 'oncopath',
    name: 'Oncopath',
    kind: 'Medical imaging research',
    headline: 'Looking for pancreatic cancer in CT slices',
    summary: 'Transfer learning on abdominal CT images, with heatmaps that show where the network was looking.',
    figure: 'slices',
    facts: [
      { value: '77.1%', label: 'of 310 test slices correct' },
      { value: '0.889', label: 'area under the ROC curve' },
      { value: '3.19×', label: 'faster image loading' },
    ],
    stack: ['Python', 'TensorFlow', 'NumPy', 'Matplotlib', 'FastAPI', 'Docker', 'Next.js', 'TypeScript'],
    links: [{ label: 'View the code', href: repo('Oncopath') }, { label: 'Open the project page', href: 'https://premanshu-kumar.github.io/Oncopath/' }],
    study: [
      { title: 'The problem', body: ['Pancreatic cancer is often found late because early signs on a CT scan are subtle. I wanted to see how far a pre-trained network could get, and whether its reasoning could be made visible.'] },
      { title: 'What I built', body: ['A ResNet50 model trained in two phases, with CT-specific contrast windowing. Grad-CAM heatmaps show the regions behind each prediction, and a FastAPI app serves the results with a PDF report.', 'I also rebuilt the image loading pipeline, taking it from 93.8 to 299.1 images per second.'] },
      { title: 'What happened', body: ['On the saved test run the model got 239 of 310 slices right. It caught 114 of 155 cancerous slices and missed 41.'] },
      { title: 'What I’d fix', body: ['Missing 41 cancerous slices is far too many for clinical use. This is a learning project, not a diagnostic tool.', 'My dataset check also flagged 70 duplicate files, including test images that appear in the validation set. Removing them and scoring again comes before any other improvement.'] },
    ],
  },
];

export const skillGroups = [
  { name: 'Languages', skills: ['Python', 'SQL', 'JavaScript', 'TypeScript'] },
  { name: 'Data', skills: ['Pandas', 'NumPy', 'DuckDB', 'ChromaDB'] },
  { name: 'Machine learning', skills: ['scikit-learn', 'PyTorch', 'TensorFlow', 'XGBoost', 'SHAP', 'ONNX'] },
  { name: 'Visualisation', skills: ['Matplotlib', 'Seaborn', 'Plotly', 'Three.js'] },
  { name: 'Building and shipping', skills: ['FastAPI', 'Flask', 'Streamlit', 'LangGraph', 'LangChain', 'React', 'Next.js', 'Docker'] },
];
