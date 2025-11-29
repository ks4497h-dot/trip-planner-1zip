import React from 'react';
import { motion } from 'framer-motion';

export const BubbleButton = ({ children, onClick, variant = 'primary', className = '', disabled = false }: any) => {
  const baseStyle = "px-4 py-2 rounded-2xl font-bold transition-all flex items-center justify-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: any = {
    primary: "bg-gradient-to-b from-rose-300 to-rose-400 text-white shadow-rose-200 border-b-4 border-rose-500 active:border-b-0 active:translate-y-1 hover:brightness-110",
    secondary: "bg-gradient-to-b from-violet-300 to-violet-400 text-white shadow-violet-200 border-b-4 border-violet-500 active:border-b-0 active:translate-y-1 hover:brightness-110",
    success: "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-emerald-200 border-b-4 border-emerald-600 active:border-b-0 active:translate-y-1 hover:brightness-110",
    outline: "bg-white text-gray-500 border-2 border-gray-200 shadow-gray-100 active:bg-gray-50",
    ghost: "bg-transparent shadow-none border-none text-gray-500 hover:bg-white/50"
  };
  
  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const BubbleCard = ({ children, className = '' }: any) => (
  <div className={`bg-white/90 backdrop-blur-sm rounded-3xl p-5 shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff] border border-white/50 ${className}`}>
    {children}
  </div>
);

export const InputField = ({ ...props }) => (
  <input 
    {...props} 
    className={`w-full bg-gray-50 rounded-xl px-4 py-2 border-none shadow-inner focus:ring-2 focus:ring-rose-300 outline-none transition-all text-gray-700 placeholder-gray-400 ${props.className}`} 
  />
);

export const TextAreaField = ({ ...props }) => (
  <textarea 
    {...props} 
    className={`w-full bg-gray-50 rounded-xl px-4 py-2 border-none shadow-inner focus:ring-2 focus:ring-rose-300 outline-none transition-all text-gray-700 placeholder-gray-400 resize-none ${props.className}`} 
  />
);

export const MotionListItem: React.FC<{children: React.ReactNode, index: number, className?: string}> = ({ children, index, className="" }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
    className={className}
  >
    {children}
  </motion.div>
);