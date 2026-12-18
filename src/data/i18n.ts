import { Language } from '../types/analysis';

export const COPY: Record<
  Language,
  {
    nav: {
      overview: string;
      workbench: string;
      portfolio: string;
      method: string;
    };
    landing: {
      headline: string;
      subtitle: string;
      placeholder: string;
      submit: string;
      examples: string;
      pillars: { name: string; desc: string }[];
      scaleTitle: string;
      scale: { range: string; label: string }[];
      sample: string;
    };
    workbench: {
      placeholder: string;
      analyze: string;
      analyzing: string;
      gemini: string;
      geminiRunning: string;
      save: string;
      saved: string;
      export: string;
      weights: string;
      tabs: {
        blueprints: string;
        papers: string;
        github: string;
        hn: string;
      };
    };
    portfolio: {
      title: string;
      export: string;
      restore: string;
      chartTitle: string;
      empty: string;
      rerun: string;
      cols: {
        niche: string;
        odi: string;
        zone: string;
        signals: string;
        action: string;
      };
    };
  }
> = {
  en: {
    nav: {
      overview: 'Overview',
      workbench: 'Workbench',
      portfolio: 'Portfolio',
      method: 'Method',
    },
    landing: {
      headline: 'Find markets worth building for.',
      subtitle:
        'Cross-check research papers, open-source supply, and developer complaints in real time.',
      placeholder: 'Search a niche or problem (e.g. AI agent observability)',
      submit: 'Analyze',
      examples: 'Try:',
      pillars: [
        { name: 'OpenAlex', desc: 'Paper volume, growth, and citations' },
        { name: 'GitHub', desc: 'Repos, open issues, and stale code' },
        { name: 'Hacker News', desc: 'Threads, Show HN, and buyer pain' },
      ],
      scaleTitle: 'ODI Score',
      scale: [
        { range: '> 15', label: 'Extreme gap' },
        { range: '12–15', label: 'High opportunity' },
        { range: '10–12', label: 'Moderate' },
        { range: '< 10', label: 'Overserved' },
      ],
      sample: 'Download sample report (.md)',
    },
    workbench: {
      placeholder: 'Search any niche or workflow...',
      analyze: 'Analyze',
      analyzing: 'Scanning...',
      gemini: 'Gemini 4',
      geminiRunning: 'Refining...',
      save: 'Save',
      saved: 'Saved',
      export: 'Export .md',
      weights: 'Weights',
      tabs: {
        blueprints: 'Blueprints',
        papers: 'Papers',
        github: 'GitHub',
        hn: 'HN',
      },
    },
    portfolio: {
      title: 'Portfolio',
      export: 'Export .md',
      restore: 'Reset benchmarks',
      chartTitle: 'White space comparison',
      empty: 'No saved niches yet.',
      rerun: 'Run live',
      cols: {
        niche: 'Niche',
        odi: 'ODI',
        zone: 'Zone',
        signals: 'Signals',
        action: 'Action',
      },
    },
  },
  id: {
    nav: {
      overview: 'Ringkasan',
      workbench: 'Workbench',
      portfolio: 'Portofolio',
      method: 'Metode',
    },
    landing: {
      headline: 'Temukan celah pasar bernilai tinggi.',
      subtitle:
        'Bandingkan literatur riset, suplai open-source, dan keluhan pasar secara langsung.',
      placeholder: 'Cari niche atau masalah (cth. AI agent observability)',
      submit: 'Analisis',
      examples: 'Coba:',
      pillars: [
        { name: 'OpenAlex', desc: 'Volume paper, tren, dan sitasi' },
        { name: 'GitHub', desc: 'Repo, open issue, dan repo macet' },
        { name: 'Hacker News', desc: 'Diskusi, Show HN, dan keluhan' },
      ],
      scaleTitle: 'Skor ODI',
      scale: [
        { range: '> 15', label: 'Celah ekstrem' },
        { range: '12–15', label: 'Peluang tinggi' },
        { range: '10–12', label: 'Moderat' },
        { range: '< 10', label: 'Sudah jenuh' },
      ],
      sample: 'Unduh contoh laporan (.md)',
    },
    workbench: {
      placeholder: 'Cari niche atau masalah alur kerja...',
      analyze: 'Analisis',
      analyzing: 'Memindai...',
      gemini: 'Gemini 4',
      geminiRunning: 'Menyusun...',
      save: 'Simpan',
      saved: 'Tersimpan',
      export: 'Ekspor .md',
      weights: 'Bobot',
      tabs: {
        blueprints: 'Blueprint',
        papers: 'Paper',
        github: 'GitHub',
        hn: 'HN',
      },
    },
    portfolio: {
      title: 'Portofolio',
      export: 'Ekspor .md',
      restore: 'Pulihkan benchmark',
      chartTitle: 'Perbandingan white space',
      empty: 'Belum ada niche tersimpan.',
      rerun: 'Pindai',
      cols: {
        niche: 'Niche',
        odi: 'ODI',
        zone: 'Zona',
        signals: 'Sinyal',
        action: 'Aksi',
      },
    },
  },
};
