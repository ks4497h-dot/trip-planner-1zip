import React, { useState } from 'react';
import { Camera, Mic, X } from 'lucide-react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

export const TranslationFAB = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Animation variants
  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: i * 0.1, type: "spring", stiffness: 300, damping: 20 }
    }),
    exit: { opacity: 0, y: 20, scale: 0.8 }
  };

  return (
    <div className="fixed bottom-28 right-6 z-[60] flex flex-col items-end gap-3 font-sans">
      <AnimatePresence>
        {isOpen && (
          <>
             <motion.a 
                href="https://lens.google.com/" 
                target="_blank"
                custom={1}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center gap-3 bg-white pl-4 pr-3 py-3 rounded-full shadow-lg shadow-blue-100 border border-blue-50 text-blue-600 font-bold text-sm hover:scale-105 transition-transform"
             >
                📸 메뉴판 찍기 (렌즈)
             </motion.a>
             
             <motion.a 
                href="https://papago.naver.com/" 
                target="_blank"
                custom={0}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center gap-3 bg-white pl-4 pr-3 py-3 rounded-full shadow-lg shadow-green-100 border border-green-50 text-green-600 font-bold text-sm hover:scale-105 transition-transform"
             >
                🦜 음성 번역 (파파고)
             </motion.a>
          </>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-gray-800 rotate-45' : 'bg-gradient-to-tr from-rose-400 to-orange-400 hover:scale-110 animate-bounce-subtle'}`}
      >
        {isOpen ? <X color="white" /> : <span className="text-2xl">🦜</span>}
      </button>
    </div>
  );
};