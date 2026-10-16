import { Smile } from 'lucide-react';
import React, { useState } from 'react';

const EMOJIS = ['😀', '😊', '😂', '😍', '🙏', '👍', '🎉', '❤️', '😕', '😢', '🤔', '✨'];

interface Props {
    onSelect: (emoji: string) => void;
}

export default function LiveChatEmojiPicker({ onSelect }: Props) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                aria-label="افزودن ایموجی"
                aria-expanded={open}
                onClick={() => setOpen(value => !value)}
                className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            >
                <Smile size={19} />
            </button>
            {open && (
                <div className="absolute bottom-full right-0 z-20 mb-2 grid w-48 grid-cols-4 gap-1 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
                    {EMOJIS.map(emoji => (
                        <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                                onSelect(emoji);
                                setOpen(false);
                            }}
                            className="rounded-lg p-2 text-xl transition hover:bg-gray-100"
                            aria-label={`افزودن ${emoji}`}
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
