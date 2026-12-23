export const profile = {
  name: 'Premanshu Kumar',
  email: 'premanshuu@outlook.com',
  location: 'India',
  site: 'https://premanshu.netlify.app',
  links: [
    { label: 'GitHub', href: 'https://github.com/Premanshu-Kumar' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/premanshukumar' },
    { label: 'X', href: 'https://x.com/premanshuuuuu' },
    { label: 'Instagram', href: 'https://www.instagram.com/nt_ur_premanshu/' },
  ],
} as const;

export const method = [
  { step: 'Collect', text: 'Find data that can answer the question, and record where it came from.', proof: 'ASTRA starts from public NASA TESS observations matched to a star catalogue.' },
  { step: 'Clean', text: 'Remove duplicates, gaps and impossible values before anything learns from them.', proof: 'Airlytics keeps 10,462 fares after cleaning the raw spreadsheet.' },
  { step: 'Shape', text: 'Turn raw columns into features a model can use.', proof: 'Airlytics turns dates into cyclic months, days of the week and route legs.' },
  { step: 'Train', text: 'Start simple, then add complexity only where it earns its place.', proof: 'Airlytics compares five models, from linear regression to XGBoost.' },
  { step: 'Test', text: 'Score on data the model has never seen, against a baseline that could embarrass it.', proof: 'ASTRA holds back 142 stars and publishes the simple baseline that beat it.' },
  { step: 'Explain', text: 'Show why a prediction came out the way it did.', proof: 'Oncopath draws Grad-CAM heatmaps; Airlytics breaks each fare down with SHAP.' },
  { step: 'Ship', text: 'Put it behind an interface someone else can use.', proof: 'FastAPI services, Streamlit dashboards and Next.js front ends.' },
] as const;
