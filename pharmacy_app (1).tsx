import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Edit3,
  Save,
  X,
  Check,
  Sparkles,
  Send,
  Settings,
  Users,
  Package,
  FileText,
  Home,
  Eye,
  EyeOff,
  Download,
  Upload,
  RefreshCw,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  Phone,
  MapPin,
  Store,
  Calculator,
  Printer,
  Copy,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Wallet,
  Cloud,
  CloudOff,
} from 'lucide-react';

// ==========================================
// UTILITY HELPERS
// ==========================================
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const EN_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const toEn = (str) => {
  if (str === null || str === undefined) return '';
  let s = String(str);
  BN_DIGITS.forEach((d, i) => {
    s = s.replaceAll(d, EN_DIGITS[i]);
  });
  return s;
};

const toBn = (str) => {
  if (str === null || str === undefined) return '';
  let s = String(str);
  EN_DIGITS.forEach((d, i) => {
    s = s.replaceAll(d, BN_DIGITS[i]);
  });
  return s;
};

const roundMoney = (val) => {
  const n = Number(val);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100) / 100;
};

const formatMoney = (val) => {
  const n = roundMoney(val);
  return `৳${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

const normalizeCode = (code) =>
  String(code || '')
    .toUpperCase()
    .replace(/[\s\-_/]+/g, '')
    .trim();

const generateId = (prefix = 'id') =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// Parse quantity & unit from text (e.g., "100 গ্রাম", "250gm", "2 পিস", "1kg", "500ml")
const parseQuantityWithUnit = (rawText) => {
  const text = toEn(String(rawText || '')).toLowerCase().trim();
  if (!text) return { qty: 0, unit: null, rawValue: 0 };

  const match = text.match(/(\d+(?:\.\d+)?)\s*(kg|কেজি|gm|g|গ্রাম|ml|মিলি|l|লিটার|pcs|pc|পিস|টি|টা|বোতল|প্যাকেট|পাতা|বক্স)?/i);
  if (!match) return { qty: 0, unit: null, rawValue: 0 };

  const val = parseFloat(match[1]);
  const rawUnit = (match[2] || '').toLowerCase();

  if (['kg', 'কেজি'].includes(rawUnit)) return { qty: val * 1000, unit: 'g', rawValue: val };
  if (['gm', 'g', 'গ্রাম'].includes(rawUnit)) return { qty: val, unit: 'g', rawValue: val };
  if (['l', 'লিটার'].includes(rawUnit)) return { qty: val * 1000, unit: 'ml', rawValue: val };
  if (['ml', 'মিলি'].includes(rawUnit)) return { qty: val, unit: 'ml', rawValue: val };
  if (['pcs', 'pc', 'পিস', 'টি', 'টা', 'বোতল', 'প্যাকেট', 'পাতা', 'বক্স'].includes(rawUnit)) {
    return { qty: val, unit: 'pcs', rawValue: val };
  }

  return { qty: val, unit: 'pcs', rawValue: val };
};

// ==========================================
// INITIAL DEFAULT DATA
// ==========================================
const INITIAL_MEDICINES = [
  {
    id: 'med_1',
    code: 'J3/2',
    name: 'নীল কাগজ',
    category: '',
    variants: [
      { id: 'v_1_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_2',
    code: 'J12/1',
    name: 'ট্রাইকস্ট',
    category: '',
    variants: [
      { id: 'v_2_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_3',
    code: 'J5',
    name: 'লাইকোম্যাক্স',
    category: '',
    variants: [
      { id: 'v_3_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_4',
    code: 'M48',
    name: 'উইনসাল',
    category: '',
    variants: [
      { id: 'v_4_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_5',
    code: 'S17/1',
    name: 'ক্যালজিওলাইট',
    category: '',
    variants: [
      { id: 'v_5_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_6',
    code: 'D55',
    name: 'উইনজিনন',
    category: '',
    variants: [
      { id: 'v_6_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_7',
    code: 'PG3',
    name: 'রোটন',
    category: '',
    variants: [
      { id: 'v_7_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_8',
    code: 'B109',
    name: 'অলিগোমাইসিন',
    category: '',
    variants: [
      { id: 'v_8_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_9',
    code: 'J11/1',
    name: 'বায়ো এলিন',
    category: '',
    variants: [
      { id: 'v_9_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_10',
    code: 'B113',
    name: 'বায়ো স্টার্টার',
    category: '',
    variants: [
      { id: 'v_10_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_11',
    code: 'J12/4',
    name: 'বায়ো শিল্ড',
    category: '',
    variants: [
      { id: 'v_11_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_12',
    code: 'M44',
    name: 'মাইটক্লিন',
    category: '',
    variants: [
      { id: 'v_12_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_13',
    code: 'P171',
    name: 'বাইপাস',
    category: '',
    variants: [
      { id: 'v_13_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_14',
    code: 'B105',
    name: 'টেনস কোর',
    category: '',
    variants: [
      { id: 'v_14_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_15',
    code: 'F4',
    name: 'স্টপার',
    category: '',
    variants: [
      { id: 'v_15_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_16',
    code: 'PG16/6',
    name: 'রেলিগোল্ড',
    category: '',
    variants: [
      { id: 'v_16_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_17',
    code: 'S7',
    name: 'ম্যাগপ্রো',
    category: '',
    variants: [
      { id: 'v_17_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_18',
    code: 'PG14',
    name: 'গ্রীন গোল্ড',
    category: '',
    variants: [
      { id: 'v_18_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_19',
    code: 'PG18',
    name: 'ফ্লোরা',
    category: '',
    variants: [
      { id: 'v_19_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_20',
    code: 'PG15',
    name: 'সলুবর বোরন',
    category: '',
    variants: [
      { id: 'v_20_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_21',
    code: 'J10/1',
    name: 'ডায়নামিক',
    category: '',
    variants: [
      { id: 'v_21_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_22',
    code: 'J13/1',
    name: 'বায়ো এনভির',
    category: '',
    variants: [
      { id: 'v_22_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_23',
    code: 'J6/6/2',
    name: 'বায়োট্রিন',
    category: '',
    variants: [
      { id: 'v_23_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_24',
    code: 'S9',
    name: 'টপ পটাশ',
    category: '',
    variants: [
      { id: 'v_24_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_25',
    code: 'S13',
    name: 'সুপার জিংক',
    category: '',
    variants: [
      { id: 'v_25_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_26',
    code: 'PG25',
    name: 'ক্রপ প্লাস',
    category: '',
    variants: [
      { id: 'v_26_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_27',
    code: 'PG8',
    name: 'গ্রোফাস্ট',
    category: '',
    variants: [
      { id: 'v_27_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_28',
    code: 'J8/1/2',
    name: 'কিউট্র্যাক',
    category: '',
    variants: [
      { id: 'v_28_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_29',
    code: 'J8/1/1',
    name: 'কিউট্র্যাক',
    category: '',
    variants: [
      { id: 'v_29_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_30',
    code: 'J8/1/4',
    name: 'ম্যাজিক ফাঁদ',
    category: '',
    variants: [
      { id: 'v_30_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_31',
    code: 'J8/1/3',
    name: 'বিজলি ফাঁদ',
    category: '',
    variants: [
      { id: 'v_31_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_32',
    code: 'J8/2',
    name: 'সেরানক',
    category: '',
    variants: [
      { id: 'v_32_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_33',
    code: 'P+M75',
    name: 'টাইবো',
    category: '',
    variants: [
      { id: 'v_33_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_34',
    code: 'B112',
    name: 'পাকলু',
    category: '',
    variants: [
      { id: 'v_34_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_35',
    code: 'PG16/5',
    name: 'গ্রীন সুপার',
    category: '',
    variants: [
      { id: 'v_35_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_36',
    code: 'PG15',
    name: 'সিকোগ্রিন',
    category: '',
    variants: [
      { id: 'v_36_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_37',
    code: 'P+M130',
    name: 'কারেক্ট',
    category: '',
    variants: [
      { id: 'v_37_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_38',
    code: 'B37',
    name: 'কিমিয়া',
    category: '',
    variants: [
      { id: 'v_38_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_39',
    code: 'PG27',
    name: 'ক্রপ প্লাস',
    category: '',
    variants: [
      { id: 'v_39_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_40',
    code: 'J13/2',
    name: 'বায়ো ভাইরন',
    category: '',
    variants: [
      { id: 'v_40_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_41',
    code: 'J12/5',
    name: 'বায়ো ব্লাস্ট',
    category: '',
    variants: [
      { id: 'v_41_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_42',
    code: 'J4/11',
    name: 'বায়ো ক্লিন',
    category: '',
    variants: [
      { id: 'v_42_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_43',
    code: 'S21',
    name: '১৯:১৯:১৯',
    category: '',
    variants: [
      { id: 'v_43_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_44',
    code: 'PG4',
    name: 'জোয়ার',
    category: '',
    variants: [
      { id: 'v_44_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_45',
    code: 'P160',
    name: 'গ্লাডিয়াস',
    category: '',
    variants: [
      { id: 'v_45_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_46',
    code: 'F47',
    name: 'একটিভো ৮০',
    category: '',
    variants: [
      { id: 'v_46_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_47',
    code: 'B83',
    name: 'ব্যাকটাপ',
    category: '',
    variants: [
      { id: 'v_47_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_48',
    code: 'P14',
    name: 'সবিক্রন',
    category: '',
    variants: [
      { id: 'v_48_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_49',
    code: 'B67',
    name: 'অনলাইন',
    category: '',
    variants: [
      { id: 'v_49_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_50',
    code: 'S9/2',
    name: 'পটাশিয়াম নাইট্রেট',
    category: '',
    variants: [
      { id: 'v_50_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_51',
    code: 'S6/3',
    name: 'ক্যালসিয়াম নাইট্রেট',
    category: '',
    variants: [
      { id: 'v_51_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_52',
    code: 'P3',
    name: 'পিলারথেন',
    category: '',
    variants: [
      { id: 'v_52_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_53',
    code: 'F8',
    name: 'ক্যাবরিও টপ',
    category: '',
    variants: [
      { id: 'v_53_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_54',
    code: 'P+M175',
    name: 'টাইবো',
    category: '',
    variants: [
      { id: 'v_54_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_55',
    code: 'B80',
    name: 'টিএইচফোর',
    category: '',
    variants: [
      { id: 'v_55_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_56',
    code: 'M73',
    name: 'ইয়োকা',
    category: '',
    variants: [
      { id: 'v_56_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_57',
    code: 'P4',
    name: 'সাকসেস',
    category: '',
    variants: [
      { id: 'v_57_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_58',
    code: 'B111',
    name: 'নাইসিন',
    category: '',
    variants: [
      { id: 'v_58_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_59',
    code: 'P40',
    name: 'সেমকাপ',
    category: '',
    variants: [
      { id: 'v_59_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_60',
    code: 'F35',
    name: 'সিলেক্ট প্লাস',
    category: '',
    variants: [
      { id: 'v_60_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_61',
    code: 'P52',
    name: 'সেলক্রন',
    category: '',
    variants: [
      { id: 'v_61_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_62',
    code: 'B32',
    name: 'নেকসুমিন',
    category: '',
    variants: [
      { id: 'v_62_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_63',
    code: 'PG16/4',
    name: 'এনেছি গোল্ড',
    category: '',
    variants: [
      { id: 'v_63_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_64',
    code: 'S6/2',
    name: 'চেলাক্যাল',
    category: '',
    variants: [
      { id: 'v_64_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_65',
    code: 'S9',
    name: 'সলু',
    category: '',
    variants: [
      { id: 'v_65_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_66',
    code: 'P34',
    name: 'স্টার্টার',
    category: '',
    variants: [
      { id: 'v_66_1', label: '', price: 0 },
    ],
  },
  {
    id: 'med_67',
    code: 'B85',
    name: 'ডাইব্যকটেরিয়া',
    category: '',
    variants: [
      { id: 'v_67_1', label: '', price: 0 },
    ],
  },
];

const INITIAL_CUSTOMERS = [
  {
    id: 'cust_hasan',
    name: 'Hasan Khan',
    phone: '',
    address: '',
    due: 0,
  },
];

const INITIAL_SETTINGS = {
  shopName: '',
  shopOwner: '',
  shopPhone: '',
  shopAddress: '',
  geminiApiKey: '',
  firebaseConfig: '',
  autoSync: true,
};

// ==========================================
// OFFLINE SMART CODE SCANNER (REGEX - FIXED)
// ==========================================
const parseMessageOffline = (messageText, medicines) => {
  const textEn = toEn(String(messageText || ''));
  const lines = textEn.split(/\r?\n|[,+]+/).map((l) => l.trim()).filter(Boolean);
  const foundMap = new Map();

  for (const med of medicines) {
    const normMed = normalizeCode(med.code);
    if (!normMed) continue;
    // Build flexible regex allowing optional spaces/dashes between letters/digits/slashes
    const chars = med.code
      .trim()
      .split(/[\s\-_/]+/)
      .filter(Boolean)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const patternStr = `(?<![a-zA-Z0-9])${chars.join('[\\s\\-_/]*')}(?![a-zA-Z0-9])`;
    let re;
    try {
      re = new RegExp(patternStr, 'gi');
    } catch {
      continue;
    }

    for (const line of lines) {
      const m = re.exec(line);
      re.lastIndex = 0;
      if (!m) continue;

      const afterText = line.slice(m.index + m[0].length, m.index + m[0].length + 40);
      const parsedQty = parseQuantityWithUnit(afterText);

      // Pick best matching variant
      let bestVariant = med.variants?.[0];
      let bestQty = 1;
      if (med.variants && med.variants.length > 0 && parsedQty.unit) {
        let bestMatch = null;
        for (const v of med.variants) {
          const pv = parseQuantityWithUnit(v.label);
          if (pv.unit === parsedQty.unit && pv.qty > 0) {
            const ratio = parsedQty.qty / pv.qty;
            if (!bestMatch || Math.abs(Math.round(ratio) - ratio) < Math.abs(Math.round(bestMatch.ratio) - bestMatch.ratio)) {
              bestMatch = { variant: v, ratio };
            }
          }
        }
        if (bestMatch) {
          bestVariant = bestMatch.variant;
          bestQty = Math.max(1, Math.round(bestMatch.ratio));
        } else {
          bestQty = parsedQty.unit === 'pcs' ? Math.max(1, Math.round(parsedQty.rawValue)) : 1;
        }
      }

      if (!bestVariant) continue;
      const key = `${med.id}__${bestVariant.id}`;
      if (foundMap.has(key)) {
        foundMap.get(key).qty += bestQty;
      } else {
        foundMap.set(key, {
          medicineId: med.id,
          code: med.code,
          name: med.name || med.code,
          variantId: bestVariant.id,
          variantLabel: bestVariant.label,
          price: roundMoney(bestVariant.price),
          qty: bestQty,
        });
      }
    }
  }
  return Array.from(foundMap.values());
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function PharmacyApp() {
  const [activeTab, setActiveTab] = useState('home'); // home | medicines | customers | invoices | settings

  // Persistent State
  const [medicines, setMedicines] = useState(() => {
    try {
      const saved = localStorage.getItem('pharmacy_medicines_v2');
      return saved ? JSON.parse(saved) : INITIAL_MEDICINES;
    } catch {
      return INITIAL_MEDICINES;
    }
  });

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('pharmacy_customers_v1');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem('pharmacy_invoices_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('pharmacy_settings_v1');
      return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Home / Billing State
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('cust_hasan');
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState('');
  const [toast, setToast] = useState(null);

  // Medicines UI State
  const [medSearch, setMedSearch] = useState('');
  const [editingMed, setEditingMed] = useState(null);
  const [showMedModal, setShowMedModal] = useState(false);

  // Customers UI State
  const [custSearch, setCustSearch] = useState('');
  const [editingCust, setEditingCust] = useState(null);
  const [showCustModal, setShowCustModal] = useState(false);

  // Settings UI State
  const [showApiKey, setShowApiKey] = useState(false);

  // Invoice Preview State
  const [previewInvoice, setPreviewInvoice] = useState(null);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pharmacy_medicines_v2', JSON.stringify(medicines));
    } catch {}
  }, [medicines]);

  useEffect(() => {
    try {
      localStorage.setItem('pharmacy_customers_v1', JSON.stringify(customers));
    } catch {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem('pharmacy_invoices_v1', JSON.stringify(invoices));
    } catch {}
  }, [invoices]);

  useEffect(() => {
    try {
      localStorage.setItem('pharmacy_settings_v1', JSON.stringify(settings));
    } catch {}
  }, [settings]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Calculations
  const subtotal = useMemo(
    () => roundMoney(cart.reduce((sum, item) => sum + item.price * item.qty, 0)),
    [cart]
  );
  const total = useMemo(
    () => Math.max(0, roundMoney(subtotal - (Number(discount) || 0))),
    [subtotal, discount]
  );
  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || customers[0],
    [customers, selectedCustomerId]
  );

  // ==========================================
  // SMART PARSE (OFFLINE + GEMINI AI)
  // ==========================================
  const handleAddParsedItems = (items) => {
    if (!items || items.length === 0) {
      showToast('কোনো ম্যাচিং ওষুধের কোড পাওয়া যায়নি!', 'error');
      return;
    }
    setCart((prev) => {
      const next = [...prev];
      for (const item of items) {
        const idx = next.findIndex(
          (c) => c.medicineId === item.medicineId && c.variantId === item.variantId
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + item.qty };
        } else {
          next.push(item);
        }
      }
      return next;
    });
    showToast(`${items.length}টি আইটেম বিলে যোগ হয়েছে!`);
  };

  const handleOfflineScan = () => {
    if (!chatInput.trim()) return;
    setAiError('');
    const items = parseMessageOffline(chatInput, medicines);
    handleAddParsedItems(items);
    if (items.length > 0) setChatInput('');
  };

  const handleAiScan = async () => {
    if (!chatInput.trim()) return;
    setAiError('');
    if (!settings.geminiApiKey?.trim()) {
      handleOfflineScan();
      showToast('API Key নেই, তাই অফলাইন স্ক্যানার ব্যবহার করা হয়েছে।', 'info');
      return;
    }

    setIsAiLoading(true);
    try {
      const medCatalog = medicines.map((m) => ({
        id: m.id,
        code: m.code,
        name: m.name || m.code,
        variants: m.variants,
      }));

      const prompt = `You are a pharmacy billing assistant. Extract medicine items from the user's message and match them strictly to the provided catalog.
Catalog: ${JSON.stringify(medCatalog)}
User message: "${chatInput}"
Return ONLY a valid JSON array of objects with keys:
- medicineId (string)
- variantId (string)
- qty (number, integer >= 1)
If no match, return []. Do not include markdown formatting.`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          settings.geminiApiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (!res.ok) throw new Error(`API Error: ${res.status}`);
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const cleaned = rawText.replace(/```json|```/gi, '').trim();
      const parsed = JSON.parse(cleaned);

      const resolved = [];
      for (const p of Array.isArray(parsed) ? parsed : []) {
        const med = medicines.find((m) => m.id === p.medicineId);
        if (!med) continue;
        const variant = med.variants?.find((v) => v.id === p.variantId) || med.variants?.[0];
        if (!variant) continue;
        resolved.push({
          medicineId: med.id,
          code: med.code,
          name: med.name || med.code,
          variantId: variant.id,
          variantLabel: variant.label,
          price: roundMoney(variant.price),
          qty: Math.max(1, Math.round(Number(p.qty) || 1)),
        });
      }

      if (resolved.length > 0) {
        handleAddParsedItems(resolved);
        setChatInput('');
      } else {
        const fallback = parseMessageOffline(chatInput, medicines);
        handleAddParsedItems(fallback);
        if (fallback.length > 0) setChatInput('');
      }
    } catch (err) {
      setAiError('AI স্ক্যান ব্যর্থ হয়েছে, অফলাইন স্ক্যানার চেষ্টা করা হচ্ছে...');
      const fallback = parseMessageOffline(chatInput, medicines);
      handleAddParsedItems(fallback);
      if (fallback.length > 0) setChatInput('');
    } finally {
      setIsAiLoading(false);
    }
  };

  // ==========================================
  // CART & INVOICE ACTIONS
  // ==========================================
  const updateCartQty = (idx, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeCartItem = (idx) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveInvoice = () => {
    if (cart.length === 0) {
      showToast('বিল সেভ করার আগে অন্তত একটি ওষুধ যোগ করুন!', 'error');
      return;
    }
    const paid = paidAmount === '' ? total : Math.max(0, roundMoney(paidAmount));
    const due = Math.max(0, roundMoney(total - paid));
    const newInvoice = {
      id: generateId('inv'),
      invoiceNo: `INV-${String(invoices.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString(),
      customerId: selectedCustomer?.id || 'cust_hasan',
      customerName: selectedCustomer?.name || 'Hasan Khan',
      items: cart,
      subtotal,
      discount: Number(discount) || 0,
      total,
      paid,
      due,
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    if (due > 0 && selectedCustomer) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === selectedCustomer.id ? { ...c, due: roundMoney((c.due || 0) + due) } : c
        )
      );
    }

    setCart([]);
    setDiscount(0);
    setPaidAmount('');
    setPreviewInvoice(newInvoice);
    showToast('মেমো সফলভাবে সেভ হয়েছে!');
  };

  // ==========================================
  // MEDICINE CRUD
  // ==========================================
  const openNewMed = () => {
    setEditingMed({
      id: null,
      code: '',
      name: '',
      category: '',
      variants: [{ id: generateId('v'), label: '100 ml', price: 0 }],
    });
    setShowMedModal(true);
  };

  const openEditMed = (med) => {
    setEditingMed(JSON.parse(JSON.stringify(med)));
    setShowMedModal(true);
  };

  const saveMed = () => {
    if (!editingMed?.code?.trim()) {
      showToast('ওষুধের কোড অবশ্যই দিতে হবে!', 'error');
      return;
    }
    const rawVariants = (editingMed.variants && editingMed.variants.length > 0)
      ? editingMed.variants
      : [{ id: generateId('v'), label: '', price: 0 }];
    const record = {
      ...editingMed,
      id: editingMed.id || generateId('med'),
      code: editingMed.code.trim(),
      name: (editingMed.name || '').trim(),
      variants: rawVariants.map((v) => ({
        ...v,
        id: v.id || generateId('v'),
        label: (v.label || '').trim(),
        price: roundMoney(v.price || 0),
      })),
    };

    setMedicines((prev) =>
      editingMed.id ? prev.map((m) => (m.id === record.id ? record : m)) : [record, ...prev]
    );
    setShowMedModal(false);
    setEditingMed(null);
    showToast('ওষুধ সেভ হয়েছে!');
  };

  const deleteMed = (id) => {
    if (!window.confirm('আপনি কি এই ওষুধটি মুছে ফেলতে চান?')) return;
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    showToast('ওষুধ মুছে ফেলা হয়েছে।', 'info');
  };

  // ==========================================
  // CUSTOMER CRUD
  // ==========================================
  const openNewCust = () => {
    setEditingCust({ id: null, name: '', phone: '', address: '', due: 0 });
    setShowCustModal(true);
  };

  const openEditCust = (cust) => {
    setEditingCust({ ...cust });
    setShowCustModal(true);
  };

  const saveCust = () => {
    if (!editingCust?.name?.trim()) {
      showToast('কাস্টমারের নাম অবশ্যই দিতে হবে!', 'error');
      return;
    }
    const record = {
      ...editingCust,
      id: editingCust.id || generateId('cust'),
      name: editingCust.name.trim(),
      due: roundMoney(editingCust.due || 0),
    };
    setCustomers((prev) =>
      editingCust.id ? prev.map((c) => (c.id === record.id ? record : c)) : [...prev, record]
    );
    setShowCustModal(false);
    setEditingCust(null);
    showToast('কাস্টমার তথ্য সেভ হয়েছে!');
  };

  // ==========================================
  // FILTERED LISTS
  // ==========================================
  const filteredMedicines = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.code.toLowerCase().includes(q) ||
        (m.name || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
    );
  }, [medicines, medSearch]);

  const filteredCustomers = useMemo(() => {
    const q = custSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    );
  }, [customers, custSearch]);

  // Backup Export
  const handleExportBackup = () => {
    const data = { medicines, customers, invoices, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geo-pharmacy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ব্যাকআপ ডাউনলোড হয়েছে!');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-sm font-medium shadow-lg flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : toast.type === 'info'
              ? 'bg-sky-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight text-white">
              {settings.shopName || 'Geo Pharmacy'}
            </h1>
            <p className="text-[11px] text-slate-400">স্মার্ট কোড বিলিং ও ইনভেন্টরি</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-2 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
            {settings.autoSync ? (
              <Cloud className="w-3 h-3 text-emerald-400" />
            ) : (
              <CloudOff className="w-3 h-3 text-amber-400" />
            )}
            {medicines.length} কোড
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* ==================== HOME / BILLING TAB ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-4">
            {/* AI & Offline Code Input Box */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  স্মার্ট মেসেজ / কোড স্ক্যানার
                </label>
                <span className="text-[11px] text-slate-400">উদা: S-7 100ml, S-20 ৫০০ গ্রাম</span>
              </div>
              <div className="relative">
                <textarea
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="ওষুধের কোড ও পরিমাণ লিখুন বা মেসেজ পেস্ট করুন..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl p-3 pr-16 text-sm text-white placeholder-slate-500 outline-none resize-none"
                />
                {/* Round AI Button */}
                <button
                  onClick={handleAiScan}
                  disabled={isAiLoading}
                  title="AI স্ক্যান করুন"
                  className="absolute right-2.5 bottom-2.5 w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-center transition active:scale-95 disabled:opacity-60"
                >
                  {isAiLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>AI</span>
                  )}
                </button>
              </div>
              {aiError && (
                <p className="text-xs text-amber-400 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {aiError}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  onClick={handleOfflineScan}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium py-2 rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  অফলাইন স্ক্যান ও যোগ করুন
                </button>
              </div>
            </div>

            {/* Customer Selector */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>কাস্টমার:</span>
              </div>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.due > 0 ? `(বাকি: ${formatMoney(c.due)})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Current Cart / Bill */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-400" />
                  বর্তমান বিল ({cart.length})
                </h2>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="text-xs text-rose-400 hover:text-rose-300"
                  >
                    সব মুছুন
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                  এখনো কোনো ওষুধ যোগ করা হয়নি। উপরে কোড লিখে স্ক্যান করুন।
                </div>
              ) : (
                <div className="divide-y divide-slate-800">
                  {cart.map((item, idx) => (
                    <div key={`${item.medicineId}_${item.variantId}`} className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-400 text-sm">{item.code}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                            {item.variantLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {formatMoney(item.price)} × {item.qty} ={' '}
                          <span className="text-white font-semibold">
                            {formatMoney(item.price * item.qty)}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateCartQty(idx, -1)}
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          onClick={() => updateCartQty(idx, 1)}
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeCartItem(idx)}
                          className="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals & Save */}
              <div className="bg-slate-950/60 border-t border-slate-800 p-4 space-y-2.5">
                <div className="flex justify-between text-sm text-slate-300">
                  <span>সাবটোটাল</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>ডিসকাউন্ট (৳)</span>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right text-sm text-white outline-none"
                  />
                </div>
                <div className="flex justify-between text-base font-bold text-white border-t border-slate-800 pt-2">
                  <span>সর্বমোট</span>
                  <span className="text-emerald-400">{formatMoney(total)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>জমা দিয়েছেন (৳)</span>
                  <input
                    type="number"
                    min="0"
                    placeholder={String(total)}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right text-sm text-white outline-none"
                  />
                </div>
                <button
                  onClick={handleSaveInvoice}
                  className="w-full mt-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.99]"
                >
                  <Save className="w-4 h-4" />
                  বিল / মেমো সেভ করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MEDICINES TAB ==================== */}
        {activeTab === 'medicines' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  placeholder="কোড বা নাম দিয়ে খুঁজুন..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <button
                onClick={openNewMed}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3.5 py-2.5 rounded-xl text-sm flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> নতুন
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredMedicines.map((med) => (
                <div key={med.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400 text-base">{med.code}</span>
                        {med.name && <span className="text-sm text-slate-200">{med.name}</span>}
                        {med.category && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                            {med.category}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {(med.variants || []).map((v) => (
                          <button
                            key={v.id}
                            onClick={() => {
                              handleAddParsedItems([
                                {
                                  medicineId: med.id,
                                  code: med.code,
                                  name: med.name || med.code,
                                  variantId: v.id,
                                  variantLabel: v.label,
                                  price: roundMoney(v.price),
                                  qty: 1,
                                },
                              ]);
                              setActiveTab('home');
                            }}
                            className="text-xs px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 hover:border-emerald-500 text-slate-200 transition"
                          >
                            {v.label ? `${v.label}: ` : 'ডিফল্ট: '}<span className="text-emerald-400 font-semibold">{formatMoney(v.price)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditMed(med)}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteMed(med.id)}
                        className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== CUSTOMERS TAB ==================== */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  placeholder="কাস্টমার খুঁজুন..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <button
                onClick={openNewCust}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3.5 py-2.5 rounded-xl text-sm flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> নতুন
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredCustomers.map((c) => (
                <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{c.name}</h3>
                    {c.phone && <p className="text-xs text-slate-400 mt-0.5">{c.phone}</p>}
                    {c.address && <p className="text-xs text-slate-500">{c.address}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400">মোট বাকি</p>
                      <p className={`text-sm font-bold ${c.due > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {formatMoney(c.due || 0)}
                      </p>
                    </div>
                    <button
                      onClick={() => openEditCust(c)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== INVOICES TAB ==================== */}
        {activeTab === 'invoices' && (
          <div className="space-y-3">
            {invoices.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-500 text-sm">
                এখনো কোনো মেমো সেভ করা হয়নি।
              </div>
            ) : (
              invoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => setPreviewInvoice(inv)}
                  className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-400 text-sm">{inv.invoiceNo}</span>
                      <span className="text-xs text-slate-300">{inv.customerName}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(inv.date).toLocaleString('bn-BD')} • {inv.items.length} আইটেম
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white text-sm">{formatMoney(inv.total)}</p>
                    {inv.due > 0 ? (
                      <span className="text-[10px] text-rose-400">বাকি: {formatMoney(inv.due)}</span>
                    ) : (
                      <span className="text-[10px] text-emerald-400">পরিশোধিত</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== SETTINGS TAB ==================== */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-white">দোকানের তথ্য (ঐচ্ছিক)</h2>
              <input
                value={settings.shopName}
                onChange={(e) => setSettings({ ...settings, shopName: e.target.value })}
                placeholder="দোকানের নাম (যেমন: Geo Pharmacy)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
              <input
                value={settings.shopPhone}
                onChange={(e) => setSettings({ ...settings, shopPhone: e.target.value })}
                placeholder="মোবাইল নম্বর"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
              <input
                value={settings.shopAddress}
                onChange={(e) => setSettings({ ...settings, shopAddress: e.target.value })}
                placeholder="ঠিকানা"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Gemini AI API Key
              </h2>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={settings.geminiApiKey}
                  onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-3 pr-10 py-2 text-sm text-white outline-none"
                />
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                API Key না দিলেও অফলাইন স্মার্ট কোড স্ক্যানার দিয়ে সব কাজ করতে পারবেন।
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-white">ডেটা ব্যাকআপ</h2>
              <button
                onClick={handleExportBackup}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium py-2.5 rounded-xl flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                JSON ব্যাকআপ ডাউনলোড করুন
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800">
        <div className="max-w-3xl mx-auto grid grid-cols-5">
          {[
            { id: 'home', label: 'বিলিং', icon: Home },
            { id: 'medicines', label: 'ওষুধ', icon: Package },
            { id: 'customers', label: 'কাস্টমার', icon: Users },
            { id: 'invoices', label: 'মেমো', icon: FileText },
            { id: 'settings', label: 'সেটিংস', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                  active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== MEDICINE MODAL ==================== */}
      {showMedModal && editingMed && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">
                {editingMed.id ? 'ওষুধ এডিট করুন' : 'নতুন ওষুধ যোগ করুন'}
              </h3>
              <button onClick={() => setShowMedModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              value={editingMed.code}
              onChange={(e) => setEditingMed({ ...editingMed, code: e.target.value })}
              placeholder="ওষুধের কোড (যেমন: S-7)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <input
              value={editingMed.name}
              onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
              placeholder="ওষুধের নাম (ঐচ্ছিক)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">ভ্যারিয়েন্ট ও দাম</span>
                <button
                  onClick={() =>
                    setEditingMed({
                      ...editingMed,
                      variants: [...editingMed.variants, { id: generateId('v'), label: '', price: 0 }],
                    })
                  }
                  className="text-xs text-emerald-400 hover:text-emerald-300"
                >
                  + আরও যোগ করুন
                </button>
              </div>
              {editingMed.variants.map((v, idx) => (
                <div key={v.id} className="flex items-center gap-2">
                  <input
                    value={v.label}
                    onChange={(e) => {
                      const next = [...editingMed.variants];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setEditingMed({ ...editingMed, variants: next });
                    }}
                    placeholder="ওজন/সাইজ (ঐচ্ছিক, যেমন: 100 g)"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none"
                  />
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) => {
                      const next = [...editingMed.variants];
                      next[idx] = { ...next[idx], price: e.target.value };
                      setEditingMed({ ...editingMed, variants: next });
                    }}
                    placeholder="দাম (ঐচ্ছিক)"
                    className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none"
                  />
                  <button
                    onClick={() =>
                      setEditingMed({
                        ...editingMed,
                        variants: editingMed.variants.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={saveMed}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl mt-2"
            >
              সেভ করুন
            </button>
          </div>
        </div>
      )}

      {/* ==================== CUSTOMER MODAL ==================== */}
      {showCustModal && editingCust && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">
                {editingCust.id ? 'কাস্টমার এডিট করুন' : 'নতুন কাস্টমার'}
              </h3>
              <button onClick={() => setShowCustModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              value={editingCust.name}
              onChange={(e) => setEditingCust({ ...editingCust, name: e.target.value })}
              placeholder="নাম"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <input
              value={editingCust.phone}
              onChange={(e) => setEditingCust({ ...editingCust, phone: e.target.value })}
              placeholder="মোবাইল নম্বর (ঐচ্ছিক)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <input
              value={editingCust.address}
              onChange={(e) => setEditingCust({ ...editingCust, address: e.target.value })}
              placeholder="ঠিকানা (ঐচ্ছিক)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <button
              onClick={saveCust}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl mt-2"
            >
              সেভ করুন
            </button>
          </div>
        </div>
      )}

      {/* ==================== INVOICE PREVIEW MODAL ==================== */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-lg">{settings.shopName || 'Geo Pharmacy'}</h3>
                <p className="text-xs text-slate-400">মেমো নং: {previewInvoice.invoiceNo}</p>
              </div>
              <button onClick={() => setPreviewInvoice(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-slate-300 space-y-1">
              <p>কাস্টমার: <span className="font-semibold text-white">{previewInvoice.customerName}</span></p>
              <p>তারিখ: {new Date(previewInvoice.date).toLocaleString('bn-BD')}</p>
            </div>
            <div className="border-t border-b border-slate-800 py-2 space-y-1.5 text-sm">
              {previewInvoice.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>{it.code} ({it.variantLabel}) × {it.qty}</span>
                  <span>{formatMoney(it.price * it.qty)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>সাবটোটাল</span><span>{formatMoney(previewInvoice.subtotal)}</span>
              </div>
              {previewInvoice.discount > 0 && (
                <div className="flex justify-between text-slate-400">
                  <span>ডিসকাউন্ট</span><span>-{formatMoney(previewInvoice.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-white text-base pt-1">
                <span>সর্বমোট</span><span className="text-emerald-400">{formatMoney(previewInvoice.total)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-300">
                <span>জমা: {formatMoney(previewInvoice.paid)}</span>
                <span className={previewInvoice.due > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                  বাকি: {formatMoney(previewInvoice.due)}
                </span>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> প্রিন্ট করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
