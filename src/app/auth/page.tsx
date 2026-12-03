'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/buttonClick/mainButton';
import { InputText } from '@/components/input/text/mainInputText';
import { OtpModal } from '@/app/auth/component/OTP/otpModal';
import { RegisterModal } from '@/app/auth/component/register/RegisterModal';
import { handleLoginRequest } from '@/app/auth/request/handler/handlerReq';
import { handleVerifyOtp } from '@/app/auth/verify/handler/handlerVerify';
import { useErrorAlert } from '@/hooks/useErrorAlert';
import { getHomePath } from '@/global/globalAuth';
import Loading from '@/components/loading/mainLoading';

function ErrorAlertWrapper() {
  useErrorAlert();
  return null;
}

export default function AuthPage() {
  const router = useRouter();
  const [cid, setCid]                     = useState('');
  const [loading, setLoading]             = useState(false);
  const [showOtpModal, setShowOtpModal]   = useState(false);
  const [verifiedCid, setVerifiedCid]     = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [showLoginSuccess, setShowLoginSuccess] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await handleLoginRequest(cid);
    if (result.success) { setVerifiedCid(cid); setShowOtpModal(true); }
    setLoading(false);
  };

  const handleOtpVerify = async (otp: string) => {
    setVerifyLoading(true);
    const result = await handleVerifyOtp(verifiedCid, otp);
    if (result.success) {
      setShowOtpModal(false);
      setShowLoginSuccess(true);
      setTimeout(() => router.push(getHomePath()), 800);
      return;
    }
    setVerifyLoading(false);
  };

  return (
    <>
      <ErrorAlertWrapper />

      <div className="min-h-screen flex items-center justify-center bg-yellow-50 p-4 animate-dm-fade-in">

        {/* ─── Card: ซ้ายเขียว / ขวาขาว ─── */}
        <div className="w-full max-w-3xl grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden border border-green-100 shadow-lg animate-dm-slide-up">

          {/* แผงซ้าย — แนะนำระบบ */}
          <div className="bg-green-100 p-8 sm:p-10 flex flex-col justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mb-5">
              <span className="material-symbols-outlined text-green-600"
                style={{ fontVariationSettings: "'wght' 600", fontSize: '2.2rem' }}>
                account_balance_wallet
              </span>
            </div>
            <h1 className="text-2xl font-bold text-green-900">ระบบดูสลิปเงินเดือน</h1>
            <p className="text-sm font-bold text-green-700 mt-1">โรงพยาบาลบางเลน</p>

            <ul className="hidden md:block mt-8 space-y-4">
              {[
                { icon: 'receipt_long',   text: 'ดูสลิปเงินเดือนย้อนหลังรายเดือน' },
                { icon: 'payments',       text: 'รายรับ รายการหัก และยอดรับสุทธิ' },
                { icon: 'verified_user',  text: 'ยืนยันตัวตนด้วย OTP ทุกครั้ง' },
              ].map(item => (
                <li key={item.icon} className="flex items-center gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-xl bg-yellow-200 flex items-center justify-center">
                    <span className="material-symbols-outlined text-yellow-800 text-xl"
                      style={{ fontVariationSettings: "'wght' 600" }}>{item.icon}</span>
                  </span>
                  <span className="text-sm font-bold text-green-900">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* แผงขวา — ฟอร์ม */}
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="text-xl font-bold text-gray-800">เข้าสู่ระบบ</h2>
            <p className="text-xs font-bold text-gray-500 mt-1 mb-6">กรอกเลขบัตรประชาชนเพื่อรับรหัส OTP</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-600 ml-1">เลขบัตรประชาชน 13 หลัก</label>
                <InputText
                  type="text"
                  inputMode="numeric"
                  value={cid}
                  onChange={e => setCid(e.target.value.replace(/\D/g, '').slice(0, 13))}
                  placeholder="เลขบัตรประชาชน"
                  maxWidth="full"
                  maxLength={13}
                  icon="badge"
                />
              </div>

              <Button
                type="submit"
                variant="theme"
                size="md"
                fullWidth
                loading={loading}
                disabled={loading || cid.length !== 13}
                icon="login"
              >
                รับรหัส OTP
              </Button>
            </form>

            <p className="mt-6 pt-5 border-t border-gray-100 text-center text-xs text-gray-500 font-bold">
              ยังไม่มีบัญชี?{' '}
              <button
                type="button"
                onClick={() => setShowRegisterModal(true)}
                className="text-green-700 hover:text-green-800 underline underline-offset-2 cursor-pointer transition-colors"
              >
                สมัครใช้งาน
              </button>
            </p>
          </div>
        </div>

        <OtpModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          cid={verifiedCid}
          onVerify={handleOtpVerify}
          loading={verifyLoading}
        />
        <RegisterModal
          isOpen={showRegisterModal}
          onClose={() => setShowRegisterModal(false)}
        />

        {showLoginSuccess && (
          <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-50 flex items-center justify-center animate-dm-fade-in">
            <Loading message="กำลังเข้าสู่ระบบ" delay={800} fullScreen={false} />
          </div>
        )}
      </div>
    </>
  );
}
