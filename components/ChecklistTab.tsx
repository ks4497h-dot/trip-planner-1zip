import React, { useState } from 'react';
import { CheckSquare, Trash2 } from 'lucide-react';
import { BubbleCard, BubbleButton, InputField, MotionListItem } from './ui/BubbleComponents';
import { CheckItem } from '../types';
import { AnimatePresence } from 'framer-motion';

interface ChecklistTabProps {
  checklist: CheckItem[];
  setChecklist: React.Dispatch<React.SetStateAction<CheckItem[]>>;
}

const AFFILIATE_LINKS = {
  pass: 'https://www.klook.com/ko/activity/1323-amazing-pass-osaka/', // 오사카 주유패스/라피트
  usj: 'https://www.klook.com/ko/activity/835-universal-studios-japan-ticket-osaka/', // 유니버설 스튜디오
  sim: 'https://www.klook.com/ko/wifi-sim-card/', // 유심/eSIM
};

const TravelTips = () => {
  return (
    <div className="mt-6 mb-2 animate-in slide-in-from-bottom-5 duration-700">
      <div className="flex items-center justify-between px-2 mb-2">
        <h3 className="text-sm font-bold text-gray-500 flex items-center gap-1">
          💡 혹시 이건 챙기셨나요?
        </h3>
      </div>
      <div className="space-y-2">
        <a href={AFFILIATE_LINKS.sim} target="_blank" rel="noreferrer" className="block">
            <div className="bg-white border border-gray-100 rounded-2xl p-3 flex items-center gap-3 shadow-sm active:scale-98 transition-transform cursor-pointer hover:shadow-md">
            <div className="bg-green-50 w-10 h-10 rounded-full flex items-center justify-center text-lg">📶</div>
            <div className="flex-1">
                <p className="text-sm font-bold text-gray-700">일본 데이터 무제한 (유심/eSIM)</p>
                <p className="text-xs text-gray-400">공항 수령 or 즉시 사용 가능</p>
            </div>
            <div className="bg-gray-50 px-2 py-1 rounded-lg"><span className="text-xs font-bold text-green-600">최저가 &gt;</span></div>
            </div>
        </a>
        <a href={AFFILIATE_LINKS.pass} target="_blank" rel="noreferrer" className="block">
            <div className="bg-white border border-gray-100 rounded-2xl p-3 flex items-center gap-3 shadow-sm active:scale-98 transition-transform cursor-pointer hover:shadow-md">
            <div className="bg-blue-50 w-10 h-10 rounded-full flex items-center justify-center text-lg">🚄</div>
            <div className="flex-1">
                <p className="text-sm font-bold text-gray-700">라피트 & 주유패스 티켓</p>
                <p className="text-xs text-gray-400">현장 구매보다 저렴해요</p>
            </div>
            <div className="bg-gray-50 px-2 py-1 rounded-lg"><span className="text-xs font-bold text-blue-600">예매 &gt;</span></div>
            </div>
        </a>
        <a href={AFFILIATE_LINKS.usj} target="_blank" rel="noreferrer" className="block">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-3 flex items-center gap-3 shadow-md shadow-purple-100 active:scale-98 transition-transform cursor-pointer hover:shadow-lg">
            <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center text-lg backdrop-blur-sm">🎢</div>
            <div className="flex-1 text-white">
                <p className="text-sm font-bold">유니버설 스튜디오 재팬</p>
                <p className="text-[10px] opacity-80">입장권 & 익스프레스 패스</p>
            </div>
            <div className="bg-white/20 px-2 py-1 rounded-lg backdrop-blur-sm"><span className="text-xs font-bold text-white">확인 &gt;</span></div>
            </div>
        </a>
      </div>
    </div>
  );
};

export const ChecklistTab: React.FC<ChecklistTabProps> = ({ checklist, setChecklist }) => {
  const [newCheckItem, setNewCheckItem] = useState('');

  const toggleCheck = (id: number) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setChecklist(prev => [...prev, { id: Date.now(), text: newCheckItem, checked: false }]);
    setNewCheckItem('');
  };

  const deleteCheckItem = (id: number) => {
    setChecklist(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6 pb-24">
      <BubbleCard className="bg-gradient-to-br from-blue-50 to-white">
        <h2 className="text-lg font-bold flex items-center gap-2 text-blue-600 mb-4">
          <CheckSquare size={20} className="fill-blue-200" /> 체크리스트
        </h2>
        
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {checklist.map((item, idx) => (
              <MotionListItem key={item.id} index={idx} className="group">
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl">
                  <input 
                    type="checkbox" 
                    checked={item.checked} 
                    onChange={() => toggleCheck(item.id)}
                    className="w-5 h-5 accent-rose-500 cursor-pointer"
                  />
                  <span className={`text-sm flex-1 transition-all ${item.checked ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {item.text}
                  </span>
                  <button 
                    onClick={() => deleteCheckItem(item.id)} 
                    className="text-gray-300 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </MotionListItem>
            ))}
          </AnimatePresence>
        </div>
        
        <div className="flex gap-2 mt-4">
          <InputField 
            value={newCheckItem} 
            onChange={(e: any) => setNewCheckItem(e.target.value)} 
            onKeyPress={(e: any) => e.key === 'Enter' && addCheckItem()}
            placeholder="준비물 추가" 
            className="flex-1"
          />
          <BubbleButton onClick={addCheckItem} className="!py-2 !px-4">
            추가
          </BubbleButton>
        </div>
      </BubbleCard>

      {/* Recommendations */}
      <TravelTips />
    </div>
  );
};