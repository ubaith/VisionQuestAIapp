import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, Copy, Check, User } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const [copied, setCopied] = React.useState(false);
  const isModel = message.role === 'model';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full mb-6 ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div 
        className={`
          flex max-w-[90%] md:max-w-[80%] rounded-2xl overflow-hidden shadow-lg
          ${isModel 
            ? 'bg-zinc-900 border border-zinc-700' 
            : 'bg-indigo-600 border border-indigo-500 text-white'}
        `}
      >
        <div className="flex flex-col w-full">
          {/* Header for Model messages only */}
          {isModel && (
            <div className="flex items-center justify-between px-4 py-2 bg-zinc-800/50 border-b border-zinc-700/50">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-semibold text-zinc-300">Gemini</span>
              </div>
              <button
                onClick={handleCopy}
                className="text-zinc-500 hover:text-zinc-300 transition-colors"
                title="Copy response"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          <div className={`px-5 py-4 text-sm md:text-base leading-relaxed overflow-x-auto ${!isModel ? 'font-medium' : ''}`}>
            {isModel ? (
              <ReactMarkdown
                components={{
                  h1: ({node, ...props}) => <h1 className="text-xl font-bold text-white mb-2 mt-1" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-lg font-semibold text-white mb-2 mt-4" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-base font-medium text-indigo-200 mb-1 mt-3" {...props} />,
                  p: ({node, ...props}) => <p className="mb-3 last:mb-0 text-zinc-300" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-zinc-300" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-zinc-300" {...props} />,
                  li: ({node, ...props}) => <li className="pl-1" {...props} />,
                  code: ({node, ...props}) => {
                    // @ts-ignore
                    const isInline = props.inline || !String(props.children).includes('\n');
                    return isInline 
                      ? <code className="bg-zinc-800 text-indigo-300 px-1 py-0.5 rounded text-xs font-mono" {...props} />
                      : <code className="block bg-zinc-950 p-3 rounded-lg overflow-x-auto text-xs font-mono border border-zinc-800 my-3 text-indigo-200" {...props} />;
                  },
                  a: ({node, ...props}) => <a className="text-indigo-400 hover:underline" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />,
                }}
              >
                {message.text}
              </ReactMarkdown>
            ) : (
              <div className="whitespace-pre-wrap">{message.text}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};