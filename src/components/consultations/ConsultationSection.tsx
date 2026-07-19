"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Scale,
  Star,
  Clock,
  CheckCircle2,
  Video,
  MessageCircle,
  Phone,
  Calendar,
  User,
  Award,
  TrendingUp,
  Shield,
  ChevronLeft,
  X,
  Loader2,
} from "lucide-react";

interface Lawyer {
  id: string;
  name: string;
  title: string;
  specialty: string;
  experience: number;
  rating: number;
  reviewCount: number;
  price30Min: number;
  price60Min: number;
  currency: string;
  available: boolean;
  nextSlot: string;
  responseTime: string;
  languages: string[];
  image: string | null;
  verified: boolean;
  casesHandled: number;
  successRate: number;
}

const specialties = [
  { value: "all", label: "كل التخصصات" },
  { value: "تجاري", label: "قانون تجاري" },
  { value: "أسرة", label: "أسرة وأحوال شخصية" },
  { value: "جنائي", label: "قانون جنائي" },
  { value: "عمل", label: "قانون عمل" },
  { value: "عقارات", label: "عقارات وتمليك" },
];

const consultationTypes = [
  { value: "LEGAL_ADVICE", label: "استشارة قانونية عامة", icon: Scale },
  { value: "CONTRACT_REVIEW", label: "مراجعة عقود", icon: Shield },
  { value: "BUSINESS_CONSULTATION", label: "استشارة أعمال", icon: TrendingUp },
  { value: "FAMILY_LAW", label: "قانون الأسرة", icon: User },
  { value: "REAL_ESTATE", label: "عقارات", icon: Award },
  { value: "CRIMINAL_LAW", label: "قانون جنائي", icon: Shield },
  { value: "LABOR_LAW", label: "قانون العمل", icon: User },
  { value: "OTHER", label: "أخرى", icon: MessageCircle },
];

export function ConsultationSection() {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1: select type, 2: details, 3: confirm
  const [selectedDuration, setSelectedDuration] = useState("30");
  const [selectedMeetingType, setSelectedMeetingType] = useState("video");
  const [consultationTitle, setConsultationTitle] = useState("");
  const [consultationDescription, setConsultationDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAvailableLawyers();
  }, [selectedSpecialty]);

  const fetchAvailableLawyers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedSpecialty !== "all") params.append("specialty", selectedSpecialty);
      params.append("limit", "6");
      
      const response = await fetch(`/api/lawyers/available?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setLawyers(data.data.lawyers);
      }
    } catch (error) {
      console.error("Error fetching lawyers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookConsultation = (lawyer: Lawyer) => {
    setSelectedLawyer(lawyer);
    setIsBookingOpen(true);
    setBookingStep(1);
  };

  const handleSubmitBooking = async () => {
    if (!selectedLawyer) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lawyerId: selectedLawyer.id,
          type: "LEGAL_ADVICE",
          title: consultationTitle || `استشارة مع ${selectedLawyer.name}`,
          description: consultationDescription,
          durationMinutes: parseInt(selectedDuration),
          meetingType: selectedMeetingType,
          clientNotes: "",
        }),
      });

      const data = await response.json();
      if (data.success) {
        setBookingStep(3); // Show confirmation
      }
    } catch (error) {
      console.error("Error booking consultation:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPrice = () => {
    if (!selectedLawyer) return 0;
    return selectedDuration === "30" ? selectedLawyer.price30Min : selectedLawyer.price60Min;
  };

  const getPlatformFee = () => {
    const price = getPrice();
    return Math.round((price * 0.15 + 5) * 100) / 100;
  };

  const getLawyerEarnings = () => {
    return Math.round((getPrice() - getPlatformFee()) * 100) / 100;
  };

  return (
    <section className="py-16 bg-gradient-to-b from-background to-zameel-sand/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="secondary" className="mb-4 bg-zameel-teal/10 text-zameel-teal border-zameel-teal/20">
            <Video className="w-4 h-4 ml-1" />
            استشارات قانونية فورية
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-zameel-navy mb-4">
            تحدث مع أفضل المحامين المصريين
          </h2>
          <p className="text-muted-foreground text-lg">
            احجز استشارة قانونية مع محامي متخصص في الوقت الذي يناسبك. 
            دفع آمن، وأسعار شفافة مع تقاسم عادل للأرباح.
          </p>
        </div>

        {/* Commission Info Banner */}
        <Card className="mb-8 bg-gradient-to-r from-zameel-teal/10 to-zameel-gold/10 border-zameel-teal/20">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-zameel-teal/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-zameel-teal" />
                </div>
                <div>
                  <h3 className="font-bold text-zameel-navy">نظام العمولة الشفاف</h3>
                  <p className="text-sm text-muted-foreground">
                    المنصة تتخذ <span className="font-bold text-zameel-teal">15%</span> فقط + 5 ج.م رسوم ثابتة
                  </p>
                </div>
              </div>
              <div className="flex gap-6 text-sm">
                <div className="text-center">
                  <div className="font-bold text-lg text-zameel-navy">85%</div>
                  <div className="text-muted-foreground">نسبة المحامي</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-lg text-zameel-teal">15%</div>
                  <div className="text-muted-foreground">نسبة المنصة</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Specialty Filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {specialties.map((specialty) => (
            <Button
              key={specialty.value}
              variant={selectedSpecialty === specialty.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedSpecialty(specialty.value)}
              className={
                selectedSpecialty === specialty.value
                  ? "bg-zameel-teal hover:bg-zameel-teal/90"
                  : ""
              }
            >
              {specialty.label}
            </Button>
          ))}
        </div>

        {/* Lawyers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-40 bg-muted rounded-lg mb-4" />
                  <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2 mb-4" />
                  <div className="h-10 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lawyers.map((lawyer) => (
              <Card
                key={lawyer.id}
                className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-border/50 hover:border-zameel-teal/30"
              >
                {/* Availability Badge */}
                <div className={`px-4 py-2 flex items-center justify-between ${
                  lawyer.available 
                    ? "bg-green-50 text-green-700" 
                    : "bg-gray-50 text-gray-600"
                }`}>
                  <span className="text-xs font-medium flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${lawyer.available ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
                    {lawyer.available ? "متاح الآن" : "غير متاح"}
                  </span>
                  {lawyer.verified && (
                    <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                      <CheckCircle2 className="w-3 h-3 ml-1" />
                      موثّق
                    </Badge>
                  )}
                </div>

                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold text-lg shrink-0">
                      {lawyer.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-bold group-hover:text-zameel-teal transition-colors line-clamp-1">
                        {lawyer.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {lawyer.title}
                      </p>
                      <p className="text-sm font-medium text-zameel-teal mt-1">
                        {lawyer.specialty}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-muted/50 rounded-lg p-2">
                      <div className="flex items-center justify-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-bold">{lawyer.rating}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">تقييم</div>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-2">
                      <div className="font-bold text-zameel-navy">{lawyer.experience}</div>
                      <div className="text-xs text-muted-foreground">سنوات</div>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-2">
                      <div className="font-bold text-green-600">{lawyer.successRate}%</div>
                      <div className="text-xs text-muted-foreground">نجاح</div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        الرد خلال:
                      </span>
                      <span className="font-medium">{lawyer.responseTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        الموعد التالي:
                      </span>
                      <span className="font-medium">{lawyer.nextSlot}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        القضايا:
                      </span>
                      <span className="font-medium">{lawyer.casesHandled}</span>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-muted-foreground">الأسعار:</span>
                      <div className="text-right">
                        <div className="font-bold text-zameel-navy">
                          {lawyer.price30Min} {lawyer.currency}
                        </div>
                        <div className="text-xs text-muted-foreground">/ 30 دقيقة</div>
                      </div>
                    </div>

                    {/* Book Button */}
                    <Dialog open={isBookingOpen && selectedLawyer?.id === lawyer.id} onOpenChange={(open) => { setIsBookingOpen(open); if (!open) setBookingStep(1); }}>
                      <DialogTrigger asChild>
                        <Button
                          className="w-full bg-zameel-teal hover:bg-zameel-teal/90 text-white"
                          onClick={() => handleBookConsultation(lawyer)}
                          disabled={!lawyer.available}
                        >
                          <Calendar className="w-4 h-4 ml-2" />
                          {lawyer.available ? "احجز استشارة" : "حجز لاحق"}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                        {bookingStep === 1 && (
                          <>
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Video className="w-5 h-5 text-zameel-teal" />
                                احجز استشارة مع {selectedLawyer?.name}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              {/* Consultation Type */}
                              <div>
                                <label className="text-sm font-medium mb-2 block">نوع الاستشارة</label>
                                <div className="grid grid-cols-2 gap-2">
                                  {consultationTypes.slice(0, 6).map((type) => (
                                    <Button
                                      key={type.value}
                                      variant="outline"
                                      className="justify-start h-auto py-3 px-3"
                                      onClick={() => setBookingStep(2)}
                                    >
                                      <type.icon className="w-4 h-4 ml-2 shrink-0" />
                                      <span className="text-xs">{type.label}</span>
                                    </Button>
                                  ))}
                                </div>
                              </div>

                              {/* Duration */}
                              <div>
                                <label className="text-sm font-medium mb-2 block">مدة الاستشارة</label>
                                <div className="grid grid-cols-2 gap-2">
                                  <Button
                                    variant={selectedDuration === "30" ? "default" : "outline"}
                                    className={selectedDuration === "30" ? "bg-zameel-teal" : ""}
                                    onClick={() => setSelectedDuration("30")}
                                  >
                                    30 دقيقة - {selectedLawyer?.price30Min} ج.م
                                  </Button>
                                  <Button
                                    variant={selectedDuration === "60" ? "default" : "outline"}
                                    className={selectedDuration === "60" ? "bg-zameel-teal" : ""}
                                    onClick={() => setSelectedDuration("60")}
                                  >
                                    60 دقيقة - {selectedLawyer?.price60Min} ج.م
                                  </Button>
                                </div>
                              </div>

                              {/* Meeting Type */}
                              <div>
                                <label className="text-sm font-medium mb-2 block">طريقة الاجتماع</label>
                                <div className="grid grid-cols-3 gap-2">
                                  {[
                                    { value: "video", label: "فيديو", icon: Video },
                                    { value: "audio", label: "صوتي", icon: Phone },
                                    { value: "chat", label: "محادثة", icon: MessageCircle },
                                  ].map((type) => (
                                    <Button
                                      key={type.value}
                                      variant={selectedMeetingType === type.value ? "default" : "outline"}
                                      className={selectedMeetingType === type.value ? "bg-zameel-teal" : ""}
                                      onClick={() => setSelectedMeetingType(type.value)}
                                    >
                                      <type.icon className="w-4 h-4 ml-1" />
                                      {type.label}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {bookingStep === 2 && (
                          <>
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Scale className="w-5 h-5 text-zameel-teal" />
                                تفاصيل الاستشارة
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium mb-2 block">عنوان الاستشارة</label>
                                <Input
                                  placeholder="مثال: استشارة حول عقد عمل..."
                                  value={consultationTitle}
                                  onChange={(e) => setConsultationTitle(e.target.value)}
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium mb-2 block">وصف مختصر للموضوع</label>
                                <Textarea
                                  placeholder="اشرح قضيتك أو استفسارك باختصار..."
                                  rows={4}
                                  value={consultationDescription}
                                  onChange={(e) => setConsultationDescription(e.target.value)}
                                />
                              </div>

                              {/* Price Breakdown */}
                              <Card className="bg-zameel-sand/50">
                                <CardContent className="p-4 space-y-2">
                                  <h4 className="font-bold text-sm">تفاصيل السعر</h4>
                                  <div className="flex justify-between text-sm">
                                    <span>سعر الاستشارة:</span>
                                    <span>{getPrice()} ج.م</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span>عمولة المنصة (15% + 5 ج.م):</span>
                                    <span className="text-zameel-teal">{getPlatformFee()} ج.م</span>
                                  </div>
                                  <div className="border-t pt-2 flex justify-between font-bold">
                                    <span>إجمالي الدفع:</span>
                                    <span>{getPrice()} ج.م</span>
                                  </div>
                                  <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>يحصل عليه المحامي:</span>
                                    <span className="text-green-600">{getLawyerEarnings()} ج.م</span>
                                  </div>
                                </CardContent>
                              </Card>

                              <div className="flex gap-2">
                                <Button variant="outline" onClick={() => setBookingStep(1)} className="flex-1">
                                  رجوع
                                </Button>
                                <Button
                                  className="flex-1 bg-zameel-teal hover:bg-zameel-teal/90"
                                  onClick={handleSubmitBooking}
                                  disabled={isSubmitting || !consultationTitle}
                                >
                                  {isSubmitting ? (
                                      <Loader2 className="w-4 h-4 animate-spin ml-2" />
                                    ) : null}
                                  تأكيد الحجز
                                </Button>
                              </div>
                            </div>
                          </>
                        )}

                        {bookingStep === 3 && (
                          <>
                            <DialogHeader>
                              <DialogTitle className="text-center">
                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                تم حجز الاستشارة بنجاح!
                              </DialogTitle>
                            </DialogHeader>
                            <div className="text-center space-y-4">
                              <p className="text-muted-foreground">
                                سيتم إخطار <strong>{selectedLawyer?.name}</strong> بطلبك وسيتواصل معك قريباً.
                              </p>
                              <Card className="bg-zameel-sand/50">
                                <CardContent className="p-4 text-right space-y-1">
                                  <div className="flex justify-between text-sm">
                                    <span>المحامي:</span>
                                    <span className="font-medium">{selectedLawyer?.name}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span>المدة:</span>
                                    <span>{selectedDuration} دقيقة</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span>السعر:</span>
                                    <span className="font-bold text-zameel-teal">{getPrice()} ج.م</span>
                                  </div>
                                </CardContent>
                              </Card>
                              <Button
                                className="w-full bg-zameel-teal hover:bg-zameel-teal/90"
                                onClick={() => {
                                  setIsBookingOpen(false);
                                  setBookingStep(1);
                                  setConsultationTitle("");
                                  setConsultationDescription("");
                                }}
                              >
                                حسناً، تم
                              </Button>
                            </div>
                          </>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* View All Lawyers Link */}
        <div className="text-center mt-10">
          <Button variant="outline" size="lg" className="border-zameel-teal text-zameel-teal hover:bg-zameel-teal/10">
            عرض كل المحامين المتاحين
            <ChevronLeft className="w-4 h-4 mr-2" />
          </Button>
        </div>
      </div>
    </section>
  );
}
