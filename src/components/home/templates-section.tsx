"use client";

import { Download, Share2, Loader2, Mail, Linkedin, Facebook, Twitter, Award, Building2, FileText, BookOpen, Globe, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

// Real data types from your APIs
type TopAuthor = {
  author_id: string;
  display_name: string;
  institution_name?: string | null;
  pubs: number;
  cites: number;
};

type TopInstitution = {
  institution_name: string;
  pubs_raw: number;
  cites_raw: number;
  intl_collab_pubs: number;
};

type TopArticle = {
  work_id: string;
  title: string;
  first_author_name: string;
  institution_name: string;
  cited_by_count: number;
  pub_year: number;
};

type TopJournal = {
  journal_name: string;
  total_pubs: number;
};

type TopCountry = {
  foreign_inst_id: string;
  foreign_inst_name: string;
  country_code: string;
  works_count: number;
};

type RetractedWork = {
  work_id: string;
  title: string;
  cited_by_count: number;
  authors: string[];
  et_institutions: string[];
  pub_date: string;
};

const nf = new Intl.NumberFormat();

// Move truncateText to module scope so it's accessible everywhere
function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  let truncated = text;
  while (ctx.measureText(truncated).width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length < text.length ? truncated + '...' : text;
}

// Format date for template
function formatDate(): string {
  const now = new Date();
  return now.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}

// Updated logo to match the attached ERI design
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const scale = size / 80;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Outer circle - gradient from green to teal
  ctx.strokeStyle = '#007B3E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(40, 40, 35, 0, Math.PI * 2);
  ctx.stroke();

  // Draw "E" in green
  ctx.fillStyle = '#007B3E';
  ctx.fillRect(20, 25, 3, 30); // Vertical bar
  ctx.fillRect(20, 25, 15, 3); // Top horizontal
  ctx.fillRect(20, 38, 12, 3); // Middle horizontal
  ctx.fillRect(20, 52, 15, 3); // Bottom horizontal

  // Draw "R" in blue
  ctx.fillStyle = '#1E2A5E';
  ctx.fillRect(50, 25, 3, 30); // Vertical bar
  
  // R top curve
  ctx.beginPath();
  ctx.arc(53, 32, 7, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1E2A5E';
  ctx.stroke();
  
  // R diagonal leg
  ctx.beginPath();
  ctx.moveTo(53, 39);
  ctx.lineTo(60, 55);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Yellow accent dots
  ctx.fillStyle = '#FDB813';
  ctx.beginPath();
  ctx.arc(40, 15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(65, 28, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

type TemplateType = "authors" | "institutions" | "articles" | "journals" | "countries" | "retractions";

type TemplateData = {
  id: string;
  type: TemplateType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  accentColor: string;
  bgGradient: [string, string];
  data: any[];
  generatedDate: string;
};

function TemplateCard({ template, onDownload, onShare }: { 
  template: TemplateData; 
  onDownload: () => void;
  onShare: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size (LinkedIn optimal: 1200x1400 for vertical posts)
    canvas.width = 1200;
    canvas.height = 1400;

    // Background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 1200, 1400);
    bgGradient.addColorStop(0, template.bgGradient[0]);
    bgGradient.addColorStop(1, template.bgGradient[1]);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1200, 1400);

    // Decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.beginPath();
    ctx.arc(1100, 100, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100, 1300, 200, 0, Math.PI * 2);
    ctx.fill();

    // Logo at top left
    drawLogo(ctx, 50, 50, 70);

    // Brand text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = 'bold 22px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Ethiopian Research Index', 140, 95);

    // Title section
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = 'bold 48px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(template.title, 600, 200);

    // Subtitle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '28px Lato, sans-serif';
    ctx.fillText(template.subtitle, 600, 250);

    // Methodology context
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '18px Lato, sans-serif';
    ctx.fillText('Data: 2015 – Present  •  Ethiopian Institution Affiliated Papers', 600, 285);

    // Top 10 List - ADJUSTED HEIGHT FOR RETRACTIONS
    const startY = 340;
    const itemHeight = template.type === 'retractions' ? 135 : 100;

    template.data.forEach((item, idx) => {
      const y = startY + idx * itemHeight;
      
      // Rank circle
      ctx.fillStyle = template.accentColor;
      ctx.beginPath();
      ctx.arc(100, y, 30, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${idx + 1}`, 100, y + 10);

      // Item content based on type
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      
      if (template.type === 'authors') {
        const author = item as TopAuthor;
        ctx.font = 'bold 26px Lato, sans-serif';
        const name = truncateText(ctx, author.display_name || 'Unknown Author', 700);
        ctx.fillText(name, 160, y - 5);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        const inst = truncateText(ctx, author.institution_name || 'Independent Researcher', 700);
        ctx.fillText(inst, 160, y + 25);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(author.cites)} cites`, 1100, y + 10);
        
      } else if (template.type === 'institutions') {
        const inst = item as TopInstitution;
        ctx.font = 'bold 26px Lato, sans-serif';
        const name = truncateText(ctx, inst.institution_name || 'Unknown Institution', 700);
        ctx.fillText(name, 160, y);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        ctx.fillText(`International Collaborations: ${nf.format(inst.intl_collab_pubs)}`, 160, y + 30);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(inst.pubs_raw)} papers`, 1100, y + 10);
        
      } else if (template.type === 'articles') {
        const article = item as TopArticle;
        ctx.font = 'bold 24px Lato, sans-serif';
        const title = truncateText(ctx, article.title || 'Untitled', 850);
        ctx.fillText(title, 160, y - 5);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '18px Lato, sans-serif';
        const author = truncateText(ctx, article.first_author_name || 'Unknown', 600);
        ctx.fillText(author, 160, y + 25);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(article.cited_by_count)} cites`, 1100, y + 10);
        
      } else if (template.type === 'journals') {
        const journal = item as TopJournal;
        ctx.font = 'bold 26px Lato, sans-serif';
        const name = truncateText(ctx, journal.journal_name || 'Unknown Journal', 850);
        ctx.fillText(name, 160, y + 5);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(journal.total_pubs)} papers`, 1100, y + 10);
        
      } else if (template.type === 'countries') {
        const country = item as TopCountry;
        // Use display_name first, fallback to institution_name
        const displayName = country.foreign_inst_name || 'International Partner';
        ctx.font = 'bold 26px Lato, sans-serif';
        const name = truncateText(ctx, displayName, 800);
        ctx.fillText(name, 160, y - 5);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        ctx.fillText(country.country_code || 'N/A', 160, y + 25);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        const count = country.works_count || 0;
        ctx.fillText(`${nf.format(count)} papers`, 1100, y + 10);
      } else if (template.type === 'retractions') {
        const retracted = item as RetractedWork;
        ctx.font = 'bold 22px Lato, sans-serif';
        const title = truncateText(ctx, retracted.title || 'Untitled', 850);
        ctx.fillText(title, 160, y - 10);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '16px Lato, sans-serif';
        
        // Authors - better spacing
        const allAuthors = retracted.authors || [];
        const authorText = allAuthors.length <= 2
          ? allAuthors.join(', ')
          : `${allAuthors.slice(0, 2).join(', ')} +${allAuthors.length - 2} more`;
        ctx.fillText(truncateText(ctx, `Authors: ${authorText}`, 950), 160, y + 20);
        
        // Institutions - better spacing
        const allInsts = retracted.et_institutions || [];
        const instText = allInsts.length <= 2
          ? allInsts.join(', ')
          : `${allInsts.slice(0, 2).join(', ')} +${allInsts.length - 2} more`;
        ctx.fillText(`Institutions: ${truncateText(ctx, instText, 950)}`, 160, y + 42);
        
        // Publication date - better spacing
        if (retracted.pub_date) {
          ctx.fillText(`Published: ${retracted.pub_date}`, 160, y + 64);
        }
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 20px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(retracted.cited_by_count || 0)} cites`, 1100, y + 20);
      }
    });

    // Footer with date
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '18px Lato, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Updated: ${template.generatedDate}`, 600, 1320);
    ctx.fillText('ethiopianresearchindex.org', 600, 1355);

  }, [template]);

  return (
    <div className="group relative rounded-xl overflow-hidden border bg-card hover:shadow-2xl transition-all duration-300">
      <div className="aspect-[6/7] bg-slate-100 dark:bg-slate-800 relative">
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-white font-medium">
          LinkedIn Ready
        </div>
      </div>
      
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${template.accentColor}20` }}>
            <template.icon className="h-5 w-5" style={{ color: template.accentColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg">{template.title}</h3>
            <p className="text-sm text-muted-foreground">{template.subtitle}</p>
            <p className="text-xs text-muted-foreground mt-1">Updated: {template.generatedDate}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={onDownload} className="flex-1" variant="default" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          <Button onClick={onShare} variant="outline" className="flex-1" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}

function ShareDialog({ 
  isOpen, 
  onClose, 
  template,
  onDownloadFirst
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  template: TemplateData;
  onDownloadFirst: () => void;
}) {
  if (!isOpen) return null;

  const shareUrl = `https://ethiopianresearchindex.org`;
  const shareText = `${template.title}\n\nData: 2015-Present | Ethiopian Research Index\n${template.subtitle}`;

  const handleLinkedInShare = () => {
    // LinkedIn doesn't support image uploads via URL sharing
    // Guide users to download first, then share
    onDownloadFirst();
    toast.info("Download complete! Now upload the image when sharing on LinkedIn", {
      duration: 5000
    });
    setTimeout(() => {
      window.open(
        `https://www.linkedin.com/feed/?shareActive=true`,
        '_blank',
        'width=600,height=600'
      );
    }, 1000);
  };

  const handleFacebookShare = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
      '_blank',
      'width=600,height=600'
    );
  };

  const handleTwitterShare = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'width=600,height=600'
    );
  };

  const handleEmailShare = () => {
    const subject = `Ethiopian Research Insight: ${template.title}`;
    const body = `${shareText}\n\nLearn more at: ${shareUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-background rounded-xl p-6 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-xl font-bold mb-2">Share Ethiopian Research</h3>
        <p className="text-sm text-muted-foreground mb-6">
          For LinkedIn/Facebook: Download the image first, then upload it when creating your post for best results.
        </p>
        
        <div className="space-y-3">
          <Button onClick={handleLinkedInShare} variant="outline" className="w-full justify-start">
            <Linkedin className="mr-3 h-5 w-5 text-blue-600" />
            Share on LinkedIn
          </Button>
          
          <Button onClick={handleFacebookShare} variant="outline" className="w-full justify-start">
            <Facebook className="mr-3 h-5 w-5 text-blue-500" />
            Share on Facebook
          </Button>
          
          <Button onClick={handleTwitterShare} variant="outline" className="w-full justify-start">
            <Twitter className="mr-3 h-5 w-5 text-sky-500" />
            Share on Twitter
          </Button>
          
          <Button onClick={handleEmailShare} variant="outline" className="w-full justify-start">
            <Mail className="mr-3 h-5 w-5 text-slate-600" />
            Share via Email
          </Button>
          
          <div className="pt-3 border-t">
            <Button onClick={onDownloadFirst} variant="default" className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download Image First
            </Button>
          </div>
        </div>
        
        <Button onClick={onClose} variant="ghost" className="w-full mt-4">
          Close
        </Button>
      </div>
    </div>
  );
}

export default function TemplatesSection({ refreshKey }: { refreshKey?: number }) {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateData | null>(null);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);
  
  // Real data states - initialize as empty arrays
  const [topAuthors, setTopAuthors] = useState<TopAuthor[]>([]);
  const [topInstitutions, setTopInstitutions] = useState<TopInstitution[]>([]);
  const [topArticles, setTopArticles] = useState<TopArticle[]>([]);
  const [topJournals, setTopJournals] = useState<TopJournal[]>([]);
  const [topCountries, setTopCountries] = useState<TopCountry[]>([]);
  const [retractedWorks, setRetractedWorks] = useState<RetractedWork[]>([]);

  const [templates, setTemplates] = useState<TemplateData[]>([]);
  const currentDate = formatDate();

  // Fetch real data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authorsRes, instRes, articlesRes, journalsRes, countriesRes, retractedRes] = await Promise.all([
          fetch(`/api/authors/top?limit=10&window=all&sort=cites&_t=${Date.now()}`),
          fetch(`/api/universities/weekly?limit=10&window=all&sort=pubs&_t=${Date.now()}`),
          fetch(`/api/collab/pairs?limit=10&window=all&_t=${Date.now()}`),
          fetch(`/api/journals/top?limit=10&window=all&_t=${Date.now()}`),
          fetch(`/api/countries?kind=foreign&limit=10&window=all&_t=${Date.now()}`),
          fetch(`/api/retractions?kind=works&order=cited&limit=10&_t=${Date.now()}`)
        ]);

        const authorsData = authorsRes.ok ? await authorsRes.json() : [];
        const instData = instRes.ok ? await instRes.json() : [];
        const articlesData = articlesRes.ok ? await articlesRes.json() : [];
        const journalsData = journalsRes.ok ? await journalsRes.json() : [];
        const countriesData = countriesRes.ok ? await countriesRes.json() : [];
        const retractedData = retractedRes.ok ? await retractedRes.json() : [];

        setTopAuthors(Array.isArray(authorsData) ? authorsData : []);
        setTopInstitutions(Array.isArray(instData) ? instData : []);
        setTopArticles(Array.isArray(articlesData) ? articlesData : []);
        setTopJournals(Array.isArray(journalsData) ? journalsData : []);
        setTopCountries(Array.isArray(countriesData) ? countriesData : []);
        setRetractedWorks(Array.isArray(retractedData) ? retractedData : []);

        setDataLoaded(true);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load data for templates");
        setDataLoaded(true);
      }
    };

    fetchData();
  }, [refreshKey]);

  // Generate templates from real data
  useEffect(() => {
    if (!dataLoaded) return;

    const newTemplates: TemplateData[] = [];

    if (topAuthors && topAuthors.length > 0) {
      newTemplates.push({
        id: 'top-authors',
        type: 'authors',
        title: 'Top 10 Most Cited Researchers',
        subtitle: 'Ethiopian research leaders by total citations',
        icon: Award,
        accentColor: '#10B981',
        bgGradient: ['#064E3B', '#065F46'],
        data: topAuthors.slice(0, 10),
        generatedDate: currentDate
      });
    }

    if (topInstitutions && topInstitutions.length > 0) {
      newTemplates.push({
        id: 'top-institutions',
        type: 'institutions',
        title: 'Top 10 Research Institutions',
        subtitle: 'Leading Ethiopian universities by publication output',
        icon: Building2,
        accentColor: '#3B82F6',
        bgGradient: ['#1E3A8A', '#1E40AF'],
        data: topInstitutions.slice(0, 10),
        generatedDate: currentDate
      });
    }

    if (topArticles && topArticles.length > 0) {
      newTemplates.push({
        id: 'top-articles',
        type: 'articles',
        title: 'Top 10 Most Cited Papers',
        subtitle: 'Influential Ethiopian-affiliated research works',
        icon: FileText,
        accentColor: '#8B5CF6',
        bgGradient: ['#4C1D95', '#5B21B6'],
        data: topArticles.slice(0, 10),
        generatedDate: currentDate
      });
    }

    if (topJournals && topJournals.length > 0) {
      newTemplates.push({
        id: 'top-journals',
        type: 'journals',
        title: 'Top 10 Publishing Venues',
        subtitle: 'Where Ethiopian researchers publish most',
        icon: BookOpen,
        accentColor: '#F59E0B',
        bgGradient: ['#92400E', '#B45309'],
        data: topJournals.slice(0, 10),
        generatedDate: currentDate
      });
    }

    if (topCountries && topCountries.length > 0) {
      newTemplates.push({
        id: 'top-collaborations',
        type: 'countries',
        title: 'Top 10 International Partners',
        subtitle: 'Global institutions collaborating with Ethiopia',
        icon: Globe,
        accentColor: '#EC4899',
        bgGradient: ['#831843', '#9F1239'],
        data: topCountries.slice(0, 10),
        generatedDate: currentDate
      });
    }

    if (retractedWorks && retractedWorks.length > 0) {
      newTemplates.push({
        id: 'top-retractions',
        type: 'retractions',
        title: 'Top 10 Retracted Papers (Most Cited)',
        subtitle: 'Ethiopia-affiliated retracted works by citation count',
        icon: AlertTriangle,
        accentColor: '#EF4444',
        bgGradient: ['#7F1D1D', '#991B1B'],
        data: retractedWorks.slice(0, 10),
        generatedDate: currentDate
      });
    }

    setTemplates(newTemplates);
  }, [dataLoaded, topAuthors, topInstitutions, topArticles, topJournals, topCountries, retractedWorks, currentDate]);

  const downloadTemplate = (template: TemplateData) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Render template (same logic as preview)
    const bgGradient = ctx.createLinearGradient(0, 0, 1200, 1400);
    bgGradient.addColorStop(0, template.bgGradient[0]);
    bgGradient.addColorStop(1, template.bgGradient[1]);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1200, 1400);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.beginPath();
    ctx.arc(1100, 100, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100, 1300, 200, 0, Math.PI * 2);
    ctx.fill();

    drawLogo(ctx, 50, 50, 70);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = 'bold 22px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Ethiopian Research Index', 140, 95);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = 'bold 48px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(template.title, 600, 200);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '28px Lato, sans-serif';
    ctx.fillText(template.subtitle, 600, 250);

    // Methodology
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '18px Lato, sans-serif';
    ctx.fillText('Data: 2015 – Present  •  Ethiopian Institution Affiliated Papers', 600, 285);

    const startY = 340;
    const itemHeight = template.type === 'retractions' ? 135 : 100;

    template.data.forEach((item: any, idx: number) => {
      const y = startY + idx * itemHeight;
      
      ctx.fillStyle = template.accentColor;
      ctx.beginPath();
      ctx.arc(100, y, 30, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${idx + 1}`, 100, y + 10);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';

      if (template.type === 'authors') {
        ctx.font = 'bold 26px Lato, sans-serif';
        ctx.fillText((item.display_name || 'Unknown Author').substring(0, 45), 160, y - 5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        ctx.fillText((item.institution_name || 'Independent Researcher').substring(0, 50), 160, y + 25);
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(item.cites || 0)} cites`, 1100, y + 10);
      } else if (template.type === 'institutions') {
        ctx.font = 'bold 26px Lato, sans-serif';
        ctx.fillText((item.institution_name || 'Unknown Institution').substring(0, 50), 160, y);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        ctx.fillText(`International Collaborations: ${nf.format(item.intl_collab_pubs || 0)}`, 160, y + 30);
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(item.pubs_raw || 0)} papers`, 1100, y + 10);
      } else if (template.type === 'articles') {
        ctx.font = 'bold 24px Lato, sans-serif';
        ctx.fillText((item.title || 'Untitled').substring(0, 65), 160, y - 5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '18px Lato, sans-serif';
        ctx.fillText((item.first_author_name || 'Unknown').substring(0, 50), 160, y + 25);
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(item.cited_by_count || 0)} cites`, 1100, y + 10);
      } else if (template.type === 'journals') {
        ctx.font = 'bold 26px Lato, sans-serif';
        ctx.fillText((item.journal_name || 'Unknown Journal').substring(0, 60), 160, y + 5);
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(item.total_pubs || 0)} papers`, 1100, y + 10);
      } else if (template.type === 'countries') {
        const country = item as TopCountry;
        ctx.font = 'bold 26px Lato, sans-serif';
        const name = truncateText(ctx, country.foreign_inst_name || 'International Partner', 800);
        ctx.fillText(name, 160, y - 5);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '20px Lato, sans-serif';
        ctx.fillText(country.country_code || 'N/A', 160, y + 25);
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 22px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(country.works_count || 0)} papers`, 1100, y + 10);
      } else if (template.type === 'retractions') {
        const retracted = item as RetractedWork;
        ctx.font = 'bold 22px Lato, sans-serif';
        const title = truncateText(ctx, retracted.title || 'Untitled', 850);
        ctx.fillText(title, 160, y - 10);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '16px Lato, sans-serif';
        
        // Authors - better spacing
        const allAuthors = retracted.authors || [];
        const authorText = allAuthors.length <= 2
          ? allAuthors.join(', ')
          : `${allAuthors.slice(0, 2).join(', ')} +${allAuthors.length - 2} more`;
        ctx.fillText(truncateText(ctx, `Authors: ${authorText}`, 950), 160, y + 20);
        
        // Institutions - better spacing
        const allInsts = retracted.et_institutions || [];
        const instText = allInsts.length <= 2
          ? allInsts.join(', ')
          : `${allInsts.slice(0, 2).join(', ')} +${allInsts.length - 2} more`;
        ctx.fillText(`Institutions: ${truncateText(ctx, instText, 950)}`, 160, y + 42);
        
        // Publication date - better spacing
        if (retracted.pub_date) {
          ctx.fillText(`Published: ${retracted.pub_date}`, 160, y + 64);
        }
        
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 20px Roboto Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${nf.format(retracted.cited_by_count || 0)} cites`, 1100, y + 20);
      }
    });

    // Footer with date
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '18px Lato, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Updated: ${template.generatedDate}`, 600, 1320);
    ctx.fillText('ethiopianresearchindex.org', 600, 1355);

    // Download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ERI-${template.id}-${new Date().toISOString().split('T')[0]}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Template downloaded! Ready to share on social media.');
    });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSubscribing(true);
    
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSubscribeSuccess(true);
        setEmail("");
        toast.success("🎉 Subscribed! Check your inbox for confirmation.");
      } else {
        throw new Error(data.error || "Subscription failed");
      }
    } catch (error: any) {
      console.error('Subscription error:', error);
      toast.error(error.message || "Something went wrong. Please try again later.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      <section id="templates" className="mx-auto max-w-6xl px-4 sm:px-6 py-10 scroll-mt-24">
        {/* Weekly Research Stories Subscription - MOVED ABOVE TITLE */}
        <div id="weekly-subscribe" className="mb-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-blue-600 to-purple-600 p-1 scroll-mt-24">
          <div className="rounded-xl bg-background p-8 sm:p-12">
            <div className="max-w-2xl mx-auto text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 mb-6">
                <Mail className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              
              <h3 className="text-3xl font-bold mb-3">Weekly Research Stories</h3>
              <p className="text-muted-foreground mb-8 text-lg">
                Get curated highlights from Ethiopian research delivered to your inbox. One breakthrough story every week — free, concise, and insightful.
              </p>
              
              {subscribeSuccess ? (
                <div className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-lg p-6">
                  <p className="text-emerald-800 dark:text-emerald-200 font-medium">
                    ✓ You're subscribed! Check your email for confirmation.
                  </p>
                  <Button 
                    onClick={() => setSubscribeSuccess(false)} 
                    variant="ghost" 
                    size="sm" 
                    className="mt-3"
                  >
                    Subscribe another email
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 h-12"
                    disabled={subscribing}
                    required
                  />
                  <Button type="submit" size="lg" disabled={subscribing} className="h-12 sm:w-auto">
                    {subscribing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Subscribing...
                      </>
                    ) : (
                      'Subscribe'
                    )}
                  </Button>
                </form>
              )}
              
              <p className="text-xs text-muted-foreground mt-4">
                Free, weekly updates • Unsubscribe anytime • No spam, ever
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="h-[3px] w-16 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full mb-2" />
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Social Media Templates</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Download and share real Top 10 rankings from Ethiopian research — automatically updated when data changes
          </p>
        </div>

        {!dataLoaded ? (
          <div className="rounded-xl border p-12 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-emerald-600" />
            <p className="text-muted-foreground">Loading latest platform data...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-xl border p-12 text-center">
            <p className="text-muted-foreground">No templates available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onDownload={() => downloadTemplate(template)}
                onShare={() => {
                  setSelectedTemplate(template);
                  setShareDialogOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {selectedTemplate && (
        <ShareDialog
          isOpen={shareDialogOpen}
          onClose={() => {
            setShareDialogOpen(false);
            setSelectedTemplate(null);
          }}
          template={selectedTemplate}
          onDownloadFirst={() => downloadTemplate(selectedTemplate)}
        />
      )}
    </>
  );
}