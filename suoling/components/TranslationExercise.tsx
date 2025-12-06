import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';

export const TranslationExercise: React.FC = () => {
    const [input, setInput] = useState('');
    const [result, setResult] = useState<{correct: boolean, correction: string} | null>(null);
    const [loading, setLoading] = useState(false);
    
    // Hardcoded example for prototype
    const sourceText = "Dün hava çok güzeldi.";
    
    const handleCheck = async () => {
        setLoading(true);
        const feedback = await geminiService.verifyTranslation(sourceText, input);
        setResult(feedback);
        setLoading(false);
    };

    return (
        <div className="bg-white rounded-3xl shadow-lg p-8 max-w-2xl mx-auto mt-6 border-b-4 border-slate-200">
            <h2 className="text-xl font-bold text-slate-700 mb-6">Bu cümleyi çevir</h2>
            
            <div className="flex items-start gap-4 mb-6">
                <div className="bg-soul-100 p-4 rounded-xl rounded-tl-none">
                    <p className="text-lg text-soul-900 font-medium">🇹🇷 {sourceText}</p>
                </div>
            </div>
            
            <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="İngilizce çevirisini buraya yaz..."
                className="w-full p-4 text-lg bg-slate-700 text-white border-2 border-slate-600 rounded-xl focus:border-soul-400 focus:outline-none transition-colors h-32 resize-none placeholder-slate-400"
            />
            
            {result && (
                <div className={`mt-4 p-4 rounded-xl ${result.correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    <p className="font-bold">{result.correct ? "Mükemmel! 🎉" : "Tam olmadı."}</p>
                    <p className="text-sm mt-1">{result.correction}</p>
                </div>
            )}
            
            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleCheck}
                    disabled={loading || !input}
                    className="bg-soul-500 hover:bg-soul-600 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-transform active:scale-95 disabled:opacity-50"
                >
                    {loading ? 'Kontrol ediliyor...' : 'Kontrol Et'}
                </button>
            </div>
        </div>
    );
};