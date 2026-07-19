/**
 * Calendar & Scheduling System
 * نظام التقويم والحجز للمواعيد
 */

"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Video,
  MapPin,
  User,
  CheckCircle2,
  Plus,
  X,
} from "lucide-react";

interface TimeSlot {
  id: string;
  time: string;
  label: string; // e.g., "9:00 ص"
  isAvailable: boolean;
  isBooked?: boolean;
  price?: number;
}

interface ScheduledEvent {
  id: string;
  title: string;
  type: 'consultation' | 'meeting' | 'court_date' | 'reminder';
  date: string;
  startTime: string;
  endTime: string;
  withPerson?: string;
  location?: 'video' | 'audio' | 'in_person' | 'chat';
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  notes?: string;
}

const mockEvents: ScheduledEvent[] = [
  {
    id: "event-1",
    title: "استشارة - عقد شركة",
    type: "consultation",
    date: new Date().toISOString().split('T')[0],
    startTime: "14:00",
    endTime: "14:30",
    withPerson: "أحمد محمود عبد العليم",
    location: "video",
    status: "confirmed",
  },
  {
    id: "event-2",
    title: "متابعة قضية",
    type: "meeting",
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: "10:00",
    endTime: "11:00",
    withPerson: "سارة حسن إبراهيم",
    location: "in_person",
    status: "pending",
  },
];

const timeSlots: TimeSlot[] = [
  { id: "slot-1", time: "09:00", label: "9:00 ص", isAvailable: true, price: 150 },
  { id: "slot-2", time: "09:30", label: "9:30 ص", isAvailable: true, price: 150 },
  { id: "slot-3", time: "10:00", label: "10:00 ص", isAvailable: false, isBooked: true },
  { id: "slot-4", time: "10:30", label: "10:30 ص", isAvailable: true, price: 150 },
  { id: "slot-5", time: "11:00", label: "11:00 ص", isAvailable: true, price: 150 },
  { id: "slot-6", time: "11:30", label: "11:30 ص", isAvailable: true, price: 150 },
  { id: "slot-7", time: "12:00", label: "12:00 م", isAvailable: false }, // Lunch break
  { id: "slot-8", time: "13:00", label: "1:00 م", isAvailable: false }, // Lunch break
  { id: "slot-9", time: "14:00", label: "2:00 م", isAvailable: true, price: 150 },
  { id: "slot-10", time: "14:30", label: "2:30 م", isAvailable: true, price: 150 },
  { id: "slot-11", time: "15:00", label: "3:00 م", isAvailable: true, price: 150 },
  { id: "slot-12", time: "15:30", label: "3:30 م", isAvailable: true, price: 150 },
  { id: "slot-13", time: "16:00", label: "4:00 م", isAvailable: true, price: 120 },
  { id: "slot-14", time: "16:30", label: "4:30 م", isAvailable: true, price: 120 },
  { id: "slot-15", time: "17:00", label: "5:00 م", isAvailable: true, price: 120 },
  { id: "slot-16", time: "17:30", label: "5:30 م", isAvailable: true, price: 120 },
  { id: "slot-17", time: "18:00", label: "6:00 م", isAvailable: true, price: 100 },
  { id: "slot-18", time: "18:30", label: "6:30 م", isAvailable: true, price: 100 },
  { id: "slot-19", time: "19:00", label: "7:00 م", isAvailable: true, price: 100 },
  { id: "slot-20", time: "19:30", label: "7:30 م", isAvailable: true, price: 100 },
];

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

const ARABIC_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function BookingCalendar({ lawyerId, lawyerName }: { lawyerId: string; lawyerName: string }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [selectedDuration, setSelectedDuration] = useState("30");
  const [selectedMeetingType, setSelectedMeetingType] = useState("video");
  const [events, setEvents] = useState<ScheduledEvent[]>(mockEvents);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before first day of month
    const startDayOfWeek = firstDay.getDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [currentDate]);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const selectDate = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleBooking = async () => {
    if (!selectedSlot || !selectedDate) return;

    setIsConfirming(true);
    
    // Simulate booking API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newEvent: ScheduledEvent = {
      id: `event-${Date.now()}`,
      title: `استشارة مع ${lawyerName}`,
      type: "consultation",
      date: selectedDate.toISOString().split('T')[0],
      startTime: selectedSlot.time,
      endTime: addMinutes(selectedSlot.time, parseInt(selectedDuration)),
      withPerson: lawyerName,
      location: selectedMeetingType as any,
      status: "confirmed",
    };

    setEvents(prev => [...prev, newEvent]);
    setIsConfirming(false);
    setIsBookingOpen(false);
    setSelectedSlot(null);

    // Show success message (would use toast in production)
    alert('تم حجز الموعد بنجاح!');
  };

  function addMinutes(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMins = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMins / 60);
    const newMins = totalMins % 60;
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  const getEventsForDate = (date: Date): ScheduledEvent[] => {
    const dateString = date.toISOString().split('T')[0];
    return events.filter(e => e.date === dateString);
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPastDate = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'م' : 'ص';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">
              {ARABIC_MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={previousMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                اليوم
              </Button>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {ARABIC_DAYS.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="h-16" />;
              }

              const dayEvents = getEventsForDate(date);
              const isSelected = date.toDateString() === selectedDate.toDateString();

              return (
                <button
                  key={date.toISOString()}
                  onClick={() => !isPastDate(date) && selectDate(date)}
                  disabled={isPastDate(date)}
                  className={`h-16 rounded-lg border text-sm relative transition-colors ${
                    isToday(date)
                      ? 'border-primary bg-primary/5'
                      : isSelected
                        ? 'border-zameel-teal bg-zameel-teal/10'
                        : 'border-border hover:bg-muted'
                  } ${isPastDate(date) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span className={`absolute top-1 right-2 ${
                    isToday(date) ? 'font-bold text-primary' : ''
                  }`}>
                    {date.getDate()}
                  </span>
                  
                  {dayEvents.length > 0 && (
                    <div className="absolute bottom-1 left-1 right-1 flex justify-center gap-0.5">
                      {dayEvents.slice(0, 3).map(event => (
                        <div
                          key={event.id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            event.type === 'consultation' ? 'bg-zameel-teal' :
                            event.type === 'meeting' ? 'bg-blue-500' :
                            event.type === 'court_date' ? 'bg-red-500' :
                            'bg-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Events for Selected Date */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            مواعيد {selectedDate.toLocaleDateString('ar-EG', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h3>

          {getEventsForDate(selectedDate).length > 0 ? (
            <div className="space-y-3">
              {getEventsForDate(selectedDate).map(event => (
                <div
                  key={event.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border ${
                    event.status === 'completed' ? 'opacity-60' :
                    event.status === 'cancelled' ? 'bg-red-50 border-red-200' :
                    'hover:bg-muted'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    event.status === 'confirmed' ? 'bg-green-500' :
                    event.status === 'pending' ? 'bg-yellow-500' :
                    event.status === 'completed' ? 'bg-gray-400' :
                    'bg-red-500'
                  }`} />
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{event.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(event.startTime)} - {formatTime(event.endTime)}
                      </span>
                      {event.withPerson && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {event.withPerson}
                        </span>
                      )}
                      {event.location && (
                        <span className="flex items-center gap-1">
                          {event.location === 'video' ? <Video className="h-3 w-3" /> :
                           event.location === 'in_person' ? <MapPin className="h-3 w-3" /> :
                           '📞'}
                          {event.location === 'video' ? 'فيديو' :
                           event.location === 'in_person' ? 'شخصي' :
                           event.location === 'audio' ? 'صوتي' : 'محادثة'}
                        </span>
                      )}
                    </div>
                  </div>

                  <Badge variant="secondary" className={
                    event.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                    event.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    event.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                    'bg-red-100 text-red-700'
                  }>
                    {event.status === 'confirmed' ? 'مؤكد' :
                     event.status === 'pending' ? 'قيد الانتظار' :
                     event.status === 'completed' ? 'مكتمل' : 'ملغي'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>لا توجد مواعيد في هذا التاريخ</p>
              <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="mt-3 gap-1">
                    <Plus className="h-4 w-4" />
                    حجز موعد جديد
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>حجز استشارة مع {lawyerName}</DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4 pt-4">
                    {/* Selected Date */}
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">التاريخ المختار</p>
                      <p className="font-medium">{selectedDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>

                    {/* Duration */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">مدة الاستشارة</label>
                      <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">30 دقيقة</SelectItem>
                          <SelectItem value="60">60 دقيقة</SelectItem>
                          <SelectItem value="90">90 دقيقة</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Meeting Type */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">طريقة الاجتماع</label>
                      <Select value={selectedMeetingType} onValueChange={setSelectedMeetingType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="video">فيديو (موصى به)</SelectItem>
                          <SelectItem value="audio">صوتي</SelectItem>
                          <SelectItem value="chat">محادثة نصية</SelectItem>
                          <SelectItem value="in_person">شخصي (إن أمكن)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Time Slots */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">اختر الوقت المتاح</label>
                      <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
                        {timeSlots.map(slot => (
                          <button
                            key={slot.id}
                            onClick={() => slot.isAvailable && setSelectedSlot(slot)}
                            disabled={!slot.isAvailable}
                            className={`p-2 rounded-lg text-xs transition-colors ${
                              !slot.isAvailable
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                                : selectedSlot?.id === slot.id
                                  ? 'bg-zameel-teal text-white'
                                  : 'bg-muted hover:bg-muted/80'
                            }`}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price Summary */}
                    {selectedSlot && (
                      <div className="p-3 bg-zameel-sand/50 rounded-lg space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>التاريخ:</span>
                          <span>{selectedDate.toLocaleDateString('ar-EG')}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>الوقت:</span>
                          <span>{formatTime(selectedSlot.time)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>المدة:</span>
                          <span>{selectedDuration} دقيقة</span>
                        </div>
                        <div className="flex justify-between font-bold pt-2 border-t">
                          <span>الإجمالي:</span>
                          <span className="text-zameel-teal">
                            {((selectedSlot.price || 150) * (parseInt(selectedDuration) / 30))} ج.م
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Confirm Button */}
                    <Button
                      onClick={handleBooking}
                      disabled={!selectedSlot || isConfirming}
                      className="w-full bg-zameel-teal hover:bg-zameel-teal/90"
                    >
                      {isConfirming ? 'جاري الحجز...' : 'تأكيد الحجز'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </Card>
      </div>

      {/* Sidebar - Quick Info */}
      <div className="space-y-4">
        {/* Lawyer Availability Summary */}
        <Card className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            أوقات العمل
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">من</span>
              <span>9:00 ص</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">إلى</span>
              <span>8:00 م</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">استراحة الغداء</span>
              <span>12:00 م - 1:00 م</span>
            </div>
            <Badge variant="secondary" className="w-full justify-center mt-2 bg-green-100 text-green-700">
              متاح للحجز اليوم
            </Badge>
          </div>
        </Card>

        {/* Upcoming Events */}
        <Card className="p-4">
          <h4 className="font-semibold mb-3">المواعيد القادمة</h4>
          {events
            .filter(e => new Date(e.date) >= new Date())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 3)
            .map(event => (
              <div key={event.id} className="flex items-center gap-2 py-2 border-b last:border-b-0">
                <div className={`w-2 h-2 rounded-full ${
                  event.type === 'consultation' ? 'bg-zameel-teal' : 'bg-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(event.date).toLocaleDateString('ar-EG')} • {formatTime(event.startTime)}
                  </p>
                </div>
              </div>
            ))
          }
        </Card>
      </div>
    </div>
  );
}
