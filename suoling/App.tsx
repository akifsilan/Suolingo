import React, { useState } from 'react';
import { GamificationTracker } from './components/GamificationTracker';
import { AvatarTrainer } from './components/AvatarTrainer';
import { TranslationExercise } from './components/TranslationExercise';
import { ImageVocabCard } from './components/ImageVocabCard';
import { SettingsModal } from './components/SettingsModal';

enum Tab {
  CHAT = 'CHAT',
  LEARN = 'LEARN',
  VOCAB = 'VOCAB'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CHAT);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [userAvatar, setUserAvatar] = useState<string>(localStorage.getItem('userAvatar') || "https://picsum.photos/seed/user/100/100");
  
  // Fake stats for prototype
  const stats = { streak: 12, score: 1450, level: 5 };

  const handleUpdateAvatar = (url: string) => {
      setUserAvatar(url);
      localStorage.setItem('userAvatar', url);
  };

  // Kartlar için günlük kelime listesi
  const dailyVocabList = [
      'Galaxy', 
      'Sunflower', 
      'Guitar', 
      'Mountain', 
      'Coffee'
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <GamificationTracker 
        stats={stats} 
        onProfileClick={() => setIsSettingsOpen(true)}
        userAvatar={userAvatar}
      />
      
      {isSettingsOpen && (
          <SettingsModal 
            onClose={() => setIsSettingsOpen(false)} 
            onUpdateAvatar={handleUpdateAvatar}
          />
      )}

      <main className="container mx-auto px-4 py-6">
        {activeTab === Tab.CHAT && <AvatarTrainer />}
        {activeTab === Tab.LEARN && <TranslationExercise />}
        {activeTab === Tab.VOCAB && (
             <div className="space-y-6">
                 <div className="bg-gradient-to-r from-soul-100 to-white p-6 rounded-3xl border border-soul-100 flex flex-col md:flex-row justify-between items-center shadow-sm">
                    <div>
                        <h2 className="text-xl font-bold text-soul-900 mb-2">📅 Günün Kelimeleri</h2>
                        <p className="text-slate-600">Her gün yenilenen özel seçki ile kelime hazineni genişlet!</p>
                    </div>
                    <div className="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full text-xs font-bold text-soul-500 shadow-sm border border-soul-100">
                        Bugün: 5 Yeni Kelime
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {dailyVocabList.map((word) => (
                         <ImageVocabCard key={word} word={word} />
                     ))}
                 </div>
             </div>
        )}
      </main>

      {/* Bottom Navigation for Mobile/Desktop */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-slate-200 py-3 px-6 flex justify-around items-center z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
         <button 
           onClick={() => setActiveTab(Tab.CHAT)}
           className={`flex flex-col items-center gap-1 ${activeTab === Tab.CHAT ? 'text-soul-600' : 'text-slate-400 hover:text-slate-600'}`}
         >
           <span className="text-2xl">💬</span>
           <span className="text-xs font-bold uppercase">Eğitmen</span>
         </button>
         
         <button 
           onClick={() => setActiveTab(Tab.LEARN)}
           className={`flex flex-col items-center gap-1 ${activeTab === Tab.LEARN ? 'text-soul-600' : 'text-slate-400 hover:text-slate-600'}`}
         >
           <span className="text-2xl">✏️</span>
           <span className="text-xs font-bold uppercase">Alıştırma</span>
         </button>

         <button 
           onClick={() => setActiveTab(Tab.VOCAB)}
           className={`flex flex-col items-center gap-1 ${activeTab === Tab.VOCAB ? 'text-soul-600' : 'text-slate-400 hover:text-slate-600'}`}
         >
           <span className="text-2xl">🃏</span>
           <span className="text-xs font-bold uppercase">Kartlar</span>
         </button>
      </nav>
    </div>
  );
};

export default App;