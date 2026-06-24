"use client";

import React, { useState } from "react";
import { Player } from "@/lib/types";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { showToast } from "../Toaster";

interface Props {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onUpdatePlayer: (id: string, name: string) => void;
  onDeletePlayer: (id: string) => void;
}

export function PlayersView({ players, onAddPlayer, onUpdatePlayer, onDeletePlayer }: Props) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAddPlayer(newName);
    setNewName("");
    showToast("Player added");
  };

  const startEdit = (p: Player) => {
    setEditingId(p.id);
    setEditingName(p.name);
  };

  const saveEdit = () => {
    if (editingId && editingName.trim()) {
      onUpdatePlayer(editingId, editingName);
      showToast("Updated");
    }
    setEditingId(null);
    setEditingName("");
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Remove ${name}?`)) {
      onDeletePlayer(id);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="mb-2 text-lg font-semibold">Players</h2>
        <p className="text-sm text-slate-500">Add players once — they persist across years.</p>
      </div>

      {/* Add new */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Player name"
          className="flex-1 rounded border px-3 py-2 text-base"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button
          onClick={handleAdd}
          className="flex items-center gap-1 rounded bg-emerald-700 px-4 text-white active:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      <div className="space-y-2">
        {players.length === 0 && (
          <p className="text-sm text-slate-500">No players yet. Add your group above.</p>
        )}

        {players.map((p) => (
          <div key={p.id} className="flex items-center gap-2 rounded-lg border bg-white p-3">
            {editingId === p.id ? (
              <>
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="flex-1 rounded border px-2 py-1"
                  autoFocus
                />
                <button onClick={saveEdit} className="text-emerald-700">Save</button>
                <button onClick={() => setEditingId(null)} className="text-slate-500">Cancel</button>
              </>
            ) : (
              <>
                <div className="flex-1 font-medium">{p.name}</div>
                <button onClick={() => startEdit(p)} className="p-2 text-slate-500">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(p.id, p.name)} className="p-2 text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="pt-2 text-xs text-slate-500">
        {players.length} player{players.length !== 1 ? "s" : ""} • Changes auto-save
      </div>
    </div>
  );
}
