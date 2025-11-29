// 1. 일정(Schedule) 관련 규칙
export interface ItineraryItem {
  id: number;
  time: string;
  title: string;
  type: 'landmark' | 'food' | 'transport' | 'shopping' | 'etc';
  desc?: string;
  location?: string;
  cost?: string | number;
  memo?: string;
}

export interface FlightInfo {
  airport: string;
  time: string;
  flightName: string;
  ticketImage?: string; // OCR용 이미지 필드 추가
  date?: string; // 날짜 필드 추가
  flightNum?: string; // 편명 필드 추가
  airline?: string; // 항공사 필드 추가
}

export interface Accommodation {
  id: number;
  name: string;
  address: string;
  checkIn: string;
  checkOut: string;
  bookingId: string;
  voucherImage?: string; 
  pdfUrl?: string;
  memo?: string;
}

// 2. 여행 전체 설정 (헤더 연동용)
export interface TripSettings {
  destination: string; 
  startDate: string;   
  duration: number;    
}

// 3. 예산(Budget) 탭에서 쓰던 규칙
export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  date?: string;
}

// 4. 체크리스트(Checklist) 탭에서 쓰던 규칙
export interface CheckItem {
  id: number;
  text: string;
  checked: boolean;
}

// 5. 맛집(Restaurant) 규칙
export interface Restaurant {
  id: number;
  name: string;
  category: 'restaurant' | 'cafe';
  rating?: number;
  address?: string;
  reservationUrl?: string;
}