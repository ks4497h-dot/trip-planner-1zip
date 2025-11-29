import React, { useState, useEffect } from 'react';
import { ScheduleTab } from './components/ScheduleTab';
import { BudgetTab } from './components/BudgetTab'; 
import { ChecklistTab } from './components/ChecklistTab';
import { RestaurantTab } from './components/RestaurantTab';
import { TranslationFAB } from './components/ui/TranslationFAB';

import { TripSettings, FlightInfo, Accommodation, ItineraryItem, Expense, CheckItem, Restaurant } from './types';
import { Calendar, CheckSquare, DollarSign, Sun, Cloud, CloudRain, CloudSnow, MapPin, UtensilsCrossed, Save, Upload as UploadIcon, Settings, X, Trash2, RotateCcw } from 'lucide-react';

// City Coordinates
const CITIES: Record<string, { lat: number; lng: number }> = {
  'OSAKA': { lat: 34.6937, lng: 135.5023 },
  'TOKYO': { lat: 35.6895, lng: 139.6917 },
  'FUKUOKA': { lat: 33.5904, lng: 130.4017 },
  'SAPPORO': { lat: 43.0618, lng: 141.3545 },
  'KYOTO': { lat: 35.0116, lng: 135.7681 },
  'OKINAWA': { lat: 26.2124, lng: 127.6809 },
};

// Weather City Modal
const CitySelector = ({ onClose, onSelect }: { onClose: () => void, onSelect: (city: string) => void }) => (
  <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
    <div className="bg-white rounded-2xl p-4 w-full max-w-xs shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
      <h3 className="font-bold text-gray-800 mb-3 text-center">날씨 지역 선택</h3>
      <div className="grid grid-cols-2 gap-2">
        {Object.keys(CITIES).map(city => (
          <button 
            key={city} 
            onClick={() => onSelect(city)}
            className="p-3 rounded-xl bg-gray-50 hover:bg-rose-50 hover:text-rose-600 font-bold text-gray-600 transition"
          >
            {city}
          </button>
        ))}
      </div>
      <button onClick={onClose} className="w-full mt-3 p-2 text-gray-400 text-sm">닫기</button>
    </div>
  </div>
);

// Initial Checklist Items
const INITIAL_CHECKLIST: CheckItem[] = [
  { id: 1, text: '여권 (유효기간 6개월 이상)', checked: false },
  { id: 2, text: '110v 돼지코 어댑터', checked: false },
  { id: 3, text: '포켓 와이파이 / 유심(SIM)', checked: false },
  { id: 4, text: 'JR패스/교통패스 예약 확인서', checked: false },
  { id: 5, text: '해외결제 가능 신용카드', checked: false },
  { id: 6, text: '비상 연락처 정보', checked: false },
  { id: 7, text: '여행자 보험 서류', checked: false },
  { id: 8, text: '동전지갑 (엔화용)', checked: false },
  { id: 9, text: '보조배터리', checked: false },
];

// 🗼 도쿄 예시 데이터 (복구됨!)
const INITIAL_ITINERARY: Record<number, ItineraryItem[]> = {
  1: [
    { id: 101, time: '10:00', title: '나리타 공항 도착', type: 'transport', desc: '스카이라이너 탑승 (45분 소요)', location: 'Narita Airport Terminal 1', cost: 2570 },
    { id: 102, time: '12:00', title: '호텔 체크인 & 짐 보관', type: 'etc', desc: '신주쿠 워싱턴 호텔', location: 'Shinjuku Washington Hotel', cost: 0 },
    { id: 103, time: '13:00', title: '이치란 라멘 점심', type: 'food', desc: '돈코츠 라멘 + 반숙란 추가', location: 'Ichiran Shinjuku', cost: 1200 },
    { id: 104, time: '15:00', title: '시부야 스카이 전망대', type: 'landmark', desc: '일몰 감상 (미리 예약 필수)', location: 'Shibuya Sky', cost: 2200 },
    { id: 105, time: '18:00', title: '시부야 요코초 저녁', type: 'food', desc: '다양한 이자카야 탐방', location: 'Shibuya Yokocho', cost: 4000 },
  ],
  2: [
    { id: 201, time: '09:00', title: '디즈니랜드 출발', type: 'transport', desc: '오픈런 도전!', location: 'Maihama Station', cost: 500 },
    { id: 202, time: '10:00', title: '도쿄 디즈니랜드', type: 'landmark', desc: '미녀와 야수 먼저 타기', location: 'Tokyo Disneyland', cost: 9400 },
    { id: 203, time: '20:30', title: '퍼레이드 관람', type: 'landmark', desc: '불꽃놀이 감상', location: 'Cinderella Castle', cost: 0 },
  ],
  3: [], 4: []
};

export default function App() {
  const [activeTab, setActiveTab] = useState('schedule');
  
  // 🌍 여행 설정
  const [tripSettings, setTripSettings] = useState<TripSettings>({
    destination: 'TOKYO',
    startDate: new Date().toISOString().split('T')[0],
    duration: 4
  });

  // Weather & City & Menu State
  const [weatherCity, setWeatherCity] = useState('TOKYO');
  const [weather, setWeather] = useState<{ temp: number, code: number } | null>(null);
  const [showCitySelector, setShowCitySelector] = useState(false);
  const [showGlobalMenu, setShowGlobalMenu] = useState(false);

  // 1️⃣ 일정 데이터
  const [flights, setFlights] = useState<Record<string, FlightInfo>>({
    departure: { airport: '인천 -> 도쿄', time: '10:00', flightName: '' },
    return: { airport: '도쿄 -> 인천', time: '15:00', flightName: '' }
  });
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [itinerary, setItinerary] = useState<Record<number, ItineraryItem[]>>(INITIAL_ITINERARY);
  const [selectedDay, setSelectedDay] = useState(1);

  // 2️⃣ ✨ 예산 & 체크리스트 & 맛집 데이터
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [checklist, setChecklist] = useState<CheckItem[]>(INITIAL_CHECKLIST);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);

  // 💰 예산 관리 상태
  const [budgetGoal, setBudgetGoal] = useState(100000); 
  const [exchangeRate, setExchangeRate] = useState<number>(9.0);

  // 저장된 데이터 불러오기
  useEffect(() => {
    const saved = localStorage.getItem('my_trip_full_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.tripSettings) setTripSettings(parsed.tripSettings);
        if (parsed.flights) setFlights(parsed.flights);
        if (parsed.accommodations) setAccommodations(parsed.accommodations);
        if (parsed.itinerary) setItinerary(parsed.itinerary);
        if (parsed.expenses) setExpenses(parsed.expenses);
        if (parsed.checklist) setChecklist(parsed.checklist);
        if (parsed.restaurants) setRestaurants(parsed.restaurants);
        if (parsed.weatherCity) setWeatherCity(parsed.weatherCity);
        if (parsed.budgetGoal) setBudgetGoal(parsed.budgetGoal);
      } catch (e) { console.error(e); }
    }
  }, []);

  // 데이터 자동 저장
  useEffect(() => {
    localStorage.setItem('my_trip_full_v3', JSON.stringify({
      tripSettings, flights, accommodations, itinerary, expenses, checklist, restaurants, weatherCity, budgetGoal
    }));
  }, [tripSettings, flights, accommodations, itinerary, expenses, checklist, restaurants, weatherCity, budgetGoal]);

  // Sync Trip Title with Weather City
  useEffect(() => {
    const upperDest = tripSettings.destination.toUpperCase();
    if (CITIES[upperDest]) {
      setWeatherCity(upperDest);
    }
  }, [tripSettings.destination]);

  // Fetch Weather
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const coords = CITIES[weatherCity] || CITIES['OSAKA'];
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current_weather=true&timezone=Asia%2FTokyo`);
        const data = await res.json();
        if (data.current_weather) {
          setWeather({
            temp: data.current_weather.temperature,
            code: data.current_weather.weathercode
          });
        }
      } catch (e) { console.error("날씨 로딩 실패"); }
    };
    fetchWeather();
  }, [weatherCity]);

  // 💱 실시간 환율 가져오기
  useEffect(() => {
    fetch('https://api.frankfurter.app/latest?from=JPY&to=KRW')
      .then(res => res.json())
      .then(data => {
        if (data && data.rates && data.rates.KRW) {
          setExchangeRate(data.rates.KRW); 
        }
      })
      .catch(e => console.error("환율 로딩 실패(기본값 사용)", e));
  }, []);

  const getWeatherIcon = (code: number) => {
    if (code <= 1) return <Sun size={16} className="text-orange-400" />;
    if (code <= 3) return <Cloud size={16} className="text-gray-400" />;
    if (code <= 67) return <CloudRain size={16} className="text-blue-400" />;
    return <CloudSnow size={16} className="text-blue-200" />;
  };

  const handleAddExpense = (item: ItineraryItem) => {
    if (!item.cost) return;
    const newExpense: Expense = {
      id: item.id,
      title: item.title,
      amount: Number(item.cost),
      category: item.type,
      date: `Day ${selectedDay}`
    };
    setExpenses(prev => {
        const exists = prev.find(e => e.id === item.id);
        if (exists) return prev.map(e => e.id === item.id ? newExpense : e);
        else return [...prev, newExpense];
    });
  };

  const exportToCSV = (day?: number) => {
    let csvContent = "\uFEFF"; 
    csvContent += "=== 🏨 숙소 정보 ===\n숙소명,주소,체크인,체크아웃,예약번호\n";
    accommodations.forEach(acc => {
      const cleanName = `"${acc.name.replace(/"/g, '""')}"`;
      const cleanAddress = `"${acc.address.replace(/"/g, '""')}"`;
      csvContent += `${cleanName},${cleanAddress},${acc.checkIn},${acc.checkOut},${acc.bookingId}\n`;
    });
    csvContent += "\n=== 🗓️ 여행 일정 ===\nDay,날짜,시간,일정명,장소,메모,비용\n";
    const daysToExport = day ? [day] : Object.keys(itinerary).sort((a,b) => Number(a)-Number(b)).map(Number);
    daysToExport.forEach(d => {
      const items = itinerary[d];
      if (items) items.forEach(item => {
          csvContent += `Day ${d},,${item.time},"${item.title}","${item.location||''}","${item.desc||''}",${item.cost||0}\n`;
      });
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${tripSettings.destination}_${day ? `Day${day}` : 'All'}.csv`;
    link.click();
  };

  // ✅ 데이터 백업
  const handleExportData = () => {
    const data = JSON.stringify({ 
      tripSettings, flights, accommodations, itinerary, expenses, checklist, restaurants, weatherCity, budgetGoal 
    });
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tripSettings.destination}_백업파일.json`;
    link.click();
  };

  // ✅ 데이터 복구
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if(confirm("현재 데이터를 덮어쓰고 복구하시겠습니까? (되돌릴 수 없습니다)")) {
            if (parsed.tripSettings) setTripSettings(parsed.tripSettings);
            if (parsed.flights) setFlights(parsed.flights);
            if (parsed.accommodations) setAccommodations(parsed.accommodations);
            if (parsed.itinerary) setItinerary(parsed.itinerary);
            if (parsed.expenses) setExpenses(parsed.expenses);
            if (parsed.checklist) setChecklist(parsed.checklist);
            if (parsed.restaurants) setRestaurants(parsed.restaurants);
            if (parsed.budgetGoal) setBudgetGoal(parsed.budgetGoal);
            if (parsed.weatherCity) setWeatherCity(parsed.weatherCity);
            alert("복구 완료! ✈️");
            setShowGlobalMenu(false);
        }
      } catch (err) {
        alert("잘못된 백업 파일입니다.");
      }
    };
    reader.readAsText(file);
  };

  // ✅ 데이터 전체 초기화 (도쿄 예시 데이터로 리셋)
  const handleResetData = () => {
    if(confirm("정말 모든 데이터를 초기화하시겠습니까?\n(삭제 전 자동으로 임시 백업됩니다)")) {
        const currentData = JSON.stringify({ tripSettings, flights, accommodations, itinerary, expenses, checklist, restaurants, weatherCity, budgetGoal });
        localStorage.setItem('temp_undo_backup', currentData);

        setTripSettings({ destination: 'TOKYO', startDate: new Date().toISOString().split('T')[0], duration: 4 });
        setFlights({ departure: { airport: '인천 -> 도쿄', time: '10:00', flightName: '' }, return: { airport: '도쿄 -> 인천', time: '15:00', flightName: '' } });
        setAccommodations([]);
        
        // ⚠️ 여기서 도쿄 예시 데이터를 다시 넣어줍니다!
        setItinerary(INITIAL_ITINERARY); 
        
        setExpenses([]);
        setChecklist(INITIAL_CHECKLIST);
        setRestaurants([]);
        setBudgetGoal(100000);
        setWeatherCity('TOKYO');
        
        alert("초기화되었습니다. (도쿄 예시 일정 로드됨)\n실수라면 메뉴의 [↩️ 실행 취소]를 누르세요.");
        setShowGlobalMenu(false);
    }
  };

  // ✅ 실행 취소 (Undo)
  const handleUndoReset = () => {
      const saved = localStorage.getItem('temp_undo_backup');
      if (saved) {
          if(confirm("직전에 삭제된 데이터를 복구하시겠습니까?")) {
              try {
                const parsed = JSON.parse(saved);
                if (parsed.tripSettings) setTripSettings(parsed.tripSettings);
                if (parsed.flights) setFlights(parsed.flights);
                if (parsed.accommodations) setAccommodations(parsed.accommodations);
                if (parsed.itinerary) setItinerary(parsed.itinerary);
                if (parsed.expenses) setExpenses(parsed.expenses);
                if (parsed.checklist) setChecklist(parsed.checklist);
                if (parsed.restaurants) setRestaurants(parsed.restaurants);
                if (parsed.budgetGoal) setBudgetGoal(parsed.budgetGoal);
                if (parsed.weatherCity) setWeatherCity(parsed.weatherCity);
                alert("데이터가 복구되었습니다! 🎉");
                setShowGlobalMenu(false);
              } catch(e) {
                  alert("복구할 데이터가 손상되었습니다.");
              }
          }
      } else {
          alert("복구할 임시 데이터가 없습니다.");
      }
  };

  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto shadow-2xl overflow-hidden relative font-sans pb-20">
      
      {/* 🌸 헤더 */}
      <header className="bg-rose-500 text-white p-6 pt-12 rounded-b-[2rem] shadow-lg relative z-10 transition-all">
        <div className="flex justify-between items-start mb-6 relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
                <input 
                    value={tripSettings.destination}
                    onChange={(e) => setTripSettings({...tripSettings, destination: e.target.value.toUpperCase()})}
                    className="text-4xl font-black bg-transparent border-b-2 border-white/20 w-48 focus:border-white outline-none uppercase placeholder-rose-200 text-white"
                />
            </div>
            <p className="text-rose-100 font-medium flex items-center gap-1 text-sm">
              설레는 여행 준비 ✈️
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
             <div className="bg-rose-400/50 px-2 py-1 rounded-full text-xs font-bold backdrop-blur-sm flex items-center gap-1">
                <input 
                  type="number" 
                  value={tripSettings.duration} 
                  onChange={(e) => setTripSettings({...tripSettings, duration: Math.min(30, Number(e.target.value))})}
                  className="w-6 bg-transparent text-center font-bold outline-none text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  max={30}
                />
                Days
             </div>
             
             {/* ⚙️ 설정(메뉴) 아이콘 */}
             <button onClick={() => setShowGlobalMenu(!showGlobalMenu)} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition mt-1">
                <Settings size={20} className="text-white" />
             </button>
          </div>

          {/* ✨ 글로벌 설정 메뉴 (팝업) ✨ */}
          {showGlobalMenu && (
            <div className="absolute top-12 right-0 bg-white rounded-xl shadow-xl p-3 z-50 w-44 animate-in fade-in zoom-in-95 origin-top-right text-gray-800">
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-100">
                    <span className="text-xs font-bold text-gray-500">데이터 관리</span>
                    <button onClick={() => setShowGlobalMenu(false)}><X size={14} className="text-gray-400"/></button>
                </div>
                <button onClick={handleExportData} className="w-full text-left px-3 py-2 text-sm font-bold text-gray-600 hover:bg-gray-50 rounded-lg flex items-center gap-2 mb-1">
                    <Save size={14} className="text-blue-500"/> 백업 저장
                </button>
                <label className="w-full text-left px-3 py-2 text-sm font-bold text-gray-600 hover:bg-gray-50 rounded-lg flex items-center gap-2 cursor-pointer mb-1">
                    <UploadIcon size={14} className="text-green-500"/> 파일 복구
                    <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
                </label>
                <button onClick={handleUndoReset} className="w-full text-left px-3 py-2 text-sm font-bold text-orange-500 hover:bg-orange-50 rounded-lg flex items-center gap-2 mb-1">
                    <RotateCcw size={14} /> 실행 취소
                </button>
                <button onClick={handleResetData} className="w-full text-left px-3 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-lg flex items-center gap-2 mt-1 border-t border-gray-50">
                    <Trash2 size={14} /> 데이터 초기화
                </button>
            </div>
          )}
        </div>

        {/* 📊 환율 & 날씨 통합 카드 (막대기 제거됨) */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/10">
            <div>
                <span className="text-rose-100 text-[10px] font-bold block mb-0.5">환율 (¥100)</span>
                <span className="text-xl font-black">{Math.floor(exchangeRate * 100).toLocaleString()}원</span>
            </div>
            <div className="w-px h-8 bg-rose-400/50"></div>
            <div className="text-right cursor-pointer" onClick={() => setShowCitySelector(true)}>
                <span className="text-rose-100 text-[10px] font-bold block mb-0.5 flex items-center justify-end gap-1">
                    <MapPin size={10}/> {weatherCity} 날씨
                </span>
                <div className="flex items-center justify-end gap-1">
                    {weather ? (
                        <>
                            {getWeatherIcon(weather.code)}
                            <span className="text-xl font-black">{weather.temp}°</span>
                        </>
                    ) : <span className="text-sm">...</span>}
                </div>
            </div>
        </div>
      </header>

      {/* City Selector Modal */}
      {showCitySelector && <CitySelector onClose={() => setShowCitySelector(false)} onSelect={(city) => { setWeatherCity(city); setShowCitySelector(false); }} />}

      {/* 탭 버튼 */}
      <div className="flex justify-around bg-white p-2 mt-2 mx-4 rounded-xl shadow-sm relative z-20 -mt-6">
        {[
          { id: 'schedule', icon: Calendar, label: '일정' },
          { id: 'restaurant', icon: UtensilsCrossed, label: '맛집' }, 
          { id: 'budget', icon: DollarSign, label: '예산' },
          { id: 'checklist', icon: CheckSquare, label: '체크' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg w-full transition-all group ${
              activeTab === tab.id ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === tab.id ? 'bg-rose-50 -translate-y-1 shadow-sm' : ''}`}>
                <tab.icon size={22} className={activeTab === tab.id ? 'stroke-[2.5px]' : 'stroke-2'} />
            </div>
            <span className="text-[10px] font-bold">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 메인 화면 */}
      <main className="p-4">
        {activeTab === 'schedule' && (
          <ScheduleTab 
            flights={flights} setFlights={setFlights}
            accommodations={accommodations} setAccommodations={setAccommodations}
            itinerary={itinerary} setItinerary={setItinerary}
            selectedDay={selectedDay} setSelectedDay={setSelectedDay}
            exchangeRate={exchangeRate}
            tripSettings={tripSettings} setTripSettings={setTripSettings}
            exportToCSV={exportToCSV}
            onAddExpense={handleAddExpense}
          />
        )}
        
        {activeTab === 'restaurant' && (
            <RestaurantTab 
              restaurants={restaurants} 
              setRestaurants={setRestaurants} 
              regionName={tripSettings.destination}
            />
        )}
        
        {activeTab === 'budget' && (
            <BudgetTab 
                expenses={expenses} 
                setExpenses={setExpenses} 
                exchangeRate={exchangeRate} 
                budgetGoal={budgetGoal}
                setBudgetGoal={setBudgetGoal}
            />
        )}
        
        {activeTab === 'checklist' && (
            <ChecklistTab 
                checklist={checklist} 
                setChecklist={setChecklist} 
            />
        )}
      </main>

      <TranslationFAB />
    </div>
  );
}