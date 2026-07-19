/**
 * LinkedIn Lawyer Search Component
 * مكون البحث عن المحامين عبر LinkedIn
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Linkedin,
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  Star,
  ExternalLink,
  Filter,
  Loader2,
  Users,
  Building2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface LinkedInLawyer {
  id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  profileUrl: string;
  avatarUrl?: string;
  about?: string;
  experience?: Array<{
    title: string;
    company: string;
    duration: string;
  }>;
  education?: Array<{
    school: string;
    degree: string;
    field: string;
  }>;
  skills?: string[];
  certifications?: string[];
  languages?: string[];
  connectionDegree: string; // 1st, 2nd, 3rd+
  isActive: boolean;
  lastActive?: string;
  followerCount?: number;
}

const egyptianGovernorates = [
  { value: "all", label: "كل المحافظات" },
  { value: "cairo", label: "القاهرة" },
  { value: "giza", label: "الجيزة" },
  { value: "alexandria", label: "الإسكندرية" },
  { value: "tanta", label: "طنطا" },
  { value: "ismailia", label: "الإسماعيلية" },
  { value: "suez", label: "السويس" },
  { value: "port-said", label: "بور سعيد" },
  { value: "luxor", label: "الأقصر" },
  { value: "aswan", label: "أسوان" },
  { value: "monufia", label: "منوفية" },
  { value: "qalyubia", label: "قليوبية" },
  { value: "sharqia", label: "الشرقية" },
  { value: "beheira", label: "البحيرة" },
];

const legalSpecialties = [
  { value: "all", label: "كل التخصصات" },
  { value: "commercial-lawyer", label: "محامي تجاري" },
  { value: "corporate-lawyer", label: "محامي شركات" },
  { value: "criminal-defense", label: "دفاع جنائي" },
  { value: "family-lawyer", label: "محامي أسرة" },
  { value: "real-estate-lawyer", label: "محامي عقارات" },
  { value: "intellectual-property", label: "ملكية فكرية" },
  { value: "labor-lawyer", label: "محامي عمل" },
  { value: "tax-lawyer", label: "محامي ضرائب" },
  { value: "international-law", label: "قانون دولي" },
];

export function LinkedInSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGovernorate, setSelectedGovernorate] = useState("all");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [results, setResults] = useState<LinkedInLawyer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLawyer, setSelectedLawyer] = useState<LinkedInLawyer | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Mock data for demonstration (in production, this would come from LinkedIn API or scraping)
  const mockLinkedInResults: LinkedInLawyer[] = [
    {
      id: "li-1",
      name: "أحمد محمود عبد العليم",
      title: "Senior Corporate Lawyer | Partner at Abdel Aleem & Partners",
      company: "مكتب عبد العليم وشركاه للمحاماة",
      location: "القاهرة، مصر",
      profileUrl: "https://linkedin.com/in/ahmed-abd-aleem",
      avatarUrl: null,
      about: "محامي بخبرة 15+ عاماً في القانون التجاري والشركات. متخصص في عمليات الاندماج والاستحواذ، تأسيس الشركات، والاستشارات القانونية الدولية.",
      experience: [
        { title: "Senior Partner", company: "عبد العليم وشركاه", duration: "2015 - الآن" },
        { title: "Legal Consultant", company: "Baker McKenzie Cairo", duration: "2010 - 2015" },
        { title: "Associate", company: "Shalakany Law Firm", duration: "2008 - 2010" },
      ],
      education: [
        { school: "جامعة القاهرة", degree: "LLB", field: "قانون" },
        { school: "Harvard Law School", degree: "LLM", field: "Corporate Law" },
      ],
      skills: ["Corporate Law", "M&A", "Contract Drafting", "Legal Consulting", "Due Diligence"],
      certifications: ["Bar Association Member", "International Arbitration Certificate"],
      languages: ["العربية", "English", "Français"],
      connectionDegree: "1st",
      isActive: true,
      lastActive: "منذ ساعتين",
      followerCount: 2500,
    },
    {
      id: "li-2",
      name: "سارة حسن إبراهيم",
      title: "Family Law Attorney | Mediator Certified",
      company: "Ibrahim Family Law Consultancy",
      location: "الجيزة، مصر",
      profileUrl: "https://linkedin.com/in/sara-ibrahim-family-law",
      avatarUrl: null,
      about: "محامية متخصصة في قوانين الأسرة والأحوال الشخصية. وسيطة معتمدة في حل النزاعات الأسرية. عضو نقابة المحامين المصرية.",
      experience: [
        { title: "Founder & Lead Attorney", company: "Ibrahim Consultancy", duration: "2018 - الآن" },
        { title: "Family Law Associate", company: "Al Tamimi & Co.", duration: "2014 - 2018" },
      ],
      education: [
        { school: "جامعة الإسكندرية", degree: "LLB", field: "قانون" },
        { school: "Cairo University", degree: "Master's", field: "Family Law" },
      ],
      skills: ["Family Law", "Mediation", "Child Custody", "Divorce Law", "Inheritance"],
      certifications: ["Certified Family Mediator", "Notary Public"],
      languages: ["العربية", "English", "Français"],
      connectionDegree: "2nd",
      isActive: true,
      lastActive: "منذ 5 ساعات",
      followerCount: 1800,
    },
    {
      id: "li-3",
      name: "محمد خالد الشريف",
      title: "Criminal Defense Lawyer | Former Prosecutor",
      company: "Al Sharif Criminal Defense Firm",
      location: "القاهرة، مصر",
      profileUrl: "https://linkedin.com/in/mohamed-al-sharif-criminal",
      avatarUrl: null,
      about: "محامي دفاع جنائي سابق بنيابة عامة. متخصص في القضايا الجنائية المعقدة والجرائم الاقتصادية. خبرة 20+ عاماً.",
      experience: [
        { title: "Managing Partner", company: "Al Sharif Firm", duration: "2012 - الآن" },
        { title: "Senior Prosecutor", company: "النيابة العامة المصرية", duration: "2004 - 2012" },
      ],
      education: [
        { school: "جامعة عين شمس", degree: "LLB", field: "قانون" },
        { school: "Police Academy", degree: "Diploma", field: "Criminal Sciences" },
      ],
      skills: ["Criminal Defense", "White Collar Crime", "Investigation", "Court Litigation"],
      certifications: ["Supreme Court Lawyer", "Criminal Litigation Specialist"],
      languages: ["العربية", "English"],
      connectionDegree: "1st",
      isActive: true,
      lastActive: "منذ ساعة",
      followerCount: 3200,
    },
    {
      id: "li-4",
      name: "نورا أحمد علي",
      title: "Intellectual Property & Technology Lawyer",
      company: "TechLegal Egypt",
      location: "الإسكندرية، مصر",
      profileUrl: "https://linkedin.com/in/noura-ali-ip-tech",
      avatarUrl: null,
      about: "محامية متخصصة في الملكية الفكرية وقانون التكنولوجيا. مسجلة كوكيل علامات تجارية. خبرة في براءات الاختراع وحماية البيانات.",
      experience: [
        { title: "IP Practice Head", company: "TechLegal Egypt", duration: "2020 - الآن" },
        { title: "IP Associate", company: "Rouse Legal", duration: "2017 - 2020" },
      ],
      education: [
        { school: "Alexandria University", degree: "LLB", field: "قانون" },
        { school: "WIPO Academy", degree: "Diploma", field: "IP Law" },
      ],
      skills: ["Trademark Registration", "Patent Law", "Copyright", "Data Privacy", "IT Contracts"],
      certifications: ["Trademark Agent", "GDPR Compliance", "Data Protection Officer"],
      languages: ["العربية", "English", "Deutsch"],
      connectionDegree: "3rd+",
      isActive: false,
      lastActive: "منذ أسبوع",
      followerCount: 950,
    },
    {
      id: "li-5",
      name: "عمر حسام الدين",
      title: "International Investment Lawyer | FIDIC Certified",
      company: "Hossam El Din International Legal",
      location: "القاهرة الجديدة، مصر",
      profileUrl: "https://linkedin.com/in/omar-hossam-investment",
      avatarUrl: null,
      about: "مستشار قانوني دولي متخصص في الاستثمار الأجنبي والمشاريع الكبرى. معتمد من FIDIC. خبرة في عقود البنية التحتية والتشييد.",
      experience: [
        { title: "Founding Partner", company: "Hossam El Din Legal", duration: "2016 - الآن" },
        { title: "Legal Director", company: "Orascom Construction", duration: "2008 - 2016" },
      ],
      education: [
        { school: "American University in Cairo", degree: "LLB", field: "قانون" },
        { school: "University of London", degree: "LLM", field: "International Business Law" },
      ],
      skills: ["FIDIC Contracts", "Investment Law", "Project Finance", "Arbitration", "Joint Ventures"],
      certifications: ["FIDIC Certified Adjudicator", "CIArb Arbiter"],
      languages: ["العربية", "English", "Français", "Deutsch"],
      connectionDegree: "2nd",
      isActive: true,
      lastActive: "منذ يوم",
      followerCount: 4200,
    },
    {
      id: "li-6",
      name: "فاطمة الزهراء محمد",
      title: "Administrative & Constitutional Law Expert",
      company: "Constitutional Advocacy Group",
      location: "القاهرة، مصر",
      profileUrl: "linkedin.com/in/fatma-zahra-admin-law",
      avatarUrl: null,
      about: "محامية أمام المحكمة الدستورية العليا ومجلس الدولة. متخصصة في القانون الإداري والمنازعات الحكومية والعطاءات.",
      experience: [
        { title: "Partner", company: "Constitutional Advocacy Group", duration: "2019 - الآن" },
        { title: "State Council Clerk", company: "مجلس الدولة", duration: "2013 - 2019" },
      ],
      education: [
        { school: "Cairo University", degree: "LLB", field: "قانون" },
        { school: "Institut d'Études Politiques", degree: "Master's", field: "Public Law" },
      ],
      skills: ["Constitutional Law", "Administrative Courts", "Government Contracts", "Public Tenders"],
      certifications: ["State Council Lawyer", "Public Procurement Expert"],
      languages: ["العربية", "Français", "English"],
      connectionDegree: "1st",
      isActive: true,
      lastActive: "منذ 3 ساعات",
      followerCount: 1900,
    },
  ];

  const handleSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      let filteredResults = [...mockLinkedInResults];

      // Filter by search query (name or title)
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        filteredResults = filteredResults.filter(lawyer =>
          lawyer.name.toLowerCase().includes(query) ||
          lawyer.title.toLowerCase().includes(query) ||
          lawyer.company?.toLowerCase().includes(query) ||
          lawyer.skills?.some(skill => skill.toLowerCase().includes(query))
        );
      }

      // Filter by governorate/location
      if (selectedGovernorate !== "all") {
        const govMap: Record<string, string> = {
          "cairo": "القاهرة",
          "giza": "الجيزة",
          "alexandria": "الإسكندرية",
        };
        
        if (govMap[selectedGovernorate]) {
          filteredResults = filteredResults.filter(lawyer =>
            lawyer.location.includes(govMap[selectedGovernorate])
          );
        }
      }

      // Filter by specialty
      if (selectedSpecialty !== "all") {
        const specialtyKeywords: Record<string, string[]> = {
          "commercial-lawyer": ["commercial", "تجاري", "corporate", "شركات"],
          "criminal-defense": ["criminal", "جنائي", "defense", "دفاع"],
          "family-lawyer": ["family", "أسرة", "divorce", "طلاق"],
          "intellectual-property": ["ip", "ملكية فكرية", "trademark", "علامة تجارية"],
          "labor-lawyer": ["labor", "عمل", "employment", "توظيف"],
        };

        const keywords = specialtyKeywords[selectedSpecialty];
        if (keywords) {
          filteredResults = filteredResults.filter(lawyer => {
            const searchText = `${lawyer.title} ${lawyer.about} ${(lawyer.skills || []).join(' ')}`.toLowerCase();
            return keywords.some(keyword => searchText.includes(keyword));
          });
        }
      }

      setResults(filteredResults);
      setHasSearched(true);

      if (filteredResults.length === 0) {
        setError("لم يتم العثور على نتائج مطابقة. جرب تعيين معايير البحث.");
      }
    } catch (err) {
      console.error("Search error:", err);
      setError("حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedGovernorate, selectedSpecialty]);

  useEffect(() => {
    // Auto-search on component mount with empty filters to show all results
    handleSearch();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="py-16 bg-background" id="linkedin-search">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="secondary" className="mb-4 bg-blue-50 text-blue-700 border-blue-200">
            <Linkedin className="w-4 h-4 ml-1" />
            بحث متقدم عبر LinkedIn
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-zameel-navy mb-4">
            اكتشف المحامين على LinkedIn
          </h2>
          <p className="text-muted-foreground text-lg">
            ابحث عن المحامين المصريين المتخصصين حسب المنطقة والتخصص مباشرة من LinkedIn
          </p>
        </div>

        {/* Search Card */}
        <Card className="mb-8 border-blue-100 shadow-lg">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search Input */}
              <div className="md:col-span-5 relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="ابحث بالاسم أو التخصص أو الشركة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pr-10 h-12"
                />
              </div>

              {/* Governorate Filter */}
              <Select value={selectedGovernorate} onValueChange={setSelectedGovernorate}>
                <SelectTrigger className="md:col-span-3 h-12">
                  <MapPin className="w-4 h-4 ml-2 text-muted-foreground" />
                  <SelectValue placeholder="المحافظة" />
                </SelectTrigger>
                <SelectContent>
                  {egyptianGovernorates.map((gov) => (
                    <SelectItem key={gov.value} value={gov.value}>
                      {gov.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Specialty Filter */}
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="md:col-span-3 h-12">
                  <Briefcase className="w-4 h-4 ml-2 text-muted-foreground" />
                  <SelectValue placeholder="التخصص" />
                </SelectTrigger>
                <SelectContent>
                  {legalSpecialties.map((spec) => (
                    <SelectItem key={spec.value} value={spec.value}>
                      {spec.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Search Button */}
              <Button 
                onClick={handleSearch} 
                disabled={loading}
                className="md:col-span-1 bg-[#0077b5] hover:bg-[#006397] h-12"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Filter className="w-5 h-5" />
                )}
              </Button>
            </div>

            {/* Quick Stats */}
            {hasSearched && !loading && (
              <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  تم العثور على <strong className="text-foreground">{results.length}</strong> محامي
                </span>
                {selectedGovernorate !== "all" && (
                  <Badge variant="secondary">{egyptianGovernorates.find(g => g.value === selectedGovernorate)?.label}</Badge>
                )}
                {selectedSpecialty !== "all" && (
                  <Badge variant="secondary">{legalSpecialties.find(s => s.value === selectedSpecialty)?.label}</Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="mb-6 border-red-100 bg-red-50">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-muted-foreground">جاري البحث في LinkedIn...</p>
          </div>
        )}

        {/* Results Grid */}
        {!loading && hasSearched && results.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {results.map((lawyer) => (
              <Card 
                key={lawyer.id} 
                className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-border/50 hover:border-blue-200"
              >
                {/* LinkedIn-style Header */}
                <div className="bg-gradient-to-r from-[#0077b5]/10 to-[#0077b5]/5 p-4 flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0077b5] to-[#00a0dc] flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-lg">
                    {lawyer.name.charAt(0)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-zameel-navy group-hover:text-[#0077b5] transition-colors line-clamp-1">
                      {lawyer.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {lawyer.title}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          lawyer.connectionDegree === '1st' ? 'bg-green-100 text-green-700' :
                          lawyer.connectionDegree === '2nd' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {lawyer.connectionDegree === '1st' ? '🔵' : 
                         lawyer.connectionDegree === '2nd' ? '⚪' : '⚫'} {' '}
                        {lawyer.connectionDegree}
                      </Badge>
                      
                      {lawyer.isActive ? (
                        <span className="flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle2 className="w-3 h-3" />
                          نشط {lawyer.lastActive}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">غير نشط</span>
                      )}
                      
                      {lawyer.followerCount && (
                        <span className="text-xs text-muted-foreground">
                          {lawyer.followerCount.toLocaleString()} متابع
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <CardContent className="p-4 space-y-4">
                  {/* Company & Location */}
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span className="line-clamp-1">{lawyer.company}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>{lawyer.location}</span>
                    </div>
                  </div>

                  {/* About */}
                  {lawyer.about && (
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {lawyer.about}
                    </p>
                  )}

                  {/* Skills Preview */}
                  {lawyer.skills && lawyer.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {lawyer.skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {lawyer.skills.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{lawyer.skills.length - 4}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => {
                        setSelectedLawyer(lawyer);
                        setIsDetailOpen(true);
                      }}
                    >
                      عرض الملف الشخصي
                    </Button>
                    
                    <Button size="sm" className="flex-1 bg-[#0077b5] hover:bg-[#006397] text-white">
                      <Linkedin className="w-4 h-4 ml-1" />
                      فتح على LinkedIn
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        // Navigate to consultation booking
                        document.getElementById('consultations')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      احجز استشارة
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Lawyer Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedLawyer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0077b5] to-[#00a0dc] flex items-center justify-center text-white font-bold text-lg">
                    {selectedLawyer.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-lg">{selectedLawyer.name}</div>
                    <div className="text-sm text-muted-foreground font-normal">{selectedLawyer.title}</div>
                  </div>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6 mt-4">
                {/* Basic Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedLawyer.company}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedLawyer.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedLawyer.followerCount?.toLocaleString()} متابع</span>
                  </div>
                </div>

                {/* About */}
                {selectedLawyer.about && (
                  <div>
                    <h4 className="font-bold text-sm mb-2">نبذة شخصية</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {selectedLawyer.about}
                    </p>
                  </div>
                )}

                {/* Experience */}
                {selectedLawyer.experience && selectedLawyer.experience.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      الخبرات العملية
                    </h4>
                    <div className="space-y-3">
                      {selectedLawyer.experience.map((exp, i) => (
                        <div key={i} className="border-r-2 border-[#0077b5]/30 pr-3">
                          <div className="font-medium text-sm">{exp.title}</div>
                          <div className="text-sm text-muted-foreground">{exp.company}</div>
                          <div className="text-xs text-muted-foreground">{exp.duration}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {selectedLawyer.education && selectedLawyer.education.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" />
                      التعليم
                    </h4>
                    <div className="space-y-2">
                      {selectedLawyer.education.map((edu, i) => (
                        <div key={i} className="text-sm">
                          <span className="font-medium">{edu.degree}</span> - {edu.field}
                          <div className="text-muted-foreground">{edu.school}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {selectedLawyer.skills && selectedLawyer.skills.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm mb-2">المهارات</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedLawyer.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Languages */}
                {selectedLawyer.languages && selectedLawyer.languages.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm mb-2">اللغات</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedLawyer.languages.map((lang) => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button className="flex-1 bg-[#0077b5] hover:bg-[#006397] text-white">
                    <ExternalLink className="w-4 h-4 ml-2" />
                    زيارة ملف LinkedIn
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setIsDetailOpen(false)}
                  >
                    احجز استشارة
                  </Button>
                </div>
              </div>
            </>
          )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
