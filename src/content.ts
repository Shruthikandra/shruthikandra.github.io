// every word on the site lives here
export const name = 'Shruthi Kandra';
export const email = 'shruthikandra123@gmail.com';
export const linkedin = 'https://www.linkedin.com/in/shruthi-kandra';
export const github = 'https://github.com/Shruthikandra';
export const resume = '/shruthi-kandra-resume.pdf';

export type Stop = { tab: string; when?: string; title: string; text: string };

// one for each place on the way down
export const stops: Stop[] = [
  {
    tab: 'Earth',
    title: 'From far away, everything looks fine.',
    text: 'I’m Shruthi. I work with data, machine learning and software, and I keep zooming in until I find what was missed.',
  },
  {
    tab: 'Bengaluru',
    when: '2023, Varcons Technologies',
    title: 'Who might get ill?',
    text: 'It started in Bengaluru: a whole city, and a few people at risk. As an intern I built and compared models that predict chronic disease from patient and lifestyle data.',
  },
  {
    tab: 'Rooftop',
    when: '2024, a team of four',
    title: 'Ask an article a question',
    text: 'Give Summer-Riser some articles and ask. It finds the lines that matter, answers, and shows its sources. We published a paper on it.',
  },
  {
    tab: 'Flight',
    when: '2025',
    title: 'Then I flew to England',
    text: 'I left Bengaluru for a master’s in data science and analytics at the University of Hertfordshire.',
  },
  {
    tab: 'England',
    when: '2026, University of Hertfordshire',
    title: 'Why did the model say that?',
    text: 'I learned to open up a model’s decisions, and show what pushed each prediction up or down.',
  },
  {
    tab: 'Tissue',
    when: '2026, master’s project',
    title: 'Is this tissue cancer?',
    text: 'I trained three models on 7,909 microscope images, and tested how to be fair to the smaller group.',
  },
  {
    tab: 'Cell',
    title: 'What should I look into next?',
    text: 'I’m looking for data, machine learning and software jobs in the UK.',
  },
];

export type Project = { title: string; when: string; text: string[]; built: string; link?: { label: string; href: string } };

export const projects: Project[] = [
  {
    title: 'Spotting breast cancer in microscope images',
    when: 'Master’s project, 2026',
    text: [
      'I compared three models that tell harmless tissue from cancer: a small one I designed and two well-known ones. Cancer images outnumbered the rest by about two to one, so I also tested two ways of balancing them.',
      'My small model did best. It got 90.9% of 1,187 test images right, and caught 91% of the cancer images. One limit: I split the data by image, not by patient, so images from a new hospital would be a harder test.',
    ],
    built: 'Python, TensorFlow, Keras, scikit-learn',
    link: { label: 'See the code', href: 'https://github.com/Shruthikandra/breast-cancer-histopathology-classification' },
  },
  {
    title: 'Summer-Riser: ask an article a question',
    when: 'Team of four, 2024',
    text: [
      'A web app that reads articles from links, answers questions about them and shows where each answer came from. It breaks every article into pieces and finds the right ones for your question.',
    ],
    built: 'Python, LangChain, OpenAI, FAISS, Streamlit',
    link: { label: 'Read the paper', href: 'https://doi.org/10.17148/IARJSET.2024.11507' },
  },
];

export const jobs = [
  {
    place: 'Varcons Technologies',
    role: 'Machine learning intern, Aug to Sep 2023',
    text: 'Built and compared models that predict chronic disease, with a simple screen to try them. Also cleaned a client’s data and made Power BI dashboards.',
  },
  {
    place: 'Coincent.ai',
    role: 'Machine learning intern, 2023',
    text: 'Built a model in Python that sorts images into groups.',
  },
];

export const studies = [
  { place: 'University of Hertfordshire', what: 'MSc Data Science and Analytics, 2025 to 2026' },
  { place: 'K.S. Institute of Technology, Bengaluru', what: 'BE Artificial Intelligence and Machine Learning, 2020 to 2024' },
];

export const papers = [
  {
    title: 'Summer-Riser: A Novel Abstractive Based Text Summarization Tool',
    where: 'IARJSET, May 2024',
    href: 'https://doi.org/10.17148/IARJSET.2024.11507',
  },
  {
    title: 'A Comprehensive Literature Review on Automated Text Summarization and Evaluation Using NLP Approaches',
    where: 'IARJSET, April 2024',
    href: 'https://doi.org/10.17148/IARJSET.2024.11438',
  },
];

export const tools = [
  { kind: 'Code', list: 'Python, SQL, Streamlit, Git' },
  { kind: 'Machine learning', list: 'scikit-learn, TensorFlow, Keras, SHAP, LIME' },
  { kind: 'Language', list: 'LangChain, OpenAI API, FAISS' },
  { kind: 'Data', list: 'pandas, NumPy, Power BI, Excel' },
];
