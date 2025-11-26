import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageSelector } from './components/ImageSelector';
import { MessageBubble } from './components/AnalysisResult';
import { sendChatMessage } from './services/geminiService';
import { ImageData, LoadingState, Message } from './types';
import { Send, AlertCircle, Loader2, Sparkles, X, Trash2, ArrowRightLeft, SearchCheck } from 'lucide-react';

export default function App() {
  const [refImage, setRefImage] = useState<ImageData | null>(null);
  const [inspImage, setInspImage] = useState<ImageData | null>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingState]);

  const handleRefImageSelect = (image: ImageData | null) => {
    setRefImage(image);
    // Only clear messages if we are starting fresh, otherwise we keep context
    if (!messages.length) setError(null);
  };

  const handleInspImageSelect = (image: ImageData | null) => {
    setInspImage(image);
    if (!messages.length) setError(null);
  };

  const swapImages = () => {
    const temp = refImage;
    setRefImage(inspImage);
    setInspImage(temp);
    // We don't clear messages automatically, but user might want to re-run analysis
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      setError(null);
    }
  };

  const resetAll = () => {
    setRefImage(null);
    setInspImage(null);
    setMessages([]);
    setInput('');
    setError(null);
  };

  const runAnalysis = async (customPrompt?: string) => {
    const promptText = customPrompt || input.trim();
    if ((!refImage && !inspImage) || !promptText) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: promptText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoadingState(LoadingState.LOADING);
    setError(null);

    try {
      // Gather available images: Reference first, then Inspection
      const imagesToSend = [refImage, inspImage].filter((img): img is ImageData => img !== null);
      
      // Pass the updated history including the new user message
      const responseText = await sendChatMessage(imagesToSend, [...messages, userMessage]);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMessage]);
      setLoadingState(LoadingState.SUCCESS);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis();
  };

  const handleQuickCompare = () => {
    runAnalysis(`Perform a strict comparison.
    1. Look at Image 1 (Reference) and verify the complete list of books/items.
    2. Look at Image 2 (Inspection) and check for gaps or missing items.
    3. Output the list of MISSING books. If nothing is missing, confirm "No missing items".`);
  };

  const hasImages = !!refImage || !!inspImage;
  const canCompare = !!refImage && !!inspImage;

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-6 max-w-6xl flex flex-col">
        
        {/* Top Section: Dual Image Inputs */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-fade-in">
          
          {/* Swap Button (Absolute centered on desktop, hidden on mobile logic handled via flex order if needed) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 hidden md:block">
            <button 
              onClick={swapImages}
              className="p-2 bg-zinc-800 border border-zinc-600 rounded-full hover:bg-zinc-700 hover:scale-110 transition-all text-zinc-300 shadow-xl"
              title="Swap Reference and Inspection images"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col h-64 md:h-80">
            <ImageSelector 
              id="ref-upload"
              selectedImage={refImage} 
              onImageSelect={handleRefImageSelect} 
              label="1. Reference Image (Complete Set)"
              description="Upload the master image with all books present"
              variant="primary"
            />
          </div>

          {/* Mobile Swap Button */}
          <div className="md:hidden flex justify-center -my-3 z-10">
             <button 
              onClick={swapImages}
              className="p-2 bg-zinc-800 border border-zinc-600 rounded-full hover:bg-zinc-700 text-zinc-300 shadow-xl rotate-90"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col h-64 md:h-80">
            <ImageSelector 
              id="insp-upload"
              selectedImage={inspImage} 
              onImageSelect={handleInspImageSelect} 
              label="2. Inspection Image (Check This)"
              description="Upload the new image to check for missing items"
              variant="secondary"
            />
          </div>
        </div>

        {/* Action Bar (Only visible when images are present) */}
        {hasImages && (
          <div className="sticky top-20 z-40 mb-6 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl p-3 flex flex-wrap items-center justify-between shadow-xl animate-fade-in-down gap-3">
            <div className="flex items-center gap-3 px-2">
              <div className="flex -space-x-3">
                 {refImage && (
                   <div className="w-10 h-10 rounded-full border-2 border-zinc-900 overflow-hidden relative bg-zinc-800">
                     <img src={refImage.url} className="w-full h-full object-cover opacity-80" alt="ref" />
                   </div>
                 )}
                 {inspImage && (
                   <div className="w-10 h-10 rounded-full border-2 border-zinc-900 overflow-hidden relative bg-zinc-800">
                     <img src={inspImage.url} className="w-full h-full object-cover opacity-80" alt="insp" />
                   </div>
                 )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Analysis Context</h3>
                <p className="text-xs text-zinc-500">
                  {canCompare ? 'Ready to compare' : 'Upload both images for best results'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {canCompare && messages.length === 0 && (
                <button
                  onClick={handleQuickCompare}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold shadow-lg shadow-emerald-900/20 transition-all transform hover:scale-105"
                >
                  <SearchCheck className="w-4 h-4" />
                  Check Missing Books
                </button>
              )}
              
              {messages.length > 0 && (
                <button 
                  onClick={clearChat}
                  className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-400 transition-colors"
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={resetAll}
                className="flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 rounded-lg text-xs font-medium text-zinc-300 transition-all"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-grow flex flex-col min-h-[300px] mb-20">
          {!hasImages ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center opacity-40 p-8 border-2 border-dashed border-zinc-800 rounded-3xl bg-zinc-900/30">
              <ArrowRightLeft className="w-12 h-12 text-zinc-500 mb-4" />
              <h3 className="text-xl font-medium text-zinc-300 mb-2">Comparison Mode</h3>
              <p className="text-sm text-zinc-500 max-w-sm">
                Upload a Reference image and an Inspection image above. I'll tell you what's different or missing.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center opacity-60 p-8">
              <Sparkles className="w-10 h-10 text-indigo-500 mb-4" />
              <h3 className="text-lg font-medium text-zinc-300 mb-2">Ready to Analyze</h3>
              <p className="text-sm text-zinc-500 max-w-xs">
                {canCompare 
                  ? "Click 'Check Missing Books' or ask a specific question below." 
                  : "Upload the second image to enable full comparison."}
              </p>
            </div>
          ) : (
            <div className="flex-col space-y-2">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              
              {loadingState === LoadingState.LOADING && (
                <div className="flex w-full justify-start animate-pulse">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                    <span className="text-sm text-zinc-400">Comparing images...</span>
                  </div>
                </div>
              )}
              
              {error && (
                <div className="flex w-full justify-center my-4">
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 text-red-200 max-w-md">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area (Sticky Bottom) */}
        {hasImages && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent z-50">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur-sm"></div>
                <div className="relative flex items-center bg-zinc-900 rounded-2xl p-1.5 border border-zinc-700 shadow-2xl focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about missing items or differences..."
                    className="flex-grow bg-transparent border-none text-zinc-100 placeholder-zinc-500 focus:ring-0 px-4 py-3 outline-none"
                    disabled={loadingState === LoadingState.LOADING}
                  />
                  <button
                    type="submit"
                    disabled={loadingState === LoadingState.LOADING || !input.trim()}
                    className={`
                      p-3 rounded-xl transition-all duration-200
                      ${loadingState === LoadingState.LOADING || !input.trim()
                        ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}
                    `}
                  >
                    {loadingState === LoadingState.LOADING ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}