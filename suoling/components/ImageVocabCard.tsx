import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';

interface ImageVocabCardProps {
    word?: string;
}

export const ImageVocabCard: React.FC<ImageVocabCardProps> = ({ word = "Umbrella" }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const url = await geminiService.generateVocabImage(word);
            setImageUrl(url);
            setLoading(false);
        };
        load();
    }, [word]);

    const playWord = async () => {
         await geminiService.playSpeech(word);
    };

    return (
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden max-w-sm mx-auto border-b-4 border-slate-200 hover:border-soul-400 transition-colors group cursor-pointer h-full flex flex-col" onClick={playWord}>
            <div className="h-64 bg-slate-100 flex items-center justify-center overflow-hidden relative shrink-0">
                {loading ? (
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-12 h-12 bg-slate-300 rounded-full mb-2"></div>
                        <span className="text-slate-400 text-sm">AI çiziyor...</span>
                    </div>
                ) : (
                    <img src={imageUrl || ''} alt={word} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                )}
                
                <div className="absolute top-2 right-2 bg-white/80 backdrop-blur p-2 rounded-full shadow-sm">
                    🔊
                </div>
            </div>
            <div className="p-6 text-center flex-1 flex flex-col justify-center">
                <h3 className="text-2xl font-bold text-slate-800 mb-1">{word}</h3>
                <p className="text-slate-500 text-sm">Dinlemek için karta dokun</p>
            </div>
        </div>
    );
};