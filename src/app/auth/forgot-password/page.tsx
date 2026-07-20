export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold">نسيت كلمة المرور؟</h1>
        <p className="text-muted-foreground">
          هذه الميزة قيد التطوير. يرجى التواصل مع الدعم الفني لإعادة تعيين كلمة المرور.
        </p>
        <a href="/auth/login" className="text-zameel-teal hover:underline">
          العودة لتسجيل الدخول
        </a>
      </div>
    </div>
  );
}
