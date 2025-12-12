import React from 'react';
import { HistoryItem } from '../types';
import { Clock, ChevronRight, MessageCircle } from 'lucide-react';

interface HistorySidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  isOpen: boolean;
  onClose: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelect, isOpen, onClose }) => {
  return (
    <div 
      className={`fixed inset-y-0 right-0 z-50 w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      } md:relative md:transform-none md:w-80 md:border-l border-gray-200 md:translate-x-0 md:shadow-none flex flex-col`}
    >
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Clock size={20} className="text-blue-600" />
          History
        </h2>
        <button onClick={onClose} className="md:hidden text-gray-500 hover:text-gray-700">
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {history.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            <MessageCircle size={48} className="mx-auto mb-2 opacity-20" />
            <p>No history yet.</p>
            <p className="text-sm">Start practicing!</p>
          </div>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item);
                if (window.innerWidth < 768) onClose();
              }}
              className="w-full text-left bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-400 hover:shadow-sm transition-all group"
            >
              <p className="text-sm font-medium text-gray-900 truncate mb-1">
                {item.correctedFrench}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {item.originalInput}
              </p>
              <div className="mt-2 flex justify-between items-center text-xs text-gray-400">
                <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                {!item.isPerfect && item.mistakes.length > 0 && (
                  <span className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded-full">
                    {item.mistakes.length} errors
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default HistorySidebar;
