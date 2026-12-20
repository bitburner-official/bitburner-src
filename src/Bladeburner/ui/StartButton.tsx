import type { Bladeburner } from "../Bladeburner";
import type { Action } from "../Types";

import React from "react";
import { ButtonWithTooltip } from "../../ui/Components/ButtonWithTooltip";
import { Player } from "@player";
import { PromptEvent } from "../../ui/UIEventEmitter";
import { WorkType } from "../../Work/Work";
import { AugmentationName } from "../../Enums";

interface StartButtonProps {
  bladeburner: Bladeburner;
  action: Action;
  rerender: () => void;
}
export function StartButton({ bladeburner, action, rerender }: StartButtonProps): React.ReactElement {
  const availability = action.getAvailability(bladeburner);
  const disabledReason = availability.available ? "" : availability.error;

  function onStart(): void {
    if (disabledReason) {
      return;
    }

    // Without BladesSimulacrum, starting a Bladeburner action will cancel the current work. To avoid accidentally
    // canceling grafting, we show a confirmation popup.
    if (
      Player.currentWork?.type === WorkType.GRAFTING &&
      !Player.hasAugmentation(AugmentationName.BladesSimulacrum, true)
    ) {
      PromptEvent.emit({
        txt: "Starting this action will cancel grafting.\n\nAre you sure?",
        resolve: (value: string | boolean) => {
          if (value === true) {
            bladeburner.startAction(action.id);
            rerender();
          }
        },
      });
      return;
    }

    bladeburner.startAction(action.id);
    rerender();
  }

  return (
    <ButtonWithTooltip
      buttonProps={{ style: { marginLeft: "1rem" } }}
      disabledTooltip={disabledReason}
      onClick={onStart}
    >
      Start
    </ButtonWithTooltip>
  );
}
