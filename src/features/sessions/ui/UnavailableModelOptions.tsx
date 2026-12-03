import { useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { Popover } from "../../../shared/ui/Popover";
import { NativePopupHost } from "../../../shared/ui/NativePopupHost";
import { LAYER } from "../../../shared/lib/layers";
import type { ModelPickerTab, UnavailableModel } from "../model/models";

const reason =
  "Google offers this model through Antigravity only in selected editors. MonoCode supports Gemini through Antigravity.";

export function filterUnavailableModels(
  tab: ModelPickerTab,
  models: readonly UnavailableModel[],
  query: string,
) {
  if (tab !== "antigravity") return [];
  const needle = query.trim().toLowerCase();
  return models.filter(({ id, name }) =>
    `${name} ${id} Antigravity`.toLowerCase().includes(needle),
  );
}

export function UnavailableModelOptions({
  models,
  offset,
  active,
  onActive,
  listId,
}: {
  models: readonly UnavailableModel[];
  offset: number;
  active: number;
  onActive: (index: number) => void;
  listId: string;
}) {
  const tooltipId = useId();
  const nativeHost = useContext(NativePopupHost);
  const activeModel = models[active - offset];
  const [dismissedId, setDismissedId] = useState<string>();
  const activeRow = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    setDismissedId(undefined);
    activeRow.current?.scrollIntoView({ block: "nearest" });
  }, [active, offset, activeModel?.id]);
  if (!models.length) return null;
  return (
    <div role="group" aria-label="Unavailable in MonoCode">
      <div className="px-2 pt-2 pb-1 text-[11px] text-content/60">
        Unavailable in MonoCode
      </div>
      {models.map(({ id, name }, index) => {
        const position = offset + index;
        const highlighted = active === position;
        const showReason = highlighted && dismissedId !== id;
        const activate = () => {
          setDismissedId(undefined);
          onActive(position);
        };
        return (
          <div
            key={id}
            ref={highlighted ? activeRow : undefined}
            data-index={position}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement))
                setDismissedId(id);
            }}
          >
            <button
              type="button"
              role="option"
              aria-selected={false}
              aria-disabled="true"
              id={`${listId}-${position}`}
              aria-describedby={showReason ? tooltipId : undefined}
              onMouseEnter={activate}
              onFocus={activate}
              onBlur={() => setDismissedId(id)}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
              className={`flex h-8 w-full cursor-not-allowed items-center truncate rounded-lg px-2 text-left text-[13px] text-content/50 ${highlighted ? "bg-content/6" : ""}`}
            >
              {name}
            </button>
            {showReason && nativeHost && (
              <div
                role="tooltip"
                id={tooltipId}
                className="mx-1 mb-1 rounded-md border border-stroke px-2 py-1 text-[12px] text-content/80"
              >
                {reason}
              </div>
            )}
          </div>
        );
      })}
      {!nativeHost && activeModel && activeModel.id !== dismissedId && (
        <Popover
          anchor={activeRow}
          side="top"
          gap={4}
          width={260}
          layer={LAYER.submenu}
          constrainHeight={false}
          role="tooltip"
          id={tooltipId}
          className="pointer-events-none px-2.5 py-1.5 text-[12px] leading-snug text-content"
        >
          {reason}
        </Popover>
      )}
    </div>
  );
}
