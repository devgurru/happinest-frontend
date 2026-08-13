import { useState, useEffect } from "react";
import { RecommendedVendor, VendorRecInfo } from "../types/conversation";

type BudgetInfo = {
  range?: string;
  amount?: string;
  currency?: string;
};

type VendorsCardProps = {
  events: string[];
  guestCounts?: Record<string, number>;
  budget?: BudgetInfo;
  eventVendorSuggestions?: Record<string, string[]>;
  vendorPreferences?: Record<string, string[] | string>;
  vendorRecommendations?: Record<string, VendorRecInfo>;
  onConfirmVendors: (summary: string) => void;
  isSubmitting: boolean;
};

const DEFAULT_EVENT_VENDORS: Record<string, string[]> = {
  mehndi: ["Mehendi artist", "Catering", "Decor", "Photography"],
  sangeet: ["Stage and sound", "Sangeet performers", "Catering", "DJ and entertainment"],
  nikkah: ["Imam / Qazi", "Florals", "Photography", "Catering"],
  nikah: ["Imam / Qazi", "Florals", "Photography", "Catering"],
  haldi: ["Haldi setup", "Catering", "Decor", "Florals"],
  baraat: ["Baraat coordinator", "Band & Dhol", "Photography", "Catering"],
  walima: ["Venue & Decor", "Catering", "Photography", "Stage Setup"],
  wedding: ["Pandit", "Baraat coordinator", "Photography", "Florals", "Catering"],
  reception: ["Photography", "Catering", "DJ and entertainment", "Decor"],
};

export function VendorsCard({
  events,
  guestCounts = {},
  budget = {},
  eventVendorSuggestions = {},
  vendorPreferences = {},
  vendorRecommendations,
  onConfirmVendors,
  isSubmitting,
}: VendorsCardProps) {
  // Map of event -> array of all available vendor chips for that event
  const [eventChipsMap, setEventChipsMap] = useState<Record<string, string[]>>({});
  // Map of event -> set of selected vendor labels for that event
  const [selectedMap, setSelectedMap] = useState<Record<string, Set<string>>>({});
  // Map of event -> string input for adding a custom vendor
  const [newVendorInput, setNewVendorInput] = useState<Record<string, string>>({});
  // Map of event -> boolean whether inline add input is open
  const [addingInputOpen, setAddingInputOpen] = useState<Record<string, boolean>>({});

  // Map of vendor category -> locally selected vendor
  const [localSelectedVendors, setLocalSelectedVendors] = useState<Record<string, { id: string; slug: string; name: string }>>({});

  useEffect(() => {
    if (vendorRecommendations) {
      const initial: Record<string, { id: string; slug: string; name: string }> = {};
      Object.entries(vendorRecommendations).forEach(([vtype, info]) => {
        if (info.selected) {
          initial[vtype] = info.selected;
        }
      });
      setLocalSelectedVendors(initial);
    }
  }, [vendorRecommendations]);

  function handleSelectVendor(vtype: string, vendor: RecommendedVendor) {
    setLocalSelectedVendors((prev) => {
      const current = prev[vtype];
      const isCurrentlySelected = current && (
        current.id === vendor.id ||
        current.slug === vendor.slug ||
        (current.name && current.name === vendor.name)
      );

      if (isCurrentlySelected) {
        // Deselect
        const next = { ...prev };
        delete next[vtype];
        return next;
      } else {
        // Select
        return {
          ...prev,
          [vtype]: { id: vendor.id, slug: vendor.slug, name: vendor.name },
        };
      }
    });
  }

  function submitWithSelections(actionText: string) {
    const parts: string[] = [];
    
    // Compare local selections with original vendor recommendations to track selection and deselection
    if (vendorRecommendations) {
      Object.keys(vendorRecommendations).forEach((vtype) => {
        const localSel = localSelectedVendors[vtype];
        const origSel = vendorRecommendations[vtype]?.selected;
        
        if (localSel) {
          parts.push(`I select ${localSel.name} for ${vtype}`);
        } else if (origSel) {
          parts.push(`I deselect vendor for ${vtype}`);
        }
      });
    }
    
    // Append the primary action message
    if (actionText) {
      parts.push(actionText);
    }
    
    const summary = parts.length > 0 ? parts.join(". ") : "looks good, finalize vendors";
    onConfirmVendors(summary);
  }

  useEffect(() => {
    const chipsState: Record<string, string[]> = {};
    const selectedState: Record<string, Set<string>> = {};

    const effectiveEvents = events && events.length > 0 ? events : Object.keys(eventVendorSuggestions);

    for (const ev of effectiveEvents) {
      const evKey = ev.trim().toLowerCase();
      let suggestions: string[] = [];
      if (eventVendorSuggestions[ev] && eventVendorSuggestions[ev].length > 0) {
        suggestions = [...eventVendorSuggestions[ev]];
      } else {
        const foundKey = Object.keys(DEFAULT_EVENT_VENDORS).find((k) => evKey.includes(k));
        suggestions = foundKey ? [...DEFAULT_EVENT_VENDORS[foundKey]] : ["Photography", "Catering", "Decor", "Florals"];
      }

      // Check existing preferences for this event
      let existingPrefs: string[] = [];
      const prefVal = vendorPreferences[ev];
      if (Array.isArray(prefVal)) {
        existingPrefs = prefVal;
      } else if (typeof prefVal === "string" && prefVal.trim()) {
        existingPrefs = prefVal.split(",").map((s) => s.trim());
      }

      // Merge suggestions and existing preferences
      const allChips = Array.from(new Set([...suggestions, ...existingPrefs]));
      chipsState[ev] = allChips;

      // By default, select all suggested chips or existing prefs
      selectedState[ev] = new Set(existingPrefs.length > 0 ? existingPrefs : allChips);
    }

    setEventChipsMap(chipsState);
    setSelectedMap(selectedState);
  }, [events, eventVendorSuggestions, vendorPreferences]);

  function toggleChip(event: string, vendor: string) {
    setSelectedMap((prev) => {
      const currentSet = new Set(prev[event] || []);
      if (currentSet.has(vendor)) {
        currentSet.delete(vendor);
      } else {
        currentSet.add(vendor);
      }
      return { ...prev, [event]: currentSet };
    });
  }

  function removeChip(event: string, vendor: string) {
    setEventChipsMap((prev) => {
      const currentList = prev[event] || [];
      return { ...prev, [event]: currentList.filter((v) => v !== vendor) };
    });
    setSelectedMap((prev) => {
      const currentSet = new Set(prev[event] || []);
      currentSet.delete(vendor);
      return { ...prev, [event]: currentSet };
    });
  }

  function handleAddCustomVendor(event: string) {
    const rawVal = (newVendorInput[event] || "").trim();
    if (!rawVal) return;

    setEventChipsMap((prev) => {
      const currentList = prev[event] || [];
      if (currentList.includes(rawVal)) return prev;
      return { ...prev, [event]: [...currentList, rawVal] };
    });

    setSelectedMap((prev) => {
      const currentSet = new Set(prev[event] || []);
      currentSet.add(rawVal);
      return { ...prev, [event]: currentSet };
    });

    setNewVendorInput((prev) => ({ ...prev, [event]: "" }));
    setAddingInputOpen((prev) => ({ ...prev, [event]: false }));
  }

  function handleSubmit() {
    const parts: string[] = [];
    const effectiveEvents = events && events.length > 0 ? events : Object.keys(eventChipsMap);

    for (const ev of effectiveEvents) {
      const selected = Array.from(selectedMap[ev] || []);
      if (selected.length > 0) {
        parts.push(`${ev}: ${selected.join(", ")}`);
      }
    }

    const summary = parts.length > 0 ? parts.join("; ") : "No vendors selected";
    onConfirmVendors(summary);
  }

  const hasRecommendations = vendorRecommendations && Object.keys(vendorRecommendations).length > 0;

  // Summary bar string (e.g. 4 events · ~760 guests · 50 Lakhs PKR)
  const totalGuests = Object.values(guestCounts).reduce((a, b) => a + (typeof b === "number" ? b : 0), 0);
  const budgetStr = budget.range || budget.amount || "";
  const effectiveEvents = events && events.length > 0 ? events : Object.keys(eventChipsMap);

  const summaryBarParts: string[] = [
    `${effectiveEvents.length} event${effectiveEvents.length > 1 ? "s" : ""}`,
  ];
  if (totalGuests > 0) {
    summaryBarParts.push(`~${totalGuests.toLocaleString()} guests`);
  }
  if (budgetStr) {
    summaryBarParts.push(budgetStr);
  }
  const summarySubhead = summaryBarParts.join(" · ");

  if (hasRecommendations && vendorRecommendations) {
    return (
      <div className="mb-6 max-w-[800px] rounded-[16px] border border-[#e7dfeb] bg-white p-6 shadow-[0_20px_60px_rgba(37,25,45,0.06)]">
        {summarySubhead ? (
          <div className="mb-2 text-[13px] font-medium tracking-wide text-[#9a7b8d]">
            {summarySubhead}
          </div>
        ) : null}

        <h2 className="mb-6 text-[22px] font-bold tracking-[-0.02em] text-ink">
          Suggested Vendors For You
        </h2>

        <div className="flex flex-col gap-8">
          {Object.entries(vendorRecommendations).map(([vtype, info]) => {
            const selectedVendor = localSelectedVendors[vtype];
            const suggestionsList = info.suggestions || [];

            return (
              <div key={vtype} className="border-b border-[#f0e6ee] pb-6 last:border-none last:pb-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-[#865d75]">
                    {vtype}
                  </div>
                  {selectedVendor ? (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fff0f7] px-3 py-1 text-[12px] font-semibold text-[#a3226a] border border-[#f5d6e7]">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {selectedVendor.name} selected
                    </div>
                  ) : (
                    <div className="text-[12px] font-medium text-[#9aa3b4]">
                      Choose one vendor
                    </div>
                  )}
                </div>

                {suggestionsList.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {suggestionsList.map((sug) => {
                      const isSelected = selectedVendor?.id === sug.id || selectedVendor?.slug === sug.slug || (selectedVendor?.name && selectedVendor.name === sug.name);
                      // Convert similarity decimal (e.g. 0.514) to nice percentage
                      const matchPct = Math.round(sug.similarity * 100);

                      return (
                        <div
                          key={sug.id || sug.slug}
                          onClick={() => {
                            if (!isSubmitting) {
                              handleSelectVendor(vtype, sug);
                            }
                          }}
                          className={`flex flex-col justify-between rounded-xl border p-4 cursor-pointer transition-all ${
                            isSelected
                              ? "border-[#c4528c] bg-[#fffbfd] shadow-[0_4px_16px_rgba(196,82,140,0.08)] ring-2 ring-[#c4528c]/20"
                              : "border-[#e5dce8] bg-[#faf8fc] hover:border-[#cfc4d4] hover:bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3 className="text-[15px] font-bold text-ink leading-tight">
                                {sug.name}
                              </h3>
                              <span className="shrink-0 px-2 py-0.5 text-[11px] font-bold bg-[#fff0f7] text-[#c4528c] rounded-full">
                                {matchPct}% Match
                              </span>
                            </div>

                            <div className="text-[12px] text-[#865d75] mb-2 font-medium">
                              {sug.city}{sug.region ? `, ${sug.region}` : ""}
                            </div>

                            {sug.pricingSummary ? (
                              <div className="text-[11px] font-semibold text-[#a3226a] bg-[#fff5fa] px-2 py-1 rounded inline-block mb-3">
                                {sug.pricingSummary}
                              </div>
                            ) : null}

                            {sug.description ? (
                              <p className="text-[12px] text-[#636d7e] line-clamp-3 leading-relaxed">
                                {sug.description}
                              </p>
                            ) : null}
                          </div>

                          <div className="mt-4 flex items-center justify-between">
                            <span className="text-[12px] font-semibold text-accent">
                              {isSelected ? "Selected" : "Select"}
                            </span>
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                              isSelected
                                ? "border-[#c4528c] bg-[#c4528c]"
                                : "border-[#cfc4d4] bg-white"
                            }`}>
                              {isSelected ? (
                                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-[13px] text-[#865d75] italic">
                    No vendor suggestions available.
                  </div>
                )}

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => submitWithSelections(`show more ${vtype.toLowerCase()}s`)}
                    className="text-[13px] font-semibold text-[#a3226a] hover:underline flex items-center gap-1"
                  >
                    <span>Show more suggestions for {vtype}</span>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 pt-6 border-t border-[#f0e6ee] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => submitWithSelections("show more options")}
            className="text-[14px] font-semibold text-[#865d75] hover:text-ink hover:underline self-start sm:self-auto"
          >
            Show more options for all categories
          </button>
          
          <button
            type="button"
            onClick={() => submitWithSelections("looks good, finalize vendors")}
            disabled={isSubmitting}
            className="rounded-xl bg-accent px-6 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-[#c83484] disabled:opacity-50"
          >
            Confirm & Finalize All Vendors &rarr;
          </button>
        </div>
      </div>
    );
  }

  if (!effectiveEvents || effectiveEvents.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 max-w-[800px] rounded-[16px] border border-[#e7dfeb] bg-white p-6 shadow-[0_20px_60px_rgba(37,25,45,0.06)]">
      {summarySubhead ? (
        <div className="mb-2 text-[13px] font-medium tracking-wide text-[#9a7b8d]">
          {summarySubhead}
        </div>
      ) : null}

      <h2 className="mb-6 text-[22px] font-bold tracking-[-0.02em] text-ink">
        Here's who I'd bring in.
      </h2>

      <div className="flex flex-col gap-6">
        {effectiveEvents.map((ev, index) => {
          const chips = eventChipsMap[ev] || [];
          const selectedSet = selectedMap[ev] || new Set();
          const isInputOpen = addingInputOpen[ev] || false;
          const currentInput = newVendorInput[ev] || "";

          return (
            <div
              key={ev}
              className="border-b border-[#f0e6ee] pb-5 last:border-none last:pb-0"
            >
              <div className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#865d75]">
                DAY {index + 1} {ev}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {chips.map((vendor) => {
                  const isSelected = selectedSet.has(vendor);
                  return (
                    <div
                      key={vendor}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] font-medium transition-all ${
                        isSelected
                          ? "border-[#c4528c] bg-[#fff0f7] text-[#a3226a] shadow-[0_2px_8px_rgba(196,82,140,0.12)]"
                          : "border-[#e5dce8] bg-[#faf8fc] text-[#636d7e] hover:border-[#cfc4d4]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleChip(ev, vendor)}
                        disabled={isSubmitting}
                        className="outline-none"
                      >
                        {vendor}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeChip(ev, vendor);
                        }}
                        disabled={isSubmitting}
                        title="Remove vendor"
                        className="ml-1 text-[12px] text-[#9aa3b4] hover:text-[#e13b5d]"
                      >
                        &times;
                      </button>
                    </div>
                  );
                })}

                {/* Inline Add Custom Vendor */}
                {isInputOpen ? (
                  <div className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) => setNewVendorInput((prev) => ({ ...prev, [ev]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomVendor(ev);
                        }
                      }}
                      placeholder="Vendor category..."
                      disabled={isSubmitting}
                      autoFocus
                      className="rounded-full border border-[#c4528c] bg-white px-3.5 py-1.5 text-[14px] text-ink outline-none focus:ring-2 focus:ring-[#c4528c]/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustomVendor(ev)}
                      disabled={isSubmitting || !currentInput.trim()}
                      className="rounded-full bg-accent px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[#c83484] disabled:opacity-50"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingInputOpen((prev) => ({ ...prev, [ev]: false }))}
                      className="text-[13px] text-[#865d75] hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingInputOpen((prev) => ({ ...prev, [ev]: true }))}
                    disabled={isSubmitting}
                    className="inline-flex items-center rounded-full border border-dashed border-[#c4528c]/60 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#a3226a] transition-all hover:border-[#c4528c] hover:bg-[#fff0f7]"
                  >
                    + Add vendor
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="rounded-xl bg-accent px-6 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-[#c83484] disabled:opacity-50"
        >
          Confirm vendor selections &rarr;
        </button>
      </div>
    </div>
  );
}
