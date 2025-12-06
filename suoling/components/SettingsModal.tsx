import React, { useState, useRef } from 'react';

interface SettingsModalProps {
    onClose: () => void;
    onUpdateAvatar: (url: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onUpdateAvatar }) => {
    const [mode, setMode] = useState<'MENU' | 'CAMERA'>('MENU');
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    const startCamera = async () => {
        setMode('CAMERA');
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Kamera açılamadı", err);
            alert("Kameraya erişilemedi.");
            setMode('MENU');
        }
    };

    const stopCamera = () => {
        stream?.getTracks().forEach(track => track.stop());
        setStream(null);
    };

    const takePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                context.drawImage(videoRef.current, 0, 0, 300, 300);
                const dataUrl = canvasRef.current.toDataURL('image/png');
                onUpdateAvatar(dataUrl);
                stopCamera();
                onClose();
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">
                        {mode === 'MENU' ? 'Ayarlar' : 'Fotoğraf Çek'}
                    </h2>
                    <button onClick={() => { stopCamera(); onClose(); }} className="text-slate-400 hover:text-slate-600">
                        ✕
                    </button>
                </div>

                {mode === 'MENU' ? (
                    <div className="space-y-3">
                        <button onClick={startCamera} className="w-full flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left group">
                            <span className="text-2xl bg-white p-2 rounded-full shadow-sm group-hover:scale-110 transition-transform">📸</span>
                            <div>
                                <p className="font-bold text-slate-700">Avatarını Değiştir</p>
                                <p className="text-xs text-slate-500">Kendi fotoğrafını çek</p>
                            </div>
                        </button>
                        
                         <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left group opacity-50 cursor-not-allowed">
                            <span className="text-2xl bg-white p-2 rounded-full shadow-sm">🔔</span>
                            <div>
                                <p className="font-bold text-slate-700">Bildirimler</p>
                                <p className="text-xs text-slate-500">Yakında...</p>
                            </div>
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-64 h-64 bg-black rounded-full overflow-hidden border-4 border-soul-500 shadow-inner">
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                        </div>
                        <canvas ref={canvasRef} width="300" height="300" className="hidden" />
                        
                        <div className="flex gap-4 w-full">
                            <button onClick={() => { stopCamera(); setMode('MENU'); }} className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200">
                                Vazgeç
                            </button>
                            <button onClick={takePhoto} className="flex-1 py-3 rounded-xl font-bold text-white bg-soul-500 hover:bg-soul-600 shadow-lg shadow-soul-200">
                                Çek 📸
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};