import React from "react";

const emojis = ["👍","❤️","😂","😮","😢","🎉"];

export default function ReactionPicker({ onSelect }) {
  return (
    <div className="absolute left-0 top-full mt-2 bg-white shadow-lg rounded-xl p-2 flex gap-2 z-20 border border-gray-200">
      {emojis.map(e => (
        <button
          key={e}
          onClick={() => onSelect(e)}
          className="text-2xl hover:scale-110 transition-transform focus:outline-none"
          aria-label={`Réagir avec ${e}`}
          type="button"
        >
          {e}
        </button>
      ))}
    </div>
  );
}
