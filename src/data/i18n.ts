import { Language } from '../types/analysis';

export const COPY: Record<
  Language,
  {
    nav: {
      overview: string;
      workbench: string;
      portfolio: string;
      methodology: string;
      apiKeys: string;
      analyzeCta: string;
    };
    hero: {
      eyebrow: string;
      titlePrefix: string;
      titleItalic: string;
      titleSuffix: string;
      subtitle: string;
      searchPlaceholder: string;
      searchButton: string;
      presetsLabel: string;
      zeroWallNote: string;
    };
    comparison: {
      eyebrow: string;
      title: string;
      leftTitle: string;
      rightTitle: string;
      rows: { aspect: string; slop: string; meridian: string }[];
    };
    journey: {
      eyebrow: string;
      title: string;
      steps: { num: string; title: string; desc: string }[];
    };
    formulaBanner: {
      eyebrow: string;
      title: string;
      desc: string;
      tiers: { range: string; label: string; meaning: string }[];
    };
    bottomCta: {
      title: string;
      desc: string;
      primary: string;
      secondary: string;
    };
    workbench: {
      placeholder: string;
      run: string;
      running: string;
      deepenGemini: string;
      deepening: string;
      savePortfolio: string;
      saved: string;
      exportMd: string;
      weightsToggle: string;
      tabs: {
        concepts: string;
        research: string;
        github: string;
        demand: string;
      };
    };
  }
> = {
  en: {
    nav: {
      overview: 'Overview',
      workbench: 'Workbench',
      portfolio: 'Portfolio',
      methodology: 'Methodology',
      apiKeys: 'API Keys',
      analyzeCta: 'Analyze a Niche',
    },
    hero: {
      eyebrow: 'LIVE TRIANGULATION ENGINE · OPENALEX + GITHUB + HACKER NEWS',
      titlePrefix: 'Turn raw market friction into',
      titleItalic: 'defensible',
      titleSuffix: 'app concepts.',
      subtitle:
        'Meridian cross-examines live academic literature, open-source supply decay, and real builder complaints—then scores white space using Ulwick Outcome-Driven Innovation.',
      searchPlaceholder: 'Enter a technology niche, workflow pain, or problem domain (e.g. AI agent observability)...',
      searchButton: 'Analyze Market Gap',
      presetsLabel: '2026 High-Signal Dossiers:',
      zeroWallNote: 'Runs 100% live in your browser · No signup · Optional Gemini 4 Hydrogen BYOK',
    },
    comparison: {
      eyebrow: 'ANTI-SLOP ARCHITECTURE',
      title: 'Why evidence triangulation beats generic AI idea generators',
      leftTitle: 'Generic AI Prompt Wrappers',
      rightTitle: 'Meridian Evidence Workbench',
      rows: [
        {
          aspect: 'Idea Source',
          slop: 'Hallucinated brainstorms detached from real demand or citations.',
          meridian: 'Live OpenAlex papers, GitHub open issues & HN pain threads.',
        },
        {
          aspect: 'Opportunity Sizing',
          slop: 'Arbitrary "8/10 viability" badges with opaque math.',
          meridian: 'Inspectable Ulwick ODI score (0–20) with adjustable weight sliders.',
        },
        {
          aspect: 'Supply Analysis',
          slop: 'Ignores existing open-source competition and maintenance debt.',
          meridian: 'Detects stale (>180d) high-star repos and unresolved issue density.',
        },
        {
          aspect: 'Deliverable',
          slop: 'Generic tagline and vague feature bullet points.',
          meridian: '3 ranked wedges with ICP, anti-wrapper moat, pricing & 4-week MVP.',
        },
      ],
    },
    journey: {
      eyebrow: 'THREE-STAGE USER JOURNEY',
      title: 'From raw domain curiosity to a shipping blueprint in under 15 seconds',
      steps: [
        {
          num: '01',
          title: 'Triangulate Live Signals',
          desc: 'Parallel browser queries fetch scholarly momentum (OpenAlex / Crossref), supply friction (GitHub), and demand pain (Hacker News).',
        },
        {
          num: '02',
          title: 'Quantify White Space (ODI)',
          desc: 'Compute Importance vs. Supply Satisfaction and plot sub-niches onto an interactive White Space Opportunity Matrix.',
        },
        {
          num: '03',
          title: 'Export Validated Blueprints',
          desc: 'Review 3 evidence-backed product wedges, customize weights or refine with Gemini 4 Hydrogen, save to Portfolio, and export Markdown.',
        },
      ],
    },
    formulaBanner: {
      eyebrow: 'MATHEMATICAL TRANSPARENCY',
      title: 'Grounded in Outcome-Driven Innovation (ODI)',
      desc: 'Adapted from Anthony Ulwick & Dan Olsen’s white-space framework: overserved markets never create negative penalties, while high-importance underserved niches rise cleanly above 15.',
      tiers: [
        { range: '> 15.0', label: 'Extreme Gap', meaning: 'Critical underserved demand & research acceleration' },
        { range: '12.0 – 15.0', label: 'High Opportunity', meaning: 'Strong wedge for specialized vertical SaaS' },
        { range: '10.0 – 12.0', label: 'Moderate', meaning: 'Requires sharp workflow wedge or open-core play' },
        { range: '< 10.0', label: 'Overserved', meaning: 'Crowded wrapper zone or low urgency' },
      ],
    },
    bottomCta: {
      title: 'Ready to uncover your next high-value product wedge?',
      desc: 'Run a live triangulation across three real-time public datasets now, or download a complete sample venture dossier.',
      primary: 'Start Free Live Analysis',
      secondary: 'Download Sample Dossier (.md)',
    },
    workbench: {
      placeholder: 'Analyze any niche, technology, or workflow bottleneck...',
      run: 'Run Live Scan',
      running: 'Triangulating...',
      deepenGemini: 'Synthesize with Gemini 4',
      deepening: 'Synthesizing...',
      savePortfolio: 'Save to Portfolio',
      saved: 'Saved in Portfolio',
      exportMd: 'Export Dossier (.md)',
      weightsToggle: 'Customize ODI Weights & Formula',
      tabs: {
        concepts: 'App Blueprints (3)',
        research: 'Research Literature',
        github: 'GitHub Supply & Issues',
        demand: 'Demand Signals (HN)',
      },
    },
  },
  id: {
    nav: {
      overview: 'Ringkasan',
      workbench: 'Workbench',
      portfolio: 'Portofolio',
      methodology: 'Metodologi',
      apiKeys: 'Kunci API',
      analyzeCta: 'Analisis Celah',
    },
    hero: {
      eyebrow: 'MESIN TRIANGULASI LANGSUNG · OPENALEX + GITHUB + HACKER NEWS',
      titlePrefix: 'Ubah friksi pasar nyata menjadi konsep aplikasi',
      titleItalic: 'bernilai tinggi',
      titleSuffix: '.',
      subtitle:
        'Meridian menyilangkan literatur riset langsung, kejenuhan suplai open-source, dan keluhan pasar nyata—lalu mengukur celah pasar dengan skor Ulwick Outcome-Driven Innovation.',
      searchPlaceholder: 'Masukkan celah pasar, tren teknologi, atau masalah alur kerja (cth. AI agent observability)...',
      searchButton: 'Analisis Celah Pasar',
      presetsLabel: 'Dossier Sinyal Tinggi 2026:',
      zeroWallNote: 'Berjalan 100% langsung di browser · Tanpa daftar · Opsional Gemini 4 Hydrogen BYOK',
    },
    comparison: {
      eyebrow: 'ARSITEKTUR ANTI-SLOP',
      title: 'Mengapa triangulasi bukti mengalahkan generator ide AI biasa',
      leftTitle: 'Wrapper Prompt AI Generik',
      rightTitle: 'Workbench Bukti Meridian',
      rows: [
        {
          aspect: 'Sumber Ide',
          slop: 'Brainstorm halusinasi tanpa bukti permintaan atau sitasi riset.',
          meridian: 'Paper OpenAlex, issue terbuka GitHub & thread keluhan HN langsung.',
        },
        {
          aspect: 'Skor Peluang',
          slop: 'Skor "8/10" acak tanpa rumus atau transparansi.',
          meridian: 'Skor Ulwick ODI transparan (0–20) dengan slider bobot interaktif.',
        },
        {
          aspect: 'Analisis Suplai',
          slop: 'Mengabaikan kompetitor open-source dan repo yang terbengkalai.',
          meridian: 'Mendeteksi repo populer yang macet (>180 hari) & kepadatan isu.',
        },
        {
          aspect: 'Hasil Akhir',
          slop: 'Tagline generik dan daftar fitur yang kabur.',
          meridian: '3 konsep terperingkat lengkap dengan ICP, moat, harga & roadmap 4 minggu.',
        },
      ],
    },
    journey: {
      eyebrow: 'ALUR PENGGUNA 3 TAHAP',
      title: 'Dari topik riset mentah menjadi blueprint siap bangun dalam < 15 detik',
      steps: [
        {
          num: '01',
          title: 'Triangulasi Sinyal Langsung',
          desc: 'Query paralel mengambil tren riset (OpenAlex / Crossref), friksi suplai (GitHub), dan sinyal permintaan (Hacker News).',
        },
        {
          num: '02',
          title: 'Kuantifikasi White Space (ODI)',
          desc: 'Hitung Kepentingan vs. Kepuasan Suplai dan petakan sub-niche pada Matriks Peluang White Space.',
        },
        {
          num: '03',
          title: 'Ekspor Blueprint Tervalidasi',
          desc: 'Tinjau 3 konsep produk berbasis bukti, sesuaikan bobot atau perdalam dengan Gemini 4 Hydrogen, simpan ke Portofolio, dan ekspor Markdown.',
        },
      ],
    },
    formulaBanner: {
      eyebrow: 'TRANSPARANSI MATEMATIS',
      title: 'Berlandaskan Outcome-Driven Innovation (ODI)',
      desc: 'Diadaptasi dari kerangka white-space Anthony Ulwick & Dan Olsen: pasar yang sudah puas tidak mengurangi skor secara negatif, sedangkan kebutuhan penting yang belum terlayani menembus skor > 15.',
      tiers: [
        { range: '> 15.0', label: 'Celah Ekstrem', meaning: 'Permintaan tinggi yang sangat belum terlayani & riset melonjak' },
        { range: '12.0 – 15.0', label: 'Peluang Tinggi', meaning: 'Celah kuat untuk micro-SaaS vertikal terspesialisasi' },
        { range: '10.0 – 12.0', label: 'Moderat', meaning: 'Butuh wedge alur kerja tajam atau model open-core' },
        { range: '< 10.0', label: 'Sudah Terlayani', meaning: 'Zona wrapper padat atau urgensi rendah' },
      ],
    },
    bottomCta: {
      title: 'Siap menemukan celah produk bernilai tinggi berikutnya?',
      desc: 'Jalankan triangulasi langsung di tiga dataset publik real-time sekarang, atau unduh contoh dossier riset lengkap.',
      primary: 'Mulai Analisis Gratis',
      secondary: 'Unduh Contoh Dossier (.md)',
    },
    workbench: {
      placeholder: 'Analisis celah pasar, teknologi, atau bottleneck alur kerja...',
      run: 'Pindai Langsung',
      running: 'Menyusun...',
      deepenGemini: 'Sintesis Gemini 4',
      deepening: 'Mensintesis...',
      savePortfolio: 'Simpan ke Portofolio',
      saved: 'Tersimpan di Portofolio',
      exportMd: 'Ekspor Dossier (.md)',
      weightsToggle: 'Sesuaikan Bobot & Rumus ODI',
      tabs: {
        concepts: 'Konsep Aplikasi (3)',
        research: 'Literatur Riset',
        github: 'Suplai & Isu GitHub',
        demand: 'Sinyal Permintaan (HN)',
      },
    },
  },
};
