export type Institution = {
  id: string;
  name: string;
  location: string;
  logo: string;
};

export type Author = {
  id: string;
  name: string;
  institutionId: string;
  avatar: string;
  bio: string;
};

export type Work = {
  id: string;
  title: string;
  authors: string[]; // author ids
  year: number;
  institutionId: string;
  field: string;
  abstract: string;
  // extended fields
  doi?: string;
  oa?: boolean;
  concepts?: string[];
  venue?: string;
  links?: {
    publisher?: string;
    pdf?: string;
    openAlex?: string;
  };
};

export const institutions: Institution[] = [
  { id: "addis-ababa", name: "Addis Ababa University", location: "Addis Ababa", logo: "https://images.unsplash.com/photo-1541336032412-2048a678540d?q=80&w=400&auto=format&fit=crop" },
  { id: "hawassa", name: "Hawassa University", location: "Hawassa", logo: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=400&auto=format&fit=crop" },
  { id: "bahir-dar", name: "Bahir Dar University", location: "Bahir Dar", logo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=400&auto=format&fit=crop" },
  { id: "jimma", name: "Jimma University", location: "Jimma", logo: "https://images.unsplash.com/photo-1460518451285-97b6aa326961?q=80&w=400&auto=format&fit=crop" },
];

export const authors: Author[] = [
  { id: "gebre-tekle", name: "Gebre Tekle", institutionId: "addis-ababa", avatar: "https://images.unsplash.com/photo-1544006659-f0b21884ce1d?q=80&w=200&auto=format&fit=crop", bio: "Professor of Environmental Science focusing on climate resilience and water resources in the Horn of Africa." },
  { id: "lemlem-bekele", name: "Lemlem Bekele", institutionId: "hawassa", avatar: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=200&auto=format&fit=crop", bio: "Data scientist researching AI applications in agriculture and food security." },
  { id: "meles-yosef", name: "Meles Yosef", institutionId: "bahir-dar", avatar: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=200&auto=format&fit=crop", bio: "Public health researcher studying maternal and child health outcomes." },
  { id: "selam-awoke", name: "Selam Awoke", institutionId: "jimma", avatar: "https://images.unsplash.com/photo-1544006659-f0b21884ce1d?q=80&w=200&auto=format&fit=crop", bio: "Hydrologist focusing on Nile Basin watershed modeling." },
  { id: "bekele-adero", name: "Bekele Adero", institutionId: "addis-ababa", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=200&auto=format&fit=crop", bio: "Economist exploring industrialization and SME growth in Ethiopia." },
  { id: "hana-kassa", name: "Hana Kassa", institutionId: "addis-ababa", avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=200&auto=format&fit=crop", bio: "Computer scientist working on multilingual NLP for Amharic and Afaan Oromo." },
];

export const works: Work[] = [
  {
    id: "w-001",
    title: "Climate Resilience Strategies for Ethiopian Highlands",
    authors: ["gebre-tekle", "selam-awoke"],
    year: 2022,
    institutionId: "addis-ababa",
    field: "Environmental Science",
    abstract:
      "This study evaluates adaptive strategies for smallholder farmers facing climate variability in the Ethiopian highlands, combining remote sensing and field surveys.",
    venue: "Journal of Climate Adaptation",
    concepts: ["Climate resilience", "Smallholder farming"],
  },
  {
    id: "w-002",
    title: "AI-enabled Teff Yield Prediction Using Satellite Imagery",
    authors: ["lemlem-bekele", "hana-kassa"],
    year: 2024,
    institutionId: "hawassa",
    field: "Data Science",
    abstract:
      "We present a machine learning pipeline for predicting teff yields using multispectral satellite data and ground truth from agricultural extension services.",
    doi: "10.1234/teff.2024.001",
    oa: true,
    concepts: ["Remote sensing", "Yield prediction", "Machine learning"],
    venue: "Agricultural Data Science",
    links: {
      publisher: "https://example.org/teff-yield",
      pdf: "https://example.org/teff-yield.pdf",
      openAlex: "https://openalex.org/W1234567890",
    },
  },
  {
    id: "w-003",
    title: "Maternal Health Outcomes in Rural Amhara: A Cohort Study",
    authors: ["meles-yosef"],
    year: 2021,
    institutionId: "bahir-dar",
    field: "Public Health",
    abstract:
      "A longitudinal analysis of maternal health indicators across rural districts in Amhara, highlighting key interventions to reduce mortality.",
    venue: "Ethiopian Journal of Public Health",
    concepts: ["Maternal health", "Cohort study"],
  },
  {
    id: "w-004",
    title: "Watershed Modeling of the Upper Blue Nile Basin",
    authors: ["selam-awoke", "gebre-tekle"],
    year: 2020,
    institutionId: "jimma",
    field: "Hydrology",
    abstract:
      "Hydrological modeling using SWAT to assess land use impacts on streamflow in the Upper Blue Nile Basin.",
    venue: "Hydrology Letters",
    concepts: ["Watershed modeling", "SWAT"],
  },
  {
    id: "w-005",
    title: "SME Growth and Industrial Policy in Ethiopia",
    authors: ["bekele-adero"],
    year: 2019,
    institutionId: "addis-ababa",
    field: "Economics",
    abstract:
      "An empirical study of the relationship between credit access and SME growth under Ethiopia's industrial policy framework.",
    venue: "Ethiopian Economic Review",
    concepts: ["SME growth", "Industrial policy"],
  },
  {
    id: "w-006",
    title: "Multilingual NLP Benchmarks for Amharic and Afaan Oromo",
    authors: ["hana-kassa"],
    year: 2023,
    institutionId: "addis-ababa",
    field: "Computer Science",
    abstract:
      "We introduce new corpora and baselines for low-resource NLP in major Ethiopian languages and evaluate transformer models.",
    venue: "Computational Linguistics Africa",
    concepts: ["NLP", "Amharic", "Afaan Oromo"],
  },
];

// Helpers
export const getInstitution = (id: string) => institutions.find((i) => i.id === id);
export const getAuthor = (id: string) => authors.find((a) => a.id === id);
export const getWork = (id: string) => works.find((w) => w.id === id);
export const getWorksByAuthor = (authorId: string) => works.filter((w) => w.authors.includes(authorId));
export const getWorksByInstitution = (institutionId: string) => works.filter((w) => w.institutionId === institutionId);

export function searchWorks(query: string, filters?: { field?: string; year?: number; institutionId?: string }) {
  const q = query.trim().toLowerCase();
  return works.filter((w) => {
    const matchesQ = !q ||
      w.title.toLowerCase().includes(q) ||
      w.abstract.toLowerCase().includes(q);
    const matchesField = !filters?.field || w.field === filters.field;
    const matchesYear = !filters?.year || w.year === filters.year;
    const matchesInst = !filters?.institutionId || w.institutionId === filters.institutionId;
    return matchesQ && matchesField && matchesYear && matchesInst;
  });
}

export function authorMetrics(authorId: string) {
  const pubs = getWorksByAuthor(authorId);
  return {
    publications: pubs.length,
    citations: 50 + pubs.length * 23, // placeholder
    hIndex: Math.min(10, pubs.length + 3),
  };
}