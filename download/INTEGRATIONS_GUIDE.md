# 📚 دليل التكاملات الحقيقية - منصة زميل

## 🎯 نظرة عامة
تم تنفيذ 4 تكاملات حقيقية لجعل منصة زميل جاهزة للإنتاج:

| # | التكامل | الوصف | الحالة |
|---|---------|-------|--------|
| 1 | **WebSocket** | محادثات فورية بين المستخدمين | ✅ مكتمل |
| 2 | **Paymob** | دفع إلكتروني (بطاقات/محافظ/فوري) | ✅ مكتمل |
| 3 | **Email/SMS** | إشعارات بريدية ورسائل نصية | ✅ مكتمل |
| 4 | **LinkedIn API** | بحث وتحقق من الملفات الشخصية | ✅ مكتمل |

---

## 🔌 1. WebSocket للمحادثات الفورية

### الملفات الرئيسية:
- `src/lib/websocket/server.ts` - خادم WebSocket
- `src/lib/websocket/client.ts` - عميل React Hook

### الميزات:
- ✅ مصادقة JWT لكل اتصال
- ✅ غرف محادثات (Conversations)
- ✅ رسائل نصية وملفات وصور
- ✅ مؤشرات الكتابة (Typing Indicators)
- ✅ حالة المستخدمين (Online/Away/Busy)
- ✅ مكالمات صوتية وفيديو (WebRTC Signaling)
- ✅ مشاركة الملفات
- ✅ قراءة الرسائل وإشعار القراءة
- ✅ سجل المحادثات من قاعدة البيانات

### الأحداث المتاحة:

#### من العميل إلى الخادم:
```typescript
// الانضمام لمحادثة
socket.emit('join-conversation', { conversationId: string })

// إرسال رسالة
socket.emit('send-message', { 
  conversationId: string,
  content: string,
  type: 'text' | 'file' | 'image',
  replyToId?: string 
})

// تحديث حالة الكتابة
socket.emit('typing', { conversationId: string, isTyping: boolean })

// تحديث حالة المستخدم
socket.emit('update-status', { status: 'online' | 'away' | 'busy' | 'offline' })

// جلب سجل الرسائل
socket.emit('get-messages', { conversationId: string, page?: number, limit?: number })

// جلب قائمة المحادثات
socket.emit('get-conversations')

// مكالمات WebRTC
socket.emit('initiate-call', { conversationId, targetUserId, callType })
socket.emit('answer-call', { callId, targetUserId, answer })
socket.emit('ice-candidate', { targetUserId, candidate })
socket.emit('end-call', { callId, targetUserId })

// مشاركة ملف
socket.emit('share-file', { conversationId, fileName, fileType, fileSize, fileUrl })
```

#### من الخادم إلى العميل:
```typescript
// رسالة جديدة
socket.on('new-message', message)

// إشعار
socket.on('notification', notification)

// تغيير حالة مستخدم
socket.on('user-online', user)
socket.on('user-offline', userId)
socket.on('user-status-changed', { userId, status })

// مؤشر كتابة
socket.on('user-typing', typingInfo)

// مكالمات
socket.on('incoming-call', callData)
socket.on('call-answered', answerData)
socket.on('call-ended', endData)
```

### استخدام React Hook:
```tsx
import { useWebSocket } from '@/lib/websocket/client'

function ChatComponent() {
  const {
    isConnected,
    joinConversation,
    sendMessage,
    sendTyping,
    onMessage,
    onNotification
  } = useWebSocket({
    autoConnect: true,
    onMessage: (message) => console.log('New message:', message),
    onNotification: (notif) => toast(notif.title)
  })

  return (
    <div>
      <span>الحالة: {isConnected ? 'متصل' : 'غير متصل'}</span>
      <button onClick={() => joinConversation('conv_123')}>انضم</button>
      <input 
        onChange={(e) => sendTyping('conv_123', e.target.value.length > 0)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            sendMessage('conv_123', e.target.value)
          }
        }}
      />
    </div>
  )
}
```

---

## 💳 2. Paymob - الدفع الإلكتروني

### الملفات الرئيسية:
- `src/lib/payments/paymob.ts` - تكامل Paymob API
- `src/app/api/payments/route.ts` - إنشاء دفع
- `src/app/api/payments/callback/route.ts` - رد Paymob

### طرق الدفع المدعومة:
1. **بطاقات ائتمان/خصم** (Visa/Mastercard/Meeza)
2. **محافظ إلكترونية** (Vodafone Cash, Etisalat Cash, Orange Money)
3. **فوري** (Fawry)

### الإعداد:
```bash
# في ملف .env
PAYMOB_API_KEY=your_api_key_from_paymob_dashboard
PAYMOB_MERCHANT_ID=your_merchant_id
PAYMOB_HMAC_SECRET=your_hmac_secret_for_verification
PAYMOB_INTEGRATION_ID_CARD=card_integration_id
PAYMOB_INTEGRATION_ID_WALLET=wallet_integration_id
PAYMOB_INTEGRATION_ID_FAWRY=fawry_integration_id
PAYMOB_IFRAME_ID=iframe_id_for_card_payments
PAYMOB_CALLBACK_URL=https://yourdomain.com/api/payments/callback
```

### الاستخدام:

#### دفع بالبطاقة:
```typescript
import { processCardPayment } from '@/lib/payments/paymob'

const result = await processCardPayment({
  amount: 500, // 500 ج.م
  customer: {
    first_name: 'أحمد',
    last_name: 'محمد',
    email: 'ahmed@example.com',
    phone: '01012345678'
  },
  metadata: {
    consultationId: 'consult_123',
    lawyerId: 'lawyer_456'
  }
})

// result.iframe_url - رابط صفحة الدفع
```

#### دفع بمحفظة (Vodafone Cash):
```typescript
import { processWalletPayment } from '@/lib/payments/paymob'

const result = await processWalletPayment({
  amount: 500,
  customer: { /* ... */ },
  walletNumber: '01012345678' // رقم الهاتف المرتبط بالمحفظة
})
```

#### حساب العمولة:
```typescript
import { calculateCommission, formatAmount } from '@/lib/payments/paymob'

const commission = calculateCommission(500)
// {
//   commission: 80,     // 15% + 5 ج.م
//   lawyerEarnings: 420,
//   fixedFee: 5,
//   percentageFee: 75
// }

console.log(formatAmount(500)) // "٥٠٠٫٠٠ ج.م"
```

#### التحقق من رد الدفع (Callback):
```typescript
import { processPaymentCallback } from '@/lib/payments/paymob'

export async function POST(request) {
  const callback = await request.json()
  
  const result = processPaymentCallback(callback)
  
  if (result.isValid && result.isSuccessful) {
    // تحديث قاعدة البيانات
    // إرسال إشعار
    // تفعيل الخدمة
  }
}
```

---

## 📧 3. Email & SMS Notifications

### الملفات الرئيسية:
- `src/lib/notifications/email.ts` - خدمة البريد الإلكتروني
- `src/lib/notifications/sms.ts` - خدمة الرسائل النصية
- `src/lib/notifications/index.ts` - خدمة موحدة
- `src/app/api/notifications/route.ts` - API للإشعارات

### مزودو البريد المدعومون:
- Gmail SMTP
- SendGrid
- Mailgun
- AWS SES
- أي مزود SMTP آخر

### مزودو SMS المدعومون:
1. **SMS Misr** (مصري)
2. **Twilio** (دولي)
3. **Vodafone SMS API**
4. **Taqnyat**

### الإعداد:
```bash
# البريد الإلكتروني
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM_NAME=زميل
EMAIL_FROM_ADDRESS=noreply@zameel.eg

# SMS
SMS_PROVIDER=smsmisr  # أو twilio أو vodafone أو taqnyat
SMS_MISR_API_KEY=your_key
SMS_MISR_USERNAME=username
SMS_MISR_PASSWORD=password
SMS_SENDER_NAME=Zameel
```

### القوالب المتاحة:

#### البريد الإلكتروني:
```typescript
import { 
  getWelcomeEmail,
  getConsultationConfirmationEmail,
  getPaymentReceivedEmail,
  getNewApplicationEmail,
  getPasswordResetEmail,
  getVerificationEmail,
  sendEmail 
} from '@/lib/notifications/email'

// ترحيب جديد
await sendEmail(getWelcomeEmail({ userName: 'أحمد', userEmail: 'ahmed@email.com' }))

// تأكيد استشارة
await sendEmail(getConsultationConfirmationEmail({
  userName: 'عميل',
  userEmail: 'client@email.com',
  lawyerName: 'محمد علي',
  date: '2024-01-15',
  time: '10:00 ص',
  type: 'فيديو',
  price: 500
}))
```

#### الرسائل النصية:
```typescript
import { 
  sendSms, 
  sendOtp,
  getOtpSms,
  getConsultationReminderSms,
  formatPhoneNumber,
  isValidEgyptianPhone 
} from '@/lib/notifications/sms'

// إرسال OTP
await sendOtp('01012345678', '123456', 'أحمد')

// تذكير استشارة
await sendSms({
  to: '01012345678',
  message: getConsultationReminderSms('محمد علي', '2024-01-15', '10:00 ص'),
  type: 'transactional'
})
```

### استخدام API:
```bash
# إرسال OTP
POST /api/notifications/send
{
  "type": "otp",
  "userId": "user_123",
  "data": { "phone": "01012345678" }
}

# إرسال بريد ترحيب
POST /api/notifications/send
{
  "type": "welcome",
  "userId": "user_123",
  "channels": ["email", "sms"]
}

# جلب الإشعارات
GET /api/notifications?userId=user_123&limit=20

# تحديد كمقروء
PATCH /api/notifications
{
  "notificationIds": ["notif_1", "notif_2"]
}
# أو
{
  "markAllRead": true,
  "userId": "user_123"
}
```

---

## 🔗 4. LinkedIn API Integration

### الملفات الرئيسية:
- `src/lib/linkedin/api.ts` - تكامل LinkedIn API
- `src/app/api/linkedin/search/route.ts` - البحث عن المحامين
- `src/app/api/linkedin/callback/route.ts` - OAuth Callback

### الميزات:
- ✅ OAuth 2.0 Authentication
- ✅ البحث عن المحامين حسب:
  - الاسم/العنوان/المهارة
  - المحافظة (27+ محافظة مصرية)
  - التخصص القانوني (20+ تخصص)
- ✅ جلب بيانات الملف الشخصي
- ✅ التحقق من الملفات الشخصية
- ✅ تخزين البيانات مؤقتاً

### الإعداد:
```bash
# من LinkedIn Developer Portal: https://www.linkedin.com/developers/
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_client_secret
LINKEDIN_REDIRECT_URI=https://yourdomain.com/api/linkedin/callback
```

### الاستخدام:

#### البحث عن المحامين:
```typescript
import { searchLawyersOnLinkedIn } from '@/lib/linkedin/api'

const results = await searchLawyersOnLinkedIn({
  keywords: 'محامي جنائي',
  location: 'القاهرة',
  specialty: 'القانون الجنائي',
  currentPage: 1,
  pageSize: 10
})

// results.profiles - قائمة الملفات الشخصية
// results.total - إجمالي النتائج
```

#### التحقق من ملف شخصي:
```typescript
import { verifyLinkedInProfile } from '@/lib/linkedin/api'

const verification = await verifyLinkedInProfile(
  'https://www.linkedin.com/in/ahmed-lawyer',
  {
    name: 'أحمد محمد',
    company: 'مكتب الأمل للمحاماة',
    title: 'Senior Lawyer'
  }
)

// verification.isValid - هل الملف صحيح؟
// verification.verificationScore - درجة الثقة (0-100)
```

#### OAuth Flow:
```typescript
import { getLinkedInAuthUrl } from '@/lib/linkedin/api'

// 1. توجيه المستخدم لصفحة المصادقة
const authUrl = getLinkedInAuthUrl()

// 2. بعد الموافقة، LinkedIn يعيد redirect مع code
// 3. Callback يبدل code بـ access token ويجلب البيانات
```

### المحافظات المدعومة:
```typescript
import { getEgyptianGovernorates, getLegalSpecialties } from '@/lib/linkedin/api'

getEgyptianGovernorates()
// [{ ar: 'القاهرة', en: 'Cairo' }, { ar: 'الإسكندرية', en: 'Alexandria' }, ...]

getLegalSpecialties()
// [{ ar: 'القانون الجنائي', en: 'Criminal Law' }, ...]
```

---

## 🗄️ قاعدة البيانات - نماذج جديدة

### تمت إضافة النماذج التالية:

```prisma
// نظام المحادثات
model Conversation { ... }
model ConversationParticipant { ... }
model Message { ... }

// سجلات الإشعارات
model EmailLog { ... }
model SmsLog { ... }

// رموز التحقق
model VerificationCode { ... }

// ملفات LinkedIn
model LinkedInProfile { ... }
```

---

## 🚀 خطوات التشغيل

### 1. إعداد متغيرات البيئة:
```bash
cp .env.example .env
# عدل .env بإعداداتك الحقيقية
```

### 2. تحديث قاعدة البيانات:
```bash
npx prisma db push
```

### 3. تشغيل خادم WebSocket (منفصل):
```bash
node src/lib/websocket/server.js
# أو أضفه إلى server.js الرئيسي
```

### 4. تشغيل التطبيق:
```bash
npm run dev
```

---

## ⚠️ ملاحظات مهمة

### للأمان:
- لا تضع مفاتيح API في الكود - استخدم Environment Variables
- فعّل HTTPS في الإنتاج
- استخدم Rate Limiting على جميع endpoints
- تحقق HMAC لردود Paymob

### للأداء:
- استخدم Redis للتخزين المؤقت في الإنتاج
- فعّل Connection Pooling لـ Socket.IO
- استخدم Queue للإشعارات الجماعية

### للإنتاج:
- اشترك في حسابات حقيقية لـ:
  - Paymob (https://accept.paymobsolutions.com/)
  - مزود SMS (SMS Misr / Twilio)
  - LinkedIn Developer Program
- احصل على شهادة SSL
- فعّل Webhooks للمدفوعات

---

## 📞 الدعم

للمساعدة أو الاستفسارات:
- البريد: support@zameel.eg
- التوثيق: docs.zameel.eg
