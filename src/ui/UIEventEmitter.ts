import { EventEmitter } from "../utils/EventEmitter";

export enum UIEventType {
  MainUILoaded,
}

export const UIEventEmitter = new EventEmitter<UIEventType[]>();

export interface Prompt {
  txt: string;
  options?: { type?: string; choices?: string[] };
  resolve: (result: boolean | string) => void;
}

export const PromptEvent = new EventEmitter<[Prompt]>();
