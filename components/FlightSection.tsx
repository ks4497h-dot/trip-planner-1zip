
import React, { useState } from 'react';
import { Plane, Camera, Upload, X, Loader2, CheckCircle2 } from 'lucide-react';
import { BubbleCard, InputField } from './ui/BubbleComponents';
import { FlightInfo } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface FlightSectionProps {
  flights: Record<string, FlightInfo>;
  updateFlight: (type: 'departure' | 'return', field: keyof FlightInfo, value: string) => void;
  showFlights: boolean;
  toggleShowFlights: () => void;
  onImageClick?: (url: string) => void;
}

export const FlightSection: React.FC<FlightSectionProps> = ({ flights, updateFlight, showFlights, toggleShowFlights, onImageClick }) => {
  const [analyzing, setAnalyzing] = useState<string | null>(null); // 'departure' | 'return' | null
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const analyzeTicket = async (type: 'departure' | 'return', base64Image: string) => {
    try {
      setAnalyzing(type);
      setSuccessMsg(null);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Remove data URL prefix
      const base64Data = base64Image.split(',')[1];

      const prompt = `
        Analyze this flight ticket image.
        Extract the following details:
        1. Date (YYYY-MM-DD format)
        2. Time (HH:MM format, 24-hour)
        3. Flight Number (e.g., KE123)
        4. Airline Name
        
        If you cannot find a specific field, return an empty string.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING },
              time: { type: Type.STRING },
              flightNum: { type: Type.STRING },
              airline: { type: Type.STRING }
            }
          }
        }
      });

      const result = JSON.parse(response.text);

      if (result) {
        if (result.date) updateFlight(type, 'date', result.date);
        if (result.time) updateFlight(type, 'time', result.time);
        if (result.flightNum) updateFlight(type, 'flightNum', result.flightNum);
        if (result.airline) updateFlight(type, 'airline', result.airline);
        setSuccessMsg(type);
        setTimeout(() => setSuccessMsg(null), 5000); // Hide message after 5s
      }

    } catch (error) {
      console.error("Flight analysis failed:", error);
      alert("티켓 정보를 읽어오는데 실패했습니다. 직접 입력해주세요.");
    } finally {
      setAnalyzing(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'departure' | 'return') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const url = reader.result as string;
        updateFlight(type, 'ticketImage', url);
        analyzeTicket(type, url);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!showFlights) return null;

  return (
    <div className="space-y-3 mt-3 animate-in slide-in-from-top-2">
      {['departure', 'return'].map((type) => {
        const isDep = type === 'departure';
        const flight = flights[type];
        const isLoading = analyzing === type;
        const isSuccess = successMsg === type;

        return (
          <div key={type} className="bg-white rounded-xl p-3 border border-blue-100 shadow-sm relative overflow-hidden transition-all duration-300">
            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                <Loader2 size={32} className="text-blue-500 animate-spin mb-2" />
                <span className="text-xs font-bold text-blue-600 animate-pulse">티켓 분석중...</span>
              </div>
            )}

            <div className="flex justify-between text-xs font-bold mb-2">
              <span className={isDep ? 'text-blue-500' : 'text-rose-500'}>
                {isDep ? '🛫 출국' : '🛬 귀국'}
              </span>
              <label className="cursor-pointer text-gray-400 flex items-center gap-1 hover:text-gray-600 transition bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                <Camera size={12}/> {flight.ticketImage ? '다시 찍기' : '티켓 찍기(자동인식)'}
                <input type="file" className="hidden" accept="image/*" 
                  onChange={(e) => handleImageUpload(e, type as any)} 
                />
              </label>
            </div>

            {/* Success Message */}
            {isSuccess && (
                <div className="bg-green-50 text-green-700 text-[10px] font-bold p-2 rounded-lg mb-2 flex items-center gap-1 animate-in slide-in-from-top-2 border border-green-100">
                    <CheckCircle2 size={12} /> 정보가 입력되었습니다! 꼭 다시 확인해주세요.
                </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <InputField 
                value={flight.date} 
                onChange={(e: any) => updateFlight(type as any, 'date', e.target.value)} 
                type="date"
                className={`text-xs !py-1.5 transition-colors ${isSuccess ? 'bg-green-50' : ''}`}
              />
              <InputField 
                value={flight.time} 
                onChange={(e: any) => updateFlight(type as any, 'time', e.target.value)} 
                type="time"
                className={`text-xs !py-1.5 transition-colors ${isSuccess ? 'bg-green-50' : ''}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
               <InputField 
                  value={flight.flightNum} 
                  onChange={(e: any) => updateFlight(type as any, 'flightNum', e.target.value)} 
                  placeholder="편명 (KE123)"
                  className={`text-xs !py-1.5 border border-gray-100 transition-colors ${isSuccess ? 'bg-green-50' : 'bg-white'}`}
               />
               <InputField 
                  value={flight.airline} 
                  onChange={(e: any) => updateFlight(type as any, 'airline', e.target.value)} 
                  placeholder="항공사"
                  className={`text-xs !py-1.5 border border-gray-100 transition-colors ${isSuccess ? 'bg-green-50' : 'bg-white'}`}
               />
            </div>
            
            {flight.ticketImage && (
              <div className="relative group mt-2">
                <img 
                  src={flight.ticketImage} 
                  alt="e-ticket" 
                  className="w-full h-24 object-cover rounded-lg cursor-pointer"
                  onClick={() => onImageClick?.(flight.ticketImage!)}
                />
                <button 
                  onClick={() => updateFlight(type as any, 'ticketImage', '')}
                  className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={12}/>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
