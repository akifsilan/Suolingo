import React, { useState, useEffect, useRef } from 'react';
import { Message, AvatarType, PronunciationResult } from '../types';
import { geminiService } from '../services/geminiService';

export const AvatarTrainer: React.FC = () => {
  const [avatarType, setAvatarType] = useState<AvatarType>(AvatarType.READY_MADE);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: "Merhaba! Ben Soul, İngilizce öğretmeninim. Bugün sana nasıl yardımcı olabilirim?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pronunciationResult, setPronunciationResult] = useState<PronunciationResult | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: inputText };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);
    setPronunciationResult(null);

    // AI Response
    const responseText = await geminiService.sendMessage(inputText);
    const modelMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);
    
    // Auto-play REMOVED based on user request. 
    // User must click the speaker icon to hear the audio.
  };

  const handleMicClick = () => {
    if (isRecording) {
      setIsRecording(false);
      // Simülasyon: Kullanıcının konuştuğunu varsayıyoruz
      if (inputText.length > 0) {
        analyzePronunciation(inputText);
      }
    } else {
      setIsRecording(true);
      // Simülasyon: Mikrofon açıkken otomatik yazı gelmesi
      setTimeout(() => {
          if (inputText === '') setInputText("I am interested in this position.");
      }, 1000);
    }
  };

  const analyzePronunciation = async (text: string) => {
    setIsLoading(true);
    const lastModelMsg = messages.filter(m => m.role === 'model').pop()?.text || "English Conversation";
    
    const result = await geminiService.evaluatePronunciation(text, lastModelMsg);
    setPronunciationResult(result);
    setIsLoading(false);
    
    handleSendMessage();
  };

  // Get user avatar from local storage or default
  const userAvatar = localStorage.getItem('userAvatar') || "https://picsum.photos/seed/me/300/400";

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-5xl mx-auto p-4 gap-4 md:flex-row">
      
      {/* LEFT: Avatar Display */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <div className="bg-white rounded-3xl shadow-lg p-4 h-80 relative overflow-hidden flex items-center justify-center bg-gradient-to-b from-sky-200 to-sky-50">
           {avatarType === AvatarType.READY_MADE ? (
             <div className="text-center">
                <div className="text-8xl animate-bounce-short">🦉</div>
                <p className="mt-4 text-slate-600 font-semibold bg-white/50 rounded-full px-4 py-1 backdrop-blur-sm">Öğretmen Soul</p>
             </div>
           ) : (
             <div className="relative w-full h-full">
               <img src={userAvatar} className="object-cover w-full h-full rounded-xl opacity-90" alt="Personal Avatar" />
             </div>
           )}
           
           {pronunciationResult && (
             <div className="absolute inset-x-4 bottom-4 bg-white/95 backdrop-blur shadow-xl rounded-xl p-3 border-l-4 border-soul-500 animate-in fade-in slide-in-from-bottom-4">
               <div className="flex justify-between items-center mb-1">
                 <span className="text-xs font-bold text-slate-500 uppercase">Telaffuz Analizi</span>
                 <span className={`text-sm font-bold ${pronunciationResult.score > 80 ? 'text-green-600' : 'text-orange-500'}`}>
                   %{pronunciationResult.score} Doğruluk
                 </span>
               </div>
               <p className="text-sm text-slate-800">{pronunciationResult.feedback}</p>
             </div>
           )}
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 mb-2 uppercase">Avatar Ayarları</h3>
            <div className="flex gap-2">
                <button 
                  onClick={() => setAvatarType(AvatarType.READY_MADE)}
                  className={`flex-1 py-2 text-sm rounded-lg font-medium transition ${avatarType === AvatarType.READY_MADE ? 'bg-soul-100 text-soul-900 ring-2 ring-soul-500' : 'bg-slate-100 text-slate-500'}`}
                >
                  Soul (AI)
                </button>
                <button 
                  onClick={() => setAvatarType(AvatarType.PERSONAL)}
                  className={`flex-1 py-2 text-sm rounded-lg font-medium transition ${avatarType === AvatarType.PERSONAL ? 'bg-soul-100 text-soul-900 ring-2 ring-soul-500' : 'bg-slate-100 text-slate-500'}`}
                >
                  Sen
                </button>
            </div>
        </div>
      </div>

      {/* RIGHT: Chat Interface */}
      <div className="flex-1 bg-white rounded-3xl shadow-xl flex flex-col overflow-hidden border border-slate-100">
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm text-sm md:text-base leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-soul-500 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
              }`}>
                {msg.text}
                {msg.role === 'model' && (
                   <button onClick={() => geminiService.playSpeech(msg.text)} className="ml-2 inline-block opacity-50 hover:opacity-100" title="Dinle">
                     🔊
                   </button>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="bg-white px-4 py-2 rounded-2xl rounded-tl-none border border-slate-200 flex space-x-1 items-center">
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="relative flex items-center bg-slate-100 rounded-full pr-2 pl-4 py-2 ring-focus focus-within:ring-2 ring-soul-200 transition-all">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Bir şeyler yaz veya söyle..."
              className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-400"
              disabled={isLoading}
            />
            
            <button 
              onClick={handleMicClick}
              className={`p-3 rounded-full mr-2 transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-soul-500'}`}
              title="Konuş"
            >
              🎤
            </button>

            <button 
              onClick={handleSendMessage}
              disabled={!inputText.trim() || isLoading}
              className="bg-soul-500 hover:bg-soul-600 disabled:bg-slate-300 text-white rounded-full p-3 shadow-md transition-transform active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};