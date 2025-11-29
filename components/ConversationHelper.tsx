import React from 'react';
import { X, Copy } from 'lucide-react';

interface Phrase {
  label: string;
  jp: string;
  read: string; // Pronunciation
}

interface ConversationHelperProps {
  onClose: () => void;
  context: 'restaurant' | 'accommodation';
}

export const ConversationHelper: React.FC<ConversationHelperProps> = ({ onClose, context }) => {
  
  const phrases: Record<string, Phrase[]> = {
    restaurant: [
      { label: "손가락으로 메뉴를 가리키며", jp: "これください", read: "코레 쿠다사이 (이거 주세요)" },
      { label: "점원을 부를 때", jp: "すみません!", read: "스미마셍! (저기요!)" },
      { label: "계산할 때", jp: "お会計お願いします", read: "오카이케 오네가이시마스 (계산요)" },
      { label: "화장실 위치", jp: "トイレはどこですか?", read: "토이레와 도코데스까?" },
      { label: "추천 메뉴 있나요?", jp: "おすすめはありますか?", read: "오스스메와 아리마스까?" },
    ],
    accommodation: [
      { label: "체크인 부탁해요", jp: "チェックインお願いします", read: "체크인 오네가이시마스" },
      { label: "짐 맡길 수 있나요?", jp: "荷物を預かってもらえますか?", read: "니모츠오 아즈캇테 모라에마스까?" },
      { label: "와이파이 비밀번호는?", jp: "Wi-Fiのパスワードは?", read: "와이파이노 파스와-도와?" },
      { label: "수건 더 주세요", jp: "タオルもっとください", read: "타오루 못토 쿠다사이" },
      { label: "체크아웃 부탁해요", jp: "チェックアウトお願いします", read: "체크아웃 오네가이시마스" },
    ]
  };

  const currentPhrases = phrases[context] || [];
  const title = context === 'restaurant' ? '🍜 주문/식당 치트키' : '🏨 숙소/체크인 치트키';
  const color = context === 'restaurant' ? 'text-rose-500' : 'text-purple-500';

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-2">
          <h3 className={`text-xl font-black ${color}`}>{title}</h3>
          <button onClick={onClose}><X size={24} className="text-gray-400"/></button>
        </div>
        
        <div className="space-y-3 max-h-[60vh] overflow-y-auto scrollbar-hide">
          {currentPhrases.map((item, idx) => (
            <div key={idx} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-500 mb-1 font-bold">{item.label}</p>
              <p className="text-lg font-black text-gray-800 mb-1">{item.read.split('(')[0]}</p>
              <p className="text-xs text-gray-400">{item.jp}</p>
            </div>
          ))}
        </div>

        <a 
          href="https://papago.naver.com/" 
          target="_blank"
          rel="noreferrer"
          className="block w-full text-center bg-green-500 text-white py-3.5 rounded-2xl font-bold text-lg shadow-lg shadow-green-200 mb-2 hover:brightness-110 transition active:scale-95"
        >
          🦜 파파고로 직접 말하기
        </a>

        <button onClick={onClose} className={`w-full text-white py-3 rounded-2xl font-bold text-lg shadow-lg transition active:scale-95 ${context === 'restaurant' ? 'bg-rose-500 shadow-rose-200' : 'bg-purple-500 shadow-purple-200'}`}>
          닫기
        </button>
      </div>
    </div>
  );
};