import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { BadgeConfig, SavedBadge } from '../types/badge';
import { generateBadgeAriaLabel } from '../utils/badgeMath';

interface SavedBadgesDrawerProps {
  open: boolean;
  savedBadges: SavedBadge[];
  currentConfig: BadgeConfig;
  onClose: () => void;
  onSaveNew: (name: string) => void;
  onLoadBadge: (config: BadgeConfig) => void;
  onDeleteBadge: (id: string) => void;
}

export const SavedBadgesDrawer: React.FC<SavedBadgesDrawerProps> = ({
  open,
  savedBadges,
  currentConfig,
  onClose,
  onSaveNew,
  onLoadBadge,
  onDeleteBadge,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  const suggestedName = generateBadgeAriaLabel(currentConfig);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setValidationError('Enter a name for this badge before saving.');
      return;
    }
    setValidationError(null);
    onSaveNew(trimmed);
    setNameInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-badges-title"
        className="w-full max-w-lg bg-white border border-[#E2E2DC] rounded-xl shadow-lg overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E2E2DC] flex items-center justify-between">
          <div>
            <h2
              id="saved-badges-title"
              className="font-display text-base font-bold text-[#141413]"
            >
              Saved Badges
            </h2>
            <p className="text-xs text-[#5C5C56] mt-0.5">
              Store custom configurations locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved badges modal"
            className="p-1.5 text-[#5C5C56] hover:text-[#141413] rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Save Current Form */}
          <form onSubmit={handleSaveSubmit} className="space-y-2">
            <label
              htmlFor="save-badge-name"
              className="block text-xs font-medium text-[#141413]"
            >
              Save Current Design
            </label>
            <div className="flex gap-2">
              <input
                id="save-badge-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={`e.g. ${suggestedName}`}
                className="flex-1 px-3 py-2 text-xs text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap"
              >
                Save Current
              </button>
            </div>
            {validationError && (
              <p role="alert" className="text-xs font-medium text-[#DC2626]">
                {validationError}
              </p>
            )}
          </form>

          {/* Saved List */}
          <div className="border-t border-[#ECECE7] pt-4">
            {savedBadges.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-[#141413]">
                  No saved badges yet
                </p>
                <p className="text-xs text-[#5C5C56] mt-1">
                  Enter a name above to save your current badge setup for later reuse.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#ECECE7] max-h-64 overflow-y-auto">
                {savedBadges.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#141413] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5C5C56] font-code tabular-nums">
                        .{item.config.className} · {item.config.size}px ·{' '}
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadBadge(item.config);
                          onClose();
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBadge(item.id)}
                        aria-label={`Delete saved badge ${item.name}`}
                        className="p-1.5 text-[#5C5C56] hover:text-[#DC2626] rounded-md"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
