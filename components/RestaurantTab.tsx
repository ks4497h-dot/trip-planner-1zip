import React, { useState } from 'react';
import { UtensilsCrossed, MapPin, Trash2, Coffee, Camera, Link as LinkIcon, Edit } from 'lucide-react';
import { BubbleCard, BubbleButton, InputField, MotionListItem } from './ui/BubbleComponents';
import { Restaurant } from '../types';
import { ConversationHelper } from './ConversationHelper';

interface RestaurantTabProps {
  restaurants: Restaurant[];
  setRestaurants: React.Dispatch<React.SetStateAction<Restaurant[]>>;
  regionName: string;
}

export const RestaurantTab: React.FC<RestaurantTabProps> = ({ restaurants, setRestaurants, regionName }) => {
  const [newRestaurant, setNewRestaurant] = useState('');
  const [newLink, setNewLink] = useState(''); 
  const [selectedCategory, setSelectedCategory] = useState<'restaurant' | 'cafe'>('restaurant');
  const [isSearching, setIsSearching] = useState(false);
  const [showOrderHelper, setShowOrderHelper] = useState(false);

  const addRestaurant = () => {
    if (!newRestaurant.trim()) return;
    setIsSearching(true);
    
    setTimeout(() => {
      const newPlace: Restaurant = {
        id: Date.now(),
        name: newRestaurant,
        category: selectedCategory,
        address: regionName, 
        reservationUrl: newLink.trim() || undefined
      };
      
      setRestaurants(prev => [...prev, newPlace]);
      setNewRestaurant('');
      setNewLink('');
      setIsSearching(false);
    }, 400);
  };
  
  const deleteRestaurant = (id: number) => {
    setRestaurants(prev => prev.filter(item => item.id !== id));
  };

  const updateLink = (id: number) => {
    const restaurant = restaurants.find(r => r.id === id);
    if (!restaurant) return;
    
    const url = prompt("예약 또는 타베로그 링크를 입력해주세요:", restaurant.reservationUrl || '');
    if (url !== null) {
      setRestaurants(prev => prev.map(r => r.id === id ? { ...r, reservationUrl: url } : r));
    }
  };

  const filteredRestaurants = restaurants.filter(r => r.category === selectedCategory);

  return (
    <div className="pb-24 space-y-4">
      {/* 🗣️ Conversation Helper Modal */}
      {showOrderHelper && <ConversationHelper context="restaurant" onClose={() => setShowOrderHelper(false)} />}

      {/* Category Switcher */}
      <div className="flex gap-2 mb-2">
        <button
          onClick={() => setSelectedCategory('restaurant')}
          className={`flex-1 py-2 rounded-xl font-bold transition flex items-center justify-center gap-2 text-sm ${
            selectedCategory === 'restaurant'
              ? 'bg-rose-400 text-white shadow-lg'
              : 'bg-white text-gray-400'
          }`}
        >
          <UtensilsCrossed size={16} /> 밥집
        </button>
        <button
          onClick={() => setSelectedCategory('cafe')}
          className={`flex-1 py-2 rounded-xl font-bold transition flex items-center justify-center gap-2 text-sm ${
            selectedCategory === 'cafe'
              ? 'bg-rose-400 text-white shadow-lg'
              : 'bg-white text-gray-400'
          }`}
        >
          <Coffee size={16} /> 카페
        </button>
      </div>

      {/* Search Input */}
      <BubbleCard>
        <div className="space-y-2">
            <div className="flex gap-2">
                <InputField 
                    value={newRestaurant} 
                    onChange={(e: any) => setNewRestaurant(e.target.value)} 
                    placeholder={selectedCategory === 'restaurant' ? '식당 이름' : '카페 이름'}
                    className="flex-1"
                    disabled={isSearching}
                />
                <BubbleButton 
                    onClick={addRestaurant} 
                    disabled={isSearching}
                    className={`!py-2 !px-4 shrink-0 ${isSearching ? 'opacity-70' : ''}`}
                    variant={selectedCategory === 'cafe' ? 'secondary' : 'primary'}
                >
                    {isSearching ? '...' : '추가'}
                </BubbleButton>
            </div>
            <div className="relative">
                <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addRestaurant()}
                    placeholder="예약/타베로그 링크 (선택)"
                    className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 border-none shadow-inner focus:ring-2 focus:ring-rose-300 outline-none transition-all text-xs text-gray-600"
                />
            </div>
        </div>
        <p className="text-[10px] text-gray-400 mt-2">💡 이름을 입력하면 구글맵이 자동 연동됩니다.</p>
      </BubbleCard>

      {/* List */}
      <div className="space-y-4">
        {filteredRestaurants.length === 0 ? (
          <div className="text-center py-10 text-gray-300">
            <div className="text-5xl mb-3 opacity-50 grayscale">
                {selectedCategory === 'restaurant' ? '🍜' : '☕'}
            </div>
            <p className="text-sm font-medium">저장된 곳이 없어요.</p>
          </div>
        ) : (
            filteredRestaurants.map((rest, idx) => (
            <MotionListItem key={rest.id} index={idx} className="relative group">
              <BubbleCard className="p-4 relative overflow-hidden group">
                
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg text-gray-800 leading-tight">{rest.name}</h3>
                            <button 
                                onClick={() => updateLink(rest.id)}
                                className="text-gray-300 hover:text-blue-500 transition-colors"
                            >
                                <Edit size={12} />
                            </button>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            {rest.rating && (
                                <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                                    ⭐ {rest.rating}
                                </span>
                            )}
                            <span className="text-xs text-gray-400 flex items-center gap-0.5">
                                <MapPin size={10} /> {rest.address}
                            </span>
                        </div>
                    </div>
                    <button 
                        onClick={() => deleteRestaurant(rest.id)} 
                        className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.name + " " + (rest.address || regionName))}`} 
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-gray-50 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition border border-gray-100"
                  >
                    <MapPin size={14} className="text-blue-500"/> 구글맵
                  </a>

                  <a 
                    href={`https://www.instagram.com/explore/tags/${encodeURIComponent(rest.name.replace(/\s/g, ''))}`} 
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-pink-50 to-rose-50 py-2.5 rounded-xl text-xs font-bold text-pink-600 hover:brightness-95 transition border border-pink-100"
                  >
                    <Camera size={14}/> 인스타 후기
                  </a>

                  <a 
                    href={rest.reservationUrl || `https://tabelog.com/kr/rstLst/?max_lat=&min_lat=&max_long=&min_long=&cen_lat=&cen_long=&fw=${encodeURIComponent(rest.name)}`} 
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition border ${
                        rest.reservationUrl 
                        ? 'bg-green-50 text-green-600 border-green-100 hover:bg-green-100'
                        : 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100'
                    }`}
                  >
                    <UtensilsCrossed size={14}/> {rest.reservationUrl ? '내 예약/링크' : '타베로그'}
                  </a>

                  <button 
                    onClick={() => setShowOrderHelper(true)}
                    className="flex items-center justify-center gap-1.5 bg-gray-800 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-gray-700 transition shadow-lg shadow-gray-200"
                  >
                    🗣️ 주문 도와줘!
                  </button>
                </div>

              </BubbleCard>
            </MotionListItem>
          ))
        )}
      </div>
    </div>
  );
};