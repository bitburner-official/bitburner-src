import type React from "react";
import { FilePath, asFilePath } from "../Paths/FilePath";
import type { LiteratureName } from "@enums";
import { FactionName } from "@nsdefs";

interface LiteratureConstructorParams {
  title: string;
  filename: LiteratureName;
  factionRumors?: FactionName[];
  text: React.JSX.Element;
}
/**
 * Lore / world building literature files that can be found on servers.
 * These files can be read by the player
 */
export class Literature {
  title: string;
  filename: LiteratureName & FilePath;
  factionRumors: FactionName[];
  text: React.JSX.Element;

  constructor({ title, filename, factionRumors, text }: LiteratureConstructorParams) {
    this.title = title;
    this.filename = asFilePath(filename);
    this.factionRumors = factionRumors || [];
    this.text = text;
  }
}
