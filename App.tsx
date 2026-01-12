
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ViewState, Project, Protocol, ProtocolSection, Attendee, ProtocolItem, DistributionSubscriber, CompanyInfo, UserProfile, Invoice } from './types';
import { DEFAULT_SECTIONS, SUBSCRIPTION_PLANS } from './constants';
import { 
  Building2, 
  FileText, 
  Users, 
  Plus, 
  ChevronRight, 
  LayoutDashboard, 
  LogOut, 
  Check, 
  Printer, 
  Save, 
  Trash2, 
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Send,
  CalendarCheck,
  Download,
  XCircle,
  GripVertical,
  Edit2,
  Share2,
  X,
  UserPlus,
  Copy,
  Search,
  Filter,
  CreditCard,
  Archive,
  MoreVertical,
  Eye,
  CheckCircle2,
  BarChart3,
  TrendingUp,
  DollarSign,
  Shield,
  FileSpreadsheet,
  Settings,
  User,
  History,
  ExternalLink,
  Clock,
  Wand2,
  ChevronDown,
  Lock,
  LogIn,
  ArrowRight,
  AlertTriangle,
  FileSearch,
  CheckCircle
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Declare html2pdf for TypeScript
declare const html2pdf: any;

const CURRENT_USER_NAME = 'Användare';

// --- Extended Types for Admin ---
interface AdminUserEntry {
    id: string;
    name: string;
    email: string;
    company: string;
    plan: string;
    status: 'Active' | 'Inactive';
    orgNumber?: string;
    billingStreet?: string;
    billingPostalCode?: string;
    billingCity?: string;
    billingEmail?: string;
    billingReference?: string;
    phone?: string;
    joinDate: string;
    paymentTerms?: number; // Individual terms
}

// --- Helper Functions ---
const generateUniqueInitials = (name: string, existingStakeholders: { initials: string }[]): string => {
    if (!name) return '';
    
    const parts = name.trim().split(/\s+/);
    let base = '';
    if (parts.length >= 2) {
        base = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    } else if (parts.length === 1 && parts[0].length > 1) {
        base = parts[0].substring(0, 2).toUpperCase();
    } else {
        base = name.substring(0, 2).toUpperCase();
    }

    let result = base;
    let counter = 2;
    const existingSet = new Set(existingStakeholders.map(s => s.initials));

    while (existingSet.has(result)) {
        result = `${base}${counter}`;
        counter++;
    }

    return result;
};

// --- Components ---

// Button Component
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'danger', size?: 'sm' | 'md' | 'lg' }> = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  size = 'md',
  ...props 
}) => {
  const baseStyle = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    secondary: "bg-slate-800 text-white hover:bg-slate-900 shadow-sm",
    outline: "border border-slate-300 bg-transparent hover:bg-slate-100 text-slate-700",
    ghost: "hover:bg-slate-100 text-slate-700",
    success: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- Invoice Preview Component ---
const InvoicePreview: React.FC<{ invoice: Invoice, seller: CompanyInfo, onClose: () => void }> = ({ invoice, seller, onClose }) => {
    const previewRef = useRef<HTMLDivElement>(null);

    const handleDownload = () => {
        if (!previewRef.current) return;
        const element = previewRef.current;
        const opt = {
            margin: 10,
            filename: `Faktura_${invoice.invoiceNumber}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().from(element).save();
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                    <div className="flex items-center gap-2">
                        <FileSearch className="w-5 h-5 text-blue-600" />
                        <h3 className="font-bold text-slate-800">Förhandsgranska Faktura {invoice.invoiceNumber}</h3>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={handleDownload}><Download className="w-4 h-4 mr-2" />Ladda ner PDF</Button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full"><X className="w-5 h-5" /></button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-12 bg-slate-100">
                    <div ref={previewRef} className="bg-white mx-auto shadow-sm p-12 text-slate-800 text-sm leading-relaxed min-h-[297mm] w-[210mm]">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-16">
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 mb-2">FAKTURA</h1>
                                <p className="font-bold text-lg text-blue-600">{seller.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold">Fakturanummer: {invoice.invoiceNumber}</p>
                                <p>Fakturadatum: {invoice.date}</p>
                                <p className="font-bold text-red-600">Förfallodatum: {invoice.dueDate}</p>
                            </div>
                        </div>

                        {/* Addresses */}
                        <div className="grid grid-cols-2 gap-12 mb-16">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Avsändare</p>
                                <p className="font-bold">{seller.name}</p>
                                <p>{seller.address}</p>
                                <p>{seller.postalCode} {seller.city}</p>
                                <p>Org.nr: {seller.orgNumber}</p>
                                <p>Moms.nr: {seller.vatNumber}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Mottagare</p>
                                <p className="font-bold">{invoice.customerCompany}</p>
                                <p>Att: {invoice.customerName}</p>
                                <p>Referens: {invoice.reference || '-'}</p>
                                <p>E-post: {invoice.email}</p>
                            </div>
                        </div>

                        {/* Items Table */}
                        <table className="w-full mb-16">
                            <thead className="border-b-2 border-slate-900">
                                <tr className="text-left">
                                    <th className="py-2">Beskrivning</th>
                                    <th className="py-2">Period</th>
                                    <th className="py-2 text-right">Belopp (exkl. moms)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <tr>
                                    <td className="py-4">Abonnemang: {invoice.planName}</td>
                                    <td className="py-4">{invoice.period}</td>
                                    <td className="py-4 text-right">{invoice.amount} kr</td>
                                </tr>
                            </tbody>
                            <tfoot className="border-t-2 border-slate-900">
                                <tr>
                                    <td colSpan={2} className="py-2 text-right font-medium">Netto</td>
                                    <td className="py-2 text-right">{invoice.amount} kr</td>
                                </tr>
                                <tr>
                                    <td colSpan={2} className="py-2 text-right font-medium">Moms (25%)</td>
                                    <td className="py-2 text-right">{(invoice.amount * 0.25).toFixed(2)} kr</td>
                                </tr>
                                <tr className="text-lg font-bold">
                                    <td colSpan={2} className="py-4 text-right">Att betala</td>
                                    <td className="py-4 text-right">{(invoice.amount * 1.25).toFixed(2)} kr</td>
                                </tr>
                            </tfoot>
                        </table>

                        {/* Footer Info */}
                        <div className="mt-auto pt-12 border-t border-slate-100 grid grid-cols-3 gap-4 text-[10px]">
                            <div>
                                <p className="font-bold">Betalningsinformation</p>
                                <p>Bankgiro: {seller.bankgiro}</p>
                                <p>Referens: {invoice.invoiceNumber}</p>
                            </div>
                            <div>
                                <p className="font-bold">Kontakt</p>
                                <p>{seller.city}</p>
                                <p>support@{seller.name.toLowerCase().replace(/\s/g, '')}.se</p>
                            </div>
                            <div>
                                <p className="font-bold">Företagsuppgifter</p>
                                <p>F-skattesedel finns</p>
                                <p>Säte: {seller.city}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Admin User Edit Modal
const AdminUserModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (user: AdminUserEntry) => void;
    user?: AdminUserEntry | null;
}> = ({ isOpen, onClose, onSave, user }) => {
    const [activeTab, setActiveTab] = useState<'general' | 'billing'>('general');
    const [formData, setFormData] = useState<AdminUserEntry>({
        id: '', name: '', email: '', company: '', plan: 'Årsabonnemang', status: 'Active', orgNumber: '', billingStreet: '', billingPostalCode: '', billingCity: '', billingEmail: '', billingReference: '', phone: '', joinDate: new Date().toISOString().split('T')[0], paymentTerms: 10
    });

    useEffect(() => {
        if (user) {
            setFormData({ ...formData, ...user, paymentTerms: user.paymentTerms || 10 });
        } else {
            setFormData({
                id: Math.random().toString(36).substr(2, 9),
                name: '', email: '', company: '', plan: 'Årsabonnemang', status: 'Active', orgNumber: '', billingStreet: '', billingPostalCode: '', billingCity: '', billingEmail: '', billingReference: '', phone: '', joinDate: new Date().toISOString().split('T')[0], paymentTerms: 10
            });
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-900">{user ? 'Redigera Användare' : 'Lägg till Användare'}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-6 h-6" /></button>
                </div>
                
                <div className="flex bg-slate-50 border-b border-slate-200">
                    <button 
                        onClick={() => setActiveTab('general')}
                        className={`px-6 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'general' ? 'text-blue-600' : 'text-slate-500'}`}
                    >
                        Profil & Kontakt
                        {activeTab === 'general' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
                    </button>
                    <button 
                        onClick={() => setActiveTab('billing')}
                        className={`px-6 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'billing' ? 'text-blue-600' : 'text-slate-500'}`}
                    >
                        Abonnemang & Fakturering
                        {activeTab === 'billing' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {activeTab === 'general' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Namn</label>
                                    <input required type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">E-post</label>
                                    <input required type="email" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Företag</label>
                                    <input required type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Telefon</label>
                                    <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'billing' && (
                        <div className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Abonnemang</label>
                                    <select className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none" value={formData.plan} onChange={e => setFormData({...formData, plan: e.target.value})}>
                                        <option value="Månadsabonnemang">Månadsabonnemang</option>
                                        <option value="Årsabonnemang">Årsabonnemang</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                                    <select className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                                        <option value="Active">Aktiv</option>
                                        <option value="Inactive">Inaktiv / Avslutad</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Organisationsnummer</label>
                                    <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.orgNumber} onChange={e => setFormData({...formData, orgNumber: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fakturareferens</label>
                                    <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="T.ex. Projektnummer eller namn" value={formData.billingReference} onChange={e => setFormData({...formData, billingReference: e.target.value})} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Faktura e-post</label>
                                    <input type="email" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="faktura@foretag.se" value={formData.billingEmail} onChange={e => setFormData({...formData, billingEmail: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Betalningsvillkor (dagar)</label>
                                    <input type="number" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.paymentTerms} onChange={e => setFormData({...formData, paymentTerms: parseInt(e.target.value)})} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fakturaadress (Gata)</label>
                                <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.billingStreet} onChange={e => setFormData({...formData, billingStreet: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Postnummer</label>
                                    <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.billingPostalCode} onChange={e => setFormData({...formData, billingPostalCode: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ort</label>
                                    <input type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.billingCity} onChange={e => setFormData({...formData, billingCity: e.target.value})} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Avbryt</Button>
                        <Button type="submit">Spara Användare</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- MultiSelect Responsibility Component ---
const ResponsibilityPicker: React.FC<{
    value: string;
    options: string[];
    onChange: (newValue: string) => void;
}> = ({ value, options, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selected = value ? value.split(',').map(v => v.trim()).filter(Boolean) : [];

    const toggleOption = (opt: string) => {
        let nextSelected: string[];
        if (selected.includes(opt)) {
            nextSelected = selected.filter(s => s !== opt);
        } else {
            nextSelected = [...selected, opt];
        }
        onChange(nextSelected.join(', '));
    };

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative w-full" ref={containerRef}>
            <button 
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full text-right bg-transparent outline-none font-bold text-slate-800 flex items-center justify-end gap-1 hover:bg-slate-50 rounded px-1 no-print min-h-[24px]"
            >
                <span className="truncate">{value || '-'}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            <div className="hidden print:block text-right font-bold text-slate-800">
                {value || '-'}
            </div>
            {isOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 w-48 max-h-60 overflow-y-auto no-print">
                    <div className="p-1 space-y-0.5">
                        {options.map(opt => (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => toggleOption(opt)}
                                className={`w-full text-left px-3 py-1.5 text-xs rounded flex items-center justify-between hover:bg-slate-50 transition-colors ${selected.includes(opt) ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600'}`}
                            >
                                <span>{opt}</span>
                                {selected.includes(opt) && <Check className="w-3 h-3" />}
                            </button>
                        ))}
                        {options.length === 0 && <div className="p-2 text-xs text-slate-400 italic">Inga alternativ tillgängliga</div>}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Auth Modal ---
const AuthModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserProfile) => void;
  initialMode?: 'login' | 'register';
}> = ({ isOpen, onClose, onLogin, initialMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        setIsLoading(false);
        const isAdmin = email.toLowerCase().includes('admin');
        const role = isAdmin ? 'admin' : 'user';
        const userName = name || (isAdmin ? 'Admin Användare' : 'Ny Användare');
        
        onLogin({
            id: Math.random().toString(36).substr(2, 9),
            name: userName,
            email: email,
            role: role,
            company: 'Mitt Byggbolag AB'
        });
    }, 1500);
  };

  const handleSocialLogin = (provider: string) => {
      setIsLoading(true);
      // Simulate OAuth flow
      setTimeout(() => {
          setIsLoading(false);
          const role = 'user';
          onLogin({
              id: Math.random().toString(36).substr(2, 9),
              name: 'Social Användare',
              email: `user@${provider}.com`,
              role: role,
              company: 'Exempelbolag AB'
          });
      }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-8">
            <div className="text-center mb-8">
                <div className="inline-flex p-3 bg-blue-50 rounded-full mb-4">
                    <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">
                    {mode === 'login' ? 'Välkommen tillbaka' : 'Skapa konto'}
                </h2>
                <p className="text-slate-500 mt-2 text-sm">
                    {mode === 'login' 
                        ? 'Logga in för att hantera dina projekt' 
                        : 'Kom igång med professionella protokoll idag'}
                </p>
            </div>

            <div className="grid gap-3 mb-6">
                <button onClick={() => handleSocialLogin('google')} className="flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700 bg-white">
                    <GoogleIcon /> Fortsätt med Google
                </button>
                <button onClick={() => handleSocialLogin('apple')} className="flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700 bg-white">
                    <AppleIcon /> Fortsätt med Apple
                </button>
                <button onClick={() => handleSocialLogin('microsoft')} className="flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700 bg-white">
                    <MicrosoftIcon /> Fortsätt med Microsoft
                </button>
            </div>

            <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400">Eller</span></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Namn</label>
                        <input 
                            type="text" 
                            required 
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                            placeholder="Förnamn Efternamn"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">E-post</label>
                    <input 
                        type="email" 
                        required 
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                        placeholder="namn@foretag.se"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Lösenord</label>
                    <input 
                        type="password" 
                        required 
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>
                <Button type="submit" disabled={isLoading} className="w-full py-3 text-base">
                    {isLoading ? (
                        <span className="flex items-center gap-2"><Sparkles className="w-4 h-4 animate-spin"/> Bearbetar...</span>
                    ) : (
                        mode === 'login' ? 'Logga in' : 'Skapa konto'
                    )}
                </Button>
            </form>

            <div className="mt-6 text-center text-sm">
                <p className="text-slate-600">
                    {mode === 'login' ? 'Har du inget konto?' : 'Har du redan ett konto?'}
                    <button 
                        onClick={() => setMode(mode === 'login' ? 'register' : 'login')} 
                        className="ml-1 text-blue-600 font-semibold hover:text-blue-700"
                    >
                        {mode === 'login' ? 'Registrera dig' : 'Logga in'}
                    </button>
                </p>
            </div>
        </div>
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span>Skyddad av reCAPTCHA</span>
            <button onClick={onClose} className="hover:text-slate-800">Stäng fönster</button>
        </div>
      </div>
    </div>
  );
};

// --- Icons (Google, Apple, Microsoft) ---
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
      <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
        <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
        <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
        <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
        <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.799 L -6.734 42.379 C -8.804 40.449 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
      </g>
    </svg>
  );
  
  const AppleIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.265 14.805c-1.71 0-2.925-1.02-2.925-2.61 0-1.845 1.545-2.73 3.03-2.73.345 0 .765.045 1.05.105C18.12 7.785 16.635 6.3 14.28 6.3c-1.065 0-2.055.6-2.58 1.155-.54-.6-1.575-1.155-2.58-1.155-2.22 0-4.32 1.77-4.32 4.605 0 2.82 1.77 6.45 4.095 6.45 1.05 0 1.5-.72 2.76-.72 1.215 0 1.62.72 2.745.72 1.83 0 3.03-1.665 3.555-2.715-1.635-.6-2.685-1.53-2.685-1.53zM15.54 4.545c.57-.69.96-1.65.96-2.505 0-.12 0-.24-.015-.36-.93.045-2.055.63-2.625 1.29-.51.585-.945 1.515-.945 2.415 0 .105 0 .21.015.315.93-.06 2.025-.66 2.61-1.155z" fill="currentColor" />
    </svg>
  );
  
  const MicrosoftIcon = () => (
    <svg viewBox="0 0 23 23" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
      <path fill="#f35325" d="M1 1h10v10H1z"/>
      <path fill="#81bc06" d="M12 1h10v10H12z"/>
      <path fill="#05a6f0" d="M1 12h10v10H1z"/>
      <path fill="#ffba08" d="M12 12h10v10H12z"/>
    </svg>
  );

// --- Share Modal ---
const ShareModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    project: Project; 
    protocol: Protocol;
    onDownload: () => void;
    onUpdateProtocol: (p: Protocol) => void;
}> = ({ isOpen, onClose, project, protocol, onDownload, onUpdateProtocol }) => {
  const [isSending, setIsSending] = useState(false);

  if (!isOpen) return null;

  const handleEmail = () => {
    onDownload();

    const attendeeEmails = protocol.attendees
        .filter(a => a.present && a.email)
        .map(a => a.email);
    
    const distListEmails = protocol.distributionList
        .filter(d => d.email)
        .map(d => d.email);

    const allEmails = [...new Set([...attendeeEmails, ...distListEmails])];
    const emailString = allEmails.join(';');

    setTimeout(() => {
        const subject = encodeURIComponent(`Protokoll: ${project.name}`);
        const body = encodeURIComponent("Hej,\n\nHär kommer protokollet från senaste mötet (se bifogad fil från nedladdningar).\n\nMed vänlig hälsning,");
        window.location.href = `mailto:${emailString}?subject=${subject}&body=${body}`;
    }, 1000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Länk kopierad till urklipp!");
  };

  const handleSendViaPortal = () => {
      setIsSending(true);
      setTimeout(() => {
          setIsSending(false);
          const updated = {
              ...protocol,
              isSent: true,
              sentViaPortal: true,
              sentDate: new Date().toISOString().split('T')[0],
              openedByCount: 0 
          };
          onUpdateProtocol(updated);
          alert("Protokollet har skickats via portalen!");
          onClose();
      }, 1500);
  };

  const toggleManualSent = () => {
      const updated = {
          ...protocol,
          isSent: !protocol.isSent,
          sentViaPortal: false,
          sentDate: !protocol.isSent ? new Date().toISOString().split('T')[0] : undefined
      };
      onUpdateProtocol(updated);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-bold mb-4">Dela protokoll</h3>
        
        {protocol.isSent && (
            <div className="mb-4 p-3 bg-green-50 text-green-800 rounded-md text-sm flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                <span>
                    {protocol.sentViaPortal 
                        ? `Skickat via portalen ${protocol.sentDate}` 
                        : `Markerad som skickad ${protocol.sentDate}`}
                </span>
            </div>
        )}

        <div className="space-y-3">
          <Button onClick={handleSendViaPortal} disabled={isSending} className="w-full justify-start bg-indigo-600 hover:bg-indigo-700 text-white relative overflow-hidden">
             {isSending ? (
                 <span className="flex items-center"><Sparkles className="w-4 h-4 mr-2 animate-spin"/> Skickar...</span>
             ) : (
                 <span className="flex items-center">
                    <Send className="w-4 h-4 mr-3" /> 
                    <div className="text-left">
                        <div className="font-semibold">Skicka via Portal</div>
                        <div className="text-[10px] opacity-80 font-normal">Mailas ut & spårar vem som öppnat</div>
                    </div>
                 </span>
             )}
          </Button>

          <div className="border-t border-slate-100 my-2"></div>

          <Button variant="outline" className="w-full justify-start" onClick={handleEmail}>
            <Mail className="w-4 h-4 mr-3" /> E-postutskick (Bifoga PDF)
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={handleCopyLink}>
            <Copy className="w-4 h-4 mr-3" /> Kopiera länk
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={onDownload}>
            <FileText className="w-4 h-4 mr-3" /> Ladda ner som PDF
          </Button>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
            <label className="flex items-center text-sm text-slate-600 cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={protocol.isSent} 
                    onChange={toggleManualSent}
                    className="mr-2 rounded text-blue-600"
                />
                Markera manuellt som skickat
            </label>
            <Button variant="ghost" onClick={onClose}>Stäng</Button>
        </div>
      </div>
    </div>
  );
};

// Admin Portal Component
const AdminPortal: React.FC<{ onBack: () => void, companyInfo: CompanyInfo, onSaveCompanyInfo: (info: CompanyInfo) => void }> = ({ onBack, companyInfo, onSaveCompanyInfo }) => {
    const [activeTab, setActiveTab] = useState<'users' | 'stats' | 'billing' | 'settings'>('stats');
    const [tempInfo, setTempInfo] = useState<CompanyInfo>(companyInfo);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUserEntry | null>(null);
    const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

    const [adminUsers, setAdminUsers] = useState<AdminUserEntry[]>([
        { id: '1', name: 'Erik Eriksson', email: 'erik@byggbolaget.se', company: 'Byggbolaget AB', plan: 'Årsabonnemang', status: 'Active', joinDate: '2023-01-15', billingReference: 'PROJ-99', billingEmail: 'erik@byggbolaget.se', orgNumber: '559000-1122', billingStreet: 'Gärdesvägen 10', billingPostalCode: '112 33', billingCity: 'Stockholm' },
        { id: '2', name: 'Anna Andersson', email: 'anna@konsult.se', company: 'Anna Konsult', plan: 'Månadsabonnemang', status: 'Active', joinDate: '2023-05-01', billingEmail: 'faktura@anna.se' },
        { id: '3', name: 'Lars Larsson', email: 'lars@elteknik.se', company: 'Elteknik i Väst', plan: 'Årsabonnemang', status: 'Inactive', joinDate: '2024-02-10' },
        { id: '4', name: 'Karin Karlsson', email: 'karin@arkitekt.se', company: 'Arkitekterna', plan: 'Årsabonnemang', status: 'Active', joinDate: '2023-11-20', billingReference: 'KV: Arkitekten' },
    ]);

    // Simulated generated invoices based on users
    const [invoices, setInvoices] = useState<Invoice[]>([
        { id: 'inv1', invoiceNumber: 'BMP-1', userId: '1', customerName: 'Erik Eriksson', customerCompany: 'Byggbolaget AB', date: '2024-01-15', dueDate: '2024-01-25', amount: 999, status: 'Betald', period: '2024-01-15 - 2025-01-14', planName: 'Årsabonnemang', reference: 'PROJ-99', email: 'erik@byggbolaget.se' },
        { id: 'inv2', invoiceNumber: 'BMP-2', userId: '2', customerName: 'Anna Andersson', customerCompany: 'Anna Konsult', date: '2024-05-01', dueDate: '2024-05-11', amount: 99, status: 'Skickad', period: 'Maj 2024', planName: 'Månadsabonnemang', reference: '-', email: 'faktura@anna.se' },
        { id: 'inv3', invoiceNumber: 'BMP-3', userId: '4', customerName: 'Karin Karlsson', customerCompany: 'Arkitekterna', date: '2024-05-20', dueDate: '2024-05-30', amount: 999, status: 'Kommande', period: '2024-05-20 - 2025-05-19', planName: 'Årsabonnemang', reference: 'KV: Arkitekten', email: 'karin@arkitekt.se' },
        { id: 'inv4', invoiceNumber: 'BMP-4', userId: '3', customerName: 'Lars Larsson', customerCompany: 'Elteknik i Väst', date: '2024-02-10', dueDate: '2024-02-20', amount: 999, status: 'Fel', period: '2024-02-10 - 2025-02-09', planName: 'Årsabonnemang', reference: '-', email: 'bad-email@' },
    ]);

    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();
        onSaveCompanyInfo(tempInfo);
        alert("Systeminställningar sparade!");
    };

    const handleOpenAddUser = () => {
        setEditingUser(null);
        setIsUserModalOpen(true);
    };

    const handleOpenEditUser = (user: AdminUserEntry) => {
        setEditingUser(user);
        setIsUserModalOpen(true);
    };

    const handleDeleteUser = (userId: string) => {
        if (confirm("Är du säker på att du vill ta bort denna användare?")) {
            setAdminUsers(prev => prev.filter(u => u.id !== userId));
        }
    };

    const handleSaveUser = (userData: AdminUserEntry) => {
        if (editingUser) {
            setAdminUsers(prev => prev.map(u => u.id === userData.id ? userData : u));
        } else {
            setAdminUsers(prev => [...prev, { ...userData, id: Math.random().toString(36).substr(2, 9) }]);
        }
        setIsUserModalOpen(false);
    };

    const handleToggleInvoicePaid = (id: string) => {
        setInvoices(prev => prev.map(inv => {
            if (inv.id === id) {
                return { ...inv, status: inv.status === 'Betald' ? 'Skickad' : 'Betald' };
            }
            return inv;
        }));
    };

    const getStatusStyle = (status: Invoice['status']) => {
        switch (status) {
            case 'Betald': return 'bg-green-100 text-green-700 border-green-200';
            case 'Skickad': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Kommande': return 'bg-slate-100 text-slate-600 border-slate-200';
            case 'Fel': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 pb-12">
            <div className="bg-slate-900 text-white px-6 py-4 shadow-md flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <Shield className="w-6 h-6 text-indigo-400" />
                    <span className="font-bold text-lg">ByggProtokoll Admin</span>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-sm text-slate-300">Inloggad som administratör</div>
                    <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
                        <ChevronRight className="w-4 h-4 rotate-180 mr-2" /> Tillbaka
                    </Button>
                </div>
            </div>

            <div className="flex max-w-7xl mx-auto mt-8 px-4 gap-6">
                <div className="w-64 bg-white rounded-xl shadow-sm h-fit no-print">
                    <div className="p-4">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Meny</h3>
                        <nav className="space-y-1">
                            <button 
                                onClick={() => setActiveTab('stats')}
                                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'stats' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <BarChart3 className="w-4 h-4 mr-3" /> Statistik
                            </button>
                             <button 
                                onClick={() => setActiveTab('users')}
                                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'users' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <Users className="w-4 h-4 mr-3" /> Användarhantering
                            </button>
                             <button 
                                onClick={() => setActiveTab('billing')}
                                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'billing' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <FileSpreadsheet className="w-4 h-4 mr-3" /> Faktureringsunderlag
                            </button>
                            <button 
                                onClick={() => setActiveTab('settings')}
                                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'settings' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <Settings className="w-4 h-4 mr-3" /> Systeminställningar
                            </button>
                        </nav>
                    </div>
                </div>

                <div className="flex-1 space-y-6">
                    {activeTab === 'stats' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Totala Intäkter (Maj)</p>
                                            <h3 className="text-2xl font-bold text-slate-900 mt-2">124 500 kr</h3>
                                        </div>
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <DollarSign className="w-5 h-5 text-green-600" />
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center text-sm text-green-600">
                                        <TrendingUp className="w-4 h-4 mr-1" /> +12% från förra månaden
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Aktiva Kunder</p>
                                            <h3 className="text-2xl font-bold text-slate-900 mt-2">{adminUsers.filter(u => u.status === 'Active').length} st</h3>
                                        </div>
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Users className="w-5 h-5 text-blue-600" />
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center text-sm text-blue-600">
                                        <UserPlus className="w-4 h-4 mr-1" /> +8 nya denna vecka
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Skapade Protokoll</p>
                                            <h3 className="text-2xl font-bold text-slate-900 mt-2">1,240 st</h3>
                                        </div>
                                        <div className="p-2 bg-purple-100 rounded-lg">
                                            <FileText className="w-5 h-5 text-purple-600" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
                             <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-800">Användarhantering</h3>
                                    <p className="text-xs text-slate-500 mt-1">Hantera konton, abonnemang och personliga uppgifter.</p>
                                </div>
                                <Button size="sm" onClick={handleOpenAddUser}><Plus className="w-4 h-4 mr-2"/>Lägg till användare</Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Användare</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Företag</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Plan</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Status</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {adminUsers.map(u => (
                                            <tr key={u.id} className="hover:bg-slate-50 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
                                                            {u.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-slate-900">{u.name}</div>
                                                            <div className="text-slate-500 text-xs">{u.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-slate-700">{u.company}</td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2 py-1 rounded bg-slate-100 text-[10px] font-bold uppercase text-slate-600">{u.plan}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${u.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${u.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                                        {u.status === 'Active' ? 'Aktiv' : 'Inaktiv'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => handleOpenEditUser(u)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Redigera">
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button onClick={() => handleDeleteUser(u.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Ta bort">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'billing' && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-300">
                             <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-800">Faktureringsunderlag</h3>
                                    <p className="text-xs text-slate-500 mt-1">Hanterar BMP-serien och automatiska utskick.</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2"/>Exportera CSV</Button>
                                    <Button size="sm"><Plus className="w-4 h-4 mr-2"/>Skapa manuell faktura</Button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Nr</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Kund / Period</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Referens</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Belopp</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Status</th>
                                            <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {invoices.map(inv => (
                                            <tr key={inv.id} className="hover:bg-slate-50 transition-colors group">
                                                <td className="px-6 py-4 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-900">{inv.customerCompany}</div>
                                                    <div className="text-slate-500 text-xs">{inv.period}</div>
                                                </td>
                                                <td className="px-6 py-4 text-slate-600 text-xs">
                                                    <div className="font-medium text-slate-700">{inv.reference}</div>
                                                    <div>{inv.email}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-900">{inv.amount} kr</div>
                                                    <div className="text-[10px] text-slate-400">Exkl. moms</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold border ${getStatusStyle(inv.status)}`}>
                                                        {inv.status === 'Fel' && <AlertTriangle className="w-3 h-3 mr-1" />}
                                                        {inv.status === 'Betald' && <CheckCircle className="w-3 h-3 mr-1" />}
                                                        {inv.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button 
                                                            onClick={() => setViewingInvoice(inv)}
                                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                                                            title="Visa faktura"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                        {inv.status !== 'Betald' && (
                                                            <button 
                                                                onClick={() => handleToggleInvoicePaid(inv.id)}
                                                                className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" 
                                                                title="Markera som betald"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-slate-400" />
                                    Fakturauppgifter (Säljare)
                                </h3>
                                <p className="text-slate-500 mb-8 text-sm">Fyll i de uppgifter som ska stå som avsändare på fakturorna som genereras till era kunder.</p>
                                
                                <form onSubmit={handleSaveSettings} className="space-y-6 max-w-2xl">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Företagsnamn</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.name} 
                                                onChange={e => setTempInfo({...tempInfo, name: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Organisationsnummer</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.orgNumber}
                                                onChange={e => setTempInfo({...tempInfo, orgNumber: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Adress</label>
                                        <input 
                                            type="text" 
                                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                            value={tempInfo.address}
                                            onChange={e => setTempInfo({...tempInfo, address: e.target.value})}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Postnummer</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.postalCode}
                                                onChange={e => setTempInfo({...tempInfo, postalCode: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Ort</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.city}
                                                onChange={e => setTempInfo({...tempInfo, city: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Bankgiro / Plusgiro</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.bankgiro}
                                                onChange={e => setTempInfo({...tempInfo, bankgiro: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Momsregistreringsnummer</label>
                                            <input 
                                                type="text" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.vatNumber}
                                                onChange={e => setTempInfo({...tempInfo, vatNumber: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-slate-100">
                                        <h4 className="font-bold text-slate-800 mb-4">Generella Betalningsvillkor</h4>
                                        <div className="max-w-xs">
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Standard (dagar)</label>
                                            <input 
                                                type="number" 
                                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white" 
                                                value={tempInfo.defaultPaymentTerms || 10}
                                                onChange={e => setTempInfo({...tempInfo, defaultPaymentTerms: parseInt(e.target.value)})}
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-4 flex justify-end">
                                        <Button type="submit">Spara alla systeminställningar</Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <AdminUserModal 
                isOpen={isUserModalOpen} 
                onClose={() => setIsUserModalOpen(false)} 
                user={editingUser}
                onSave={handleSaveUser}
            />

            {viewingInvoice && (
                <InvoicePreview 
                    invoice={viewingInvoice} 
                    seller={companyInfo} 
                    onClose={() => setViewingInvoice(null)} 
                />
            )}
        </div>
    );
};

// Invoice Modal
const InvoiceModal: React.FC<{ isOpen: boolean; onClose: () => void; planName: string; price: string }> = ({ isOpen, onClose, planName, price }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-8 max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-2">Fakturauppgifter</h2>
                <p className="text-slate-500 mb-6">För {planName} ({price} exkl. moms)</p>
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Tack! Faktura skickas."); onClose(); }}>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Företagsnamn</label>
                        <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Organisationsnummer</label>
                        <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Fakturaadress (Gata)</label>
                        <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Postnummer</label>
                            <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Ort</label>
                            <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Faktura e-post</label>
                        <input required type="email" placeholder="faktura@foretag.se" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Referens <span className="text-slate-400 font-normal">(Valfritt)</span></label>
                        <input type="text" placeholder="T.ex. projektnummer" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Avbryt</Button>
                        <Button type="submit">Slutför köp</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// User Portal Component
const UserPortal: React.FC<{ onBack: () => void, onLogout: () => void, currentUser: UserProfile | null }> = ({ onBack, onLogout, currentUser }) => {
    const [activeTab, setActiveTab] = useState<'subscription' | 'billing' | 'account'>('subscription');
    
    const invoices = [
        { id: '2024-001', date: '2024-05-01', description: 'Årsabonnemang 2024', amount: '999 kr', status: 'Betald' },
        { id: '2023-042', date: '2023-05-01', description: 'Årsabonnemang 2023', amount: '999 kr', status: 'Betald' },
    ];

    return (
        <div className="min-h-screen bg-slate-100 pb-12">
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 py-8">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold">
                                {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Mitt Konto</h1>
                                <p className="text-slate-500">Inloggad som: {currentUser?.email || 'anvandare@foretag.se'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" onClick={onBack}>
                                <ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Tillbaka
                            </Button>
                            <Button variant="danger" onClick={onLogout} size="sm">
                                <LogOut className="w-4 h-4 mr-2" /> Logga ut
                            </Button>
                        </div>
                    </div>
                    <div className="flex border-b border-slate-200 gap-8">
                        <button 
                            onClick={() => setActiveTab('subscription')}
                            className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'subscription' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Abonnemang
                            {activeTab === 'subscription' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
                        </button>
                        <button 
                            onClick={() => setActiveTab('billing')}
                            className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'billing' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Fakturor & Betalning
                            {activeTab === 'billing' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
                        </button>
                        <button 
                            onClick={() => setActiveTab('account')}
                            className={`pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'account' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            Inställningar
                            {activeTab === 'account' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 mt-8">
                {activeTab === 'subscription' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Aktuellt Abonnemang</p>
                                <h3 className="text-xl font-bold">Årsabonnemang</h3>
                                <p className="text-slate-500 text-sm">Nästa förnyelse: 2025-05-01 (999 kr)</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-bold rounded-full">Aktivt</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h4 className="font-bold mb-4">Byt Plan</h4>
                                <p className="text-sm text-slate-500 mb-6">Välj ett annat abonnemang som passar dina behov bättre.</p>
                                <Button variant="outline" className="w-full">Se tillgängliga planer</Button>
                            </div>
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h4 className="font-bold mb-4 text-red-600">Avsluta Abonnemang</h4>
                                <p className="text-sm text-slate-500 mb-6">Ditt abonnemang kommer att avslutas vid nästa faktureringsperiod.</p>
                                <Button variant="danger" className="w-full">Avbryt medlemskap</Button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'billing' && (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold">Fakturahistorik</h3>
                            <Button variant="ghost" size="sm" className="text-blue-600">Ladda ner alla (ZIP)</Button>
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-medium">
                                <tr>
                                    <th className="px-6 py-3">Datum</th>
                                    <th className="px-6 py-3">Beskrivning</th>
                                    <th className="px-6 py-3">Belopp</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoices.map(inv => (
                                    <tr key={inv.id}>
                                        <td className="px-6 py-4">{inv.date}</td>
                                        <td className="px-6 py-4 font-medium">{inv.description}</td>
                                        <td className="px-6 py-4">{inv.amount}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-slate-400 hover:text-blue-600 p-1">
                                                <Download size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'account' && (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                        <h3 className="text-xl font-bold mb-6">Kontoinställningar</h3>
                        <form className="space-y-6 max-w-lg" onSubmit={(e) => { e.preventDefault(); alert("Inställningar sparade!"); }}>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Namn</label>
                                <input type="text" defaultValue={currentUser?.name} className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">E-post</label>
                                <input type="email" defaultValue={currentUser?.email} className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Företag</label>
                                <input type="text" defaultValue={currentUser?.company || 'Byggbolaget AB'} className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white" />
                            </div>
                            <div className="pt-4 flex justify-end">
                                <Button type="submit">Spara Profil</Button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

// Project Modal Component
const ProjectModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  initialData?: Project | null;
  initialTab?: 'info' | 'stakeholders';
}> = ({ isOpen, onClose, onSave, initialData, initialTab = 'info' }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'stakeholders'>(initialTab);
  const [formData, setFormData] = useState<Project>({
    id: '', name: '', address: '', projectNumber: '', realEstateDesignation: '', client: '', description: '', status: 'Active', stakeholders: []
  });

  useEffect(() => {
    setActiveTab(initialTab);
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        id: '', name: '', address: '', projectNumber: '', realEstateDesignation: '', client: '', description: '', status: 'Active', stakeholders: []
      });
    }
  }, [initialData, isOpen, initialTab]);

  const addStakeholder = () => {
    setFormData(prev => ({
      ...prev,
      stakeholders: [...prev.stakeholders, {
        id: Math.random().toString(36).substr(2, 9), role: '', name: '', email: '', initials: '', company: '', present: false
      }]
    }));
  };

  const updateStakeholder = (index: number, field: keyof Attendee, value: any) => {
    const newStakeholders = [...formData.stakeholders];
    if (field === 'name') {
        const initials = generateUniqueInitials(value, newStakeholders.filter((_, i) => i !== index));
        newStakeholders[index] = { ...newStakeholders[index], name: value, initials: initials };
    } else {
        newStakeholders[index] = { ...newStakeholders[index], [field]: value };
    }
    setFormData(prev => ({ ...prev, stakeholders: newStakeholders }));
  };

  const removeStakeholder = (index: number) => {
    const newStakeholders = [...formData.stakeholders];
    newStakeholders.splice(index, 1);
    setFormData(prev => ({ ...prev, stakeholders: newStakeholders }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-900">{initialData ? 'Redigera Projekt' : 'Nytt Projekt'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex border-b border-slate-200 mb-6">
          <button className={`px-4 py-2 text-sm font-medium ${activeTab === 'info' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setActiveTab('info')}>Grundinformation</button>
          <button className={`px-4 py-2 text-sm font-medium ${activeTab === 'stakeholders' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setActiveTab('stakeholders')}>Deltagarlista</button>
        </div>
        {activeTab === 'info' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Projektnamn</label>
              <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.name || ''} onChange={e => setFormData(prev => ({...prev, name: e.target.value}))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Fastighetsbeteckning</label>
                 <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.realEstateDesignation || ''} onChange={e => setFormData(prev => ({...prev, realEstateDesignation: e.target.value}))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Projektnummer</label>
                <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.projectNumber || ''} onChange={e => setFormData(prev => ({...prev, projectNumber: e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Adress</label>
              <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.address || ''} onChange={e => setFormData(prev => ({...prev, address: e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Beställare</label>
              <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.client || ''} onChange={e => setFormData(prev => ({...prev, client: e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Projektstatus</label>
              <select className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.status} onChange={e => setFormData(prev => ({...prev, status: e.target.value as 'Active' | 'Archived'}))}>
                  <option value="Active">Pågående</option>
                  <option value="Archived">Avsluta och arkivera</option>
              </select>
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Beskrivning</label>
               <textarea className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" rows={3} value={formData.description || ''} onChange={e => setFormData(prev => ({...prev, description: e.target.value}))} />
            </div>
          </div>
        )}
        {activeTab === 'stakeholders' && (
          <div>
            <div className="flex justify-between items-center mb-4">
               <p className="text-sm text-slate-500">Dessa personer kan enkelt läggas till i nya protokoll.</p>
               <Button size="sm" onClick={addStakeholder} variant="outline"><Plus className="w-3 h-3 mr-1" /> Lägg till</Button>
            </div>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
               {formData.stakeholders.length === 0 && <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed rounded-lg">Inga deltagare inlagda än.</div>}
               {formData.stakeholders.map((person, index) => (
                  <div key={person.id} className="grid grid-cols-[80px_1fr_60px_1fr_auto] gap-2 items-center bg-slate-50 p-2 rounded text-sm">
                     <input className="bg-white border border-slate-200 rounded px-2 py-1 w-full" placeholder="Roll" value={person.role} onChange={e => updateStakeholder(index, 'role', e.target.value)} />
                     <input className="bg-white border border-slate-200 rounded px-2 py-1 w-full" placeholder="Namn" value={person.name} onChange={e => updateStakeholder(index, 'name', e.target.value)} />
                     <input className="bg-white border border-slate-200 rounded px-2 py-1 w-full text-center uppercase" placeholder="Init" maxLength={3} value={person.initials} onChange={e => updateStakeholder(index, 'initials', e.target.value)} />
                     <input className="bg-white border border-slate-200 rounded px-2 py-1 w-full" placeholder="Företag" value={person.company} onChange={e => updateStakeholder(index, 'company', e.target.value)} />
                     <button onClick={() => removeStakeholder(index)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
               ))}
            </div>
          </div>
        )}
        <div className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <Button variant="outline" onClick={onClose}>Avbryt</Button>
          <Button onClick={() => { if(!formData.name) return alert('Namn krävs'); onSave(formData as Project); }}>Spara Projekt</Button>
        </div>
      </div>
    </div>
  );
};

// --- Views ---

const LandingPage: React.FC<{ onLoginClick: () => void, onRegisterClick: () => void }> = ({ onLoginClick, onRegisterClick }) => {
  const [invoiceModal, setInvoiceModal] = useState<{open: boolean, plan: string, price: string}>({ open: false, plan: '', price: '' });
  const handleBuy = (plan: string, price: string) => setInvoiceModal({ open: true, plan, price });
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-slate-900 text-white py-6 sticky top-0 z-40 shadow-md">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Building2 className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold tracking-tight">ByggProtokoll.se</span>
          </div>
          <div className="flex items-center gap-4">
              <button onClick={onLoginClick} className="text-slate-300 hover:text-white font-medium text-sm transition-colors">Logga in</button>
              <Button variant="primary" onClick={onRegisterClick}>Kom igång</Button>
          </div>
        </div>
      </header>
      <main>
        <section className="py-24 text-center px-4 relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-5 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-8 tracking-tight leading-tight">
              Effektiva byggmöten <br/><span className="text-blue-600">börjar här</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-12 leading-relaxed">
              Skapa professionella, strukturerade byggmötesprotokoll på minuter. Anpassad för svensk byggstandard och designad för moderna projektledare.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button onClick={onRegisterClick} size="lg" className="text-lg px-8 py-4 shadow-xl shadow-blue-200">
                    Testa gratis demo <ArrowRight className="ml-2 w-5 h-5"/>
                </Button>
                <Button onClick={onLoginClick} variant="outline" size="lg" className="text-lg px-8 py-4 bg-white">
                    Logga in
                </Button>
            </div>
          </div>
        </section>
        <section className="bg-slate-50 py-20 px-4 border-t border-slate-200">
          <div className="container mx-auto max-w-6xl text-center">
            <h2 className="text-3xl font-bold mb-12">Våra abonnemang</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div key={plan.id} className={`bg-white p-8 rounded-2xl shadow-xl border flex flex-col relative overflow-hidden hover:-translate-y-1 transition-transform duration-300 text-left ${plan.id === 'yearly' ? 'border-blue-200 ring-4 ring-blue-50' : 'border-slate-100'}`}>
                  {plan.id === 'yearly' && <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">MEST PRISVÄRD</div>}
                  <div className="mb-4"><h3 className="text-2xl font-bold text-slate-900">{plan.name}</h3><p className="text-slate-500 mt-2">För aktiva företag</p></div>
                  <div className="mb-8"><span className="text-4xl font-extrabold">{plan.price} kr</span><span className="text-slate-500">/{plan.interval}</span></div>
                  <ul className="space-y-4 mb-8 flex-1">{plan.features.map((feature, i) => (<li key={i} className="flex items-center space-x-3"><Check className="w-5 h-5 text-green-500" /><span>{feature}</span></li>))}</ul>
                  <Button onClick={() => handleBuy(plan.name, `${plan.price} kr/${plan.interval}`)} variant={plan.id === 'yearly' ? 'primary' : 'outline'} className="w-full">Välj {plan.name}</Button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <InvoiceModal isOpen={invoiceModal.open} onClose={() => setInvoiceModal({...invoiceModal, open: false})} planName={invoiceModal.plan} price={invoiceModal.price} />
      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="container mx-auto grid md:grid-cols-3 gap-8">
          <div><h4 className="text-white font-bold mb-4">ByggProtokoll.se</h4><p className="text-sm">Sveriges smidigaste verktyg för att skapa byggmötesprotokoll.</p></div>
          <div>
            <h4 className="text-white font-bold mb-4">Kontakt</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2"><Mail size={16}/> support@byggprotokolldirekt.se</li>
              <li className="flex items-center gap-2"><Phone size={16}/> 08-123 456 78</li>
              <li className="flex items-center gap-2"><MapPin size={16}/> Storgatan 1, 111 22 Stockholm</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Dashboard: React.FC<{ 
  projects: Project[], onCreateProject: () => void, onEditProject: (p: Project) => void, onSelectProject: (p: Project) => void, onToggleStatus: (p: Project) => void
}> = ({ projects, onCreateProject, onEditProject, onSelectProject, onToggleStatus }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Archived'>('Active');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.projectNumber.toLowerCase().includes(searchQuery.toLowerCase()) || p.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    const handleClickOutside = () => setOpenDropdownId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">Mina Projekt</h1><p className="text-slate-500">Hantera dina byggprojekt</p></div>
        <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="text" placeholder="Sök projekt..." className="pl-9 pr-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full bg-white" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div>
            <div className="relative"><Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><select className="pl-9 pr-8 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}><option value="Active">Pågående</option><option value="Archived">Arkiv</option><option value="All">Alla</option></select></div>
            <Button onClick={onCreateProject}><Plus className="w-4 h-4 mr-2" />Nytt Projekt</Button>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div key={project.id} className="group bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all flex flex-col justify-between relative">
            <div onClick={() => onSelectProject(project)} className="cursor-pointer flex-1">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors"><Briefcase className="w-6 h-6 text-blue-600" /></div>
                <div className="relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === project.id ? null : project.id); }} className={`px-2 py-1 rounded text-xs font-medium border cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1 ${project.status === 'Active' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{project.status === 'Active' ? 'Pågående' : 'Arkiverad'}<MoreVertical className="w-3 h-3" /></button>
                    {openDropdownId === project.id && (
                        <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-20 w-48 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                             <div className="p-1">
                                <button onClick={(e) => { e.stopPropagation(); if (project.status !== 'Active') onToggleStatus(project); setOpenDropdownId(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 rounded flex items-center">{project.status === 'Active' && <Check className="w-3 h-3 mr-2 text-green-600"/>}Pågående</button>
                                <button onClick={(e) => { e.stopPropagation(); if (project.status !== 'Archived') onToggleStatus(project); setOpenDropdownId(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 rounded flex items-center text-red-600">{project.status === 'Archived' && <Check className="w-3 h-3 mr-2"/>}Avsluta och arkivera</button>
                             </div>
                        </div>
                    )}
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">{project.name}</h3>
              <div className="space-y-2 text-sm">
                 <div className="flex justify-between"><span className="text-slate-500">Fastighet:</span><span className="font-medium text-slate-900">{project.realEstateDesignation || '-'}</span></div>
                 <div className="flex justify-between"><span className="text-slate-500">Adress:</span><span className="font-medium text-slate-900">{project.address || '-'}</span></div>
                 <div className="flex justify-between"><span className="text-slate-500">Beställare:</span><span className="font-medium text-slate-900">{project.client || '-'}</span></div>
                 <div className="flex justify-between"><span className="text-slate-500">Projekt nr:</span><span className="font-medium font-mono text-slate-900">{project.projectNumber || '-'}</span></div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button onClick={() => onSelectProject(project)} className="flex items-center text-blue-600 font-medium text-sm hover:underline">Öppna projekt<ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" /></button>
              <button onClick={(e) => { e.stopPropagation(); onEditProject(project); }} className="text-slate-400 hover:text-blue-600 p-2 rounded hover:bg-slate-50 transition-colors" title="Redigera projekt"><Edit2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {filteredProjects.length === 0 && <div className="col-span-full text-center py-20 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200"><Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" /><h3 className="text-lg font-medium text-slate-900">Inga projekt hittades</h3><p className="text-slate-500 mb-6">Prova att ändra sökning eller skapa ett nytt.</p><Button onClick={onCreateProject} variant="outline">Skapa projekt</Button></div>}
      </div>
    </div>
  );
};

const ProjectDetails: React.FC<{ 
  project: Project, protocols: Protocol[], onBack: () => void, onCreateProtocol: () => void, onSelectProtocol: (p: Protocol) => void, onManageStakeholders: () => void, onUpdateProtocolStatus: (protocol: Protocol, isSent: boolean) => void, onDeleteProtocol: (id: string) => void
}> = ({ project, protocols, onBack, onCreateProtocol, onSelectProtocol, onManageStakeholders, onUpdateProtocolStatus, onDeleteProtocol }) => {
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 text-sm flex items-center mb-2"><ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Tillbaka till översikt</button>
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-slate-500">
                {[project.projectNumber, project.address].filter(s => s && s.trim()).join(' • ')}
            </p>
          </div>
          <Button onClick={onCreateProtocol}><Plus className="w-4 h-4 mr-2" />Skapa protokoll för nästa byggmöte</Button>
        </div>
      </div>
      <div className="grid lg:grid-cols-[1fr_300px] gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit">
          <div className="p-6 border-b border-slate-200 bg-slate-50"><h2 className="font-bold text-slate-800">Protokoll</h2></div>
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-200">
              <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Nr</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Datum</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 hidden md:table-cell">Tid</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 hidden md:table-cell">Plats</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Utskickat</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {protocols.map((protocol) => (
                <tr key={protocol.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">#{protocol.meetingNumber}</td>
                  <td className="px-6 py-4 text-slate-600">{protocol.date}</td>
                  <td className="px-6 py-4 text-slate-600 hidden md:table-cell">{protocol.time || '-'}</td>
                  <td className="px-6 py-4 text-slate-600 hidden md:table-cell">{protocol.location}</td>
                  <td className="px-6 py-4">
                    <select 
                        className={`text-xs font-medium px-2 py-1 rounded border ${protocol.isSent ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                        value={protocol.isSent ? 'sent' : 'unsent'}
                        onChange={(e) => onUpdateProtocolStatus(protocol, e.target.value === 'sent')}
                    >
                        <option value="unsent">Ej skickad</option>
                        <option value="sent">Skickad</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-4">
                      <button 
                        onClick={() => onSelectProtocol(protocol)} 
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
                      >
                        Öppna <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                      {confirmingDeleteId === protocol.id ? (
                           <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                               <span className="text-[10px] font-bold text-red-600 uppercase tracking-tighter">Radera?</span>
                               <button onClick={(e) => { e.stopPropagation(); onDeleteProtocol(protocol.id); setConfirmingDeleteId(null); }} className="p-1 text-green-600 hover:bg-green-50 rounded shadow-sm border border-green-100"><Check className="w-4 h-4"/></button>
                               <button onClick={(e) => { e.stopPropagation(); setConfirmingDeleteId(null); }} className="p-1 text-slate-400 hover:bg-slate-50 rounded shadow-sm border border-slate-100"><X className="w-4 h-4"/></button>
                           </div>
                       ) : (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setConfirmingDeleteId(protocol.id); }} 
                            className="text-red-500 hover:text-red-700 font-medium text-sm"
                          >
                            Ta bort
                          </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {protocols.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500">Inga protokoll skapade än.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit">
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center"><h2 className="font-bold text-slate-800 flex items-center gap-2"><Users className="w-4 h-4 text-slate-500" />Deltagarlista</h2><Button variant="ghost" size="sm" onClick={onManageStakeholders} className="text-xs">Hantera</Button></div>
            <div className="p-4">
                {project.stakeholders.length === 0 ? (<p className="text-sm text-slate-500 italic text-center py-4">Inga deltagare i deltagarlistan.</p>) : (
                    <ul className="space-y-3">
                        {project.stakeholders.map(s => (<li key={s.id} className="text-sm border-b border-slate-100 last:border-0 pb-2 last:pb-0"><div className="flex justify-between"><span className="font-semibold text-slate-800">{s.name}</span><span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{s.role}</span></div><div className="text-slate-500 text-xs mt-0.5">{s.company} • {s.email}</div></li>))}
                    </ul>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

// Protocol Editor Component
const ProtocolEditor: React.FC<{
  protocol: Protocol;
  project: Project;
  onSave: (p: Protocol) => void;
  onBack: () => void;
  currentUser: UserProfile | null;
}> = ({ protocol, project, onSave, onBack, currentUser }) => {
  const [data, setData] = useState<Protocol>(protocol);
  const [isSaving, setIsSaving] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const documentRef = useRef<HTMLDivElement>(null);
  const [thinkingItemId, setThinkingItemId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const responsibilityOptions = [...new Set([
    'INFO',
    ...project.stakeholders.map(s => s.initials).filter(Boolean),
    ...data.attendees.map(a => a.initials).filter(Boolean)
  ])];

  const handleAiPolish = async (sectionIndex: number, itemIndex: number, itemId: string, text: string) => {
    if (!text || text.length < 5 || !process.env.API_KEY) return;
    setThinkingItemId(itemId);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Du är en expert på svenska byggmötesprotokoll. Förbättra följande punkt så den blir professionell, juridiskt tydlig och koncis enligt svensk branschstandard (AMA/AB04/ABT06). Svara ENDAST med den förbättrade texten, inga inledningar eller kommentarer. Text: "${text}"`;
        const result = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: prompt });
        const improvedText = result.text?.trim() || text;
        setData(prev => ({
            ...prev,
            sections: prev.sections.map((s, sIdx) => sIdx === sectionIndex ? { ...s, items: s.items.map((it, iIdx) => iIdx === itemIndex ? { ...it, text: improvedText } : it) } : s)
        }));
    } catch (e) { 
        console.error("AI Error:", e);
        alert("Kunde inte förbättra texten just nu. Kontrollera din internetanslutning.");
    } finally { 
        setThinkingItemId(null); 
    }
  };

  const handleDownloadPDF = () => {
    if (!documentRef.current) return;
    if (typeof html2pdf === 'undefined') { alert("PDF biblioteket laddades inte korrekt."); return; }
    const element = documentRef.current;
    const filename = `${project.name} - Protokoll nr ${data.meetingNumber} - ${data.date}.pdf`;
    const opt = { margin: 10, filename, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
    html2pdf().from(element).save();
  };

  const updateField = (field: keyof Protocol, value: any) => setData(prev => ({ ...prev, [field]: value }));
  const handleSave = () => { setIsSaving(true); setTimeout(() => { onSave(data); setIsSaving(false); }, 800); };

  // --- Attendee Handlers ---
  const addAttendee = () => {
    const newAttendee: Attendee = { id: Math.random().toString(36).substr(2, 9), role: '', name: '', email: '', initials: '', company: '', present: true };
    setData(prev => ({ ...prev, attendees: [...prev.attendees, newAttendee] }));
  };

  const importProjectStakeholders = () => {
    if (project.stakeholders?.length > 0) {
       const existingEmails = new Set(data.attendees.map(a => a.email).filter(Boolean));
       const newAttendees = project.stakeholders.filter(s => !existingEmails.has(s.email)).map(s => ({ ...s, id: `imported-${Date.now()}-${s.id}`, present: true }));
       if (newAttendees.length === 0) { alert("Alla deltagare finns redan."); return; }
       setData(prev => ({ ...prev, attendees: [...prev.attendees, ...newAttendees] }));
    } else { alert("Inga deltagare finns sparade på projektet."); }
  };

  const updateAttendee = (index: number, field: keyof Attendee, value: any) => {
    setData(prev => {
        // Om användaren bockar ur närvaro, flytta personen till sändlistan
        if (field === 'present' && value === false) {
            const personToMove = prev.attendees[index];
            const newAttendeeList = prev.attendees.filter((_, i) => i !== index);
            const newDistroItem: DistributionSubscriber = {
                id: personToMove.id,
                name: personToMove.name,
                email: personToMove.email,
                company: personToMove.company,
                initials: personToMove.initials
            };
            return {
                ...prev,
                attendees: newAttendeeList,
                distributionList: [...prev.distributionList, newDistroItem]
            };
        }

        const newAttendees = [...prev.attendees];
        if (field === 'name') {
             const existingForUniqueness = [
                 ...newAttendees.filter((_, i) => i !== index),
                 ...prev.distributionList
             ];
             const initials = generateUniqueInitials(value, existingForUniqueness);
             newAttendees[index] = { ...newAttendees[index], name: value, initials: initials };
        } else { newAttendees[index] = { ...newAttendees[index], [field]: value }; }
        return { ...prev, attendees: newAttendees };
    });
  };

  const removeAttendee = (index: number) => setData(prev => ({ ...prev, attendees: prev.attendees.filter((_, i) => i !== index) }));

  // --- Distribution List Handlers ---
  const addDistro = () => {
    const newDistro: DistributionSubscriber = { id: Math.random().toString(36).substr(2, 9), name: '', company: '', email: '', initials: '' };
    setData(prev => ({ ...prev, distributionList: [...prev.distributionList, newDistro] }));
  };

  const updateDistro = (index: number, field: keyof DistributionSubscriber, value: any) => {
    setData(prev => {
        const newDistro = [...prev.distributionList];
        if (field === 'name') {
            const existingForUniqueness = [
                ...prev.attendees,
                ...newDistro.filter((_, i) => i !== index)
            ];
            const initials = generateUniqueInitials(value, existingForUniqueness);
            newDistro[index] = { ...newDistro[index], name: value, initials: initials };
        } else {
            newDistro[index] = { ...newDistro[index], [field]: value };
        }
        return { ...prev, distributionList: newDistro };
    });
  };

  const markDistroAsPresent = (index: number) => {
      setData(prev => {
          const personToMove = prev.distributionList[index];
          const newDistroList = prev.distributionList.filter((_, i) => i !== index);
          const newAttendee: Attendee = {
              id: personToMove.id,
              name: personToMove.name,
              email: personToMove.email,
              company: personToMove.company,
              initials: personToMove.initials,
              role: 'K',
              present: true
          };
          return {
              ...prev,
              distributionList: newDistroList,
              attendees: [...prev.attendees, newAttendee]
          };
      });
  };

  const removeDistro = (index: number) => setData(prev => ({ ...prev, distributionList: prev.distributionList.filter((_, i) => i !== index) }));

  // --- Section Handlers ---
  const addSection = () => {
      const newSection: ProtocolSection = { id: Math.random().toString(36).substr(2, 9), title: 'Ny Rubrik', items: [] };
      setData(prev => ({ ...prev, sections: [...prev.sections, newSection] }));
  };
  
  const initiateRemoveSection = (sectionId: string) => { setConfirmingDeleteId(sectionId); };
  const executeRemoveSection = (sectionId: string) => { setData(prev => ({ ...prev, sections: prev.sections.filter(s => s.id !== sectionId) })); setConfirmingDeleteId(null); };
  const cancelRemoveSection = () => { setConfirmingDeleteId(null); };
  const updateSectionTitle = (index: number, title: string) => setData(prev => ({ ...prev, sections: prev.sections.map((s, i) => i === index ? { ...s, title } : s) }));

  // --- Item Handlers ---
  const addItem = (sectionIndex: number) => {
    setData(prev => {
        const newSections = [...prev.sections];
        const section = { ...newSections[sectionIndex] };
        const currentMeetingItems = section.items.filter(i => i.originalMeetingNumber === prev.meetingNumber);
        const newItemNumber = currentMeetingItems.reduce((max, item) => Math.max(max, item.itemNumber), 0) + 1;
        section.items = [...section.items, { id: Math.random().toString(36).substr(2, 9), originalMeetingNumber: prev.meetingNumber, itemNumber: newItemNumber, text: '', responsibility: '', status: 'Open' }];
        newSections[sectionIndex] = section;
        return { ...prev, sections: newSections };
    });
  };
  const updateItem = (sectionIndex: number, itemIndex: number, field: keyof ProtocolItem, value: any) => {
    setData(prev => {
        const newSections = [...prev.sections];
        const section = { ...newSections[sectionIndex] };
        const items = [...section.items];
        const item = { ...items[itemIndex] };
        if (field === 'status') {
           item.status = value;
           if (value === 'Closed') { item.closedDate = new Date().toISOString().split('T')[0]; item.closedAtMeetingNumber = prev.meetingNumber; }
           else { item.closedDate = undefined; item.closedAtMeetingNumber = undefined; }
        } else { (item as any)[field] = value; }
        items[itemIndex] = item;
        section.items = items;
        newSections[sectionIndex] = section;
        return { ...prev, sections: newSections };
    });
  };
  const removeItem = (sectionIndex: number, itemIndex: number) => setData(prev => ({ ...prev, sections: prev.sections.map((s, si) => si === sectionIndex ? { ...s, items: s.items.filter((_, ii) => ii !== itemIndex) } : s) }));

  return (
    <div className="bg-slate-100 min-h-screen pb-20 print:bg-white print:pb-0">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 py-3 shadow-sm no-print flex justify-between items-center">
        <div className="flex items-center space-x-4"><Button variant="ghost" onClick={onBack} size="sm"><ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Stäng</Button><div className="h-6 w-px bg-slate-200"></div><span className="text-sm font-semibold text-slate-700">Byggmöte nr {data.meetingNumber}</span></div>
        <div className="flex items-center space-x-3"><Button variant="outline" onClick={() => setIsShareOpen(true)} className="text-slate-700"><Share2 className="w-4 h-4 mr-2" /> Dela</Button><Button variant="outline" onClick={handleDownloadPDF} className="text-slate-700"><Download className="w-4 h-4 mr-2" /> PDF</Button><Button variant="primary" onClick={handleSave} disabled={isSaving}><Save className="w-4 h-4 mr-2" />{isSaving ? 'Sparar...' : 'Spara'}</Button></div>
      </div>
      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} project={project} protocol={data} onDownload={handleDownloadPDF} onUpdateProtocol={(updated) => { setData(updated); onSave(updated); }} />
      <div ref={documentRef} className="max-w-[210mm] mx-auto bg-white mt-8 shadow-xl min-h-[297mm] p-[20mm] print:shadow-none print:mt-0 print:p-0 print:mx-0 print:max-w-full">
        <div className="mb-10 border-b-2 border-slate-900 pb-4"><h1 className="text-4xl font-bold text-slate-900 mb-2">Protokoll byggmöte nr {data.meetingNumber}</h1><h2 className="text-2xl font-semibold text-slate-700">{project.name} – {project.address}</h2></div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-2 mb-8 text-sm">
          <div className="grid grid-cols-[100px_1fr] items-center"><span className="font-bold">Mötes nr:</span><input type="number" className="w-full border-b border-slate-200 outline-none py-1 bg-transparent" value={data.meetingNumber} onChange={(e) => updateField('meetingNumber', parseInt(e.target.value))} /></div>
          <div className="grid grid-cols-[100px_1fr] items-center"><span className="font-bold">Mötesdatum:</span><input type="date" className="w-full border-b border-slate-200 outline-none py-1 bg-transparent" value={data.date} onChange={(e) => updateField('date', e.target.value)} /></div>
          <div className="grid grid-cols-[100px_1fr] items-center"><span className="font-bold">Mötestid:</span><input type="time" className="w-full border-b border-slate-200 outline-none py-1 bg-transparent" value={data.time || ''} onChange={(e) => updateField('time', e.target.value)} /></div>
          <div className="grid grid-cols-[100px_1fr] items-center"><span className="font-bold">Plats:</span><input type="text" className="w-full border-b border-slate-200 outline-none py-1 bg-transparent" value={data.location} onChange={(e) => updateField('location', e.target.value)} /></div>
          <div className="grid grid-cols-[100px_1fr] items-center"><span className="font-bold">Projektnr:</span><span className="py-1">{project.projectNumber}</span></div>
        </div>
        <div className="mb-8 break-inside-avoid">
          <div className="flex justify-between items-end mb-2 border-b border-slate-300 pb-1"><div className="flex items-center gap-4"><span className="font-bold text-sm">Deltagarlista:</span><div className="flex gap-2 no-print"><button onClick={addAttendee} className="text-blue-600 text-xs hover:underline flex items-center bg-blue-50 px-2 py-1 rounded"><Plus className="w-3 h-3 mr-1"/> Lägg till</button><button onClick={importProjectStakeholders} className="text-blue-600 text-xs hover:underline flex items-center bg-blue-50 px-2 py-1 rounded"><UserPlus className="w-3 h-3 mr-1"/> Hämta från projekt</button></div></div></div>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="w-12 font-medium">Roll</th><th className="w-40 font-medium">Namn</th><th className="w-48 font-medium">E-post</th><th className="w-12 font-medium">Init.</th><th className="font-medium">Företag</th><th className="w-12 text-center font-medium">Närv.</th><th className="w-8 no-print"></th></tr></thead>
            <tbody className="divide-y divide-slate-100">{data.attendees.map((attendee, index) => { return (<tr key={attendee.id} className="group"><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none" value={attendee.role} onChange={(e) => updateAttendee(index, 'role', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addAttendee()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none" value={attendee.name} onChange={(e) => updateAttendee(index, 'name', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addAttendee()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none text-xs" value={attendee.email || ''} onChange={(e) => updateAttendee(index, 'email', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addAttendee()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none uppercase font-mono text-xs" value={attendee.initials} onChange={(e) => updateAttendee(index, 'initials', e.target.value)} maxLength={3} onKeyDown={(e) => e.key === 'Enter' && addAttendee()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none" value={attendee.company} onChange={(e) => updateAttendee(index, 'company', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addAttendee()} /></td><td className="py-1 text-center"><input type="checkbox" checked={attendee.present} onChange={(e) => updateAttendee(index, 'present', e.target.checked)} className="rounded text-blue-600" /></td><td className="no-print text-right"><button onClick={() => removeAttendee(index)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"><Trash2 className="w-3 h-3" /></button></td></tr>);})}</tbody>
          </table>
        </div>
        <div className="mb-8 break-inside-avoid">
           <div className="flex justify-between items-end mb-2 border-b border-slate-300 pb-1"><div className="flex items-center gap-4"><span className="font-bold text-sm">Kopia till (Sändlista):</span><button onClick={addDistro} className="text-blue-600 text-xs hover:underline no-print flex items-center bg-blue-50 px-2 py-1 rounded"><Plus className="w-3 h-3 mr-1"/> Lägg till</button></div></div>
          <table className="w-full text-sm">
             <thead><tr className="text-left text-xs text-slate-500"><th className="w-48 font-medium">Namn</th><th className="w-48 font-medium">Företag</th><th className="font-medium">E-post</th><th className="w-12 font-medium">Init.</th><th className="w-12 text-center font-medium">Närv.</th><th className="w-8 no-print"></th></tr></thead>
             <tbody className="divide-y divide-slate-100">{data.distributionList.map((distro, index) => (<tr key={distro.id} className="group"><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none" value={distro.name} onChange={(e) => updateDistro(index, 'name', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addDistro()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none" value={distro.company} onChange={(e) => updateDistro(index, 'company', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addDistro()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none text-xs" value={distro.email} onChange={(e) => updateDistro(index, 'email', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addDistro()} /></td><td className="py-1 pr-2"><input className="w-full bg-transparent outline-none text-xs uppercase font-mono" value={distro.initials || ''} onChange={(e) => updateDistro(index, 'initials', e.target.value)} maxLength={3} onKeyDown={(e) => e.key === 'Enter' && addDistro()} /></td><td className="py-1 text-center"><input type="checkbox" checked={false} onChange={() => markDistroAsPresent(index)} className="rounded text-blue-600" /></td><td className="no-print text-right w-8"><button onClick={() => removeDistro(index)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"><Trash2 className="w-3 h-3" /></button></td></tr>))}</tbody>
          </table>
        </div>
        <div className="space-y-8">
          {data.sections.map((section, sectionIndex) => (
            <div key={section.id} className="break-inside-avoid group/section">
              <div className="flex items-center mb-1 border-b-2 border-slate-900 pb-1 group/header">
                <span className="font-bold text-lg mr-4 w-6">{sectionIndex + 1}.</span>
                <input className="font-bold text-lg flex-1 bg-transparent outline-none focus:bg-slate-50 rounded px-1" value={section.title} onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)} />
                <div className="w-32 text-right flex justify-end items-center no-print">
                     {confirmingDeleteId === section.id ? (
                         <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                             <span className="text-[10px] font-bold text-red-600 uppercase tracking-tighter">Radera?</span>
                             <button onClick={() => executeRemoveSection(section.id)} className="p-1 text-green-600 hover:bg-green-50 rounded shadow-sm border border-green-100"><Check className="w-3 h-3"/></button>
                             <button onClick={cancelRemoveSection} className="p-1 text-slate-400 hover:bg-slate-50 rounded shadow-sm border border-slate-100"><X className="w-3 h-3"/></button>
                         </div>
                     ) : (
                         <button 
                             type="button" 
                             onClick={(e) => { e.stopPropagation(); initiateRemoveSection(section.id); }} 
                             className="text-slate-400 hover:text-red-600 transition-all p-1.5 opacity-0 group-hover/header:opacity-100 rounded-full hover:bg-red-50" 
                             title="Ta bort rubrik och punkter"
                             data-html2canvas-ignore="true"
                         >
                             <Trash2 className="w-4 h-4" />
                         </button>
                     )}
                </div>
              </div>
              
              <div className="grid grid-cols-[60px_1fr_130px] gap-4 mb-2 font-bold text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1">
                <div>Nr</div>
                <div>Ärende</div>
                <div className="text-right">Ansvarig</div>
              </div>

              <div className="space-y-2">
                {section.items.map((item, itemIndex) => (
                  <div key={item.id} className="grid grid-cols-[60px_1fr_130px] gap-4 group items-start text-sm border-b border-transparent hover:border-slate-100 pb-2">
                    <div className="font-mono text-slate-500 pt-2 flex flex-col"><span>{item.originalMeetingNumber || data.meetingNumber}.{sectionIndex + 1}.{item.itemNumber || (itemIndex + 1)}</span>{item.status === 'Closed' && <div className="bg-green-100 text-green-800 text-[10px] px-1 rounded mt-1 border border-green-200 text-center w-fit no-print">Klart</div>}</div>
                    <div className="relative group/text">
                      <textarea rows={Math.max(2, item.text.split('\n').length)} className={`w-full resize-none bg-transparent outline-none border border-transparent focus:border-blue-200 rounded p-1 transition-all ${item.status === 'Closed' ? 'text-slate-400' : 'text-slate-900'}`} value={item.text} onChange={(e) => updateItem(sectionIndex, itemIndex, 'text', e.target.value)} />
                       {item.status === 'Closed' && item.closedDate && <div className="text-xs text-green-600 font-medium flex items-center mt-1"><CalendarCheck className="w-3 h-3 mr-1" />Klarmarkerad möte {item.closedAtMeetingNumber} ({item.closedDate})</div>}
                       
                       {process.env.API_KEY && item.text.length > 5 && item.status !== 'Closed' && (
                         <button 
                           onClick={() => handleAiPolish(sectionIndex, itemIndex, item.id, item.text)} 
                           disabled={thinkingItemId === item.id} 
                           className={`absolute right-0 top-0 p-1.5 rounded-full shadow-sm border border-purple-100 bg-white text-purple-600 transition-all no-print
                             ${thinkingItemId === item.id ? 'opacity-100 scale-110' : 'opacity-0 group-hover/text:opacity-100 hover:bg-purple-50'}`}
                           title="Förbättra med AI"
                         >
                           {thinkingItemId === item.id ? (
                             <Sparkles className="w-4 h-4 animate-spin" />
                           ) : (
                             <Wand2 className="w-4 h-4" />
                           )}
                         </button>
                       )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <ResponsibilityPicker 
                        value={item.responsibility} 
                        options={responsibilityOptions} 
                        onChange={(val) => updateItem(sectionIndex, itemIndex, 'responsibility', val)} 
                      />
                      <div className="flex items-center gap-2 mt-1 no-print w-full justify-end">
                        <button onClick={() => updateItem(sectionIndex, itemIndex, 'status', item.status === 'Open' ? 'Closed' : 'Open')} className={`flex items-center justify-center px-2 py-1 rounded text-xs font-bold transition-all border w-28 ${item.status === 'Closed' ? 'bg-green-600 text-white border-green-700' : 'bg-white text-slate-700 border-slate-300'}`}>{item.status === 'Closed' ? <><Check className="w-3 h-3 mr-1" /> Klart</> : 'Klarmarkera'}</button>
                        <button onClick={() => setTimeout(() => removeItem(sectionIndex, itemIndex), 0)} className="text-slate-300 hover:text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => addItem(sectionIndex)} className="mt-2 text-xs text-blue-600 flex items-center hover:bg-blue-50 px-2 py-1 rounded no-print"><Plus className="w-3 h-3 mr-1" /> Lägg till punkt</button>
            </div>
          ))}
           <div className="no-print py-4 border-t border-slate-200 border-dashed"><button onClick={addSection} className="w-full py-2 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded border border-dashed border-slate-300 transition-all"><Plus className="w-4 h-4 mr-2" /> Lägg till ny rubrik</button></div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-300 text-sm grid grid-cols-1 md:grid-cols-3 gap-8 print:mt-24 break-inside-avoid">
            <div>
                <p className="font-bold mb-8">Vid protokollet</p>
                <div className="w-full mb-2">
                    <div className="h-10 border-b border-slate-200 mb-1"></div>
                    <input 
                        className="w-full border-b border-slate-300 outline-none py-1 bg-transparent font-medium" 
                        value={data.secretaryName || ''} 
                        onChange={(e) => updateField('secretaryName', e.target.value)} 
                        placeholder="Namnförtydligande" 
                    />
                    <select 
                        className="no-print mt-1 w-full text-xs p-1 bg-slate-50 border border-slate-200 rounded"
                        onChange={(e) => updateField('secretaryName', e.target.value)}
                        value="" 
                    >
                        <option value="" disabled>Välj från lista...</option>
                        {data.attendees.map(a => a.name).filter(Boolean).map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
                <p>Mötessekreterare</p>
            </div>
            
            <div>
                <p className="font-bold mb-8">Justeras</p>
                <div className="w-full mb-2">
                    <div className="h-10 border-b border-slate-200 mb-1"></div>
                    <input 
                        className="w-full border-b border-slate-300 outline-none py-1 bg-transparent font-medium" 
                        value={data.adjusterName || ''} 
                        onChange={(e) => updateField('adjusterName', e.target.value)} 
                        placeholder="Namnförtydligande" 
                    />
                    <select 
                        className="no-print mt-1 w-full text-xs p-1 bg-slate-50 border border-slate-200 rounded"
                        onChange={(e) => updateField('adjusterName', e.target.value)}
                        value=""
                    >
                        <option value="" disabled>Välj från lista...</option>
                        {data.attendees.map(a => a.name).filter(Boolean).map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
                <p>Justeringsman</p>
            </div>
            
            <div>
                <p className="font-bold mb-8">Justeras</p>
                <div className="w-full mb-2">
                    <div className="h-10 border-b border-slate-200 mb-1"></div>
                    <input 
                        className="w-full border-b border-slate-300 outline-none py-1 bg-transparent font-medium" 
                        value={data.adjuster2Name || ''} 
                        onChange={(e) => updateField('adjuster2Name', e.target.value)} 
                        placeholder="Namnförtydligande" 
                    />
                    <select 
                        className="no-print mt-1 w-full text-xs p-1 bg-slate-50 border border-slate-200 rounded"
                        onChange={(e) => updateField('adjuster2Name', e.target.value)}
                        value=""
                    >
                        <option value="" disabled>Välj från lista...</option>
                        {data.attendees.map(a => a.name).filter(Boolean).map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
                <p>Justeringsman</p>
            </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('LANDING');
  const [previousView, setPreviousView] = useState<ViewState | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [currentProtocol, setCurrentProtocol] = useState<Protocol | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectModalTab, setProjectModalTab] = useState<'info' | 'stakeholders'>('info');
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
      name: 'Mitt Byggföretag AB',
      orgNumber: '556000-0000',
      address: 'Byggvägen 1',
      postalCode: '123 45',
      city: 'Stockholm',
      bankgiro: '123-4567',
      vatNumber: 'SE556000000001',
      defaultPaymentTerms: 10
  });

  // Load data
  useEffect(() => {
    try {
      const savedProjects = localStorage.getItem('projects');
      const savedProtocols = localStorage.getItem('protocols');
      const savedCompanyInfo = localStorage.getItem('companyInfo');
      const savedUser = localStorage.getItem('currentUser');
      
      if (savedProjects) setProjects(JSON.parse(savedProjects));
      if (savedProtocols) setProtocols(JSON.parse(savedProtocols));
      if (savedCompanyInfo) setCompanyInfo(JSON.parse(savedCompanyInfo));
      if (savedUser) {
          const user = JSON.parse(savedUser);
          setCurrentUser(user);
          setView('DASHBOARD');
      }
    } catch (e) {
      console.error("Failed to load data", e);
    }
  }, []);

  // Save data
  useEffect(() => { localStorage.setItem('projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('protocols', JSON.stringify(protocols)); }, [protocols]);
  useEffect(() => { localStorage.setItem('companyInfo', JSON.stringify(companyInfo)); }, [companyInfo]);
  useEffect(() => { 
      if (currentUser) {
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
      } else {
          localStorage.removeItem('currentUser');
      }
  }, [currentUser]);

  const handleAuthSuccess = (user: UserProfile) => {
      setCurrentUser(user);
      setIsAuthModalOpen(false);
      
      if (user.role === 'admin') {
          setView('ADMIN');
      } else {
          setView('DASHBOARD');
      }
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setView('LANDING');
      setCurrentProject(null);
      setCurrentProtocol(null);
  };

  const handleNavigateToUserPortal = () => {
      setPreviousView(view);
      setView('USER_PORTAL');
  };

  const handleBackFromPortal = () => {
      if (previousView) {
          setView(previousView);
      } else {
          setView('DASHBOARD');
      }
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    setProjectModalTab('info');
    setIsProjectModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setProjectModalTab('info');
    setIsProjectModalOpen(true);
  };
  
  const handleManageStakeholders = () => {
    if (currentProject) {
        setEditingProject(currentProject);
        setProjectModalTab('stakeholders');
        setIsProjectModalOpen(true);
    }
  };

  const handleSaveProject = (projectData: Project) => {
    if (editingProject) {
      const updatedProject = projectData;
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
      if (currentProject?.id === updatedProject.id) {
          setCurrentProject(updatedProject);
      }
    } else {
      const newProject = { ...projectData, id: Math.random().toString(36).substr(2, 9) };
      setProjects(prev => [...prev, newProject]);
    }
    setIsProjectModalOpen(false);
  };
  
  const handleToggleProjectStatus = (project: Project) => {
      const updatedProject = { 
          ...project, 
          status: (project.status === 'Active' ? 'Archived' : 'Active') as 'Active' | 'Archived'
      };
      setProjects(prev => prev.map(p => p.id === project.id ? updatedProject : p));
      if (currentProject?.id === project.id) {
          setCurrentProject(updatedProject);
      }
  };

  const handleSelectProject = (project: Project) => {
    setCurrentProject(project);
    setView('PROJECT_DETAILS');
  };

  const handleCreateProtocol = () => {
    if (!currentProject) return;
    
    const projectProtocols = protocols.filter(p => p.projectId === currentProject.id);
    const nextMeetingNumber = projectProtocols.length > 0 
        ? Math.max(...projectProtocols.map(p => p.meetingNumber)) + 1 
        : 1;

    const previousProtocol = projectProtocols
        .filter(p => p.meetingNumber === nextMeetingNumber - 1)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

    let newSections: ProtocolSection[];
    
    if (previousProtocol) {
        newSections = previousProtocol.sections.map(section => ({
            ...section,
            id: Math.random().toString(36).substr(2, 9),
            items: section.items
                .filter(item => item.status === 'Open')
                .map(item => ({
                    ...item,
                    id: Math.random().toString(36).substr(2, 9),
                }))
        }));
    } else {
        newSections = DEFAULT_SECTIONS.map(s => ({
            ...s,
            id: Math.random().toString(36).substr(2, 9),
            items: s.items.map(i => ({
                ...i,
                id: Math.random().toString(36).substr(2, 9),
                originalMeetingNumber: nextMeetingNumber 
            }))
        }));
    }

    const newProtocol: Protocol = {
      id: Math.random().toString(36).substr(2, 9),
      projectId: currentProject.id,
      meetingNumber: nextMeetingNumber,
      date: new Date().toISOString().split('T')[0],
      location: currentProject.address,
      attendees: currentProject.stakeholders.map(s => ({...s, present: false})),
      distributionList: [],
      sections: newSections,
      secretaryName: currentUser?.name || CURRENT_USER_NAME,
      createdAt: new Date().toISOString(),
      isSent: false,
      sentViaPortal: false
    };

    setProtocols(prev => [...prev, newProtocol]);
    setCurrentProtocol(newProtocol);
    setView('PROTOCOL_EDITOR');
  };

  const handleSelectProtocol = (protocol: Protocol) => {
    setCurrentProtocol(protocol);
    setView('PROTOCOL_EDITOR');
  };

  const handleSaveProtocol = (updatedProtocol: Protocol) => {
    setProtocols(prev => prev.map(p => p.id === updatedProtocol.id ? updatedProtocol : p));
    setCurrentProtocol(updatedProtocol);
  };

  const handleBackToDashboard = () => {
      setCurrentProject(null);
      setView('DASHBOARD');
  };

  const handleBackToProject = () => {
      setCurrentProtocol(null);
      setView('PROJECT_DETAILS');
  };

  const handleDeleteProtocol = (protocolId: string) => {
      setProtocols(prev => prev.filter(p => p.id !== protocolId));
      if (currentProtocol?.id === protocolId) {
          setCurrentProtocol(null);
          setView('PROJECT_DETAILS');
      }
  };
  
  const handleUpdateProtocolStatus = (protocol: Protocol, isSent: boolean) => {
      const updated = { ...protocol, isSent, sentDate: isSent ? new Date().toISOString().split('T')[0] : undefined };
      setProtocols(prev => prev.map(p => p.id === protocol.id ? updated : p));
  };

  return (
    <>
      {view === 'LANDING' && (
          <LandingPage 
            onLoginClick={() => { setAuthModalMode('login'); setIsAuthModalOpen(true); }} 
            onRegisterClick={() => { setAuthModalMode('register'); setIsAuthModalOpen(true); }}
          />
      )}
      
      {view === 'DASHBOARD' && (
          <>
            <div className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center shadow-md">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <Building2 className="text-blue-400" /> ByggProtokoll.se
                </div>
                <div className="flex items-center gap-4">
                    {currentUser?.role === 'admin' && (
                        <Button variant="ghost" className="text-slate-300 hover:text-white text-sm" onClick={() => setView('ADMIN')}>Admin</Button>
                    )}
                    <button onClick={handleNavigateToUserPortal} className="flex items-center gap-2 hover:bg-slate-800 py-1 px-2 rounded transition-colors group">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                            {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="text-sm text-left hidden sm:block">
                            <div className="font-medium leading-none group-hover:text-blue-400 transition-colors">{currentUser?.name || CURRENT_USER_NAME}</div>
                            <div className="text-xs text-slate-400">{currentUser?.company || 'Byggbolaget AB'}</div>
                        </div>
                    </button>
                    <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 p-2 rounded hover:bg-slate-800 transition-colors" title="Logga ut">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
            <Dashboard 
                projects={projects} 
                onCreateProject={handleCreateProject}
                onEditProject={handleEditProject}
                onSelectProject={handleSelectProject}
                onToggleStatus={handleToggleProjectStatus}
            />
          </>
      )}

      {view === 'PROJECT_DETAILS' && currentProject && (
          <>
            <div className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center shadow-md">
                 <div className="flex items-center gap-2 font-bold text-lg cursor-pointer" onClick={handleBackToDashboard}>
                    <Building2 className="text-blue-400" /> ByggProtokoll.se
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={handleNavigateToUserPortal} className="flex items-center gap-2 hover:bg-slate-800 py-1 px-2 rounded transition-colors">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                            {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                    </button>
                    <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 p-2 rounded hover:bg-slate-800 transition-colors" title="Logga ut">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
            <ProjectDetails 
                project={currentProject} 
                protocols={protocols.filter(p => p.projectId === currentProject.id).sort((a, b) => b.meetingNumber - a.meetingNumber)} 
                onBack={handleBackToDashboard}
                onCreateProtocol={handleCreateProtocol}
                onSelectProtocol={handleSelectProtocol}
                onManageStakeholders={handleManageStakeholders}
                onUpdateProtocolStatus={handleUpdateProtocolStatus}
                onDeleteProtocol={handleDeleteProtocol}
            />
          </>
      )}

      {view === 'PROTOCOL_EDITOR' && currentProtocol && currentProject && (
        <ProtocolEditor 
          protocol={currentProtocol} 
          project={currentProject}
          onSave={handleSaveProtocol}
          onBack={handleBackToProject}
          currentUser={currentUser}
        />
      )}

      {view === 'ADMIN' && (
          <AdminPortal 
            onBack={() => setView('DASHBOARD')} 
            companyInfo={companyInfo}
            onSaveCompanyInfo={setCompanyInfo}
          />
      )}

      {view === 'USER_PORTAL' && (
          <UserPortal 
            onBack={handleBackFromPortal} 
            onLogout={handleLogout}
            currentUser={currentUser}
          />
      )}

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onLogin={handleAuthSuccess}
      />

      <ProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
        onSave={handleSaveProject}
        initialData={editingProject}
        initialTab={projectModalTab}
      />
    </>
  );
};

export default App;
