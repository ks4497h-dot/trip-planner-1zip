import React, { useState } from 'react';
import { BubbleCard, BubbleButton, InputField } from './ui/BubbleComponents';
import { Expense } from '../types';
import { TrendingUp, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface BudgetTabProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  exchangeRate: number;
  budgetGoal: number;
  setBudgetGoal: React.Dispatch<React.SetStateAction<number>>;
}

export const BudgetTab: React.FC<BudgetTabProps> = ({ expenses, setExpenses, exchangeRate, budgetGoal, setBudgetGoal }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');

  const addExpense = () => {
    if (!title || !amount) return;
    const newExpense: Expense = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      date: new Date().toLocaleDateString()
    };
    setExpenses(prev => [...prev, newExpense]);
    setTitle('');
    setAmount('');
  };

  const deleteExpense = (id: number) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const totalSpent = expenses.reduce((acc, cur) => acc + cur.amount, 0);
  const remaining = budgetGoal - totalSpent;
  const percentage = Math.min((totalSpent / budgetGoal) * 100, 100);

  const getFairyStatus = () => {
    if (totalSpent >= budgetGoal) return { icon: '👻', msg: '예산 초과... 집에 걸어가야 할지도 몰라요.', color: 'text-gray-500', bg: 'bg-gray-50', shadow: 'shadow-gray-200' };
    if (percentage >= 80) return { icon: '🚨', msg: '위험해요! 남은 돈으로 버텨야 합니다!', color: 'text-red-500', bg: 'bg-red-50', shadow: 'shadow-red-200' };
    if (percentage >= 50) return { icon: '💸', msg: '벌써 절반을 썼어요! 지갑 단속 들어갑니다.', color: 'text-orange-500', bg: 'bg-orange-50', shadow: 'shadow-orange-200' };
    if (percentage >= 20) return { icon: '🍰', msg: '아직 넉넉해요! 맛있는 디저트 어때요?', color: 'text-green-600', bg: 'bg-green-50', shadow: 'shadow-green-200' };
    return { icon: '🧚', msg: '여행의 시작! 현명한 소비 요정이 되어보세요.', color: 'text-purple-600', bg: 'bg-purple-50', shadow: 'shadow-purple-200' };
  };

  const fairy = getFairyStatus();

  const getProgressColor = () => {
    if (percentage >= 90) return 'bg-red-400';
    if (percentage >= 50) return 'bg-orange-400';
    return 'bg-green-400';
  };

  return (
    <div className="space-y-6 pb-20">
      
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative"
      >
        <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className={`bg-white rounded-3xl p-6 shadow-xl border border-white ${fairy.shadow}`}
        >
            <motion.div 
                key={fairy.icon} 
                initial={{ scale: 0.5, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-5xl mb-3 inline-block"
            >
                {fairy.icon}
            </motion.div>
            <h2 className={`text-lg font-bold mb-6 ${fairy.color} break-keep`}>
                {fairy.msg}
            </h2>

            <div className={`rounded-2xl p-4 ${fairy.bg} flex justify-between items-center relative overflow-hidden`}>
                <div className="relative z-10 text-left">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">USED</span>
                    <span className="text-xl font-black text-gray-800">¥{totalSpent.toLocaleString()}</span>
                </div>
                <div className="text-gray-300 mx-2 text-xs">➔</div>
                <div className="relative z-10 text-right">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">REMAIN</span>
                    <span className={`text-xl font-black ${remaining < 0 ? 'text-red-500' : 'text-blue-600'}`}>
                        ¥{remaining.toLocaleString()}
                    </span>
                </div>
                
                <motion.div 
                    className={`absolute left-0 bottom-0 h-1 ${getProgressColor()}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1 }}
                />
            </div>

            <div className="mt-3 text-right">
                <span className="text-[10px] text-gray-400 mr-2">Goal:</span>
                <input 
                    type="number" 
                    value={budgetGoal} 
                    onChange={(e) => setBudgetGoal(Number(e.target.value))}
                    className="text-xs font-bold text-gray-400 bg-transparent text-right w-16 outline-none border-b border-gray-200 focus:border-blue-400 transition-colors"
                />
            </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
          <BubbleCard className="bg-white border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <TrendingUp size={18} className="text-rose-500"/> 지출 추가
            </h3>
            <div className="flex gap-2 mb-2">
                <InputField value={title} onChange={(e:any) => setTitle(e.target.value)} placeholder="내용 (예: 편의점)" className="flex-1"/>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-gray-50 rounded-xl px-2 text-sm outline-none border-none cursor-pointer hover:bg-gray-100 transition">
                    <option value="food">식비</option>
                    <option value="shopping">쇼핑</option>
                    <option value="transport">교통</option>
                    <option value="landmark">관광</option>
                    <option value="etc">기타</option>
                </select>
            </div>
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">¥</span>
                    <input 
                        type="number" 
                        value={amount} 
                        onChange={(e) => setAmount(e.target.value)} 
                        placeholder="0" 
                        className="w-full bg-gray-50 p-3 pl-7 rounded-xl text-sm outline-none font-bold focus:ring-2 focus:ring-rose-100 transition"
                    />
                </div>
                <BubbleButton onClick={addExpense} className="w-1/3 bg-gray-800 hover:bg-black text-white shadow-lg shadow-gray-200">추가</BubbleButton>
            </div>
          </BubbleCard>
      </motion.div>

      <div className="space-y-3">
        <h3 className="font-bold text-gray-600 text-sm px-1 ml-1">최근 내역</h3>
        {expenses.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-gray-300 py-10 text-sm">
                아직 지출 내역이 없어요.<br/>첫 지출을 기록해보세요!
            </motion.div>
        ) : (
            <AnimatePresence mode="popLayout">
                {expenses.slice().reverse().map((item) => (
                    <motion.div 
                        layout 
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group cursor-default"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-inner
                                ${item.category === 'food' ? 'bg-orange-50 text-orange-500' : 
                                  item.category === 'shopping' ? 'bg-purple-50 text-purple-500' :
                                  item.category === 'transport' ? 'bg-blue-50 text-blue-500' : 'bg-gray-50 text-gray-500'
                                }`}>
                                {item.category === 'food' && '🍽️'}
                                {item.category === 'shopping' && '🛍️'}
                                {item.category === 'transport' && '🚇'}
                                {item.category === 'landmark' && '🎫'}
                                {item.category === 'etc' && '✨'}
                            </div>
                            <div>
                                <p className="font-bold text-gray-800 text-sm">{item.title}</p>
                                <p className="text-[10px] text-gray-400">{item.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className="font-bold text-gray-800">-¥{item.amount.toLocaleString()}</p>
                                <p className="text-[10px] text-gray-400">≈ {Math.round(item.amount * (exchangeRate / 100)).toLocaleString()}원</p>
                            </div>
                            <button onClick={() => deleteExpense(item.id)} className="p-2 rounded-full hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        )}
      </div>
    </div>
  );
};