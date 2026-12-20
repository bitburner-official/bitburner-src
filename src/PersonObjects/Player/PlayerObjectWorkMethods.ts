import { Page, Router } from "../../ui/Router";
import { PromptEvent } from "../../ui/UIEventEmitter";
import { WorkType, type PlayerBaseWork } from "../../Work/Work";

import type { PlayerObject } from "./PlayerObject";

function assignWorkAndNavigateUI(playerObject: PlayerObject, newWork: PlayerBaseWork): void {
  playerObject.currentWork?.finish(true);
  playerObject.currentWork = newWork;
  playerObject.startFocusing();
  Router.toPage(Page.Work);
}

/**
 * When newWork.singularity is true, this function cancels the current work and assigns newWork. Callers need to enable
 * focus mode and navigate the UI on their own.
 *
 * When newWork.singularity is false, this function cancels the current work, assigns newWork, enables focus mode, and
 * navigates the UI. To avoid accidentally canceling grafting, this function shows a confirmation popup if the current
 * work is grafting. The skipConfirmation parameter can be used to skip this confirmation popup.
 *
 * @param this
 * @param newWork
 * @param skipConfirmation
 * @returns
 */
export function startWork(this: PlayerObject, newWork: PlayerBaseWork, skipConfirmation = false): void {
  if (newWork.singularity) {
    this.currentWork?.finish(true);
    this.currentWork = newWork;
    return;
  }

  if (this.currentWork?.type !== WorkType.GRAFTING || skipConfirmation) {
    assignWorkAndNavigateUI(this, newWork);
    return;
  }

  PromptEvent.emit({
    txt: "Starting this action will cancel grafting.\n\nAre you sure?",
    resolve: (value: string | boolean) => {
      if (value === true) {
        assignWorkAndNavigateUI(this, newWork);
      }
    },
  });
}

export function processWork(this: PlayerObject, cycles = 1): void {
  if (this.currentWork === null) return;
  const finished = this.currentWork.process(cycles);
  if (finished) {
    this.finishWork(false);
  }
}
export function finishWork(this: PlayerObject, cancelled: boolean, suppressDialog?: boolean): void {
  if (this.currentWork === null) return;
  this.currentWork.finish(cancelled, !!suppressDialog);
  this.currentWork = null;
  this.focus = false;
}
