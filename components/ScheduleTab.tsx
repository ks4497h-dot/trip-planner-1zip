import React, { useState, useRef, useEffect } from 'react';
// 👇 여기가 수정되었습니다 (Map as MapIcon)
import { ChevronUp, ChevronDown, Plus, MapPin, Edit2, Trash2, DollarSign, Upload, Check, Hotel, X, FileText, Copy, Settings, FileIcon, Search, Map as MapIcon } from 'lucide-react';
import { BubbleCard, BubbleButton, InputField, TextAreaField, MotionListItem } from './ui/BubbleComponents';
import { FlightSection } from './FlightSection';
import { ItineraryItem, FlightInfo, Accommodation, TripSettings } from '../types';
import { AnimatePresence, motion } from 'framer-motion';

interface ScheduleTabProps {
  flights: Record<string, FlightInfo>;
  setFlights: React.Dispatch<React.SetStateAction<Record<string, FlightInfo>>>;
  accommodations: Accommodation[];
  setAccommodations: React.Dispatch<React.SetStateAction<Accommodation[]>>;
  itinerary: Record<number, ItineraryItem[]>;
  setItinerary: React.Dispatch<React.SetStateAction<Record<number, ItineraryItem[]>>>;
  selectedDay: number;
  setSelectedDay: (day: number) => void;
  exchangeRate: number;
  tripSettings: TripSettings;
  setTripSettings: React.Dispatch<React.SetStateAction<TripSettings>>;
  exportToCSV: (day?: number) => void;
  onAddExpense?: (item: ItineraryItem) => void;
}

const AFFILIATE_LINKS = {
  pass: 'https://www.klook.com/ko/activity/1552-subway-ticket-tokyo/',
  themePark: 'https://www.klook.com/ko/activity/695-tokyo-disney-resort-1-day-pass-tokyo/',
};

const getSmartIcon = (type: string, title: string) => {
  const t = title.toLowerCase();
  if (t.includes('스시') || t.includes('초밥')) return '🍣';
  if (t.includes('라멘') || t.includes('우동')) return '🍜';
  if (t.includes('규카츠') || t.includes('야키니쿠') || t.includes('고기')) return '🥩';
  if (t.includes('편의점') || t.includes('로손')) return '🏪';
  if (t.includes('이자카야') || t.includes('맥주')) return '🍺';
  if (t.includes('커피') || t.includes('카페')) return '☕';
  if (t.includes('공항')) return '✈️';
  if (t.includes('지하철') || t.includes('역')) return '🚇';
  if (t.includes('디즈니') || t.includes('유니버셜')) return '🏰';
  if (t.includes('돈키호테') || t.includes('쇼핑')) return '🛍️';

  switch (type) {
    case 'food': return '🍽️';
    case 'transport': return '🚀';
    case 'shopping': return '🛍️';
    case 'landmark': return '📷';
    default: return '📍';
  }
};

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800; 
        const scaleSize = MAX_WIDTH / img.width;
        if (scaleSize < 1) { canvas.width = MAX_WIDTH; canvas.height = img.height * scaleSize; } 
        else { canvas.width = img.width; canvas.height = img.height; }
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.6)); 
      };
    };
  });
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  flights, setFlights,
  accommodations, setAccommodations,
  itinerary, setItinerary,
  selectedDay, setSelectedDay,
  tripSettings, setTripSettings,
  exportToCSV,
  onAddExpense
}) => {
  const [showFlights, setShowFlights] = useState(true);
  const [showLodging, setShowLodging] = useState(true);
  const [editingItem, setEditingItem] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<ItineraryItem | null>(null);
  const [isAddingLodging, setIsAddingLodging] = useState(false);
  const [newAccommodation, setNewAccommodation] = useState<Partial<Accommodation>>({
      name: '', address: '', checkIn: '', checkOut: '', bookingId: '', voucherImage: ''
  });
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  // 👇 이제 충돌 없이 정상 작동합니다!
  const dayRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const selectedButton = dayRefs.current.get(selectedDay);
    if (selectedButton && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollLeft = selectedButton.offsetLeft - (container.offsetWidth / 2) + (selectedButton.offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [selectedDay]);

  const getDayInfo = (dayIndex: number) => {
    const date = new Date(tripSettings.startDate);
    date.setDate(date.getDate() + (dayIndex - 1));
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return {
        dateStr: `${date.getMonth() + 1}.${date.getDate()}`, 
        dayOfWeek: days[date.getDay()]
    };
  };

  const handleDownloadCSV = () => {
      if (exportToCSV) exportToCSV();
  };

  const handleCopySchedule = () => {
    const dayItems = itinerary[selectedDay] || [];
    if (dayItems.length === 0) return alert("공유할 일정이 없습니다.");
    const info = getDayInfo(selectedDay);
    let text = `🇯🇵 ${tripSettings.destination} Day ${selectedDay} (${info.dateStr} ${info.dayOfWeek})\n------------------\n`;
    dayItems.forEach(item => text += `[${item.time}] ${item.title} ${getSmartIcon(item.type, item.title)}\n`);
    navigator.clipboard.writeText(text).then(() => alert("클립보드에 복사되었습니다!"));
  };

  const handleViewFullRoute = () => {
    const dayItems = itinerary[selectedDay] || [];
    const locations = dayItems.filter(item => item.location && item.location.trim() !== '').map(item => item.location);

    if (locations.length < 2) {
        return alert("경로를 보려면 최소 2개 이상의 장소(Location)가 입력되어 있어야 합니다.");
    }

    const origin = encodeURIComponent(locations[0] || '');
    const destination = encodeURIComponent(locations[locations.length - 1] || '');
    const waypoints = locations.slice(1, -1).map(loc => encodeURIComponent(loc || '')).join('|');

    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=transit`;
    window.open(url, '_blank');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean, id?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resultData = file.type === "application/pdf" ? await fileToBase64(file) : await compressImage(file);
      if (isNew) setNewAccommodation(prev => ({ ...prev, voucherImage: resultData }));
      else if (id) setAccommodations(prev => prev.map(acc => acc.id === id ? { ...acc, voucherImage: resultData } : acc));
    } catch (e) { alert("파일 처리 실패"); }
  };

  const openGoogleMaps = (address: string) => {
      if(!address) return alert("주소를 입력해주세요.");
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
  };

  const addAccommodation = () => {
      if(!newAccommodation.name) return alert("숙소 이름 필수");
      setAccommodations(prev => [...prev, { ...newAccommodation, id: Date.now() } as Accommodation]);
      setNewAccommodation({ name: '', address: '', checkIn: '', checkOut: '', bookingId: '', voucherImage: '' });
      setIsAddingLodging(false);
  };
  const updateAccommodation = (id: number, f: keyof Accommodation, v: string) => setAccommodations(p => p.map(a => a.id === id ? { ...a, [f]: v } : a));
  const deleteAccommodation = (id: number) => setAccommodations(p => p.filter(a => a.id !== id));
  
  const startEdit = (item: ItineraryItem) => { setEditingItem(item.id); setEditForm({ ...item }); };
  const saveEdit = () => {
    if (!editForm) return;
    setItinerary(p => ({ ...p, [selectedDay]: p[selectedDay].map(i => i.id === editForm.id ? editForm : i) }));
    if (editForm.cost && Number(editForm.cost) > 0 && onAddExpense) onAddExpense(editForm);
    setEditingItem(null); setEditForm(null);
  };
  const deleteSchedule = (id: number) => setItinerary(p => ({ ...p, [selectedDay]: p[selectedDay].filter(i => i.id !== id) }));
  const addSchedule = () => {
    const newItem: ItineraryItem = { id: Date.now(), time: '10:00', title: '', type: 'landmark', desc: '', location: '' };
    setItinerary(p => ({ ...p, [selectedDay]: [...(p[selectedDay] || []), newItem] }));
    setEditingItem(newItem.id); setEditForm(newItem);
  };
  const updateFlight = (type: 'departure' | 'return', field: keyof FlightInfo, value: string) => setFlights(p => ({ ...p, [type]: { ...p[type], [field]: value } }));
  const openFile = (url: string) => { 
      const w = window.open(); 
      w?.document.write(`<iframe src="${url}" style="width:100%;height:100%;border:0;"></iframe>`); 
  };

  return (
    <>
      <AnimatePresence>
        {previewImage && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm" onClick={()=>setPreviewImage(null)}>
            <button className="absolute top-4 right-4 text-white/70 hover:text-white p-2"><X size={32}/></button>
            {previewImage.startsWith('data:application/pdf') ? 
                <div className="bg-white p-8 rounded-xl text-center" onClick={e=>e.stopPropagation()}>
                    <p className="mb-4 font-bold">PDF 파일입니다</p>
                    <button onClick={()=>openFile(previewImage)} className="bg-blue-500 text-white px-4 py-2 rounded-lg">열기</button>
                </div> : 
                <img src={previewImage} className="max-w-full max-h-[90vh] object-contain rounded-lg"/>
            }
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex justify-between items-center mb-4 px-1">
        <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1">
                📅 {tripSettings.startDate} ({tripSettings.duration}일간)
            </span>
            <button onClick={() => setShowSettings(!showSettings)} className="text-gray-400 hover:text-gray-600"><Settings size={18} /></button>
        </div>
      </div>
      
      <AnimatePresence>
        {showSettings && (
            <motion.div initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-4 overflow-hidden">
                <h3 className="font-bold text-gray-700 mb-3 text-sm">여행 정보 수정</h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">여행지 이름</label>
                        <input value={tripSettings.destination} onChange={(e) => setTripSettings({...tripSettings, destination: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm font-bold outline-none focus:border-rose-300" placeholder="예: TOKYO"/>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">시작일</label>
                            <input type="date" value={tripSettings.startDate} onChange={(e) => setTripSettings({...tripSettings, startDate: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm font-bold outline-none focus:border-rose-300"/>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">기간 (Days)</label>
                            <input type="number" value={tripSettings.duration} onChange={(e) => setTripSettings({...tripSettings, duration: Number(e.target.value)})} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm font-bold outline-none focus:border-rose-300"/>
                        </div>
                    </div>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <BubbleCard className="bg-gradient-to-br from-blue-50 to-white mb-4 !p-4">
        <div className="flex justify-between items-center cursor-pointer mb-2" onClick={() => setShowFlights(!showFlights)}>
          <h2 className="text-lg font-bold flex items-center gap-2 text-blue-600">{showFlights ? <ChevronDown size={20} /> : <ChevronUp size={20} />} 항공권</h2>
        </div>
        <AnimatePresence>{showFlights && <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} className="overflow-hidden"><FlightSection flights={flights} updateFlight={updateFlight} showFlights={true} toggleShowFlights={()=>{}}/></motion.div>}</AnimatePresence>
      </BubbleCard>

      <BubbleCard className="bg-gradient-to-br from-purple-50 to-white mb-6 !p-4">
        <div className="flex justify-between items-center cursor-pointer mb-2" onClick={() => setShowLodging(!showLodging)}>
            <h2 className="text-lg font-bold flex items-center gap-2 text-purple-600"><Hotel size={20} className="fill-purple-200"/> 숙소 정보</h2>
            <div className="text-xs text-purple-400 font-medium">{accommodations.length}곳 저장됨</div>
        </div>
        <AnimatePresence>{showLodging && <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} className="overflow-hidden"><div className="mt-2 space-y-4">
            {accommodations.map((acc) => (
                <div key={acc.id} className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm relative group">
                    <button onClick={() => deleteAccommodation(acc.id)} className="absolute top-3 right-3 text-gray-300 hover:text-red-500 p-1 bg-white rounded-full shadow-sm z-10"><Trash2 size={16}/></button>
                    <div className="mb-4 pr-8">
                        <input value={acc.name} onChange={(e) => updateAccommodation(acc.id, 'name', e.target.value)} className="font-black text-lg text-gray-800 w-full outline-none placeholder-gray-300 bg-transparent" placeholder="호텔 이름" />
                        <div className="relative mt-1">
                            <input value={acc.address} onChange={(e) => updateAccommodation(acc.id, 'address', e.target.value)} className="text-xs text-gray-500 w-full outline-none placeholder-gray-300 bg-transparent pr-8" placeholder="주소 (구글맵 연동)" />
                            <button onClick={() => openGoogleMaps(acc.address)} className="absolute right-0 top-1/2 -translate-y-1/2 text-blue-500 hover:text-blue-700"><Search size={14} /></button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100"><span className="text-[10px] text-gray-400 font-bold block mb-1">CHECK-IN</span><input type="time" value={acc.checkIn} onChange={(e) => updateAccommodation(acc.id, 'checkIn', e.target.value)} className="bg-transparent text-sm font-bold w-full outline-none text-gray-700"/></div>
                        <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100"><span className="text-[10px] text-gray-400 font-bold block mb-1">CHECK-OUT</span><input type="time" value={acc.checkOut} onChange={(e) => updateAccommodation(acc.id, 'checkOut', e.target.value)} className="bg-transparent text-sm font-bold w-full outline-none text-gray-700"/></div>
                        <div className="col-span-2 bg-purple-50 p-2.5 rounded-xl border border-purple-100"><span className="text-[10px] text-purple-400 font-bold block">BOOKING ID</span><input value={acc.bookingId} onChange={(e) => updateAccommodation(acc.id, 'bookingId', e.target.value)} className="bg-transparent text-sm font-bold w-full outline-none text-purple-700 placeholder-purple-300" placeholder="예약번호"/></div>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-100">
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(acc.name + " " + acc.address)}`} target="_blank" className="flex-1 bg-blue-50 text-blue-600 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-100 transition"><MapPin size={14}/> 구글맵</a>
                        <label className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${acc.voucherImage ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>{acc.voucherImage ? <Check size={14}/> : <Upload size={14}/>} {acc.voucherImage ? '파일 확인' : '바우처 첨부'}<input type="file" className="hidden" accept="image/*, application/pdf" onChange={(e) => handleFileUpload(e, false, acc.id)}/></label>
                    </div>
                    {acc.voucherImage && <div className="mt-3">{acc.voucherImage.startsWith('data:application/pdf') ? <div onClick={() => openFile(acc.voucherImage!)} className="w-full h-16 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-100"><FileIcon size={20} className="text-red-500"/><span className="text-xs font-bold text-gray-600">PDF 바우처 열기</span></div> : <img src={acc.voucherImage} className="w-full h-32 object-cover rounded-xl border border-gray-200 cursor-pointer" onClick={() => setPreviewImage(acc.voucherImage || null)}/>}</div>}
                </div>
            ))}
            {isAddingLodging ? <div className="bg-gray-50 p-4 rounded-2xl border border-dashed border-gray-300 animate-in fade-in relative">
                <button onClick={() => setIsAddingLodging(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"><X size={16}/></button>
                <h4 className="text-sm font-bold text-gray-600 mb-3">새 숙소 추가</h4>
                <input value={newAccommodation.name} onChange={(e) => setNewAccommodation({...newAccommodation, name: e.target.value})} placeholder="숙소 이름 (필수)" className="w-full bg-white p-3 rounded-xl mb-2 text-sm outline-none font-bold shadow-sm"/>
                
                <div className="relative mb-2">
                    <input value={newAccommodation.address} onChange={(e) => setNewAccommodation({...newAccommodation, address: e.target.value})} placeholder="주소" className="w-full bg-white p-3 rounded-xl text-xs outline-none shadow-sm pr-10"/>
                    <button onClick={() => openGoogleMaps(newAccommodation.address!)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-500 hover:bg-blue-50 rounded-lg"><Search size={16} /></button>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-2"><input type="time" value={newAccommodation.checkIn} onChange={(e) => setNewAccommodation({...newAccommodation, checkIn: e.target.value})} className="bg-white p-2 rounded-xl text-sm"/><input type="time" value={newAccommodation.checkOut} onChange={(e) => setNewAccommodation({...newAccommodation, checkOut: e.target.value})} className="bg-white p-2 rounded-xl text-sm"/></div>
                <input value={newAccommodation.bookingId} onChange={(e) => setNewAccommodation({...newAccommodation, bookingId: e.target.value})} placeholder="예약번호" className="w-full bg-white p-3 rounded-xl mb-2 text-xs outline-none shadow-sm"/>
                <label className="flex items-center justify-center gap-2 w-full p-3 bg-white rounded-xl border border-gray-200 cursor-pointer mb-3 text-xs font-bold text-gray-500"><Upload size={14} /> {newAccommodation.voucherImage ? '파일 선택됨' : '바우처 첨부'}<input type="file" className="hidden" accept="image/*, application/pdf" onChange={(e) => handleFileUpload(e, true)}/></label>
                <BubbleButton onClick={addAccommodation} className="w-full py-3 bg-rose-500 text-white font-bold shadow-lg shadow-rose-200">저장하기</BubbleButton>
            </div> : <BubbleButton onClick={() => setIsAddingLodging(true)} variant="outline" className="w-full border-dashed py-3 text-gray-400 hover:text-purple-500 hover:bg-purple-50"><Plus size={18} className="mr-1"/> 숙소 추가하기</BubbleButton>}
        </div></motion.div>}</AnimatePresence>
      </BubbleCard>

      <div className="flex justify-end gap-2 mb-2 px-1">
        {/* 👇 여기가 수정되었습니다 (MapIcon 사용) */}
        <button onClick={handleViewFullRoute} className="text-xs font-bold text-gray-500 flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 hover:bg-blue-50 hover:text-blue-600 transition-colors">
            <MapIcon size={12} /> 경로 보기
        </button>
        <button onClick={handleDownloadCSV} className="text-xs font-bold text-gray-500 flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 hover:bg-green-50 hover:text-green-600 transition-colors"><FileText size={12} /> 엑셀 저장</button>
        <button onClick={handleCopySchedule} className="text-xs font-bold text-gray-500 flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 hover:bg-yellow-50 hover:text-yellow-600 transition-colors"><Copy size={12} /> 복사</button>
      </div>

      <div ref={scrollContainerRef} className="flex gap-2 overflow-x-auto pb-4 px-1 scrollbar-hide snap-x snap-mandatory justify-center">
        {Array.from({ length: tripSettings.duration }, (_, i) => i + 1).map(day => {
            const info = getDayInfo(day);
            return (
                <button key={day} ref={(el) => { if (el) dayRefs.current.set(day, el); }} onClick={() => setSelectedDay(day)} className={`flex-shrink-0 w-[4.5rem] h-20 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all snap-center ${selectedDay === day ? 'bg-rose-500 text-white shadow-lg shadow-rose-200 scale-105 ring-2 ring-white' : 'bg-white text-gray-400 shadow-sm border border-gray-100'}`}>
                  <span className="text-[10px] font-bold opacity-80">Day {day}</span>
                  <span className="text-xl font-black">{info.dayOfWeek}</span>
                  <span className="text-[10px] opacity-70 font-medium">{info.dateStr}</span>
                </button>
            );
        })}
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">{itinerary[selectedDay]?.map((item, idx) => (
            <MotionListItem key={item.id} index={idx}><BubbleCard className="relative overflow-hidden group !p-0">
                {editingItem === item.id && editForm ? 
                  <div className="space-y-3 relative z-10 p-5 bg-gray-50/50">
                    <div className="flex gap-2"><InputField value={editForm.time} onChange={(e:any) => setEditForm({...editForm, time: e.target.value})} className="w-24 font-bold text-rose-500 text-center" type="time"/><InputField value={editForm.title} onChange={(e:any) => setEditForm({...editForm, title: e.target.value})} className="flex-1 font-bold" placeholder="일정 제목"/></div>
                    <div className="flex gap-2"><select value={editForm.type} onChange={(e) => setEditForm({...editForm, type: e.target.value as any})} className="bg-gray-50 rounded-xl px-3 text-sm outline-none border-none shadow-inner h-10"><option value="landmark">명소</option><option value="food">식사</option><option value="transport">이동</option><option value="shopping">쇼핑</option></select><InputField value={editForm.location} onChange={(e:any) => setEditForm({...editForm, location: e.target.value})} placeholder="장소" className="flex-1 text-sm"/></div>
                    <TextAreaField value={editForm.desc} onChange={(e:any) => setEditForm({...editForm, desc: e.target.value})} placeholder="메모" rows={2}/>
                    <div className="bg-green-50 p-2 rounded-xl flex items-center gap-2 border border-green-100"><DollarSign size={14} className="text-green-600"/><input type="number" placeholder="비용" value={editForm.cost || ''} onChange={(e)=>setEditForm({...editForm, cost: e.target.value})} className="bg-transparent w-full text-sm outline-none text-green-700 placeholder-green-300"/></div>
                    <div className="flex gap-2"><BubbleButton onClick={saveEdit} className="flex-1 text-xs py-2">저장</BubbleButton><BubbleButton onClick={() => setEditingItem(null)} variant="outline" className="flex-1 text-xs py-2">취소</BubbleButton></div>
                  </div> : 
                  <div className="flex relative z-10">
                    <div className="w-14 flex flex-col items-center pt-3 bg-gray-50/50 border-r border-gray-100"><span className="text-[10px] font-bold text-gray-400 mb-1">{item.time}</span><div className="w-8 h-8 bg-gradient-to-br from-white to-gray-50 rounded-lg flex items-center justify-center text-lg shadow-sm border border-gray-100 z-10">{getSmartIcon(item.type, item.title)}</div><div className="w-0.5 flex-1 bg-gray-100 my-1 rounded-full"></div></div>
                    <div className="flex-1 p-3 relative">
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm rounded-full p-1 shadow-sm border border-gray-100"><button onClick={() => startEdit(item)} className="p-1 text-blue-500 hover:bg-blue-50 rounded-full transition"><Edit2 size={12}/></button><button onClick={() => deleteSchedule(item.id)} className="p-1 text-red-500 hover:bg-red-50 rounded-full transition"><Trash2 size={12}/></button></div>
                        <h3 className="text-sm font-bold text-gray-800 leading-tight mb-0.5 pr-8">{item.title}</h3>
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location || item.title)}`} target="_blank" rel="noreferrer" className="text-[10px] text-gray-400 flex items-center gap-1 mb-1.5 hover:text-blue-500 transition-colors w-fit"><MapPin size={10} className="shrink-0"/> <span className="truncate">{item.location}</span></a>
                        {item.desc && <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100/50 mb-1.5 leading-snug">{item.desc}</div>}
                        {item.type === 'transport' && (<a href={AFFILIATE_LINKS.pass} target="_blank" rel="noreferrer" className="mt-1.5 flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg p-1.5 cursor-pointer hover:bg-blue-100 transition"><div className="text-base">🚇</div><div className="flex-1"><p className="text-[10px] font-bold text-blue-600 leading-none mb-0.5">교통패스 미리 예약하기</p></div></a>)}
                        {item.type === 'landmark' && item.title.includes('디즈니') && (<a href={AFFILIATE_LINKS.themePark} target="_blank" rel="noreferrer" className="mt-1.5 flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-lg p-1.5 cursor-pointer hover:bg-purple-100 transition"><div className="text-base">🏰</div><div className="flex-1"><p className="text-[10px] font-bold text-purple-600 leading-none mb-0.5">디즈니 티켓 확인</p></div></a>)}
                    </div>
                  </div>}
              </BubbleCard></MotionListItem>
        ))}</AnimatePresence>
      </div>
      <div className="pt-6"><BubbleButton onClick={addSchedule} variant="secondary" className="w-full py-3 text-lg shadow-lg shadow-violet-200"><Plus size={20} className="mr-2" /> 일정 추가하기</BubbleButton></div>
    </>
  );
};