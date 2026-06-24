"use client";

import React from "react";
import { Player, TripData } from "@/lib/types";
import { computeIndividualLeaderboard, computeTeamStandings, getPlayerMoneyDetails, getFullCTPPot } from "@/lib/calculations";

interface Props {
  trip: TripData;
  players: Player[];
  year: string;
}

export function LeaderboardsView({ trip, players, year }: Props) {
  const individual = computeIndividualLeaderboard(trip, players);
  const roundTabs = trip.rounds.map((r, i) => ({ id: r.id, label: `R${i + 1}` }));

  const [selectedRound, setSelectedRound] = React.useState(roundTabs[0]?.id);
  const [selectedPlayerId, setSelectedPlayerId] = React.useState<string | null>(null);

  const [sortBy, setSortBy] = React.useState<string>('totalStrokes');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('asc');

  const teamStandings = selectedRound ? computeTeamStandings(selectedRound, trip, players) : [];
  const selectedDetails = selectedPlayerId ? getPlayerMoneyDetails(selectedPlayerId, trip, players) : null;

  const buyInPerPerson = 150;
  const totalBuyIn = buyInPerPerson * players.length;
  const totalPayouts = individual.reduce((sum, e) => sum + e.totalMoney, 0);
  const isVerified = players.length > 0 && totalPayouts === totalBuyIn;

  const totalCTP = individual.reduce((sum, e) => sum + e.ctpEarnings, 0);
  const totalUncl = individual.reduce((sum, e) => sum + e.unclaimedShare, 0);
  const totalMoneySum = totalPayouts;

  const fullCTPPot = getFullCTPPot(trip);
  const totalDirectCTP = individual.reduce((sum, e) => sum + e.ctpEarnings, 0);
  const totalUnclaimedShares = totalUncl;
  const distributedCTP = totalDirectCTP + totalUnclaimedShares;

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      if (column === 'totalStrokes' || column === 'place') {
        setSortDir('asc');
      } else {
        setSortDir('desc');
      }
    }
  };

  const sortedIndividual = [...individual].sort((a, b) => {
    let va: any;
    let vb: any;
    if (sortBy === 'name') {
      va = a.player.name.toLowerCase();
      vb = b.player.name.toLowerCase();
    } else if (sortBy === 'place') {
      va = a.place;
      vb = b.place;
    } else {
      va = (a as any)[sortBy];
      vb = (b as any)[sortBy];
    }
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <>
      <div className="space-y-5">
        {/* Individual - sorted by lowest strokes */}
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <div className="font-semibold">Individual Leaderboard</div>
            <div className="text-xs text-slate-500">Buy-in ${buyInPerPerson}/person • Click headers to sort</div>
          </div>

          {individual.length === 0 && (
            <p className="text-sm text-slate-500">Add players and assign teams to see total strokes (derived from team scores).</p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-slate-500">
                  <th className="py-1 pr-1 cursor-pointer" onClick={() => handleSort('place')}>Place</th>
                  <th className="py-1 cursor-pointer" onClick={() => handleSort('name')}>Player</th>
                  <th className="py-1 text-right cursor-pointer" onClick={() => handleSort('totalStrokes')}>Strokes</th>
                  <th className="py-1 text-right cursor-pointer" onClick={() => handleSort('roundsWon')}>Won</th>
                  <th className="py-1 text-right cursor-pointer" onClick={() => handleSort('ctpEarnings')}>CTP</th>
                  <th className="py-1 text-right cursor-pointer" onClick={() => handleSort('unclaimedShare')}>Uncl.</th>
                  <th className="py-1 text-right cursor-pointer" onClick={() => handleSort('totalMoney')}>$</th>
                </tr>
              </thead>
              <tbody>
                {sortedIndividual.map((e) => (
                  <tr key={e.player.id} className="border-b last:border-0">
                    <td className="py-1 pr-1 tabular-nums">{e.strokePlace}</td>
                    <td
                      className="py-1 font-medium text-emerald-700 cursor-pointer hover:underline active:text-emerald-800"
                      onClick={() => setSelectedPlayerId(e.player.id)}
                    >
                      {e.player.name}
                    </td>
                    <td className="py-1 text-right tabular-nums">{e.totalStrokes || "—"}</td>
                    <td className="py-1 text-right tabular-nums text-xs">{e.roundsWon}</td>
                    <td className="py-1 text-right tabular-nums text-xs">${e.ctpEarnings}</td>
                    <td className="py-1 text-right tabular-nums text-xs">${e.unclaimedShare}</td>
                    <td className="py-1 text-right font-semibold tabular-nums">${e.totalMoney}</td>
                  </tr>
                ))}
                {sortedIndividual.length > 0 && (
                  <tr className="border-t bg-slate-50 font-medium text-sm">
                    <td></td>
                    <td>Total</td>
                    <td></td>
                    <td></td>
                    <td className="py-1 text-right tabular-nums text-xs">${totalCTP}</td>
                    <td className="py-1 text-right tabular-nums text-xs">${totalUncl}</td>
                    <td className="py-1 text-right font-semibold tabular-nums">${totalMoneySum}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Per round team standings */}
        <div>
          <div className="mb-2 font-semibold">Team Standings (per round)</div>

          <div className="mb-2 flex gap-1 text-xs">
            {roundTabs.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRound(r.id)}
                className={`rounded px-2 py-1 ${selectedRound === r.id ? "bg-emerald-700 text-white" : "bg-slate-200"}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            {teamStandings.map((ts, idx) => (
              <div key={ts.teamId} className={`rounded border p-2 ${ts.isWinner ? "bg-emerald-50 border-emerald-600" : "bg-white"}`}>
                <div className="flex justify-between">
                  <div>Team {idx + 1}: {ts.playerNames.join(" • ")}</div>
                  <div className="font-medium tabular-nums">{ts.total}</div>
                </div>
                {ts.isWinner && <div className="text-xs text-emerald-700">Round winner • +$10 each</div>}
              </div>
            ))}
            {teamStandings.length === 0 && <div className="text-xs text-slate-500">No teams for this round yet.</div>}
          </div>
        </div>

        <div className="text-xs text-slate-500 pt-2">
          Buy-in: ${buyInPerPerson} per person (Total: ${totalBuyIn})
          <br />
          Total payouts: ${totalPayouts} {isVerified ? '✓ Matches buy-in' : '⚠️ Does not match buy-in'}
          <br />
          Full CTP pot: ${fullCTPPot} | Distributed CTP (direct + unclaimed): ${distributedCTP}
          <br />
          Total money = Placement + ($10 × rounds won) + CTP winnings + unclaimed share
        </div>
      </div>

      {/* Player Money Details Modal */}
      {selectedDetails && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-2"
          onClick={() => setSelectedPlayerId(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-xl sm:rounded-xl p-4 text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-semibold text-base">{selectedDetails.player.name}</div>
                <div className="text-xs text-slate-500">Strokes Place: {selectedDetails.strokePlace} ({selectedDetails.totalStrokes} total)</div>
              </div>
              <button
                onClick={() => setSelectedPlayerId(null)}
                className="text-2xl leading-none text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>

            <div className="mb-3">
              <div className="text-xs text-slate-500">Placement Payout</div>
              <div className="font-medium">${selectedDetails.placementPayout}</div>
            </div>

            <div className="mb-3">
              <div className="font-medium mb-1 text-xs">Rounds Won ({selectedDetails.roundWins.length} × $10)</div>
              {selectedDetails.roundWins.length > 0 ? (
                selectedDetails.roundWins.map((r, idx) => (
                  <div key={idx} className="text-xs mb-0.5">
                    • {r.course}{r.resortName ? ` (${r.resortName})` : ''} — team total {r.teamTotal} (+${r.bonus})
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500">None</div>
              )}
            </div>

            <div className="mb-3">
              <div className="font-medium mb-1 text-xs">CTP Wins</div>
              {selectedDetails.ctps.length > 0 ? (
                selectedDetails.ctps.map((c, idx) => (
                  <div key={idx} className="text-xs mb-0.5">
                    • {c.course}{c.resortName ? ` (${c.resortName})` : ''} Hole {c.hole} (par {c.par}) +${c.payout}
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500">None</div>
              )}
            </div>

            <div className="pt-2 border-t text-xs text-slate-600">
              Money breakdown: Placement ${selectedDetails.placementPayout} + Round bonuses ${selectedDetails.roundWinBonus} + Direct CTP ${selectedDetails.ctpEarnings} + Unclaimed share ${selectedDetails.unclaimedShare} = <span className="font-semibold">${selectedDetails.totalMoney}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
