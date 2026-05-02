import { useState, useRef, useEffect, useMemo, type MouseEvent, type TouchEvent, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, 
  PenTool, 
  Landmark, 
  FileText, 
  User, 
  Users, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Calendar,
  CreditCard,
  Calculator,
  Wallet,
  CheckCircle2,
  Building2,
  ShieldCheck,
  TrendingDown,
  Plus,
  Trash2
} from 'lucide-react';

// --- Tafqeet Logic ---
function tafqeet(n: number): string {
  if (n === 0) return 'صفر';
  const units = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const tens = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  const processGroup = (num: number): string => {
    let result = '';
    const h = Math.floor(num / 100);
    const t = Math.floor((num % 100) / 10);
    const u = num % 10;
    if (h > 0) result += hundreds[h] + ' ';
    if (t === 0) {
      if (u > 0) result += (h > 0 ? 'و' : '') + units[u];
    } else if (t === 1) {
      if (u === 0) result += (h > 0 ? 'و' : '') + 'عشرة';
      else if (u === 1) result += (h > 0 ? 'و' : '') + 'أحد عشر';
      else if (u === 2) result += (h > 0 ? 'و' : '') + 'اثنا عشر';
      else result += (h > 0 ? 'و' : '') + units[u] + ' عشر';
    } else {
      if (u > 0) result += (h > 0 ? 'و' : '') + units[u] + ' و' + tens[t];
      else result += (h > 0 ? 'و' : '') + tens[t];
    }
    return result.trim();
  };
  let output = '';
  const billion = Math.floor(n / 1000000000);
  const million = Math.floor((n % 1000000000) / 1000000);
  const thousand = Math.floor((n % 1000000) / 1000);
  const remainder = n % 1000;
  if (billion > 0) output += processGroup(billion) + ' مليار ';
  if (million > 0) output += (output ? 'و' : '') + processGroup(million) + ' مليون ';
  if (thousand > 0) {
    if (thousand === 1) output += (output ? 'و' : '') + 'ألف ';
    else if (thousand === 2) output += (output ? 'و' : '') + 'ألفان ';
    else if (thousand >= 3 && thousand <= 10) output += (output ? 'و' : '') + processGroup(thousand) + ' آلاف ';
    else output += (output ? 'و' : '') + processGroup(thousand) + ' ألف ';
  }
  if (remainder > 0) output += (output ? 'و' : '') + processGroup(remainder);
  return output.trim() + ' ريال سعودي لا غير';
}

// --- SignaturePad Component ---
const SignaturePad = ({ onSave, value }: { onSave: (data: string) => void, value: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);
  
  const startDrawing = (e: MouseEvent | TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };
  
  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) onSave(canvas.toDataURL());
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };
  
  const draw = (e: MouseEvent | TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = (e as MouseEvent).clientX;
      clientY = (e as MouseEvent).clientY;
    }
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.moveTo(x, y);
  };
  
  const clear = (e: MouseEvent) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    onSave('');
  };
  
  return (
    <div className="relative w-full h-full cursor-crosshair">
      <canvas
        ref={canvasRef}
        className="w-full h-full touch-none"
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseMove={draw}
        onTouchStart={startDrawing}
        onTouchEnd={stopDrawing}
        onTouchMove={draw}
      />
      {value && (
        <button
          onClick={clear}
          className="absolute -top-6 left-0 text-[10px] bg-red-50 text-red-600 px-1 rounded no-print"
        >
          مسح
        </button>
      )}
    </div>
  );
};

// --- Main App ---
export default function App() {
  // Helper to generate formatted date: Gregorian - Day - Hijri (English numerals)
  const getCombinedDate = () => {
    const today = new Date();
    
    // Day Name in Arabic
    const dayName = today.toLocaleDateString('ar-SA', { weekday: 'long' });
    
    // Gregorian: YYYY/MM/DD in English numerals
    const gregFormatted = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
    
    // Hijri: YYYY/MM/DD in English numerals
    const hjParts = new Intl.DateTimeFormat('en-u-ca-islamic-uma-nu-latn', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).formatToParts(today);
    const hjDay = hjParts.find(p => p.type === 'day')?.value;
    const hjMonth = hjParts.find(p => p.type === 'month')?.value;
    const hjYear = hjParts.find(p => p.type === 'year')?.value;
    const hijriFormatted = `${hjYear}/${hjMonth}/${hjDay}`;

    // Time: HH:MM AM/PM in Arabic format but English digits
    const timeFormatted = today.toLocaleTimeString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      numberingSystem: 'latn'
    });

    return `${dayName} ، ${gregFormatted} م ، الموافق ${hijriFormatted} هـ ، ${timeFormatted}`;
  };

  const generateRFNumber = () => `RF${Math.floor(100000 + Math.random() * 900000)}`;

  const [formData, setFormData] = useState({
    docNumber: generateRFNumber(),
    fileNumber: Math.floor(100000 + Math.random() * 900000).toString(),
    issueDate: getCombinedDate(),
    issueCity: 'جدة - المملكة العربية السعودية',
    paymentCity: 'جدة - المملكة العربية السعودية',
    amount: '',
    amountWords: '',
    maturityDate: 'لدى الإطلاع',
    debtorName: '',
    debtorId: '',
    debtorPhone: '',
    debtorEmail: '',
    contractNumber: '',
    creditorName: 'شركة ريفانس المالية',
    creditorId: '7035541629',
    creditorRep: 'علاء الدين العتيبي',
    // New Contract Fields
    clientFileNumber: '',
    bankName: '',
    account1Number: '',
    account1Amount: '',
    account2Number: '',
    account2Amount: '',
    account3Number: '',
    account3Amount: '',
    totalDebt: '',
    products: [
      { type: 'التمويل العقاري', accountNumber: '', amount: '' }
    ],
    additionalDiscount: '0',
    feesInvoice: '0',
    amountDue: '0',
    providedService: 'تقديم طلب سداد ومعالجة المتعثرات وتوحيد الإلتزامات المالية',
    payments: [
      { name: 'الدفعة الأولى', amount: '', dueDate: '', paymentDate: '' },
      { name: 'الدفعة الثانية', amount: '', dueDate: '', paymentDate: '' }
    ],
  });

  const serviceOptions = [
    'تقديم طلب إعفاء من المنتجات التمويلية بسبب العجز الطبي',
    'تقديم طلب اعادة جدولة المنتجات التمويلية',
    'تقديم طلب اتاحة النسبة النظامية',
    'تقديم طلب سداد ومعالجة المتعثرات وتوحيد الإلتزامات المالية'
  ];
  
  const ksaBanks = [
    'البنك المركزي السعودي',
    'البنك الأهلي السعودي',
    'مصرف الراجحي',
    'بنك الرياض',
    'البنك السعودي الأول (SAB)',
    'البنك السعودي للاستثمار',
    'بنك البلاد',
    'بنك الإنماء',
    'البنك العربي الوطني',
    'البنك السعودي الفرنسي',
    'بنك الخليج الدولي - السعودية',
    'بنك ميم',
    'شركة المدفوعات الرقمية السعودية (STC Bank)'
  ];
  
  const [signature, setSignature] = useState('');
  const [showPrintConfirm, setShowPrintConfirm] = useState(false);

  // Auto-generate amount in words when numerical amount changes
  useEffect(() => {
    const num = Number(formData.amount);
    if (formData.amount && !isNaN(num)) {
      setFormData(prev => ({ ...prev, amountWords: tafqeet(num) }));
    } else if (formData.amount === '') {
      setFormData(prev => ({ ...prev, amountWords: '' }));
    }
  }, [formData.amount]);

  // Handle products changes
  const handleProductChange = (index: number, field: string, value: string) => {
    const newProducts = [...formData.products];
    newProducts[index] = { ...newProducts[index], [field]: value };
    setFormData(prev => ({ ...prev, products: newProducts }));
  };

  const addProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, { type: 'التمويل الشخصي', accountNumber: '', amount: '' }]
    }));
  };

  const removeProduct = (index: number) => {
    if (formData.products.length <= 1) return;
    const newProducts = formData.products.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, products: newProducts }));
  };

  const handlePaymentChange = (index: number, field: string, value: string) => {
    const newPayments = [...formData.payments];
    newPayments[index] = { ...newPayments[index], [field]: value };
    setFormData(prev => ({ ...prev, payments: newPayments }));
  };

  // Auto-calculate total debt and invoice fees
  useEffect(() => {
    const sum = formData.products.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const fees = sum * 0.04;
    const discount = Number(formData.additionalDiscount) || 0;
    const due = fees - discount;
    
    setFormData(prev => ({ 
      ...prev, 
      totalDebt: sum.toFixed(2),
      amount: (sum * 0.04).toFixed(2), // for the bond page
      feesInvoice: fees.toFixed(2),
      amountDue: due.toFixed(2)
    }));
  }, [formData.products, formData.additionalDiscount]);

  // Auto-sync contract number with bond number
  useEffect(() => {
    setFormData(prev => ({ ...prev, contractNumber: formData.docNumber }));
  }, [formData.docNumber]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const confirmPrint = () => {
    setShowPrintConfirm(false);
    setTimeout(() => { window.print(); }, 100);
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] pb-20 dir-rtl text-right print:bg-white" dir="rtl">
      {/* Navbar */}
      <nav className="bg-rifanis-primary text-white py-3 px-4 sm:px-6 sticky top-0 z-30 flex justify-between items-center no-print shadow-md gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="bg-white p-1 rounded-md overflow-hidden w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center shrink-0">
            <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
          </div>
          <span className="font-bold text-sm sm:text-lg whitespace-nowrap">مولد السندات</span>
        </div>
        <button
          onClick={() => setShowPrintConfirm(true)}
          className="bg-rifanis-accent hover:bg-yellow-600 text-rifanis-primary font-bold px-4 sm:px-8 py-2 rounded-lg transition-all flex items-center gap-2 shadow-lg scale-100 hover:scale-105 active:scale-95 text-xs sm:text-base"
        >
          <Printer size={16} className="sm:w-[18px] sm:h-[18px]" />
          <span>طباعة</span>
        </button>
      </nav>

      <div className="mx-auto mt-4 sm:mt-8 flex flex-col items-center w-full px-2">
        {/* Document Header (outside paper for interaction) */}
        <div className="w-full max-w-[210mm] flex flex-col sm:flex-row justify-center items-center px-4 mb-6 no-print gap-4">
          <button
            onClick={() => setShowPrintConfirm(true)}
            className="flex items-center justify-center gap-2 bg-[#22042C] text-white px-8 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-[#22042C]/90 transition-all active:scale-95 w-full sm:w-auto"
          >
            <Printer size={18} />
            <span>طباعة المستندات (A4)</span>
          </button>
          <button
            onClick={() => setShowPrintConfirm(true)}
            className="flex items-center justify-center gap-2 bg-[#C7A969] text-[#22042C] px-8 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-[#C7A969]/90 transition-all active:scale-95 w-full sm:w-auto"
          >
            <FileText size={18} />
            <span>تحميل الفاتورة PDF</span>
          </button>
        </div>

        {/* --- PAGE 0: CLIENT PROFILE --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mb-10 relative overflow-hidden bg-white"
          dir="rtl"
        >
          {/* Header Decorations */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#22042C]/5 rounded-bl-full -mr-32 -mt-32" />
          
          <div className="flex justify-between items-center mb-12 relative z-10">
            <div className="w-48">
              <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
            </div>
            <div className="text-left">
              <div className="text-[#22042C] font-black text-xl mb-1">ملف العميل</div>
              <div className="text-[#C7A969] font-bold text-xs">RIFANIS FINANCIAL SERVICES</div>
            </div>
          </div>

          {/* Unique File Number */}
          <div className="flex flex-col items-center justify-center mb-12 relative">
            <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#D8D3DD] to-transparent" />
            <div className="relative bg-white px-10 py-5 border-2 border-[#C7A969] rounded-[2.5rem] shadow-xl">
              <div className="text-[10px] font-black text-[#22042C]/40 text-center mb-1 uppercase tracking-tighter">رقم ملف العميل</div>
              <div className="text-5xl font-black text-[#22042C] tracking-widest">{formData.fileNumber}</div>
            </div>
          </div>

          {/* Basic Info Section */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6 bg-gradient-to-l from-[#22042C] to-transparent p-3 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-[#C7A969] flex items-center justify-center shadow-lg">
                <User className="text-[#22042C]" size={22} />
              </div>
              <h2 className="text-lg font-black text-white">البيانات الأساسية</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mr-2">
                  <div className="w-1 h-1 rounded-full bg-[#C7A969]" />
                  <label className="text-[11px] font-black text-gray-400">اسم العميل</label>
                </div>
                <input 
                  name="debtorName" 
                  value={formData.debtorName} 
                  onChange={handleChange}
                  className="w-full bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 font-bold text-[#22042C] focus:border-[#C7A969] focus:bg-[#C7A969]/5 transition-all outline-none"
                  placeholder="الاسم الكامل كما في الهوية"
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 mr-2">
                  <div className="w-1 h-1 rounded-full bg-[#C7A969]" />
                  <label className="text-[11px] font-black text-gray-400">رقم الهوية الوطنية</label>
                </div>
                <input 
                  type="text"
                  inputMode="numeric"
                  name="debtorId" 
                  value={formData.debtorId} 
                  onChange={handleChange}
                  className="w-full bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 font-black text-[#22042C] focus:border-[#C7A969] focus:bg-[#C7A969]/5 transition-all outline-none"
                  placeholder="10XXXXXXXX"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 mr-2">
                  <div className="w-1 h-1 rounded-full bg-[#C7A969]" />
                  <label className="text-[11px] font-black text-gray-400">رقم ملف العميل</label>
                </div>
                <input 
                  type="text"
                  name="docNumber" 
                  value={formData.docNumber} 
                  onChange={handleChange}
                  className="w-full bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 font-black text-rifanis-primary focus:border-[#C7A969] focus:bg-[#C7A969]/5 transition-all outline-none"
                  placeholder="RF000000"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 mr-2">
                  <div className="w-1 h-1 rounded-full bg-[#C7A969]" />
                  <label className="text-[11px] font-black text-gray-400">رقم الجوال</label>
                </div>
                <div className="flex items-center gap-2 group">
                  <div className="bg-white border-2 border-[#D8D3DD] rounded-2xl px-3 py-2.5 flex items-center gap-2 shrink-0 shadow-sm group-focus-within:border-[#C7A969] transition-colors">
                    <img src="https://www.raed.net/img?id=1542220" className="w-5 h-auto" alt="SA Flag" />
                    <span className="text-sm font-black text-[#22042C]" dir="ltr">+966</span>
                  </div>
                  <input 
                    type="text"
                    inputMode="numeric"
                    name="debtorPhone" 
                    value={formData.debtorPhone} 
                    onChange={handleChange}
                    maxLength={9}
                    className="flex-1 bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 font-black text-[#22042C] focus:border-[#C7A969] focus:bg-[#C7A969]/5 transition-all outline-none"
                    placeholder="5XXXXXXXX"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 mr-2">
                  <div className="w-1 h-1 rounded-full bg-[#C7A969]" />
                  <label className="text-[11px] font-black text-gray-400">البريد الإلكتروني</label>
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C7A969]/40" size={18} />
                  <input 
                    type="email"
                    name="debtorEmail" 
                    value={formData.debtorEmail} 
                    onChange={handleChange}
                    className="w-full bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 pl-12 font-bold text-[#22042C] text-left focus:border-[#C7A969] focus:bg-[#C7A969]/5 transition-all outline-none"
                    placeholder="example@rifans.com"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* financial Sections */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6 bg-gradient-to-l from-[#C7A969] to-transparent p-3 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-[#22042C] flex items-center justify-center shadow-lg">
                <Calculator className="text-[#C7A969]" size={22} />
              </div>
              <h2 className="text-lg font-black text-[#22042C]">البيانات المالية والإئتمانية</h2>
            </div>

            <div className="px-6 space-y-8">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-gray-400 mr-2">الجهة المالية (البنك)</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C7A969]" size={18} />
                  <select 
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleChange}
                    className="w-full bg-[#f8f9fa] border-b-2 border-[#D8D3DD] rounded-t-xl px-4 py-3 font-bold text-[#22042C] focus:border-[#C7A969] outline-none appearance-none cursor-pointer"
                  >
                    <option value="">اختر المؤسسة المالية...</option>
                    {ksaBanks.map(bank => (
                      <option key={bank} value={bank}>{bank}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2 border-gray-100">
                  <h3 className="text-xs font-black text-[#22042C] flex items-center gap-2">
                    <TrendingDown size={14} className="text-[#C7A969]" />
                    المنتجات التمويلية
                  </h3>
                  <button 
                    onClick={addProduct}
                    className="flex items-center gap-1.5 bg-[#C7A969]/10 text-[#C7A969] px-3 py-1.5 rounded-lg text-[10px] font-black hover:bg-[#C7A969] hover:text-white transition-all shadow-sm active:scale-95"
                  >
                    <Plus size={14} /> إضافة منتج
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.products.map((product, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-white border border-[#D8D3DD] rounded-2xl relative shadow-sm hover:shadow-md transition-shadow group">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400">نوع المنتج</label>
                        <select 
                          value={product.type}
                          onChange={(e) => handleProductChange(index, 'type', e.target.value)}
                          className="w-full bg-[#f8f9fa] border border-[#D8D3DD] rounded-xl px-3 py-2 text-xs font-black text-[#22042C] outline-none focus:ring-2 focus:ring-[#C7A969]"
                        >
                          <option>التمويل العقاري</option>
                          <option>التمويل الشخصي</option>
                          <option>التمويل التأجيري (السيارات)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400">رقم حساب المنتج</label>
                        <input 
                          value={product.accountNumber}
                          onChange={(e) => handleProductChange(index, 'accountNumber', e.target.value)}
                          className="w-full bg-[#f8f9fa] border border-[#D8D3DD] rounded-xl px-3 py-2 text-xs font-bold font-mono text-[#22042C]"
                          placeholder="00000000000"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400">المبلغ المتبقي</label>
                        <div className="relative">
                          <input 
                            inputMode="decimal"
                            value={product.amount}
                            onChange={(e) => handleProductChange(index, 'amount', e.target.value)}
                            className="w-full bg-[#f8f9fa] border border-[#D8D3DD] rounded-xl px-3 py-2 pl-10 text-xs font-black text-left text-rifanis-primary"
                            placeholder="0.00"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-gray-400">SAR</span>
                        </div>
                      </div>
                      
                      {formData.products.length > 1 && (
                        <button 
                          onClick={() => removeProduct(index)}
                          className="absolute -left-3 -top-3 w-7 h-7 bg-white border border-red-200 text-red-500 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-8 bg-white/5 border border-white/10 p-6 rounded-[2rem] relative overflow-hidden group">
                  <div className="flex items-center gap-4 relative z-10 text-right">
                    <div className="w-14 h-14 rounded-2xl bg-[#C7A969] flex items-center justify-center shadow-lg">
                      <FileText size={28} className="text-[#22042C]" />
                    </div>
                    <div className="flex-1">
                      <div className="text-[11px] text-[#C7A969] font-black uppercase tracking-wider mb-1">الخدمة المطلوبة</div>
                      <select
                        name="providedService"
                        value={formData.providedService}
                        onChange={handleChange}
                        className="w-full bg-transparent border-none text-white font-black text-lg outline-none cursor-pointer appearance-none text-right"
                      >
                        {serviceOptions.map((option, idx) => (
                          <option key={idx} value={option} className="text-gray-900">{option}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-[#22042C] text-white p-6 rounded-[2rem] flex justify-between items-center shadow-2xl relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-[#C7A969] flex items-center justify-center shadow-lg rotate-3">
                      <Wallet size={28} className="text-[#22042C]" />
                    </div>
                    <div>
                      <div className="text-[11px] text-[#C7A969] font-black uppercase tracking-wider mb-1">إجمالي المديونية</div>
                      <div className="text-3xl font-black text-white">
                        {Number(formData.totalDebt).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-sm">ر.س</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
                    <CheckCircle2 className="text-[#C7A969]" size={36} />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Branding */}
            <div className="mt-auto py-8 text-center relative">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D8D3DD] to-transparent" />
              <img src="https://www.raed.net/img?id=1540400" className="w-24 mx-auto opacity-10 mb-4" alt="bg" />
              <div className="text-[10px] font-black text-gray-400">ريفانس المالية - لإدارة الالتزامات المتعثرة</div>
              <div className="text-[8px] font-bold text-gray-300 mt-1">RIFANIS FINANCIAL SERVICES © 2026</div>
            </div>
          </div>
        </motion.div>

        {/* --- PAGE 2: CONTRACT START --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mt-10 relative overflow-hidden"
        >
          {/* LOGO & TITLE */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex flex-col items-start pt-2 text-right">
              <h1 className="text-lg font-black text-rifanis-primary mb-1">عقد تفويض ومتابعة {formData.providedService}</h1>
              <div className="text-gray-500 font-bold text-xs">شركة ريفانس المالية</div>
              <div className="text-gray-400 font-bold text-[10px] mt-1">تاريخ العقد : {formData.issueDate.split('،')[1]}</div>
              <div className="text-gray-400 font-bold text-[10px] flex items-center gap-1">
                <span>رقم ملف العميل :</span>
                <span className="font-bold text-[10px] text-rifanis-primary">{formData.docNumber || '---'}</span>
              </div>
            </div>
            <div className="w-48">
              <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
            </div>
          </div>



          {/* PREAMBLE */}
          <div className="mb-6 text-right bg-gray-50 p-4 rounded-lg border border-gray-100" dir="rtl">
            <h3 className="font-black text-xs text-rifanis-primary mb-2 underline decoration-2 underline-offset-4">التمهيد:</h3>
            <p className="text-[12px] text-justify leading-relaxed text-gray-800 font-bold">
              حيث إن الطرف الثاني قد تقدم وأفاد بأن لديه عجزاً طبياً مثبتاً بموجب تقارير رسمية صادرة من الجهات الطبية المختصة؛ وحيث إن الطرف الأول يُعد من الجهات المتخصصة ذات الخبرة والكفاءة المهنية العالية في مجال المنازعات المصرفية والتمويلية، ويضم نخبة من اللجان القانونية المؤهلة القادرة على دراسة الطلبات، وتدقيق المستندات والتقارير الطبية، ومتابعة الإجراءات بشكل رسمي ونظامي مع البنوك والمصارف والجهات التمويلية والهيئات الطبية وكافة الجهات التنظيمية ذات العلاقة؛ وحيث إن الطرف الثاني قد أبدى رغبته الصريحة في التقدم بطلب إعفاء من جميع التزاماته التمويلية القائمة لدى البنوك والمصارف؛ وحيث إن الطرف الأول قد أثبت جدارته المهنية من خلال ما يملكه من لجان متخصصة وخبرات عملية في إدارة طلبات العملاء المقدمة إلى الجهات التمويلية، وما حققه من نتائج إيجابية تسهم في حفظ حقوق العملاء وتحقيق مصالحهم؛ وحيث إن هذا التمهيد يُعد جزءاً لا يتجزأ من هذا العقد ومكملاً ومفسراً لبنوده؛ فقد اتفق الطرفان، وهما بكامل الأهلية المعتبرة شرعاً ونظاماً، على إبرام هذا العقد وفقاً لما يلي:
            </p>
          </div>

          {/* PARTIES SECTION */}
          <div className="space-y-4 mb-6 text-sm text-right" dir="rtl">
            <h2 className="font-black text-rifanis-primary text-sm border-b-2 border-rifanis-primary/10 pb-1 mb-2">بيانات الأطراف:</h2>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h3 className="font-black text-rifanis-primary mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rifanis-primary" />
                <span>الطرف الأول</span>
              </h3>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
                <div className="flex gap-1.5">
                  <span className="font-bold text-gray-700 whitespace-nowrap">الاسم:</span>
                  <span className="text-gray-900">شركة ريفانس المالية</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="font-bold text-gray-700 whitespace-nowrap">الرقم الوطني الموحد:</span>
                  <span className="text-gray-900">7038821125</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="font-bold text-gray-700 whitespace-nowrap">ويمثلها بصفة المدير العام:</span>
                  <span className="text-gray-900">AZZAH ALOBIDI</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h3 className="font-black text-rifanis-primary mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rifanis-primary" />
                <span>الطرف الثاني</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex gap-2">
                  <span className="font-bold text-gray-700 shrink-0 text-xs">اسم العميل:</span>
                  <span className="text-gray-900 text-xs font-bold">{formData.debtorName || '---'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-gray-700 shrink-0 text-xs">رقم الهوية:</span>
                  <span className="text-gray-900 text-xs font-bold">{formData.debtorId || '---'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-gray-700 shrink-0 text-xs">رقم الجوال:</span>
                  <span className="text-gray-900 text-xs font-bold">{formData.debtorPhone || '---'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ARTICLES START */}
          <div className="space-y-2 text-right" dir="rtl">
            <h2 className="font-black text-center text-base text-rifanis-primary py-2 border-y-2 border-rifanis-primary/10">بنود العقد</h2>
            
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 1 ) : حجية التعامل الإلكتروني</h4>
              <p className="text-[12px] text-justify text-gray-700 leading-relaxed font-bold">
                يقر الطرفان بموافقتهما على إبرام هذا العقد واستخدام الوسائل الإلكترونية ( البريد الإلكتروني، الرسائل النصية OTP ) لتوثيقه، وتعد هذه الوسائل حجة ملزمة وقائمة بذاتها وفقاً لنظام التعاملات الإلكترونية السعودي، ولها ذات الحجية القانونية للتوقيع اليدوي أمام كافة الجهات الرسمية والقضائية.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 2 ) : موضوع العقد والتفويض</h4>
              <p className="text-[12px] text-justify text-gray-700 mb-2 leading-relaxed font-bold">
                يفوض الطرف الثاني بموجب هذا العقد تفويضاً صريحاً ومباشراً وقابلاً للتنفيذ للطرف الأول في استلام وتقديم ومتابعة طلب الإعفاء المقدم من الطرف الثاني لدى البنك الأهلي السعودي ( SNB )، وذلك فيما يتعلق بمنتجات التمويل الموضحة أدناه :
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-700 text-xs text-nowrap">اسم الجهة التمويلية:</span>
                  <span className="text-xs font-bold text-rifanis-primary">{formData.bankName || '---'}</span>
                </div>
                
                {/* DYNAMIC PRODUCTS TABLE */}
                <div className="overflow-hidden rounded-lg border border-rifanis-primary/20">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="bg-rifanis-primary text-white text-[10px] font-bold">
                        <th className="py-2 px-3 border-l border-white/10 w-1/3">نوع المنتج</th>
                        <th className="py-2 px-3 border-l border-white/10 w-1/3">رقم حساب المنتج</th>
                        <th className="py-2 px-3">المبلغ المتبقي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.products.map((product, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-rifanis-primary/5'}>
                          <td className="py-2 px-3 border-l border-gray-100 text-[10px] font-bold">
                            {product.type}
                          </td>
                          <td className="py-2 px-3 border-l border-gray-100 text-[10px] font-mono text-center">
                            {product.accountNumber || '---'}
                          </td>
                          <td className="py-2 px-3 text-[10px] font-bold text-center">
                            {Number(product.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-rifanis-primary/10 border-t border-rifanis-primary/20">
                        <td colSpan={2} className="py-2 px-3 text-left font-black text-xs text-rifanis-primary">إجمالي المبلغ</td>
                        <td className="py-2 px-3 text-center font-black text-xs text-rifanis-primary">
                          {Number(formData.totalDebt).toLocaleString('en-US', { minimumFractionDigits: 2 })} ريال
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM contacts */}
          <div className="absolute bottom-0 inset-x-0 bg-rifanis-primary text-white py-2 px-4 sm:px-10 flex flex-wrap justify-center sm:justify-between gap-2 text-[8px] sm:text-[9px] font-bold no-print">
             <div className="flex items-center gap-1 sm:gap-2"><MapPin size={10} /> Jeddah, Saudi Arabia</div>
             <div className="flex items-center gap-1 sm:gap-2"><Phone size={10} /> <span dir="ltr">800 2440 432</span></div>
             <div className="flex items-center gap-1 sm:gap-2 bg-white/20 px-3 py-0.5 rounded-full">عقد تفويض - صفحة 2</div>
             <div className="flex items-center gap-1 sm:gap-2"><Mail size={10} /> info@rifans.net</div>
             <div className="flex items-center gap-1 sm:gap-2"><Globe size={10} /> www.rifanss.com</div>
          </div>
        </motion.div>

        {/* --- PAGE 3: CONTRACT CONTINUED --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mt-10 relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-10 border-b pb-4">
            <div className="text-right">
              <h1 className="text-lg font-black text-rifanis-primary mb-1">عقد تفويض ومتابعة {formData.providedService}</h1>
              <div className="text-gray-500 font-bold text-xs">شركة ريفانس المالية</div>
              <div className="text-gray-400 font-bold text-[10px] mt-1">تاريخ العقد : {formData.issueDate.split('،')[1]}</div>
              <div className="text-gray-400 font-bold text-[10px] flex items-center gap-1">
                <span>رقم ملف العميل :</span>
                <span className="font-bold text-[10px] text-rifanis-primary">{formData.docNumber || '---'}</span>
              </div>
            </div>
            <div className="w-48">
              <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
            </div>
          </div>

          <div className="space-y-2 text-right" dir="rtl">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 3 ) : نطاق التفويض</h4>
              <p className="text-[12px] text-gray-700 leading-relaxed font-bold">يشمل التفويض الممنوح للطرف الأول الصلاحيات التالية :</p>
              <ul className="list-disc list-inside text-[12px] text-gray-700 space-y-1.5 mt-2 pr-4 font-bold">
                <li>الاطلاع على التقارير الطبية والمستندات الرسمية</li>
                <li>التواصل مع البنوك والجهات التمويلية</li>
                <li>رفع الطلبات ومتابعتها، وإعداد المذكرات القانونية والحضور النظامي عند الحاجة.</li>
              </ul>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 4 ) : التزامات الطرف الأول</h4>
              <p className="text-[12px] text-justify text-gray-700 leading-relaxed font-bold">
                يلتزم الطرف الأول بالمحافظة على سرية بيانات الطرف الثاني، وبذل أقصى درجات العناية المهنية ، ورفع الطلبات بصيغة رسمية تعزز فرص القبول ، وإبلاغ الطرف الثاني بالمستجدات دورياً.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 5 ) : التزامات الطرف الثاني</h4>
              <p className="text-[12px] text-justify text-gray-700 leading-relaxed font-bold">
                يلتزم الطرف الثاني بتقديم كافة المستندات والبيانات الصحيحة ، التعاون مع الطرف الأول لاستكمال النواقص ، والالتزام بسداد الأتعاب المستحقة وفقاً لأحكام العقد.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary text-right" dir="rtl">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 6 ) : المستحقات المالية والأتعاب</h4>
              <p className="text-[12px] text-justify text-gray-800 leading-relaxed font-bold">
                لا تستحق أتعاب الطرف الأول إلا بعد صدور قبول طلب الإعفاء وإصدار خطاب المخالصة المالية ، وفي حال قبول طلب الإعفاء ، يستحق الطرف الأول أتعاباً مقطوعة قدرها (4%) من إجمالي المبالغ المعفاة فعلياً.
              </p>
              <div className="mt-2 text-red-600 font-bold text-[12px] border-r-4 border-red-500 pr-3">
                "وفي حال عدم قبول الطلب، لا يحق للطرف الأول المطالبة بأي أتعاب"
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 7 ) : مدة العقد</h4>
              <p className="text-[12px] text-justify text-gray-700 leading-relaxed font-bold">
                يبدأ العمل بهذا العقد من تاريخ توقيعه ، ويستمر سارياً حتى قبول طلب الإعفاء ، ما لم يتم إنهاؤه باتفاق مكتوب بين الطرفين أو وفقاً للأنظمة.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 8 ) : سند لأمر وإقرار دين واجب النفاذ</h4>
              <p className="text-[12px] text-justify text-gray-800 leading-relaxed font-bold mb-3">
                اتفق الطرفان على أن يُعد هذا العقد بمثابة سندٍ لأمرٍ واجب النفاذ وفقًا لأحكام نظام الأوراق التجارية ونظام التنفيذ السعودي ،ويقر الطرف الثاني إقرارًا صريحًا ونهائيًا بالتزامه بسداد أتعاب الطرف الأول بنسبة (4%) من إجمالي مبالغ المنتجات التمويلية التي يتم إعفاؤه منها، وذلك فور قبول طلب الإعفاء واستلام خطاب المخالصة المالية.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px]">
                <div className="flex gap-2">
                  <span className="font-black text-gray-600">رقم السند :</span>
                  <span className="text-rifanis-primary font-black">{formData.docNumber || '---'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-black text-gray-600">قيمة السند:</span>
                  <span className="text-rifanis-primary font-black">4% من المبالغ المعفاة</span>
                </div>
                <div className="flex gap-2 sm:col-span-2">
                  <span className="font-black text-gray-600">تاريخ الاستحقاق:</span>
                  <span className="text-gray-800 font-bold">فور قبول طلب الإعفاء واستلام خطاب المخالصة</span>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 inset-x-0 bg-rifanis-primary text-white py-2 px-4 sm:px-10 flex flex-wrap justify-center sm:justify-between gap-2 text-[8px] sm:text-[9px] font-bold no-print">
             <div className="flex items-center gap-1 sm:gap-2"><MapPin size={10} /> Jeddah, Saudi Arabia</div>
             <div className="flex items-center gap-1 sm:gap-2"><Phone size={10} /> <span dir="ltr">800 2440 432</span></div>
             <div className="flex items-center gap-1 sm:gap-2 bg-white/20 px-3 py-0.5 rounded-full">عقد تفويض - صفحة 3</div>
             <div className="flex items-center gap-1 sm:gap-2"><Mail size={10} /> info@rifans.net</div>
             <div className="flex items-center gap-1 sm:gap-2"><Globe size={10} /> www.rifanss.com</div>
          </div>
        </motion.div>

        {/* --- PAGE 4: FINAL AUTHORIZATION --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mt-10 relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-6 border-b pb-4">
            <div className="text-right">
              <h1 className="text-lg font-black text-rifanis-primary mb-1">عقد تفويض ومتابعة {formData.providedService}</h1>
              <div className="text-gray-500 font-bold text-xs">شركة ريفانس المالية</div>
              <div className="text-gray-400 font-bold text-[10px] mt-1">تاريخ العقد : {formData.issueDate.split('،')[1]}</div>
              <div className="text-gray-400 font-bold text-[10px] flex items-center gap-1">
                <span>رقم ملف العميل :</span>
                <span className="font-bold text-[10px] text-rifanis-primary">{formData.docNumber || '---'}</span>
              </div>
            </div>
            <div className="w-48">
              <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
            </div>
          </div>

          <div className="space-y-2 text-right" dir="rtl">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 9 ) : أحكام عامة</h4>
              <p className="text-[12px] text-gray-700 font-bold">يخضع العقد لأنظمة المملكة العربية السعودية. لا يُعد أي تعديل نافذاً إلا إذا كان مكتوباً وموقعاً من الطرفين.</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-1.5 text-[11px]">المادة ( 10 ) : الإقرار والتنازل عن الدفوع</h4>
              <ul className="list-disc list-inside text-[12px] text-gray-700 space-y-1.5 pr-4 font-bold">
                <li>صحة جميع البيانات والمستندات المقدمة منه.</li>
                <li>صحة احتساب الأتعاب وفق النسبة المتفق عليها.</li>
                <li>التنازل عن أي دفوع أو منازعات تتعلق بسند الأمر متى ما تم إصداره عبر منصة نافذ وفق أحكام هذا العقد.</li>
                <li>عدم الطعن أو الاعتراض على التنفيذ أمام محكمة التنفيذ إلا في الحدود التي يجيزها النظام.</li>
              </ul>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-3 text-[11px]">المادة ( 11 ) : الإقرار والقبول النهائي</h4>
              <p className="text-[12px] text-justify text-gray-700 leading-relaxed font-bold">
                يُقر الطرف الثاني بما يلي: اطلاعه الكامل على العقد وفهمه لآثاره، صحة التفويض الممنوح، صحة احتساب الأتعاب، وأن هذا الإقرار حجة قاطعة وملزمة أمام جميع الجهات القضائية والتنفيذية.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 border-l-4 border-l-rifanis-primary">
              <h4 className="inline-block bg-rifanis-primary text-white px-3 py-1 rounded-md font-bold mb-3 text-[11px]">المادة ( 12 ) : التفويض</h4>
              <p className="text-[12px] text-justify text-gray-800 leading-relaxed font-bold">
                أقر أنا الموقع أدناه وبكامل أهليتي المعتبرة شرعاً ونظاماً بأنني قد فوضت شركة ريفانس المالية ، سجل تجاري رقم 7038821125 تفويضاً كاملاً غير مشروط بمراجعة كافة الجهات الحكومية والخاصة والجهات التمويلية (البنوك والمصارف وشركات التمويل) وشركة المعلومات الائتمانية (سمة)، وذلك للاطلاع على كافة بياناتي الائتمانية والتمويلية والطبية.
                <br /><br />
                كما يشمل هذا التفويض حق تقديم طلبات الإعفاء من المديونيات ، أو طلبات إعادة الجدولة ، أو تسوية الالتزامات واستلام خطابات المخالصة أو قرارات الإعفاء ، ومتابعة كافة الإجراءات المتعلقة بملفي لدى البنك المركزي السعودي وكافة اللجان القضائية والرقابية.
                <br /><br />
                ويعد هذا التفويض سارياً من تاريخ توقيعه وحتى انتهاء الغرض الذي أعد من أجله أو قيامي بإلغائه رسمياً عبر القنوات المعتمدة لدى الشركة، مع التزامي بكافة النتائج والآثار القانونية المترتبة على هذا التفويض.
              </p>
            </div>

            {/* SIGNATURE AREA */}
            <div className="mt-14 pt-10 border-t border-gray-100 flex justify-between items-start gap-10">
              <div className="flex-1 text-center">
                <div className="font-black text-rifanis-primary text-xs mb-4">ختم وتوقيع الطرف الأول</div>
                <div className="h-24 flex items-center justify-center">
                  <img src="https://www.raed.net/img?id=1540384" alt="Seal" className="max-h-full opacity-90" />
                </div>
              </div>
              
              <div className="flex-1 text-center">
                <div className="font-black text-gray-700 text-xs mb-4">توقيع الطرف الثاني (العميل)</div>
                <div className="h-24 border-b-2 border-gray-100 relative mb-2 bg-gray-50/30">
                  <SignaturePad onSave={setSignature} value={signature} />
                  {signature && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <img src={signature} alt="Client Signature" className="max-h-full" />
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-rifanis-primary font-black uppercase">{formData.debtorName}</div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-10">
            <p className="text-[9px] text-gray-400 font-bold border-t pt-4 text-center">
              هذه الوثيقة صادرة عن النظام الإلكتروني لشركة ريفانس المالية وهي ملزمة قانوناً بمجرد التوقيع عليها.
            </p>
          </div>

          <div className="absolute bottom-0 inset-x-0 bg-rifanis-primary text-white py-2 px-4 sm:px-10 flex flex-wrap justify-center sm:justify-between gap-2 text-[8px] sm:text-[9px] font-bold no-print">
             <div className="flex items-center gap-1 sm:gap-2"><MapPin size={10} /> Jeddah, Saudi Arabia</div>
             <div className="flex items-center gap-1 sm:gap-2"><Phone size={10} /> <span dir="ltr">800 2440 432</span></div>
             <div className="flex items-center gap-1 sm:gap-2 bg-white/20 px-3 py-0.5 rounded-full">عقد تفويض - صفحة 3</div>
             <div className="flex items-center gap-1 sm:gap-2"><Mail size={10} /> info@rifans.net</div>
             <div className="flex items-center gap-1 sm:gap-2"><Globe size={10} /> www.rifanss.com</div>
          </div>
        </motion.div>

        {/* --- PAGE 5: SERVICE INVOICE --- */}

        {/* --- PAGE 1: PROMISSORY NOTE --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mb-10"
        >
          {/* LOGO & TITLE */}
          <div className="flex justify-between items-start mb-4">
            {/* Right Side: Title & ID */}
            <div className="flex flex-col items-start pt-2">
              <h1 className="text-3xl font-black text-rifanis-primary mb-2">سند لأمر</h1>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="font-bold text-gray-700 whitespace-nowrap text-sm">رقم ملف العميل:</span>
                <span className="font-mono font-black text-rifanis-primary text-3xl px-6 py-1 bg-rifanis-primary/5 rounded-lg border-2 border-rifanis-primary shadow-sm">{formData.docNumber || '---'}</span>
              </div>
            </div>

            {/* Left Side: Logo */}
            <div className="w-48">
              <img 
                src="https://www.raed.net/img?id=1540400" 
                alt="شعار ريفانيس المالية" 
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* SECTION 1: DOC DETAILS */}
          <div className="paper-section text-right mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="paper-section-header">
              <FileText size={16} />
              <span>تفاصيل السند</span>
            </div>
            <div className="space-y-1.5 px-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">تاريخ الإنشاء</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                  {formData.issueDate}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">مدينة الإصدار</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                   {formData.issueCity}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">مدينة الوفاء</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                   {formData.paymentCity}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">قيمة السند رقماً</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none text-right">
                   {Number(formData.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-[10px] font-mono mr-1">SAR</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">قيمة السند كتابة</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                   {formData.amountWords}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0">تاريخ الإستحقاق</span>
                <input type="text" disabled value="لدى الإطلاع" className="flex-1 w-full paper-input bg-transparent font-bold" />
              </div>
            </div>
          </div>

          {/* SECTION 2: DEBTOR DETAILS */}
          <div className="paper-section text-right mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="paper-section-header">
              <User size={16} />
              <span>تفاصيل المدين</span>
            </div>
            <div className="space-y-1.5 px-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0 text-right">الإسم</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                  {formData.debtorName || '---'}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0 text-right">رقم الهوية</span>
                <div className="flex-1 w-full paper-input font-bold text-sm py-1 bg-transparent border-none">
                  {formData.debtorId || '---'}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: CREDITOR DETAILS */}
          <div className="paper-section text-right mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="paper-section-header">
              <Users size={16} />
              <span>تفاصيل الدائن</span>
            </div>
            <div className="space-y-1.5 px-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0 text-right">الإسم</span>
                <input 
                  name="creditorName" 
                  value={formData.creditorName} 
                  onChange={handleChange} 
                  className="flex-1 w-full paper-input bg-transparent font-bold" 
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0 text-right">الرقم الوطني الموحد</span>
                <input 
                  name="creditorId" 
                  value={formData.creditorId} 
                  onChange={handleChange} 
                  className="flex-1 w-full paper-input bg-transparent font-bold" 
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-6">
                <span className="w-full sm:w-32 font-bold text-gray-700 text-sm shrink-0 text-right">يمثلها قانونياً</span>
                <input 
                  name="creditorRep" 
                  value={formData.creditorRep} 
                  onChange={handleChange} 
                  className="flex-1 w-full paper-input bg-transparent font-bold" 
                />
              </div>
            </div>
          </div>

          {/* DECLARATION BOX */}
          <div className="mb-4 text-right">
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-4">
               <p className="text-gray-800 font-bold leading-normal text-sm text-justify">
                  أتعهد بأن أدفع لأمر شركة ريفانيس المالية دون قيد أو شرط مبلغاً وقدره 
                  <span className="text-rifanis-primary mx-1">({Number(formData.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'} SAR)</span>
                  <br />
                  وفق البيانات المذكورة أعلاه. ولحامل هذا السند حق الرجوع دون أي مصاريف أو احتجاج بعدم الوفاء.
               </p>
             </div>
             
             <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-x-4 px-2">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="font-bold text-gray-700 shrink-0 text-sm">إسم المدين:</span>
                  <div className="paper-input flex-1 px-2 py-1 text-rifanis-primary font-bold text-sm bg-gray-50 border-gray-100">{formData.debtorName}</div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <span className="font-bold text-gray-700 shrink-0 text-sm">التوقيع:</span>
                  <div className="w-48 h-12 border-b border-gray-100 relative">
                    <SignaturePad onSave={setSignature} value={signature} />
                    {signature && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img src={signature} alt="Signature" className="max-h-full" />
                      </div>
                    )}
                  </div>
                </div>
             </div>
          </div>

          {/* Spacer to push content to bottom */}
          <div className="flex-1" />

          {/* Stamp (Centered) */}
          <div className="flex justify-center mb-16">
            <div className="w-full max-w-[170px]">
              <img 
                src="https://www.raed.net/img?id=1540384" 
                alt="ختم وتوقيع شركة ريفانيس المالية" 
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* LEGAL TEXT BLOCK (At bottom) */}
          <div className="mb-6 text-gray-800 text-right leading-tight">
             <div className="text-[9px] font-bold text-justify space-y-1">
                <div>
                   <span>هذا السند لأمر صادر من خلال منصة ريفانيس الإلكترونية وذلك بموجب رقم ملف العميل :</span>
                   <span className="font-bold text-[9px] px-2 text-rifanis-primary inline-block align-baseline text-center border-b border-rifanis-primary min-w-[60px]">{formData.docNumber || '---'}</span>
                </div>
                <div className="leading-normal">
                   وقد تم إنشاؤه والمصادقة عليه إلكترونياً ، ويقر المدين باطلاعه الكامل على العقد وفهمه لآثاره، وصحة احتساب الأتعاب، والتنازل عن أي دفع أو منازعات تتعلق بسند الأمر وعدم الطعن أو الاعتراض أمام محكمة التنفيذ إلا في الحدود التي يجيزها النظام، وأن هذا الإقرار حجة قاطعة وملزمة أمام جميع الجهات القضائية والتنفيذية.
                </div>
             </div>
          </div>

          {/* BOTTOM CONTACTS STRIP */}
          <div className="absolute bottom-0 inset-x-0 bg-rifanis-primary text-white py-2 px-4 sm:px-10 flex flex-wrap justify-center sm:justify-between gap-2 text-[8px] sm:text-[9px] font-bold">
             <div className="flex items-center gap-1 sm:gap-2"><MapPin size={10} /> Jeddah, Saudi Arabia</div>
             <div className="flex items-center gap-1 sm:gap-2"><Phone size={10} /> <span dir="ltr">800 2440 432</span></div>
             <div className="flex items-center gap-1 sm:gap-2"><Mail size={10} /> info@rifans.net</div>
             <div className="flex items-center gap-1 sm:gap-2"><Globe size={10} /> www.rifanss.com</div>
          </div>
        </motion.div>

        {/* --- PAGE 5: SERVICE INVOICE --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="a4-paper paper-shadow mt-10 relative overflow-hidden bg-white"
          dir="rtl"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div className="text-right flex-1">
              <h1 className="text-2xl font-black text-[#22042C] mb-1">فاتورة تقديم خدمات</h1>
              <div className="w-full h-1 bg-[#C7A969] relative rounded-full overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1/3 bg-[#22042C]" />
              </div>
              <div className="mt-4 flex flex-col gap-1">
                <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500">
                  <span>تاريخ الفاتورة :</span>
                  <span>{formData.issueDate.split('،')[1]}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500">
                  <span>رقم ملف العميل :</span>
                  <span className="font-black text-[#22042C]">{formData.docNumber || '---'}</span>
                </div>
              </div>
            </div>
            <div className="w-48 px-4">
              <img src="https://www.raed.net/img?id=1540400" alt="Logo" className="w-full h-auto" />
            </div>
          </div>

          {/* Customer Info */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#C7A969]/10 flex items-center justify-center">
                <User className="text-[#C7A969]" size={18} />
              </div>
              <h2 className="text-base font-black text-[#22042C]">بيانات العميل</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-[#f8f9fa] p-4 rounded-2xl border border-[#D8D3DD]">
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400">الاسم</label>
                <div className="text-xs font-bold py-1 text-[#22042C]">{formData.debtorName || '---'}</div>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400">رقم الهوية</label>
                <div className="text-xs font-bold py-1 text-[#22042C]">{formData.debtorId || '---'}</div>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400">رقم الجوال</label>
                <div className="text-xs font-bold py-1 text-[#22042C]">{formData.debtorPhone || '---'}</div>
              </div>
            </div>
          </div>

          {/* Service Type Bar */}
          <div className="bg-[#22042C] text-white p-4 rounded-2xl flex items-center justify-between mb-6 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <ShieldCheck className="text-[#C7A969]" size={20} />
              </div>
              <div>
                <div className="text-[10px] text-white/60 font-bold">نوع الخدمة</div>
                <div className="text-sm font-black text-[#C7A969]">{formData.providedService}</div>
              </div>
            </div>
            <div className="h-10 w-px bg-white/20 hidden sm:block" />
            <div className="flex items-center gap-3 flex-1 px-6">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Building2 className="text-[#C7A969]" size={20} />
              </div>
              <div className="flex-1">
                <div className="text-[10px] text-white/60 font-bold">الجهة</div>
                <div className="text-xs font-black text-white">{formData.bankName || '---'}</div>
              </div>
            </div>
          </div>

          {/* Financing Products Table */}
          <div className="mb-6">
            <div className="overflow-hidden rounded-2xl border border-[#D8D3DD] shadow-sm">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#f8f9fa] border-b border-[#D8D3DD]">
                    <th className="py-3 px-4 text-right text-[11px] font-black text-[#22042C]">المنتج التمويلي</th>
                    <th className="py-3 px-4 text-center text-[11px] font-black text-[#22042C]">رقم الحساب</th>
                    <th className="py-3 px-4 text-center text-[11px] font-black text-[#22042C]">المبلغ</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {formData.products.map((product, index) => (
                    <tr key={index} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 px-4 font-bold text-gray-700">
                        {product.type}
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        {product.accountNumber || '---'}
                      </td>
                      <td className="py-3 px-4 text-center">
                         <div className="font-black text-[#22042C]">{Number(product.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                         <div className="text-[8px] text-gray-400">ر.س</div>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#22042C]/5 font-black text-[#22042C]">
                    <td colSpan={2} className="py-4 px-4 text-left">إجمالي المديونية</td>
                    <td className="py-4 px-4 text-center">
                      <span className="text-sm">{Number(formData.totalDebt).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      <span className="text-[10px] mr-1">ر.س</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Fees Calculation Box */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 bg-white border border-[#D8D3DD] rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-1.5 bg-[#C7A969]" />
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-[10px] font-black text-gray-400 mb-1">احتساب الأتعاب</h3>
                  <div className="text-lg font-black text-[#22042C]">
                    {Number(formData.feesInvoice).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs">ر.س</span>
                  </div>
                </div>
                <div className="text-left">
                  <h3 className="text-[10px] font-black text-gray-400 mb-1">طريقة الاحتساب</h3>
                  <div className="text-[11px] font-bold text-gray-600">4% من إجمالي مبالغ الإعفاء</div>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-[#22042C] rounded-2xl p-4 flex flex-col justify-center items-center text-center shadow-xl">
              <h3 className="text-[11px] font-black text-white/50 mb-1">المبلغ المستحق</h3>
              <div className="text-2xl font-black text-[#C7A969]">
                {Number(formData.amountDue).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-base">ر.س</span>
              </div>
            </div>
          </div>

          {/* Additional Discount */}
          <div className="mb-6">
            <div className="flex items-center gap-3 bg-[#C7A969]/5 border border-dashed border-[#C7A969]/30 p-4 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-[#C7A969]/10 flex items-center justify-center shrink-0">
                <TrendingDown className="text-[#C7A969]" size={22} />
              </div>
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black text-[#22042C]">مبلغ خصم إضافي:</h3>
                  <p className="text-[10px] text-gray-500 font-bold">يتم خصمه من الأتعاب النهائية المستحقة</p>
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    name="additionalDiscount" 
                    value={formData.additionalDiscount} 
                    onChange={handleChange} 
                    className="w-32 bg-white border border-[#D8D3DD] rounded-lg px-3 py-2 text-center font-black text-red-600 text-sm focus:ring-2 focus:ring-[#C7A969] outline-none" 
                    placeholder="0.00"
                  />
                  <span className="font-black text-[#22042C] text-xs">ر.س</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Details Table */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#C7A969]/10 flex items-center justify-center">
                <Calendar className="text-[#C7A969]" size={18} />
              </div>
              <h2 className="text-base font-black text-[#22042C]">تفاصيل الدفعات</h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#D8D3DD] shadow-sm">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#f8f9fa] border-b border-[#D8D3DD]">
                    <th className="py-3 px-4 text-right text-[11px] font-black text-[#22042C]">الدفعة</th>
                    <th className="py-3 px-4 text-center text-[11px] font-black text-[#22042C]">المبلغ</th>
                    <th className="py-3 px-4 text-center text-[11px] font-black text-[#22042C]">تاريخ الاستحقاق</th>
                    <th className="py-3 px-4 text-center text-[11px] font-black text-[#22042C]">تاريخ السداد</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {formData.payments.map((payment, index) => (
                    <tr key={index} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-bold text-gray-700">
                        {payment.name}
                      </td>
                      <td className="py-3 px-4 text-center font-black text-[#22042C]">
                        {Number(payment.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center text-xs font-bold text-gray-500">
                        {payment.dueDate || '---'}
                      </td>
                      <td className="py-3 px-4 text-center text-xs font-bold text-[#C7A969]">
                        {payment.paymentDate || '---'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Sections: Transfer & Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
            {/* Transfer Box */}
            <div className="bg-[#f8f9fa] border border-[#D8D3DD] rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-[#22042C] text-white py-2 px-4 text-center font-black text-xs">
                بيانات التحويل
              </div>
              <div className="p-4 flex gap-4">
                <div className="flex-1 space-y-2 mt-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                    <img src="https://www.raed.net/img?id=1540398" className="w-3.5 h-3.5 object-contain" alt="stc" />
                    <span className="w-20 shrink-0">اسم المستفيد:</span>
                    <span className="text-[#22042C]">شركة ريفانس المالية</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                    <img src="https://www.raed.net/img?id=1540398" className="w-3.5 h-3.5 object-contain" alt="stc" />
                    <span className="w-20 shrink-0">رقم الحساب:</span>
                    <span className="text-[#22042C] font-mono">1273274479</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                    <img src="https://www.raed.net/img?id=1540398" className="w-3.5 h-3.5 object-contain" alt="stc" />
                    <span className="w-20 shrink-0">رقم الآيبان:</span>
                    <span className="text-[#22042C] font-mono text-[9px]">SA23780000001273274479</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                    <img src="https://www.raed.net/img?id=1540398" className="w-3.5 h-3.5 object-contain" alt="stc" />
                    <span className="w-20 shrink-0">اسم البنك:</span>
                    <span className="text-[#22042C]">STC BANK</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                    <img src="https://www.raed.net/img?id=1540398" className="w-3.5 h-3.5 object-contain" alt="stc" />
                    <span className="w-20 shrink-0">رمز البنك:</span>
                    <span className="text-[#22042C] font-mono uppercase">SIBASAJE</span>
                  </div>
                </div>
                <div className="w-16 flex items-center justify-center">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center overflow-hidden">
                    <img src="https://www.raed.net/img?id=1540398" alt="Bank Logo" className="w-10 h-auto" />
                  </div>
                </div>
              </div>
            </div>

            {/* Signature Box */}
            <div className="bg-white border border-[#D8D3DD] rounded-2xl flex flex-col items-center justify-center p-6 relative">
              <h3 className="text-xs font-black text-gray-400 mb-8">التوقيع والختم المعتمد</h3>
              <div className="w-32 h-32 relative">
                <img src="https://www.raed.net/img?id=1540384" alt="Seal" className="max-w-full opacity-90 absolute top-0 left-0 hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="absolute bottom-4 right-4 text-[8px] font-bold text-gray-300 italic">Signature & Seal</div>
            </div>
          </div>

          {/* Bottom Note */}
          <div className="text-center mb-10">
            <p className="text-[10px] font-bold text-gray-500 leading-relaxed max-w-lg mx-auto">
              يتم سداد الفاتورة عن طريق الإيداع أو التحويل لحساب شركة ريفانس المالية
              مع ضرورة إشعار سبب التحويل (فاتورة خدمات) وإرفاق صورة الإيصال
            </p>
          </div>

          {/* Bottom Decoration */}
          <div className="absolute bottom-0 inset-x-0 h-16 pointer-events-none">
            <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="h-full w-full">
              <path d="M0.00,49.98 C149.99,150.00 349.20,-49.98 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" fill="#22042C" opacity="0.1"></path>
              <path d="M0.00,49.98 C150.00,150.00 271.49,-50.00 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" fill="#22042C"></path>
              <path d="M0,80 C150,160 350,0 500,80 L500,150 L0,150 Z" fill="#C7A969" opacity="0.3"></path>
            </svg>
          </div>
          
          <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-black text-white/40">
            RIFANIS FINANCIAL SERVICES
          </div>
        </motion.div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showPrintConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPrintConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl space-y-6 text-center"
            >
              <div className="w-20 h-20 bg-rifanis-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Printer className="w-10 h-10 text-rifanis-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">تأكيد الطباعة</h3>
                <p className="text-sm text-gray-500">يرجى التأكد من أن التوقيع والبيانات صحيحة تماماً قبل إصدار السند.</p>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={confirmPrint}
                  className="w-full rifanis-gradient text-white font-bold py-4 rounded-2xl shadow-xl shadow-rifanis-primary/20 active:scale-95 transition-all"
                >
                  طباعة الآن
                </button>
                <button
                  onClick={() => setShowPrintConfirm(false)}
                  className="w-full text-gray-400 font-bold hover:text-gray-800 transition-colors"
                >
                  إلغاء والعودة للمراجعة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
