import Image from 'next/image';
import { TaxCertificate } from '@/app/taxView/utils/types';

const SIGNER_NAME     = process.env.NEXT_PUBLIC_SIGNER_NAME || '';
const SIGNER_POSITION = process.env.NEXT_PUBLIC_SIGNER_POSITION || '';

const Check = ({ on = false, label }: { on?: boolean; label: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className="inline-flex w-3.5 h-3.5 border border-black items-center justify-center text-[10px] leading-none font-bold">
      {on && '✕'}
    </span>
    {label}
  </span>
);

const Hint = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] pl-10">{children}</p>
);

const Line = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <span className={`border-b border-dotted border-black px-2 ${className}`}>{children}</span>
);

const ADDRESS_HINT = '(ให้ระบุ ชื่อ อาคาร/หมู่บ้าน ห้องเลขที่ ชั้นที่ เลขที่ ตรอก/ซอย หมู่ที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด)';
const NAME_HINT    = '(ให้ระบุว่าเป็น บุคคล นิติบุคคล บริษัท สมาคม หรือคณะบุคคล)';

// ผู้มีหน้าที่หักภาษี / ผู้ถูกหักภาษี
const Party = ({ title, name, cid, address, children }: {
  title: string; name: string; cid: string; address: string; children?: React.ReactNode;
}) => (
  <div className="border border-black p-3 space-y-1">
    <div className="grid grid-cols-2 gap-4">
      <p>{title} :-</p>
      <p>เลขประจำตัวประชาชน <span className="ml-3">{cid}</span></p>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="flex gap-2">ชื่อ <Line className="flex-1">{name}</Line></p>
        <Hint>{NAME_HINT}</Hint>
      </div>
      <div>
        <p>เลขประจำตัวผู้เสียภาษีอากร</p>
        <Hint>(กรอกเฉพาะกรณีเป็นผู้ไม่มีเลขบัตรประจำตัวประชาชน)</Hint>
      </div>
    </div>
    <p className="flex gap-2 pt-1">ที่อยู่ <Line className="flex-1">{address}</Line></p>
    <Hint>{ADDRESS_HINT}</Hint>
    {children}
  </div>
);

const cell = 'border-r border-black p-2';

// หนังสือรับรองการหักภาษี ณ ที่จ่าย (50 ทวิ) — ใช้ทั้งแสดงบนจอและพิมพ์ (.print-area)
export default function TaxForm({ data }: { data: TaxCertificate }) {
  const { payer, payee } = data;
  const a = payee.address;
  const payeeAddress = [
    a.house_no, `ม.${a.moo}`, a.village, a.road && `ถ.${a.road}`,
    a.tambon, a.amphoe, a.province, a.zipcode,
  ].filter(Boolean).join(' ');

  return (
    <div className="print-area bg-white text-black text-[13px] leading-relaxed min-w-[640px]">
      <p className="text-[11px] font-semibold">ฉบับที่ 1 (สำหรับผู้ถูกหักภาษี ณ ที่จ่าย ใช้แนบพร้อมกับแบบแสดงรายการภาษี)</p>
      <p className="text-[11px] font-semibold mb-2">ฉบับที่ 2 (สำหรับผู้ถูกหักภาษี ณ ที่จ่าย เก็บไว้เป็นหลักฐาน)</p>

      <div className="border border-black p-2 space-y-2">

        {/* หัวเรื่อง */}
        <div className="relative text-center py-1">
          <p className="font-bold text-[15px]">หนังสือรับรองการหักภาษี ณ ที่จ่าย</p>
          <p>ตามมาตรา 50 ทวิ แห่งประมวลรัษฎากร</p>
          <div className="absolute right-2 top-1 text-left">
            <p>เล่มที่ ..................</p>
            <p>เลขที่ <Line>{data.doc_no}</Line></p>
          </div>
        </div>

        <Party title="ผู้มีหน้าที่หักภาษี ณ ที่จ่าย" name={payer.name} cid={payer.tax_id} address={payer.address} />

        <Party
          title="ผู้ถูกหักภาษี ณ ที่จ่าย" cid={payee.cid} address={payeeAddress}
          name={`${payee.pname}${payee.fname} ${payee.lname}`}
        >
          <div className="flex gap-6 pt-2">
            <div className="shrink-0">
              <p>ลำดับที่ <span className="border border-black px-3 py-0.5 mx-1">{data.doc_no}</span> ในแบบ</p>
              <p className="text-[9px] leading-tight mt-1">
                (ให้สามารถอ้างอิงหรือสอบยันกันได้ระหว่างลำดับที่<br />ตามหนังสือรับรองฯ กับแบบยื่นรายการภาษีหักที่จ่าย)
              </p>
            </div>
            <div className="grid grid-cols-4 gap-x-4 gap-y-1 flex-1 content-start">
              <Check label="(1) ภ.ง.ด.1ก" />
              <Check label="(2) ภ.ง.ด.1ก พิเศษ" on />
              <Check label="(3) ภ.ง.ด.2" />
              <Check label="(4) ภ.ง.ด.3" />
              <Check label="(5) ภ.ง.ด.2ก" />
              <Check label="(6) ภ.ง.ด.3ก" />
              <Check label="(7) ภ.ง.ด.53" />
            </div>
          </div>
        </Party>

        {/* ตารางเงินได้ */}
        <div className="border border-black">
          <div className="grid grid-cols-[1fr_110px_130px_130px] text-center font-bold border-b border-black">
            <p className={cell}>ประเภทเงินได้พึงประเมินจ่าย</p>
            <p className={cell}>วัน เดือน<br />หรือปีภาษี ที่จ่าย</p>
            <p className={cell}>จำนวนเงินที่จ่าย</p>
            <p className="p-2">ภาษีที่หัก<br />และนำส่งไว้</p>
          </div>
          <div className="grid grid-cols-[1fr_110px_130px_130px] min-h-40 border-b border-black">
            <div className={cell}>
              <p>1. เงินเดือน ค่าจ้าง เบี้ยเลี้ยงโบนัส ฯลฯ ตามมาตรา 40(1)</p>
              <p>2. ค่าธรรมเนียม ค่านายหน้า ฯลฯ ตามมาตรา 40(2)</p>
            </div>
            <p className={`${cell} text-center`}>{data.year}</p>
            <p className={`${cell} text-right`}>{data.total_received}</p>
            <p className="p-2" />
          </div>
          <div className="grid grid-cols-[1fr_110px_130px_130px]">
            <p className={`${cell} col-span-2 text-right`}>รวมเงินที่จ่ายและภาษีที่หักนำส่ง</p>
            <p className={`${cell} text-right font-semibold`}>{data.total_received}</p>
            <p className="p-2" />
          </div>
        </div>

        <div className="border border-black p-2 flex items-center gap-3">
          <span className="shrink-0">รวมเงินภาษีที่หักนำส่ง (ตัวอักษร)</span>
          <span className="flex-1 bg-gray-200 px-3 py-0.5 font-semibold">{data.total_received_read}</span>
        </div>

        <div className="border border-black p-2 flex items-center gap-6">
          <span>เงินที่จ่ายเข้า</span>
          <Check label="กองทุนประกันสังคม" on />
          <span>{data.social_security} บาท</span>
          <span className="ml-auto"><Check label="กสจ." /></span>
          <span className="w-32 text-right pr-6">บาท</span>
        </div>

        <div className="border border-black p-2 flex items-center gap-6">
          <span>ผู้จ่ายเงิน</span>
          <Check label="(1) หัก ณ ที่จ่าย" on />
          <Check label="(2) ออกให้ตลอดไป" />
          <Check label="(3) ออกให้ครั้งเดียว" />
          <Check label="(4) อื่นๆ (ระบุ) ............." />
        </div>

        {/* คำเตือน + ลงชื่อ */}
        <div className="grid grid-cols-2 border border-black">
          <div className="border-r border-black p-3 text-center">
            <p>คำเตือน ผู้ที่มีหน้าที่ออกหนังสือรับรองการหักภาษี ณ ที่จ่าย</p>
            <p>ฝ่าฝืนไม่ปฏิบัติตามมาตรา 50 ทวิ แห่งประมวล</p>
            <p>รัษฎากร ต้องรับโทษทางอาญาตามมาตรา 35</p>
          </div>
          <div className="p-3 text-center">
            <p>ขอรับรองว่าข้อความและตัวเลขดังกล่าวข้างต้นถูกต้องตรงกับความจริงทุกประการ</p>
            <div className="flex items-end justify-center gap-2 mt-3">
              <span>ลงชื่อ</span>
              <span className="w-48 border-b border-dotted border-black flex justify-center">
                <Image src="/img/signature.png" alt="ลายเซ็น" width={760} height={328} loading="eager" className="w-20 h-auto" />
              </span>
              <span>ผู้จ่ายเงิน</span>
            </div>
            <p className="mt-2">({SIGNER_NAME})</p>
            <p>{SIGNER_POSITION}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
